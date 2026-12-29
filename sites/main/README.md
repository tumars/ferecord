# ferecord 主站

原生 HTML/CSS/JavaScript 作品墙，Three.js 增强纸雕星空和作品卡交互。直接部署 `public/`，包含打包后的模块、字体和图片；产品内容与入口可在 3D 不可用时正常展示。

## 预览

在仓库根目录运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/main/public
```

打开 <http://127.0.0.1:4173/>。右上角可切换星空和深夜，也可以暂停动画。

## 修改背景

在本目录运行：

```sh
npm ci
npm run build:scene
npm run check
```

- `src/universe-relief.js` 维护主插画的 11 个网格、纹理坐标、视角和悬空物体的运动。
- `src/universe-scene.js`：3D 纸页、星轨、星尘、鼠标视差、场景联动、渲染生命周期。
- `public/home.js`：懒加载背景、主题、统一暂停、作品卡交互与星星反馈。
- `public/styles.css`：静态首页、作品区排版与悬停效果、响应式布局、低动态样式。
- `public/assets/universe-scene.js`：esbuild 打包的浏览器模块，修改源文件后一起更新。

依赖由锁文件固定：Three.js 0.187.0、esbuild 0.28.2。无需 React、Vite 或运行时 CDN。Makers 仍只发布已有静态产物，无需在部署时构建场景。

打包产物保留 Three.js 原有 GLSL 模板字符串中的空白；`.gitattributes` 仅将该生成文件标记为不检查空白，避免改写着色器字符串。源码仍正常执行 Git 空白检查。

## 场景素材

- `public/assets/little-universe.webp` 是原版 1200×800 透明插画，静态首屏和 WebGL 纹理共用此图。换图时需核对分层曲面、金星与两颗小行星的边界以及飞页起点。
- `public/assets/paper-sky.webp` 为纸雕星空，纸纹和云层随背景一起移动。旧版云团模型保留归档，当前首页不加载。

设计和验证记录见[星空作品墙](../../docs/homepage-paper-sky.md)。
