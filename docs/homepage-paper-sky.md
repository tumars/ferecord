# FErecord 纸雕星空作品墙

2026-12-28 至 12-29 · 本地设计与验证

## 美术判断

原插画最明显的特征是纸黏土的纹理、柔和的边缘和一颗带折面的金星。早期预览使用高亮星云和半透明玻璃卡，远景的反差过高，卡片也显得比角色更光滑。12 月 28 日尝试了纸雕星空、金色标题和三种浅色厚纸卡，虽然材质接近原图，标题和卡片却都像插画里的道具，整页显得太童趣。

12 月 29 日保留原版少年、藏狐和星球，压暗纸雕云层，缩小低多边形行星，减慢星轨并缩短亮尾。星尘主要在插画周围移动。标题统一用暖白色，以字重区分两行。作品区去掉彩色卡底、厚纸边和右侧箭头，靠细线、对齐和留白分组。悬停或键盘聚焦后才出现金色强调线与对应的场景联动。

## 星球浮雕

原始 PNG 和发布用 WebP 都是合成画面。分层只使用原有的正面纹理，保留手指压住书页、靴子落在星球上和画架插入草地的接触关系。[分层源码](../sites/main/src/universe-relief.js) 以原图左上角为原点，横纵坐标和深度均按原图像素计量。深度越大越靠前。

| 网格 | 设计与调整位置 |
| --- | --- |
| 星球、画架、背包 | 星球呈圆弧，画架接近平面，背包在肩后。调整 `surfaces` 中的中心、半径和深度。 |
| 少年、藏狐、书、靴子、蓝花 | 少年的头和躯干、藏狐和尾巴、两只靴子分别由多个曲面构成。相邻网格共用边缘坐标，书、靴子和蓝花向前突出。 |
| 金星、蓝色与沙色小行星 | `islands` 中的范围落在透明间隔内，与主网格分开。这三件物体可以独立移动，修改裁取范围时与 5 像素的网格对齐。 |

全组围绕画面中心小幅转动。鼠标左右移到边缘时，横向视角偏转约 5.4°。触屏保留轻微的自动视差，不接管滑动。作品聚焦会叠加小角度转动，Tibi 飞页起点跟随书本。静态原图继续用于首屏、首次打开时的减少动态效果模式和 WebGL 不可用时的回退。没有重绘被挡住的身体或星球背面，不能单独挪开相接的角色或环绕观看。

## 参考与取舍

