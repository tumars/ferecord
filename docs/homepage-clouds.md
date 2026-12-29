# FErecord 云端首页

2026-12-29 · 主站本地设计与验收

## 先看什么，什么时候动

首页先让人看到读书的少年和藏狐，再从下方选一款作品。原先「星空」和「深夜」都以深蓝为底，亮度差异很小。鼠标划过三款作品时，入口倾斜，星球转动，飞页、色带和节拍环依次出现。移动鼠标本来是为了选链接，这些动画却把视线带回了插画。

| 对照观察 | 这次的选择 |
| --- | --- |
| [Josh W. Comeau](https://www.joshwcomeau.com/) 首页把人物坐像、云层和可编辑的彩色图形放在文章区上方，前景白云延续到正文。 | 大积云从两侧升到标题背后，留出一片蓝天衬托少年、藏狐和纸飞机。作品共用一块浅色底面。手机用独立竖构图，避免云朵被挤成细条。 |
| [Brittany Chiang](https://brittanychiang.com/#projects) 的项目区悬停时只强调当前项目，标题与描述的起点保持稳定。 | 移除整卡倾斜与跨区特效。只提亮本项、改变标题颜色并让图标轻抬 3px，键盘聚焦时有相同反馈和明确轮廓。 |
| [W3C 对交互动效的说明](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) 讨论了非必要位移、视差和用户选择。 | 星球不自动旋转，取消满屏点按粒子和滚动联动。亮色模式中，远近云层与书角、草叶响应风向。保留系统减少动态效果与手动关闭两种方式。 |

新版[云上共读](homepage-subject-study.md)延续[纸黏土原画](homepage-2026-11-17.md)与[纸雕夜空](homepage-paper-sky.md)的材质。把少年头顶的金星与橙色纸飞机作为同一个小互动的两个入口。点击任意一个或用键盘激活金星，飞机沿虚线飞一圈，1.65 秒后停在原位。作品链接无需播放动画即可进入。

## 景深与成本

- 亮色模式用 Three.js 和 WebGL 2 在静态天空前实时绘制体积云。桌面和触屏均自动运行，云层随风向右发展，局部上升、聚合和消散。暂停后保留当前帧，恢复时接续原进度。切换星空、页面隐藏或云层离开视口时不再绘制。技术选择与实测见下文。
- 远景是独立的云海或纸雕星空。鼠标在星球上移动时，远景水平、垂直各最多移动 5px、3px，近景纸飞机和航线沿相反方向最多移动 10px、6px。标题、作品和导航不参与视差。
- 中景按新版方形插画的 11 处起伏生成一张 160 × 160 分段的[连续浮雕](../sites/main/src/universe-relief.js)。人物、书、画架和星球共享接触位置，整组水平转角上限约 2.6°，垂直约 1.5°。原画只有正面纹理，无法环绕查看。限制转角可以减少脸部和书页的拉伸。
- 亮色且允许动效时会下载约 531 KiB 的 Three.js 场景模块（压缩传输前）。鼠标移至星球才创建独立的浮雕画布，复用同一模块。浮雕在视角稳定后停止绘制。首次处于静态模式时不加载模块，WebGL 失效时保留原图。
- 默认云端，使用 `ferecord-theme` 保存手动选择。浏览器禁止本地存储时，本次切换仍然生效。站点地址、部署方式、统计选择和来源透传不变。

## 体积云调研与选择

旧版两片积云分别用 23 秒和 16 秒平移到端点，再沿原路返回。即使两片的速度不同，单片里的云瓣、高光、阴影也永远保持相同的相对位置。新版本的验收重点是固定视角观察 10 秒，云边能出现和消散，云内的亮面能随厚度改变，同时人物和作品名始终清晰。

| 参考资料 | 核对的做法 | 取舍 |
| --- | --- | --- |
| [Drei Cloud 源码](https://raw.githubusercontent.com/pmndrs/drei/master/src/core/Cloud.tsx) | 多张朝向镜头的平面按相机距离排序，各自旋转、缩放和淡出。 | 适合离散的小云朵。本站云层很近，单片的固定明暗很容易被看出来。仅保留原有图片作静态回退。 |
| [Three.js r187 体积云示例](https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/webgl_volume_cloud.html) · [Data3DTexture](https://threejs.org/docs/pages/Data3DTexture.html) | 示例向 128³ 单通道纹理写入带径向衰减的噪声，求相机射线和包围盒的交点，沿射线逐步采样。 | 本站是固定正交视角，直接沿深度轴积分，省去逐像素求交。现场生成可重复的 64³ 单通道纹理，原始数据 256 KiB，采用线性过滤。 |
| [Guerrilla，SIGGRAPH 2015](https://www.guerrilla-games.com/read/the-real-time-volumetric-cloudscapes-of-horizon-zero-dawn) | 以多种尺度的噪声塑造团状云体和侵蚀边缘，用不同深度的透射率估算亮暗。 | 用反转的 Worley 距离场叠出圆润的云瓣，大、小尺度采用不同风速。省去完整天气图、行星壳层和复杂相函数。 |
| [Nubis，SIGGRAPH 2017](https://www.guerrilla-games.com/read/nubis-authoring-real-time-volumetric-cloudscapes-with-the-decima-engine) | 第 38–45 页讲低频轮廓、细节侵蚀、覆盖率和风。末段讨论空区跳步与只在云内采光。 | 两侧高云和低处云海有各自的高度与深度范围。约束大轮廓，内部密度沿风向变化，避免过几分钟后把主画面吹空。 |
| [GPU Gems 第 39 章](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-39-volume-rendering-techniques) | 从前向后累积预乘颜色和透明度，采样间隔会影响最终不透明度。 | 单步不透明度取 1 − exp(−48 × 密度 × 步长)，累积至 0.992 即停止。高光输出限制在预乘透明度范围内，修复了 WebKit 的异常青色亮边。 |
| [MDN WebGL 最佳实践](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) | 用较小的绘图缓冲区节省片元计算，避免在渲染循环里同步读回像素。 | 仅降低背景分辨率。像素读回留在验证脚本中，正式页面根据绘制间隔降档。 |

### 实现和调参

源码在 [cloud-volume.js](../sites/main/src/cloud-volume.js)。这些参数服务于固定构图的插画首页，采用程序化密度与近似光照，未模拟真实流体或完整大气散射。

1. **构图**　`ceiling` 定义两侧云塔及较低的前景。竖屏把高点移向边缘，留出居中标题。顶部逐渐淡出，避免云峰穿过导航。
2. **运动**　`base` 中的大尺度密度场以画布高度的 1.1%/秒向右、0.4%/秒向上推进，叠加有界扰动。`density` 中的四层细节向右、向上分别为 1.4%/秒、0.9%/秒。高频结构逐渐穿过低频云瓣，产生翻涌与消散。调整速度要同时看云峰和边缘。
3. **光影**　只在有云的采样点沿左上方光线额外取两次密度。近处影响细小云瓣，远处控制较大的阴影。取样起点逐帧错开，第一帧完整写入，后续将 24% 新帧与 76% 历史缓冲混合。权重过小会拖影，过大则有颗粒感。
4. **性能**　后台、夜间、画面离开视口以及暂停时停止申请帧。普通桌面预算为 66 万像素、56 步，手机和竖屏为 24 万像素、42 步。连续 8 个绘制间隔超过 55ms 后，本次页面降至 15.8 万像素、30 步。以实际时间推进，单帧计时最多 100ms，避免切回页面时突然快进。

5. **近景**　第二块透明画布只覆盖主体下方 112% 宽、24% 高的区域。与主云层共用同一份体积数据和帧时钟，按局部比例加快近云采样，限制左侧云峰高度，球底附近稍微压暗。普通档最多 5.2 万像素、34 步，降档后最多 1.7 万像素、22 步。两块云画布和按需加载的浮雕各用一个 WebGL 2 上下文，各自独立回退。阵风先抬起书角，再经过约 0.38 秒到达右侧草叶。

### 实验结果

- 云上共读版在本机 Chrome 的 1440 × 900 桌面和 390 × 912 模拟手机视口中，各用 2.5 秒记录到 75 次前景绘制提交。第 95 百分位间隔分别为 33.7ms 和 34.2ms。Chrome 与 WebKit 均验证远近云、书页、预乘透明度、浮雕、金星键盘触发、暂停、主题切换与减少动态效果。Chrome 另测三个上下文分别丢失和恢复，以及禁用 WebGL 的回退。未测试实体手机的耗电与温升。

以下保留加入球底近云前的测量供对照。


- 在 Apple M5 Pro 的 Chrome 上，1440 × 900 桌面和 390 × 844 模拟视口各取 2.2 秒，均记录到 66 次云层绘制提交，约 30 次/秒。两组的第 95 百分位提交间隔约 34.3ms。测量对象为云层画布的绘制调用，不代表 GPU 耗时、屏幕实际呈现帧率或手机续航。
- 在 1280 × 800 的 Chrome SwiftShader 软件渲染环境下，原始预算的间隔约 120–130ms。降档后画布宽从 1078 降到 527，稳定阶段间隔约 33ms。代价是云边稍软，文字、图标和人物不降分辨率。
- 第一版只用一个云层，云底缺乏明暗变化。分出较近的低云层后可以看见前后遮挡。固定抖动在云边留下颗粒，改为逐帧错开采样后减轻。检查了多个时间点，并在 Chrome 与 WebKit 比对云顶和移动端构图。
- [云层回归脚本](../sites/main/scripts/check-clouds.mjs)读取画布验证覆盖范围随时间变化、暂停不变、日夜切换、预乘透明度和减少动态效果。另在 Chrome 检查了禁用 WebGL、上下文丢失与恢复、星球浮雕和纸飞机互动。实体手机仍待检查。

## 素材

首屏、减少动态效果和 WebGL 不可用时，两片远景积云和球底的局部近云共用一张透明的[积云素材](../sites/main/public/assets/cumulus.webp)，由 imagegen 生成，用 cwebp 以质量 84、透明通道质量 85 压缩至约 189 KiB。右侧云团水平翻转并调整大小和位置。

<details>
<summary>积云生成提示词</summary>

A transparent PNG cutout asset of ONE enormous richly dimensional bank of sunlit cumulus clouds, seen straight ahead from high altitude above the clouds. Broad panoramic 2:1 landscape aspect. This is a breathtaking, majestic, towering fluffy cloud mountain filling nearly the entire frame from left to right. The highest puffy billowing peaks are off center at about 32% across from left. Some smaller irregular puffs graduating all the way down to low wispy trailing softly eroded edges on the right. Asymmetrical and with dramatic variation of scale. Many big voluminous billows. Glorious warm-white sunlit tops, pearly white body, softly shaded pale periwinkle and airy pastel blue undersides, subtle warm creamy highlights from upper left. Airy luminous high-key sunny day. Tactile fine brush texture, an exquisite cinematic hand-painted sky in a premium illustrated picture book, detailed, very soft and natural, with soft frayed translucent wispy edges. No outlines. The entire cloud bank is a SINGLE connected cluster isolated and fully visible on real TRANSPARENT BACKGROUND, clean alpha channel all around the silhouette and through wispy edges. Do NOT depict sky, a horizon, water, land, birds, sun rays, sun disk, text, faces, objects or graphics, no background, no glow halo, no dark grey storm clouds. No checkerboard.

</details>

两张云海均使用内置 imagegen 生成。竖版以上述横版为参考，分别经 cwebp 以质量 86 转为 [横版](../sites/main/public/assets/cloud-sea.webp)（约 54 KiB）和[竖版](../sites/main/public/assets/cloud-sea-mobile.webp)（约 39 KiB）。橙色纸飞机与轨迹是首页内嵌 SVG。夜间继续用已有的 `paper-sky.webp`，上方裁去与站标重合的装饰星。

<details>
<summary>横版生成提示词</summary>

Create ONLY a luminous daytime cloudscape BACKGROUND plate for the set of an exquisitely crafted stop-motion miniature film. Wide landscape aspect 16:9. View high up, floating just above a vast sea of gorgeous towering sunlit white cumulus clouds, looking into an open airy clear beautiful cornflower sky blue sky. A sense of freedom, altitude, vastness and wonder. The clouds look like hand sculpted paper clay and fine teased wool batting, softly rounded irregular three-dimensional puffs in different sizes, rich subtle tactile grain, diffuse soft shadows in periwinkle and pale sky blue, warm ivory on the sunlit upper rims, beautiful realistic bounced light from the upper left. Soft atmospheric perspective, some layered small distant streaky cumulus tufts and banks, a cinematic sense of depth. The sky has a very subtle fine paper texture and gradients smoothly from a medium rich clear azure sky blue at top to pastel blue towards horizon. Not teal.
Composition is essential. The majority of the image is restful pure blue sky. Keep the entire central upper 65% of the image clear open BLUE, especially the center-right and center-left, to put a figurine and typography there later. Frame just the BOTTOM and outer edges with clouds. A huge cropped close cloud billowing in from bottom left rising to 52% height at the far left edge, small lower shoulders gently dipping into an open valley of sky in the middle, and a tall billowing cloud bank at the far right-hand edge. The bottom 25% is a carpet of soft creamy billows receding to infinity. Just two or three tiny isolated wispy puffs higher up at edges. Asymmetrical, graceful composition, subtle and poetic. Full bleed, no border. Only blue sky and white clouds, no objects, NO characters, no stars, NO sun disk, no birds, no balloons, no plane, no planets, no land, no water, no text, no graphic design. No plastic, no vector shapes, no swirly shapes.

</details>

<details>
<summary>竖版生成提示词</summary>

Create a tall PORTRAIT 9:16 mobile background plate of a clear open blue sky above sunlit white clouds, matching the material and palette of the supplied wide cloudscape. Sky and clouds ONLY. Preserve big open breathing room: upper 62% is empty sky right to the edges. Blue sky is a soft luminous azure blue, subtle matte paper grain. In the lower left and right edges have two sculptural rolling ivory cumulus cloud banks like the reference, rising a little higher on the left than the right, opening into a carpet of distant smaller clouds near the BOTTOM 20%. Tactile, puffy, cotton-wool and paper clay miniature sets, beautifully detailed, elegant shadows in muted periwinkle blue. The clouds should concentrate at the bottom and the sides of the bottom third. We will place something in the clear blue center later. One tiny horizontal wisp extreme right at 36% from top. No other subjects, no land, no water, no sun disk, no plane, no birds, no text anywhere. Full-bleed, beautiful vertical composition.

</details>

## 早期云海版本验证记录


- Chrome 与 WebKit 各检查 22 组视口（宽 320 至 2560px），覆盖主标题分行、作品名称与简介、插画边界、导航、主题记忆、键盘飞行、减少动态效果、作品地址和画海来源透传。
- Chrome 另测鼠标移入后停帧、飞行中关闭动效、无 WebGL、上下文丢失与恢复、模拟触屏点按。手机和平板为浏览器模拟，未使用实体设备。
- 主站运行 `npm run build:scene`、`npm run check` 和 `node scripts/check-analytics.mjs`。统计测试拦截上报请求。
