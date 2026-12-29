---
title: "给爱逛博物馆的人：我做了一款看画应用「画海 · Artclue」"
description: "一次意大利旅行后，我做了西方艺术史应用画海（Artclue），把作品细看、平行年表、画家关系、博物馆导览和名画视频串在一起。"
pubDatetime: 2026-12-02T15:16:00+08:00
modDatetime: 2026-12-23T17:35:00+08:00
draft: false
hideEditPost: true
ogImage: ./assets/artclue-zh/cover.jpg
heroImage:
  src: ./assets/artclue-zh/cover.jpg
  alt: 手持画海的手机，暖金色的画作悬浮在深蓝夜空中
  caption: 题图由 ImageGen 生成，手机画面为示意。
tags:
  - 画海
  - Artclue
  - 独立开发
---

<strong>画海（英文名 Artclue）</strong>是我独立开发的一款西方艺术史图鉴，有网页版，也有 iPhone App，支持中文、英语、日语在内的 9 种语言。

做它的起点是国庆去了一趟意大利。意大利很像欧洲的西安，一路走下来，教堂、广场和美术馆里的作品琳琅满目，从古罗马、文艺复兴、巴洛克一直看到现代艺术。

**深感艺术是人类对世界和自我认知的表达。**

回来后，我把这段时间整理的资料做成了画海，目前收录了 420 多件作品、18 个时期、67 位画家，以及全球 68 座城市的 158 座博物馆。英文名 **Artclue** 取自 Art + Clue（线索），希望它能帮我们在看一幅画时多找到一点线索，理解**它为什么会在那个时代，以那样的面貌出现**。