| 公开来源 | 可见内容与取舍 |
| --- | --- |
| [小红书 · Alex 星空剪纸艺术插画](https://www.xiaohongshu.com/search_result/65f6cb5d000000000d00cf17) | 搜索页封面用深蓝纸边、细金边和层间阴影围住星空。本站把大块纸边移到下方和角落，给左侧标题留空间。 |
| [小红书 · 绿镜片日记 梦境纸雕童话](https://www.xiaohongshu.com/search_result/6a61671e000000000f013751) | 封面用暖色月亮、暗色天空和小颗粒纸星突出人物。保留本站原有的暖白小星球，减弱轨迹和粒子亮度。 |
| [小红书 · 一只猪猫 Little Good Day](https://www.xiaohongshu.com/search_result/6ad723d600000000270210ec) | 封面把立体物件放在低对比的浅色卡面上。初版试用三种淡色卡纸和短投影，调整后只保留独立的应用图标。 |
| [小红书 · Troy MOVEPOP](https://www.xiaohongshu.com/search_result/6ad9d2400000000025021e86) | 简洁文字和三维道具分开排布。本站卡片只留图标、名称和简介。 |
| [X · 微缩星球检索](https://x.com/search?q=tiny%20planet%20blender%20filter%3Aimages&f=media) · [Polygon Runway 行星建模帖](https://x.com/polygonrunway/status/1270393336403308544) · [作者官网](https://polygonrunway.com/) | X 只加载了部分作品缩略图。能核实作者发布过低多边形行星建模内容，[另一张作品](https://x.com/polygonrunway/status/1231915581735133184)的大图未加载完成。小行星的色带和切面由本站自行实现。 |

以上作品仅供观察，未下载或嵌入页面。小红书链接可能需要登录，也可按作者和标题在站内检索。

## 素材

- 角色与主星球使用原有的 [little-universe.webp](../sites/main/public/assets/little-universe.webp)，保留透明度与比例，详见[原始插画记录](homepage-2026-11-17.md)。
- [paper-sky.webp](../sites/main/public/assets/paper-sky.webp) 由内置 imagegen 生成，再用 cwebp 以质量 81 转为 WebP。背景与人物独立移动。
- 纸纹来自星空背景原图。Three.js 生成折星粒子、轨道、低多边形小行星、飞页、色带和节拍波纹。

<details>
<summary>星空背景完整提示词</summary>

Make a beautiful, immersive, tangible hand-crafted art background for a luxury illustrated pop-up storybook about a boy in space. Edge-to-edge LANDSCAPE widescreen 16:9 background ONLY. NO PEOPLE, NO PLANETS, NO TYPE. A serene expansive dusky desaturated deep denim Prussian-blue STARRY NIGHT SKY made entirely from fine-grained textured dyed cardstock. A delicate scattering of small, dimensional, folded golden paper four-point stars, tiny pinprick ivory dots and warm paper flecks, at varying depths. An artisan paper diorama photographed straight on with warm diffuse lighting from upper left and realistic soft short cast shadows. Quiet, minimalist and poetic.
The central 75% of the composition is a very large open, calm, mostly empty, richly textured matte midnight denim-blue paper sky. Subtle variations in blue, a hint of lighter dusty blue behind right center. SPARSE stars, just a few larger dimensional folded gold stars near the edges. Respect this quiet negative space as characters on a round planet will be placed at 70% across and text on the left afterwards.
Only on the outermost edges, delicate hand-cut overlapping layers of sculptural flowing paper clouds wrap around this sky, like a paper theater. Bold sweeping rounded cloud bank contours, stylized geometry, carefully crafted, 3-5 distinct raised planes of dusty blue, blue grey, slate, faded cornflower and muted teal card with a few very fine antique gold gilt edges, each layer separated by soft deep occlusion shadows. At bottom edges clouds build up to about 24% of height on the far left corner and 32% height at the far right corner, swooping very low into a valley at center. A few layers extend into the upper RIGHT corner only. Very little on the top edge. Asymmetric balanced composition. Tactile rough paper, soft low-poly folded facets in the stars, handcrafted clay stop-motion miniature set aesthetic. Limited palette, restrained, not busy. No literal frame, no ring or circle, no gradient CGI nebula, no galaxies, no glow effects, no lens flares, no bright lights, no digital shine, no landscapes or trees, NO moon, no suns, no text, no watermark, no characters.

</details>

## 验证范围

### 12 月 29 日主画面分层

- 检查 160 × 160 个纹理网格单元的覆盖范围和 11 个物体的代表点。每格只归属一个网格。
- 在内置浏览器检查桌面 1440px 与模拟手机 390px，核对视差、金星点按、键盘聚焦作品、飞页、色带、节拍、深夜与暂停恢复。尚未在实体手机检查。

### 12 月 29 日作品区调整

- 在内置浏览器检查 320、390、820、1366 和 1440 像素宽度，核对标题、插画、导航、作品区和页脚。手机和平板使用浏览器模拟。
- 检查悬停飞页与节拍、键盘聚焦色带、点亮金星、深夜主题和暂停恢复。重新构建场景并运行 `npm run check`。

### 12 月 28 日纸卡版

- 在 `sites/main` 运行 `npm run build:scene`、`npm run check` 和 `node scripts/check-analytics.mjs`。统计测试拦截上报请求。
- Chromium 和 WebKit 检查 320 至 1920 像素共 19 个宽度，覆盖字体加载和回退、标题与卡片换行、产品链接与来源透传、键盘焦点和减少动态效果。
- Chrome 检查悬停联动、暂停恢复、点击星星、WebGL 上下文丢失与恢复、完全禁用 WebGL 时的静态首页。移动端使用浏览器模拟，未在实体手机上验收。
