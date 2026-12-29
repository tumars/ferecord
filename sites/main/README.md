# ferecord 主站

原生 HTML/CSS/JavaScript 作品墙，默认云端，可切换纸雕星空。白天使用 Three.js 和 WebGL 2 渲染体积云，鼠标移入星球后按需创建浮雕。直接部署 `public/`，包含打包后的模块、字体和图片；产品内容与入口可在 3D 不可用时正常展示。

## 预览

在仓库根目录运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/main/public
```

打开 <http://127.0.0.1:4173/>。右上角可切换云端和星空，也可以关闭动效。点按纸飞机或金星可播放一次飞行。

## 修改背景

在本目录运行：

```sh
npm ci
npm run build:scene
npm run check
```

- `src/cloud-volume.js` 维护远近体积云的密度、光照、逐帧累积与降档逻辑，使用同一个时钟驱动书页和草叶。
- `src/universe-relief.js` 维护主插画的连续浮雕曲面、转动受光和昼夜着色。
- `src/universe-scene.js`：鼠标视差、局部按需渲染、WebGL 丢失与恢复。
- `public/home.js`：按需加载浮雕、主题、动效开关和金星互动。
- `public/styles.css`：静态首页、作品区排版与悬停效果、响应式布局、低动态样式。
- `public/assets/universe-scene.js`：esbuild 打包的浏览器模块，修改源文件后一起更新。

依赖由锁文件固定：Three.js 0.187.0、esbuild 0.28.2。无需 React、Vite 或运行时 CDN。Makers 仍只发布已有静态产物，无需在部署时构建场景。

打包产物保留 Three.js 原有 GLSL 模板字符串中的空白；`.gitattributes` 仅将该生成文件标记为不检查空白，避免改写着色器字符串。源码仍正常执行 Git 空白检查。

## 场景素材

- `public/assets/reading.webp` 是 1254×1254 透明插画，静态首屏、光照遮罩和 WebGL 纹理共用。换图时需核对浮雕、书页和草叶锚点、金星热区及球底的近云位置。
- `public/assets/paper-sky.webp` 为纸雕星空，亮色模式的横版和竖版云海分别为 `cloud-sea.webp` 和 `cloud-sea-mobile.webp`。
- `public/assets/cumulus.webp` 为透明积云，仅在首屏、静态模式和 WebGL 不可用时展示，位置由 `public/styles.css` 的 `.sky` 和 `.mist` 伪元素控制。
- 纸飞机与虚线轨迹在 `public/index.html` 的内嵌 SVG 中，飞行复用同一条路径。

测试云层时先启动上面的预览服务。在安装了 Playwright、Chrome 和 WebKit 的环境中执行 `node scripts/check-clouds.mjs`，也可以通过 `PLAYWRIGHT_MODULE` 指定本机 Playwright 模块路径。

设计和验证记录见[云端首页](../../docs/homepage-clouds.md)。
