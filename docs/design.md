# ferecord 多产品站点设计

## 目标与范围

ferecord 的含义是「前端记录」（front-end + record）。主站与博客用大写 `F` 和左右镜像的 `E` 构成方形标志。两边的中横更短，`Ǝ` 的底横向内延伸。外角和横笔末端采用不同大小的圆角，顶部与中部的留白宽度各异。页头使用 32px 画布，浅色用墨蓝，深色用雾蓝。主站的 `FErecord` 站名用 16px 的 Nunito，博客保留 14px 的无衬线站名，附「随笔」。

两站各自保存相同的 SVG 图标，用于页头和浏览器标签页。完整字标可用于需要展示全名的场合。[连字图标 SVG](../sites/main/public/assets/favicon.svg) · [完整字标 SVG](../sites/main/public/assets/ferecord-wordmark.svg) · [早期「代码手记」设计记录](logo-2026-11-17.md)

调研参考 MIT Media Lab 用共同网格构造紧凑字母标志，以及 Saks Fifth Avenue 将字母笔势纳入方形的办法。根据页头辨识度的反馈，分开两边的笔画，在图标旁补充可直接阅读的站名。[Pentagram：MIT Media Lab](https://www.pentagram.com/work/mit-media-lab) · [Pentagram：Saks Fifth Avenue](https://www.pentagram.com/work/saks-fifth-avenue)

主要面向中国大陆用户，使用已有腾讯云备案域名和 EdgeOne Makers，低成本展示多个产品。主站以独立创作者的作品墙呈现 Tibi、画海与 MoveBits，产品介绍依据各产品当前源码和文档维护。

独立产品站点使用子域名，例如 `product-a.ferecord.com`；主站内的探索页面可以使用二级路径。主域名为 `ferecord.com`，正式入口使用 `https://www.ferecord.com`，裸域名通过 EdgeOne Makers 301 转发至该入口。

## 架构决策

使用一个 GitHub 仓库 `ferecord`，站点目录统一放在 `sites/` 下。每个目录对应一个 Makers 项目，项目分别绑定域名。

```text
GitHub: ferecord / main
  ├─ sites/main            → Makers: ferecord                 → www.ferecord.com
  ├─ sites/blog            → Makers: ferecord-blog            → blog.ferecord.com
  ├─ sites/tibi            → Makers: ferecord-tibi            → tibi.ferecord.com
  └─ sites/product-example → Makers: ferecord-product-example → 产品子域名示例
```

多个域名仅绑定同一个静态项目，会展示同一份页面；因此这里通过独立项目选择不同的站点目录，不添加按 Host 分流的后端。

主站和产品示例发布自身 `public/`；博客发布 Astro 构建生成的 `dist/`。设计文档、Git 文件、草稿和部署配置不作为公开资源发布。站点资源不得依赖另一个站点目录中的文件，因为每个项目的发布范围独立。

## 技术选择

- 主站使用原生 HTML/CSS/JavaScript，并渐进加载 Three.js 动态背景。产品示例使用原生 HTML/CSS，博客使用 Astro 和 Astro Theme Pure 的博客版式。各站点均静态发布。
- 每个站点的 `edgeone.json` 记录 `installCommand`、`buildCommand` 和 `outputDirectory`。
- 主站和产品示例安装和构建命令均为 `true`，直接发布 `public/`；博客安装依赖后构建 HTML 与本地搜索索引，发布 `dist/`。
- Git 生产分支为 `main`，由 Makers 的 Git 集成执行部署，不另建 GitHub Actions 部署流程。
- 初始占位页设置 `noindex`，避免示例内容进入搜索引擎；真实内容就绪后移除。

未来产品确实需要组件或交互时，可单独升级该站点的技术栈，不要求其他站点一起迁移。

## 站点清单

| 目录 | 用途 | 真实域名 | Makers 接入状态 |
| --- | --- | --- | --- |
| `sites/main` | ferecord 主站 | `www.ferecord.com` | 已接入，实际配置与验证状态见部署说明 |
| `sites/blog` | 中文博客 | `blog.ferecord.com` | 已部署并绑定域名、HTTPS，验证状态见部署说明 |
| `sites/tibi` | Tibi 提比产品介绍 | `tibi.ferecord.com` | 代码已就绪；Makers 项目与 DNS 待创建（见部署说明） |
| `sites/product-example` | 产品站点示例 | 待提供 | 未接入 |

主站用三张可点击的作品卡链接到 Tibi、画海和 MoveBits。博客保留独立导航入口。

## 主站作品墙（2026-12-28）

首页主题为“把好奇心，做成小世界”。采用暖白底、黑体标题、细轨道和少量星点，以一张原创纸黏土质感的小星球插画串起阅读、艺术和运动三件作品。作品卡摘要沿用系统无衬线字体。人物为短前刺、神态阳光并有轻微训练线条的年轻人，穿花衬衣、卷脚棕色长裤、厚袜与棕色系带靴。用户已否定短裤与凉拖方案，恢复此前穿搭。身旁是 Tibi 藏狐：方脸、半垂眼、奶油色脸颊，佩戴与新版应用图标一致的粉色格桑花发卡。Tibi 卡片使用产品仓库当前的蓝紫渐变应用图标。角色保留已选定的透明 WebP；环境采用 Three.js 实时渲染，云团由 Blender 制作并导出 GLB。

主站和博客共用「暖白与墨蓝」配色。浅色采用暖白页面（`#F7F5F1`）、米白卡片（`#FFFDF9`）、暖黑正文（`#23201D`），用墨蓝（`#384C77`）标记品牌图标、当前导航和关键链接。深色采用暖炭底（`#1F1B18`）、暖白正文及雾蓝（`#BAC9F3`）。作品插画、产品题图和独立产品站使用各自的颜色。

首页只保留一句主标题。页头将「作品」和「随笔」放在右侧，移除英文小标题、重复的创作短句和手记区。每张作品卡用应用图标、产品名、一句用途说明和箭头引导访问，截图、平台与功能细节留给各产品官网。产品名按「英文 中文」排列，英文用 22–24px，中文用 17px。MoveBits 只显示英文名。说明和导航用 16px，页脚用 14px。

主标题与产品中文名用 [Noto Sans SC](https://fonts.google.com/specimen/Noto+Sans+SC)。主标题保持单色，「把好奇心」用 360 字重，「做成小世界」用 610 字重。站名与英文产品名用 [Nunito](https://fonts.google.com/specimen/Nunito) 750 字重。导航、简介和页脚保留系统字体。两份可变字体通过 Google Fonts 的 `text` 参数按需取字，以 WOFF2 格式随主站发布，合计约 11 KB。站名、标题或产品名增加新字符时需更新对应子集。授权见 [SIL OFL 1.1](../sites/main/public/assets/THIRD-PARTY-LICENSES.txt)。

桌面端将 Tibi 和画海放在星球两侧，MoveBits 居中放在下方。761–980px 宽的屏幕在星球下方并排展示三张卡，手机按「插画 → Tibi → 画海 → MoveBits」排列，使用不漂浮的横向短卡。卡片保持水平，整张可点击，悬停和键盘聚焦时阴影加深、箭头前移。保留键盘焦点、星星点亮反馈和减少动态效果支持。

- **Tibi 提比**：「读英文，随手查词」，进入 `https://tibi.ferecord.com`。
- **Artclue 画海**：「跟着名画读艺术史」，卡片直达 `https://artclue.ferecord.com/`。网站与 iOS 内容权益不同，首页不展示购买入口。
- **MoveBits**：「跟水獭动一分钟」。主站作品卡直接打开 [MoveBits 官网](https://movebits.ferecord.com/)，访客可以在线试练或下载 Mac 版。[主站备用页](https://www.ferecord.com/movebits/) 仅用于独立域名访问异常时，仍可单独使用。主站使用本地水獭图标，不预载游戏和视频。
- **随笔**：保留 `https://blog.ferecord.com`，作为顶部导航入口。

页脚保留版权、深色模式、暂停漂浮及三个联系方式，包括 [X @Tumars](https://x.com/Tumars)、[邮箱 menghui9898@hotmail.com](mailto:menghui9898@hotmail.com) 和 [GitHub tumars](https://github.com/tumars)。X 与邮箱来自画海已有公开隐私政策，GitHub 来自现有产品仓库与博客作者信息。社交链接新窗口打开，邮箱使用 `mailto:`；三个入口可键盘访问，手机自动换行并保留至少 44px 高的触控区域，支持明暗配色。

HTML、CSS 和原生 JavaScript 分文件维护；所有首页资源独立存放于 `sites/main/public/assets/`，不跨站点读取产品文件。主站继续直接发布自己的 `public/`，不改变域名和部署方式。真实备案号仍待提供，保留 `noindex` 与页脚注释占位。

### MoveBits 作品页

首屏用「跟着节拍 / 动一分钟」和水獭近景介绍节拍跟练。首页、帮助和隐私页共用倾斜的 MoveBits 字标、橙色声波、深蓝文字和浅蓝至暖沙色的背景。圆弧沿水獭外沿匀速移动，文字和镜头保持稳定。入场播放练习记录中的 `play/coach/wave.mp4`，随后循环待机，点击水獭可重播。离开视口、切到后台或播放短片时暂停。开启减少动态效果后默认静止。

首页、帮助和隐私页的一级标题用[得意黑 2.0.1](https://github.com/atelier-anchor/smiley-sans/releases/tag/v2.0.1)，MoveBits 字标和播放时长用 [Exo 2 ExtraBold Italic](https://github.com/google/fonts/tree/main/ofl/exo2)（字重 800）。字形自带前倾角度。按钮和长文保留系统字体，试练内沿用 App 的资源圆体。

两份字体采用 SIL OFL 1.1。用 FontTools 裁出标题汉字、字标、数字和冒号，分别改名为 MoveBits Display 和 MoveBits Tempo。网页预载同站 `fonts/display.woff2` 和 `fonts/tempo.woff2`，共 7,080 字节，许可原文与字体同目录。改标题或字标时检查字库覆盖范围，替换字体文件时更新引用以避开缓存。

首屏保留「在线试练」和播放键，播放键旁只显示时长。帮助、全屏试练和下载采用带辅助说明的图标，Mac 安装包、系统要求和 iPhone 版状态放进下载菜单。帮助与隐私政策仍可由页脚直接访问。帮助页的五个常见问题按需展开，安全提示、联系方式和隐私正文始终可见。

大屏点击试练后在右侧原位展开，支持收起或从右上角进入全屏。手机点「在线试练」直达全屏，下滑也可在页内跟练。试练地址 `play/#turn` 默认选择扭头，页面 SVG 使用独立 ID 避免误滚动。动作和播放逻辑初始化后才允许开始。

五项动作各自默认随机播放 13 首中的一首，同一动作连续两局不重复。可以在设置中单独固定曲目。试听跳过四拍准备，从主题开始播放约 9 秒，不改变选曲。正式练习保留四拍准备。扭头与侧头共用左右提示音，另三项各用一套，共 52 条音轨。仅在试听或开始时请求所选音轨。

点击播放键时，竖屏窄窗口和横握的小屏触控设备加载《动一分钟》竖版，其余窗口加载横版。两版都是 26.67 秒，按钮显示 00:27。短片展示五项动作入口、13 首选曲、iPhone 侧头摘星和 Mac 定时提醒。两者都不在首屏预载，旋转设备不切换播放源。竖版关闭键靠左，避开音量控件。播放时暂停试练，关闭后由用户手动继续。网页记录仅保留在当前页面，不接入访问统计。系统通知和耳机方向识别由原生应用提供。

### 动态环境与交互

环境包含真实 3D 书本、画框、云团、小行星、星轨与可点亮的星星；人物与藏狐仍是一体插画，不承诺独立的眨眼、转头或翻书动作。鼠标移动时，环境与主插画产生轻微的分层视差。悬停或键盘聚焦 Tibi 卡片会让书本与对应星轨回应，画海卡片对应画框与艺术星轨。卡片内容与链接保持原生 HTML。

默认浅色模式，可在页脚切换深色模式。暂停漂浮会同步停止 CSS 动画与 Three.js 连续渲染。页面隐藏或场景离开视口时停帧；手机限制渲染分辨率并以约 30fps 为目标，不绑定拖拽、陀螺仪或滚轮控制。首次已开启系统减少动态效果时不加载 3D 模块，保留静态插画与可用链接；初始化失败、WebGL 上下文丢失时恢复静态背景。

Three.js 固定为 0.187.0，背景源文件位于 `sites/main/src/universe-scene.js`，打包产物提交到本站 `public/assets/`。Blender 云团源脚本位于 `sites/main/scripts/create-cloud.py`。普通部署只发布已有静态文件；修改场景源码后须运行 `npm ci && npm run build:scene && npm run check` 并提交对应产物。调研、制作与验证细节见 [动态首页方案](homepage-3d-2026-11-17.md)。

素材来源、生成提示词与验证记录见 [首页作品墙设计记录](homepage-2026-11-17.md)。

## 产品与域名维护

画海官网由独立 EdgeOne 项目提供，域名为 `https://artclue.ferecord.com/`。主站作品卡直达官网。主站中间件将旧的 `/art-history-atlas` 入口和子路径永久重定向至官网，保留查询参数中的语言和访问来源。源码维护在 `tumars/art-history-atlas`，网站产物同步到本仓库的 `sites/artclue/public/`，由官网独立发布。`source-version.txt` 标记对应的源码版本。具体操作见部署说明。

ChatGPT 搜索有时链接到 ferecord 首页。通过带 `utm_source=chatgpt.com` 的首页进入时，画海作品卡把这个固定值传给官网。首页静态链接仍指向官网的规范地址，页面访问统计仍以访客同意为前提。

已撤下的日、法文画海博客文章各留一条临时跳转。`/posts/artclue-ja/` 和 `/posts/artclue-fr/` 跳到对应语言的官网首页，保留外部推荐链接的查询参数。文章仍从博客内容集合移除。

Tibi 产品页按「产品价值与真实界面 → 六步功能 → 应用截图 → 隐私 → 下载」组织，吉祥物仅作装饰配图，不设介绍文案/专区。保留品牌 Logo，静态 WebP 点缀截图说明、功能、隐私和下载区域，产品 UI 截图仍是主要展示依据。截图统一采用应用字体，并明确区分应用示例数据和界面原型；细节与素材采集方法见 [Tibi 设计约定](../sites/tibi/design.md)。2026-11-16 下载入口改为 `dl.ferecord.com` 的腾讯云 COS 固定下载名，云端安装包已完成公开下载与校验。站点部署目录与域名映射不变。

注册商及权威 DNS 已于 2026-11-10 从 GoDaddy 转至腾讯云 DNSPod。主站 `edgeone.json` 配置非 www 域名到 www 的 301，已接替 GoDaddy 裸域名转发。每个产品子域名使用对应 Makers 项目分配的 CNAME，不能复用主站的 CNAME 目标。主站与裸域名转发的具体记录、HTTPS 状态及历史恢复信息维护在 `docs/deployment.md`。

## 发布与维护

### Artclue 德语内容入口（2026-11-27）

`sites/artclue/public/de/` 托管 Artclue 源码仓库 `public/de/` 的静态德语目录、三篇艺术探索内容及可打印体验页；复用本站已有作品图片，并将独立地址加入本站 sitemap。没有新增运行时、统计或域名。此批次仅增量同步这些静态文件，不替换应用构建资源；主应用 `source-version.txt` 保留对应构建版本，静态内容更新由本仓库提交记录追踪。

### 访问与使用分析

主站、博客与 Tibi 官网接入 Mixpanel，可选访问统计在主动允许后才启用，提供可再次关闭的入口；关闭自动点击采集、页面文本采集与会话回放。每个站点随自身发布独立的 SDK bundle，不跨站读取脚本。事件、隐私边界、环境隔离及验证状态见 [分析方案](analytics-design.md)。画海与 Tibi 应用的使用统计分别在各自源码仓库维护。

### 博客决策

用户选择 Astro Theme Pure + Noto Sans SC。首页直接呈现文章列表，桌面右栏提供标签，手机端把标签放在列表下方。`/posts/` 使用同一版式，按页提供完整列表。

博客沿用主站的明暗配色。文章卡片和搜索框使用独立的底色，当前导航仅通过文字或图标颜色标识。导航、链接和搜索关键词使用相应主题的强调色。配色变量维护在博客自己的 `src/styles/theme.css`。

文章页采用 Pure 的「可选封面 → 日期、标题和摘要 → 正文」布局。长文在桌面显示右侧目录，手机端在摘要下提供折叠目录。封面由文章通过 `heroImage` 选用，图注保留在封面下方；正文图片沿用原有放大交互。全站使用自托管的 Noto Sans SC 可变字体，按字符范围加载 WOFF2 子集，支持明暗主题。

博客名称为 `FErecord · Blog`，作者 `tumars`。在已有 Astro 7.4.4 博客中移植 Pure 的列表、文章封面与目录，保留中文导航、归档、Pagefind 搜索、RSS、站点地图和关于页面。文章继续存为 Markdown/MDX，发布路径仍按文件名生成 `/posts/…/`。日期时区为 `Asia/Shanghai`。

依赖由 npm 锁文件固定。Makers 使用 Node.js 24.18.0 构建并发布 `dist/`。主题、原始站点代码与字体的许可证见 [上游来源](../sites/blog/UPSTREAM.md)。升级时验证构建、中文搜索、草稿排除和 RSS。

开发模式允许查看草稿，正式构建统一排除草稿与未来文章。搜索索引仅在构建时生成；未来文章到达发布日期后仍需触发构建，不承诺后台定时发布。

### 多站点发布

每个项目可独立配置、重新部署和回滚。但同一个仓库的提交可能触发多个关联项目构建，初始化不承诺只构建变更目录；是否配置构建忽略规则，待实际需要时确认 Makers 能力后再增加。

2026-11-02 实测限制：Makers 生产环境自动部署锁定开启，关联分支固定；重新关联现有仓库也未提供生产分支选择。因此未启用“Actions 按目录调用部署钩子”方案，否则会与原 Git 自动部署重复触发。继续使用 main 自动部署。图谱源码仓库增加 push 路径过滤，纯开发文档变更不再构建同步；本仓库仍未实现按站点隔离触发。后续需先验证独立发布仓库或 CLI 上传的能力及计费，再决定迁移。

新增产品时复制现有示例，维护自己的公开文件，并更新站点清单。涉及结构、域名或部署行为的变更，必须同步修改本文和部署说明。
