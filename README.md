# 像素小农场 · Pixel Farm

一个使用**原生 HTML / CSS / JavaScript + Canvas 2D** 实现的像素风农场经营小游戏。所有作物均为代码手绘的 12×12 像素图，不依赖任何图片素材或第三方库。

## ✨ 功能

- **8 种作物**，分为两个区域
  - 🥬 蔬菜区：白菜、西兰花、花生、洋葱、空心菜
  - 🌸 花果区：蔷薇、水仙、桃花
- **完整经营循环**：买种子 → 种植 → 浇水 3 次 + 施肥 3 次 → 收获金币 → 继续投资
- **视觉反馈**
  - 作物按照料进度分四阶段生长：种子 → 幼苗 → 成长 → 成熟
  - 地块底部双进度条（蓝色 = 水、绿色 = 肥）
  - 成熟作物轻微跳动 + 闪光提示
  - 收获时金币数字上浮动画
- **经济系统**：每种作物有独立的种子价与售价，花果类收益更高
- **响应式**：桌面与移动端均可游玩
- 实时统计金币与收获次数，一键重开农场

## 🛠 技术栈

| 项目 | 技术 |
| --- | --- |
| 结构 | HTML5 |
| 样式 | CSS3（Grid / Flex / 媒体查询 / 像素风 UI） |
| 逻辑 | 原生 JavaScript（ES5 语法） |
| 渲染 | Canvas 2D，字符矩阵绘制像素图 + `requestAnimationFrame` 动画 |
| 依赖 | 无 |

## 📁 目录结构

```
pixel-farm/
├── index.html   # 页面结构：顶栏、工具栏、农田、种子商店
├── style.css    # 像素风样式与响应式布局
├── game.js      # 像素素材、农田状态机、经济系统、动画
├── LICENSE      # MIT 开源协议
└── README.md    # 项目说明（本文件）
```

## ▶️ 运行方式

直接双击 `index.html` 用浏览器打开即可。若想用本地服务器：

```bash
python -m http.server 8000
```

然后访问 <http://localhost:8000>。

## 🎮 玩法说明

1. 在右侧种子商店选择一种作物（会自动切换到「种子」工具）
2. 点击任意空地种下，扣除对应金币
3. 选中「💧 浇水」工具，点击作物浇水 3 次
4. 选中「🌿 施肥」工具，点击作物施肥 3 次
5. 成熟后选中「🧺 收获」工具，点击作物获得金币

作物售价高于种子价，浇水与施肥的顺序不限。金币不足时无法购买种子，需要先收获已有作物。

## 💡 设计要点（作品集可讲的点）

- **像素渲染引擎**：用字符矩阵 + 调色板抽象作物素材，`drawSprite()` 统一绘制，8 种作物零图片依赖。
- **状态机**：每块地是一个 `{ id, water, fert }` 状态，渲染层根据状态推导生长阶段，逻辑与视图分离。
- **碰撞/坐标换算**：点击坐标按 Canvas 实际缩放比例反算格子索引，保证响应式下点击精准。
- **动画循环**：`requestAnimationFrame` 驱动成熟跳动与飘字，用 `life` 值控制淡出。

## 📤 提交到 GitHub

```bash
cd pixel-farm
git init
git add .
git commit -m "Initial commit: pixel farm game"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

建议先截一张游戏画面存为 `screenshot.png`，并在 README 顶部加入：

```markdown
![游戏截图](screenshot.png)
```

有图的作品集观感会好很多。

## 🌐 部署到 GitHub Pages

本项目是纯静态文件，无需构建，可直接用 GitHub Pages 免费托管。

1. 在 GitHub 上新建仓库（例如 `pixel-farm`），**不要**勾选初始化 README / .gitignore
2. 按上面的命令 push 到 `main` 分支
3. 进入仓库 **Settings → Pages**
4. **Build and deployment** 中设置：
   - Source：`Deploy from a branch`
   - Branch：`main`，目录选 `/ (root)`
   - 点击 **Save**
5. 等待几十秒到几分钟，访问：

```
https://<你的用户名>.github.io/<仓库名>/
```

例如 `https://zhangsan.github.io/pixel-farm/`。

之后每次 `git push` 都会自动重新部署。注意：`index.html` 中引用的是相对路径，因此放在仓库根目录时可直接运行；若放在子目录，需把 Pages 目录改选 `/docs` 或调整路径。

## 📄 许可证

本项目基于 [MIT License](LICENSE) 开源。
