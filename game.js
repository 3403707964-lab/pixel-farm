/**
 * 像素小农场 · Pixel Farm
 * 原生 JavaScript + Canvas 2D，零依赖。
 *
 * 玩法：选种子 → 点空地种植 → 浇水 3 次 + 施肥 3 次 → 收获金币。
 * 作物用 12x12 像素矩阵手绘，不依赖任何图片资源。
 */

(function () {
  'use strict';

  /* ================= 1. 像素素材 ================= */
  // 共用：种子 / 幼苗
  var SEED_SPRITE = [
    '............', '............', '............', '............',
    '............', '............', '............', '............',
    '.....dd.....', '....dccd....', '...ddccdd...', '............'
  ];
  var SEED_PALETTE = { c: '#8d6e63', d: '#5d4037' };

  var BUD_SPRITE = [
    '............', '............', '............', '.....bb.....',
    '....baab....', '....baab....', '.....aa.....', '.....aa.....',
    '............', '.....dd.....', '....dccd....', '............'
  ];
  var BUD_PALETTE = { a: '#66bb6a', b: '#43a047', c: '#8d6e63', d: '#5d4037' };

  // 8 种作物：颜色表 + 12x12 像素图
  var CROPS = [
    {
      id: 'cabbage', name: '白菜', zone: 'veg', cost: 8, sell: 22,
      palette: { a: '#4e9a34', b: '#7ec850', c: '#a8e063', d: '#e8f5b8', e: '#dcedc8' },
      sprite: [
        '............', '....bbbb....', '...bccccb...', '..bccccccb..',
        '.bcccdccccb.', '.bccccccccb.', '.bcaccaccbb.', '.bccccccccb.',
        '..bccccccb..', '...beeeeb...', '....eeee....', '............'
      ]
    },
    {
      id: 'broccoli', name: '西兰花', zone: 'veg', cost: 12, sell: 32,
      palette: { a: '#2e7d32', b: '#4caf50', c: '#66bb6a', e: '#8bc34a', f: '#689f38' },
      sprite: [
        '............', '...aabbaa...', '..abbccbba..', '.abccbccbca.',
        'abcbccbccbca', 'abbccbbccbba', '.abbbbbbbba.', '..aaffffaa..',
        '....eeee....', '....eeee....', '....e..e....', '............'
      ]
    },
    {
      id: 'peanut', name: '花生', zone: 'veg', cost: 10, sell: 28,
      palette: { a: '#66bb6a', b: '#43a047', c: '#a1887f', d: '#bcaaa4', e: '#5d4037', f: '#795548' },
      sprite: [
        '............', '.....aa.....', '....baab....', '...baaaab...',
        '....b..b....', '...ffffff...', '..ffcccff...', '.ffcdccccff.',
        '.ffcccddcff.', '..ffccccff..', '...ffffff...', '............'
      ]
    },
    {
      id: 'onion', name: '洋葱', zone: 'veg', cost: 14, sell: 38,
      palette: { a: '#66bb6a', b: '#8e24aa', c: '#ba68c8', d: '#ce93d8', e: '#f3e5f5' },
      sprite: [
        '.....aa.....', '.....aa.....', '....aaaa....', '.....aa.....',
        '...bbbbbb...', '..bccddccb..', '.bccddeedccb', '.bccddeedccb',
        '..bccddccb..', '...bbbbbb...', '............', '............'
      ]
    },
    {
      id: 'spinach', name: '空心菜', zone: 'veg', cost: 6, sell: 18,
      palette: { a: '#2e7d32', b: '#4caf50', c: '#66bb6a' },
      sprite: [
        '............', '......bb....', '.....bccb...', '....bcccbb..',
        '...bccccbb..', '..bcccbb....', '..bccb......', '.bccb.......',
        '.bcb........', '.bb.........', '............', '............'
      ]
    },
    {
      id: 'rose', name: '蔷薇', zone: 'flower', cost: 20, sell: 55,
      palette: { a: '#2e7d32', b: '#4caf50', c: '#e53935', d: '#ef5350', e: '#ff8a80', f: '#8bc34a' },
      sprite: [
        '............', '....dddd....', '...deeeed...', '..deeceeed..',
        '..dececced..', '..deeceeed..', '...deeeed...', '....dccd....',
        '...baffab...', '..bbaffabb..', '....affa....', '............'
      ]
    },
    {
      id: 'daffodil', name: '水仙', zone: 'flower', cost: 18, sell: 50,
      palette: { a: '#fafafa', b: '#e0e0e0', c: '#fbc02d', d: '#f57f17', e: '#66bb6a' },
      sprite: [
        '............', '....aaaa....', '..aabbbbaa..', '.abbbccbbba.',
        '.abbccccbba.', '.abbccccbba.', '.abbbccbbba.', '..aabbbbaa..',
        '....aaaa....', '.....ee.....', '....eae.....', '............'
      ]
    },
    {
      id: 'peach', name: '桃花', zone: 'flower', cost: 22, sell: 60,
      palette: { a: '#f48fb1', b: '#f06292', c: '#fce4ec', d: '#fff59d', e: '#66bb6a' },
      sprite: [
        '............', '....cccc....', '..ccaacaac..', '.caaaabaaac.',
        '.caadddaabc.', '.caadddaaac.', '.caaaabaaac.', '..ccaacaac..',
        '....cccc....', '.....ee.....', '...eeaee....', '............'
      ]
    }
  ];

  var cropById = {};
  CROPS.forEach(function (c) { cropById[c.id] = c; });

  /* ================= 2. DOM 与状态 ================= */
  var canvas = document.getElementById('farm');
  var ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  var coinsEl = document.getElementById('coins');
  var harvestedEl = document.getElementById('harvested');
  var statusEl = document.getElementById('status');
  var toolHintEl = document.getElementById('toolHint');
  var vegSeedsEl = document.getElementById('vegSeeds');
  var flowerSeedsEl = document.getElementById('flowerSeeds');

  var COLS = 5;
  var ROWS = 4;
  var CELL = 100;
  var WATER_NEED = 3;
  var FERT_NEED = 3;

  var plots = new Array(COLS * ROWS).fill(null); // { id, water, fert }
  var coins = 120;
  var harvested = 0;
  var tool = 'water';       // water | fertilize | harvest | seed
  var seedId = 'cabbage';
  var floaters = [];        // 收获时的飘字动画

  var HINTS = {
    water: '点击地块浇水',
    fertilize: '点击地块施肥',
    harvest: '点击成熟作物收获',
    seed: '点击空地种下「' + cropById[seedId].name + '」'
  };

  /* ================= 3. 绘制 ================= */
  // 把字符矩阵画成像素图
  function drawSprite(context, sprite, palette, dx, dy, size) {
    var unit = size / 12;
    for (var y = 0; y < sprite.length; y++) {
      var row = sprite[y];
      for (var x = 0; x < row.length; x++) {
        var color = palette[row[x]];
        if (color) {
          context.fillStyle = color;
          context.fillRect(
            Math.floor(dx + x * unit),
            Math.floor(dy + y * unit),
            Math.ceil(unit),
            Math.ceil(unit)
          );
        }
      }
    }
  }

  function drawField(time) {
    // 草地背景
    ctx.fillStyle = '#7ec850';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    for (var gx = 6; gx < canvas.width; gx += 22) {
      for (var gy = 6; gy < canvas.height; gy += 22) {
        ctx.fillRect(gx, gy, 3, 3);
      }
    }

    for (var i = 0; i < plots.length; i++) {
      drawPlot(i, plots[i], time);
    }

    // 飘字
    floaters.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#432915';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = '#ffd54f';
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    });
  }

  function drawPlot(index, plot, time) {
    var col = index % COLS;
    var row = Math.floor(index / COLS);
    var x = col * CELL + 2;
    var y = row * CELL + 2;
    var S = CELL - 4;

    // 土地边框与耕地
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = '#8b5a3c';
    ctx.fillRect(x + 3, y + 3, S - 6, S - 6);
    ctx.fillStyle = '#a97142';
    ctx.fillRect(x + 7, y + 7, S - 14, S - 14);

    // 土壤颗粒（用索引做固定伪随机）
    ctx.fillStyle = '#8b5a3c';
    for (var p = 0; p < 7; p++) {
      var px = x + 10 + ((index * 37 + p * 23) % (S - 24));
      var py = y + 10 + ((index * 53 + p * 41) % (S - 24));
      ctx.fillRect(px, py, 3, 3);
    }

    if (!plot) {
      // 空地：淡淡的加号
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.fillRect(x + S / 2 - 1, y + S / 2 - 8, 2, 16);
      ctx.fillRect(x + S / 2 - 8, y + S / 2 - 1, 16, 2);
      return;
    }

    var crop = cropById[plot.id];
    var total = plot.water + plot.fert;
    var mature = plot.water >= WATER_NEED && plot.fert >= FERT_NEED;
    var bounce = mature ? Math.sin(time / 260 + index) * 2 : 0;
    var cx = x + S / 2;
    var cy = y + S / 2 - 6 + bounce;

    if (total === 0) {
      drawSprite(ctx, SEED_SPRITE, SEED_PALETTE, cx - 11, cy - 11, 22);
    } else if (total <= 2) {
      drawSprite(ctx, BUD_SPRITE, BUD_PALETTE, cx - 18, cy - 18, 36);
    } else if (!mature) {
      ctx.globalAlpha = 0.85;
      drawSprite(ctx, crop.sprite, crop.palette, cx - 25, cy - 25, 50);
      ctx.globalAlpha = 1;
    } else {
      // 成熟：完整像素图 + 闪光
      drawSprite(ctx, crop.sprite, crop.palette, cx - 32, cy - 32, 64);
      var twinkle = (Math.sin(time / 180 + index * 2) + 1) / 2;
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = '#fff59d';
      ctx.fillRect(x + S - 22, y + 12, 4, 4);
      ctx.fillRect(x + S - 28, y + 18, 3, 3);
      ctx.fillRect(x + 16, y + 16, 3, 3);
      ctx.globalAlpha = 1;
    }

    // 进度条：蓝色=水，绿色=肥
    drawProgress(x + 12, y + S - 18, plot.water, '#4fc3f7');
    drawProgress(x + 12, y + S - 9, plot.fert, '#9ccc65');
  }

  function drawProgress(x, y, value, color) {
    for (var k = 0; k < 3; k++) {
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(x + k * 24, y, 20, 6);
      if (k < value) {
        ctx.fillStyle = color;
        ctx.fillRect(x + k * 24, y, 20, 6);
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.fillRect(x + k * 24, y, 20, 2);
      }
    }
  }

  function animate(time) {
    // 更新飘字
    floaters = floaters.filter(function (f) {
      f.y -= 0.6;
      f.life -= 0.012;
      return f.life > 0;
    });
    drawField(time || 0);
    requestAnimationFrame(animate);
  }

  /* ================= 4. 交互 ================= */
  function setStatus(message) {
    statusEl.textContent = message;
  }

  function updateUI() {
    coinsEl.textContent = String(coins);
    harvestedEl.textContent = String(harvested);
    toolHintEl.textContent = HINTS[tool];

    document.querySelectorAll('.tool').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.tool === tool);
    });

    renderSeeds();
  }

  function renderSeeds() {
    [['veg', vegSeedsEl], ['flower', flowerSeedsEl]].forEach(function (pair) {
      var list = pair[1];
      list.innerHTML = '';
      CROPS.filter(function (c) { return c.zone === pair[0]; }).forEach(function (crop) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'seed';
        if (seedId === crop.id && tool === 'seed') btn.classList.add('is-active');
        if (coins < crop.cost) btn.classList.add('is-poor');

        var icon = document.createElement('canvas');
        icon.className = 'seed-icon';
        icon.width = 24;
        icon.height = 24;
        drawSprite(icon.getContext('2d'), crop.sprite, crop.palette, 0, 0, 24);

        var name = document.createElement('span');
        name.className = 'seed__name';
        name.textContent = crop.name;

        var price = document.createElement('span');
        price.className = 'seed__price';
        price.textContent = '🪙' + crop.cost + '→' + crop.sell;

        btn.appendChild(icon);
        btn.appendChild(name);
        btn.appendChild(price);
        btn.addEventListener('click', function () {
          seedId = crop.id;
          tool = 'seed';
          HINTS.seed = '点击空地种下「' + crop.name + '」';
          setStatus('已选中「' + crop.name + '」种子 ·  🪙' + crop.cost + ' 买，成熟卖 🪙' + crop.sell);
          updateUI();
        });
        list.appendChild(btn);
      });
    });
  }

  function handlePlot(index) {
    var plot = plots[index];
    var col = index % COLS;
    var row = Math.floor(index / COLS);
    var fx = col * CELL + CELL / 2;
    var fy = row * CELL + CELL / 2;

    if (tool === 'seed') {
      if (plot) return setStatus('这块地已经有作物啦，换块空地吧～');
      var crop = cropById[seedId];
      if (coins < crop.cost) return setStatus('金币不够！先收获作物赚金币吧。');
      coins -= crop.cost;
      plots[index] = { id: seedId, water: 0, fert: 0 };
      setStatus('种下「' + crop.name + '」！浇水 3 次 + 施肥 3 次就能收获。');

    } else if (tool === 'water') {
      if (!plot) return setStatus('这是空地，先在右边选种子种下去吧！');
      if (plot.water >= WATER_NEED) return setStatus('水已经浇够 3 次啦，试试施肥～');
      plot.water++;
      setStatus('浇水成功！进度 ' + plot.water + '/3' + (plot.water === 3 ? '，水够了！' : ''));

    } else if (tool === 'fertilize') {
      if (!plot) return setStatus('这是空地，先在右边选种子种下去吧！');
      if (plot.fert >= FERT_NEED) return setStatus('肥已经施够 3 次啦，试试浇水～');
      plot.fert++;
      setStatus('施肥成功！进度 ' + plot.fert + '/3' + (plot.fert === 3 ? '，肥够了！' : ''));

    } else if (tool === 'harvest') {
      if (!plot) return setStatus('空地没有东西可以收获哦。');
      if (plot.water < WATER_NEED || plot.fert < FERT_NEED) {
        return setStatus('还没成熟！需要浇水 3 次 + 施肥 3 次。');
      }
      var ripe = cropById[plot.id];
      coins += ripe.sell;
      harvested++;
      floaters.push({ x: fx, y: fy, text: '+' + ripe.sell, life: 1 });
      plots[index] = null;
      setStatus('收获「' + ripe.name + '」，获得 🪙' + ripe.sell + '！');
    }

    updateUI();
  }

  canvas.addEventListener('click', function (e) {
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width * canvas.width;
    var y = (e.clientY - rect.top) / rect.height * canvas.height;
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
    handlePlot(Math.floor(y / CELL) * COLS + Math.floor(x / CELL));
  });

  document.querySelectorAll('.tool').forEach(function (btn) {
    btn.addEventListener('click', function () {
      tool = btn.dataset.tool;
      setStatus(HINTS[tool]);
      updateUI();
    });
  });

  document.getElementById('resetBtn').addEventListener('click', function () {
    plots = new Array(COLS * ROWS).fill(null);
    coins = 120;
    harvested = 0;
    floaters = [];
    tool = 'water';
    setStatus('新农场开张啦！先去右边选种子吧～');
    updateUI();
  });

  /* ================= 5. 启动 ================= */
  updateUI();
  requestAnimationFrame(animate);
})();
