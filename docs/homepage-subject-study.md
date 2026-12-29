# FErecord 首页主体研究 · 云上共读

2026-12-29　从美术提案到本地实现。初稿和对比页保留供查阅。最新版见[云端首页](homepage-clouds.md)。

[打开昼夜对比页](assets/homepage-subject/index.html) · [透明主体稿](assets/homepage-subject/hero.webp) · [手机构图](assets/homepage-subject/mc.webp)

![云端提案](assets/homepage-subject/dc.webp)

## 哪一处最值得改

原图的少年和 Tibi 已有辨识度。最突兀的是靴子以下那一大块球面。背景的云受左上方的光，暗部偏蓝。球面从草沿到球底都是黄褐色，凹坑的阴影比远云更抢眼。云再怎么流动也穿不过球底那条完整的弧线，像两张画叠在一起。

在本地首页固定同一帧远云、同一套文字和作品入口，分别改变主体与前景。日间每种尺寸各用一组固定帧，夜间另做光色对照。

| 日间对比 | 观察 |
| --- | --- |
| [原稿](assets/homepage-subject/da.webp) | 星球完整，童话感强。两颗小卫星、金星和画框在人物周围争夺注意力。 |
| [只加前景云](assets/homepage-subject/df.webp) | 云边打断球底轮廓，能读出前后。暖色球底和蓝色云影之间的反差仍在。 |
| [只换主体](assets/homepage-subject/db.webp) | 共读关系更清楚，球底有蓝色反光。完整的下沿仍然显得悬空。 |
| [完整提案](assets/homepage-subject/dc.webp) | 保留大半圈弧线，少量近云擦过右下侧。靴尖、画框和草坡都能看清。 |

## 角色和光线怎么定

- **共读。** 从[原画 v2](homepage-2026-11-17.md)出发，用 imagegen 探索新的姿态。少年低头，藏狐靠近，视线落在翘起的书页。保留花衬衣、卷脚长裤、厚袜、棕色系带靴、粉花发卡、微型海景画和蓝花。缩小画架，去掉两颗卫星，把金星独立出来，保留与纸飞机的呼应。
- **比例。** 新稿里人物占比偏大，尤其在手机上，星球容易变成座椅。下一稿把人物和书相对球体缩小约 8%，留出草坡。对照原版校准少年脸形和 Tibi 的宽方脸、灰色脸缘与半垂眼。这个比例是下一次试稿的起点。
- **材质。** 让纸黏土纤维留在近看的头发、衣料和书页上。星球只保留少量浅坑和大折面。暖日光落在头发和草坡，球体下沿接收天空和云层反光。靴底投在球面上的阴影要比球底投在云上的阴影更实。
- **夜读。** [原版星空](assets/homepage-subject/dn.webp)仍有白天的受光关系。[夜读稿](assets/homepage-subject/ds.webp)把暖色限制在金星、书页和脸部，头发边缘接一线冷光，球面收进靛蓝。此处用局部渐变模拟光色，最终要单独处理书页、手和下颌受光。

![夜读提案](assets/homepage-subject/ds.webp)

## 调研对设计的影响

| 参考 | 用在这里的判断 |
| --- | --- |
| Disney Animation [Layout](https://disneyanimation.com/process/layout/) 和 [Look Development](https://disneyanimation.com/process/look-development/) | 从镜头里的动作关系决定轮廓，再决定哪些表面需要细节。缩小到手机宽度，先看见两张脸和一本书。 |
| [Pixar 的 Luca 美术介绍](https://www.pixar.com/luca) | 借鉴手作材质与简化形体的取舍。允许球面有手捏的不规则感，降低遍布全图的高频纹理。 |
| Disney Animation [Lighting](https://disneyanimation.com/process/lighting/) 和 [Set Extension](https://disneyanimation.com/process/set-extension/) | 由环境决定光色和空间衔接。白天靠反光与局部遮挡连接云海，夜里用读书的暖光确定焦点。 |
| [Three.js HemisphereLight](https://threejs.org/docs/pages/HemisphereLight.html) 和 [Blender 渲染通道](https://docs.blender.org/manual/en/latest/render/layers/passes.html) | 上下环境色、表面朝向与深度是不同的信息。现有浮雕的自定义着色器直接读原画颜色，单独给场景加灯不会改变受光。 |

## 初稿提出的实现方向

1. 先定角色比例和轮廓，为同一姿态出日、夜两套受光图，分别校准现有浮雕的轮廓与金星热区。不要直接把方形新稿拉伸到旧图的横向网格上。
2. 本次对比用现有体积云算法另取一小片近云做静帧。正式动效建议共用云的风场与时间，在星球下方局部合成近层，避免重复绘制整片天空。给靴尖留出安全区，近云只在球体底部约一成高度内掠过。用柔和的局部阴影表达云和星球之间的距离。
3. 云持续变化，草叶、书角只在同向阵风里轻动。保留小幅视差，头和身体不循环摇摆。先观察一整段风吹过时的遮挡，再测暂停、减少动态效果、昼夜切换和弱设备性能。

对比页是 Chrome 的桌面和手机视口静帧，手机为 390 × 912 CSS 像素。

## 本地实现与取舍

以首稿为参考，用 imagegen 给小星球增加宽度，留出更宽的草坡，露出更多靴子下方的球面。在方形构图里保留两张脸和共读姿态。角色相对缩小是视觉目标，实际通过加宽球面完成。采用[第二稿](../sites/main/public/assets/reading.webp)，原图 1254 × 1254，用 cwebp 质量 86、透明通道质量 90 转码，约 226 KiB。

参考 [Three.js ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) 的自定义着色方式，昼夜共用一张纹理。静态首屏用透明遮罩内的渐变，鼠标移入后在浮雕片元中按书页和脸的位置计算暖光与冷色环境光，顶点法线提供转动时的受光变化。这样不必下载第二张主体图，切换时也能保持五官和手指对齐。照明是美术近似，贴图原有阴影和反光仍然保留。

主站中的近云实时绘制，右侧云峰略高，靴尖下方用平滑的透明度上限保护。前景单独绘制在球底附近，避免读取远景画布像素。书角和两片草叶是新增的 SVG 曲线，沿同一时钟先后弯起，人物不循环晃动。静态回退保留原图里的书页、草叶和另加的薄云。测试数据和运行限制见[云端首页](homepage-clouds.md#实验结果)。