> 体验入口：[iPhone 版（App Store）](https://apps.apple.com/cn/app/id6832430652) · [网页版（免登录免费看）](https://artclue.ferecord.com/?lang=zh-Hans)

<figure style="margin: 1.75rem auto; max-width: 340px; text-align: center;">
  <video
    controls
    playsinline
    preload="metadata"
    poster="https://img.ferecord.com/videos/promo/artclue-starry-night-zh-v6-poster.jpg"
    style="width: 100%; aspect-ratio: 9 / 16; border-radius: 12px; display: block; margin: 0 auto; background: #0b1220;"
  >
    <source src="https://img.ferecord.com/videos/promo/artclue-starry-night-zh-v6.mp4" type="video/mp4" />
  </video>
  <figcaption style="margin-top: 0.5rem; font-size: 0.875rem;">1 分钟快速看一遍画海（静音也能看懂）</figcaption>
</figure>

## 画海漫游与作品细看

打开画海是一面可以随便拖动的画廊墙。灵感来自漂浮的孔明灯，每幅作品错落悬在背景上，拖动时有柔和的视差层次。没有固定的浏览顺序，可以随手划着偶遇，也可以按时期筛选或直接搜索。

| 首页「画海」 | 作品详情 | 细看 | 画有多大 |
| :---: | :---: | :---: | :---: |
| ![画海首页的悬浮画廊](./assets/artclue-zh/01-gallery.jpg) | ![莫奈《干草堆（系列）》作品详情](./assets/artclue-zh/02-work.jpg) | ![画海细看界面放大并打亮画作局部](./assets/artclue-zh/03-close-looking.jpg) | ![作品尺寸与人物身高的比例对照](./assets/artclue-zh/04-scale.jpg) |

点开一幅画，除了作者、流派和馆藏信息，还做了两个方便看画的小功能。

「细看」会压暗画面、打亮局部，一步步指出值得留意的细节，比如看《蒙娜丽莎》时很容易错过的左右一高一低的背景风景。「画有多大」把原作和 1.7 米高的人影摆在同一面墙上，在画册和手机里所有画都差不多大，摆在人旁边才能直观感受到 77 × 53 厘米的真实尺度。

## 艺术年表、图解与导读

光看单幅画容易零散，在「导览」里可以顺着时间和脉络来逛。

「年表」把欧洲历史、大事、流派和作品排在几条平行轨道上，左右拖动年份就能看到同一时刻发生了什么，还能叠加上中国朝代或日本时代一起对照。比如达·芬奇画《蒙娜丽莎》时，中国正值明代，沈周和唐寅也在同一时期作画；1874 年第一届印象派画展举办时，中国已是清代晚期。分开记过的历史，一下子落到了同一条时间线上。

| 年表 | 作品分类 | 时期页 | 导读与视频 |
| :---: | :---: | :---: | :---: |
| ![并列展示艺术流派、代表作与历史事件的年表](./assets/artclue-zh/07-timeline.jpg) | ![按艺术时期浏览作品](./assets/artclue-zh/13-works-browse.jpg) | ![艺术时期的背景和关联内容](./assets/artclue-zh/14-period-hall.jpg) | ![导读页中的名画拆解视频与图文切换](./assets/artclue-zh/06-guide.jpg) |

点进 18 个具体时期，能看到时代背景、关键词，还有 17 个可以动手操作的图解，用来直观理解透视、光影和构图。「导读」把几幅相关的画编成短篇，会先抛个小问题，让你自己盯着画面找线索，再顺着讲解往下看。

## 人物时光、关系图与视频讲解

「人物」页主要用来看画背后的人。

「时光」把 67 位画家的生卒年份排成一根根横条，拖到某一年，就能一眼看清谁和谁是同代人，那一年他们各自多大。「关系」以一位画家为中心展开图谱，用连线区分师承、影响、对手、赞助和相遇，点一下头像就能顺着人际网一路逛下去。点进人物详情，也能继续看生平、代表作和评价。

| 时光 | 关系 | 名录 | 人物详情 |
| :---: | :---: | :---: | :---: |
| ![在人物时光轴上查看画家年龄与生卒](./assets/artclue-zh/11-people-time.jpg) | ![画家之间影响与相遇的关系图谱](./assets/artclue-zh/08-relationships.jpg) | ![按艺术时期浏览人物名录](./assets/artclue-zh/15-people-list.jpg) | ![画家的生平及收录作品](./assets/artclue-zh/12-person-detail.jpg) |

最近我也在同步制作几期名画拆解视频，包括《呐喊》《宫娥》《阿尔诺芬尼夫妇像》《夜巡》和《秋千》。现在这些视频已经放进了 App 的「导览 → 导读 → 视频」里，也和对应的作品页互相串联，看完视频可以直接回到原画放大看细节。

## 博物馆导览与艺术足迹

如果打算去现场看原作，可以打开「导览 → 去哪看」。

地图按 68 座城市标出了收录的作品数量，点进巴黎、佛罗伦萨、伦敦或纽约，就能看到卢浮宫、奥赛、乌菲齐、纽约现代艺术博物馆等场馆里藏着哪些代表作。馆页里按必看、年代和流派排好了馆藏，也能一键切进单馆的「画海」模式把作品逛一遍，同时附了官网和地图，进馆前做功课很省事。

| 去哪看 | 城市页 | 博物馆馆页 | 艺术足迹 |
| :---: | :---: | :---: | :---: |
| ![按热门场馆与地图查看去哪看画](./assets/artclue-zh/16-where-overview.jpg) | ![查看城市收录的博物馆与作品](./assets/artclue-zh/09-where-to-see.jpg) | ![博物馆馆藏按年代和流派整理](./assets/artclue-zh/05-museum.jpg) | ![点亮去过的博物馆生成艺术足迹](./assets/artclue-zh/10-footprint.jpg) |

平时收藏的画可以在「我的」里按地点翻出来，逛完展也能在地图上点亮去过的馆，生成「艺术足迹」卡片分享。

## 桌面小组件与分享卡片

除了打开 App 逛画，画海也做了两款 iOS 小组件，可以把画挂在桌面、锁屏或待机界面上。「今日一画」像一张每日展签，点一下就能进 App 细看；「我的画墙」可以自选画源、展陈样式和换画频率，点右上角随时换幅新画。

| 桌面小组件 | 我的画墙设置 | 分享卡片编辑 | 分享海报 |
| :---: | :---: | :---: | :---: |
| ![iOS 桌面上的今日一画与我的画墙小组件](./assets/artclue-zh/17-home-widgets.jpg) | ![自定义我的画墙画源与展陈样式](./assets/artclue-zh/18-widget-settings.jpg) | ![选择画幅与配色编辑分享卡片](./assets/artclue-zh/19-share-studio.jpg) | ![生成的画海作品分享海报](./assets/artclue-zh/20-share-poster.jpg) |

作品、细看、人物、导读和博物馆这些页面，都支持一键生成分享卡片。除了昼馆和夜场，「画韵」配色会直接从画作里取色，搭配海报、快拍、方卡几种画幅，存图或发给朋友都很顺手。

电脑浏览器打开网页版时，也有专门的宽屏布局，展开年表和画家关系图会更舒服。

## 下载与体验

网页版免注册、无广告、打开即可免费浏览；iPhone 版免费下载并支持离线查阅，内含可选的一次性买断（非订阅）。

- [iPhone 版（App Store）](https://apps.apple.com/cn/app/id6832430652)
- [网页版（artclue.ferecord.com）](https://artclue.ferecord.com/?lang=zh-Hans)
- 名画拆解视频：[B 站合集](https://space.bilibili.com/1703868/lists/5205400?type=series) · [抖音](https://www.douyin.com/user/MS4wLjABAAAAKhw3mz-DXnauje8AJ87gqTV5kKpanTedvPJS6euziNE1uwdOBTbMLAfNXLYW_cJ8) · 微信视频号「Tumars的视频」 · [YouTube 英文](https://www.youtube.com/@ArtClueApp) · [YouTube 日文](https://www.youtube.com/@ArtClueJP) · [TikTok](https://www.tiktok.com/@tumarszh)
