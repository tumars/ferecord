# ferecord

产品介绍网站仓库：一个 Git 仓库管理多个站点，每个站点使用独立的 EdgeOne Makers 项目和域名。

当前包含主站作品墙、博客和 Tibi、Artclue 产品站。主站用纸黏土星球、云海与星空和交互式作品列表介绍 Tibi 提比、Artclue 画海和 MoveBits。 [主站](https://www.ferecord.com/) · [博客](https://blog.ferecord.com/) · [Tibi](https://tibi.ferecord.com/)

[Artclue（画海，亦称 Huahai）](https://artclue.ferecord.com/) 是一部交互式西方艺术史图谱，按作品、人物、时代和馆藏地点组织内容，提供英文自学和看展导读。网站源码独立维护，发布目录为 `sites/artclue/public/`。 [官网导读](https://artclue.ferecord.com/guides/) · [部署说明](docs/deployment.md#artclue-官网)

## 目录

```text
sites/
  artclue/               # Artclue 官网，独立发布
    edgeone.json
    public/              # 图谱和导读构建产物
  blog/                  # FErecord · Blog，Astro + AstroPaper
    src/content/posts/   # Markdown/MDX 文章
    public/              # 图片、图标等公开静态资源
    edgeone.json
  main/                  # ferecord 主站
    edgeone.json
    public/              # 首页、CSS、交互脚本和本站图片
  tibi/                  # Tibi 缇比产品介绍
    edgeone.json
    public/index.html
  product-example/       # 产品站点示例，新增产品时复制
    edgeone.json
    public/index.html
docs/
  design.md              # 设计决策与站点约定
  deployment.md          # Makers 接入、域名绑定与上线步骤
```

## 本地预览

主站采用原生 HTML/CSS/JavaScript，白天用 Three.js 和 WebGL 2 渲染体积云，夜间展示纸雕星空，鼠标进入星球后按需创建浮雕。仓库保留可直接发布的打包产物，普通预览不需要安装依赖。首页使用站点根路径加载独立资源，请通过本地 HTTP 服务预览。

在仓库根目录运行（需要 Python 3）：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/main/public
```

打开 `http://127.0.0.1:4173`。预览产品示例时，将目录改为 `sites/product-example/public`；并行预览请使用不同端口。

修改主站动态场景源码后，在 `sites/main/` 中运行 `npm ci && npm run build:scene && npm run check`，并提交更新后的 `public/assets/universe-scene.js`。场景维护说明见 [主站说明](sites/main/README.md)，设计依据见 [云端首页](docs/homepage-clouds.md)。

## 在 Makers 中关联仓库

| 配置 | 主站 | Tibi | 产品示例 |
| --- | --- | --- | --- |
| Git 仓库 | 同一个 ferecord 仓库 | 同一个 ferecord 仓库 | 同一个 ferecord 仓库 |
| 生产分支 | `main` | `main` | `main` |
| 项目名 | `ferecord`（已创建） | `ferecord-tibi`（建议） | `ferecord-product-example`（建议，未创建） |
| 框架预设 | `Other` | `Other` | `Other` |
| 根目录 | `sites/main` | `sites/tibi` | `sites/product-example` |
| 安装命令 | `true` | `true` | `true` |
| 构建命令 | `true` | `true` | `true` |
| 输出目录 | `public` | `public` | `public` |
| 域名 | `www.ferecord.com` | `tibi.ferecord.com` | 示例域名，未配置 |

`true` 是 Bash 的成功空操作：当前纯静态文件无需安装或构建。每个站点的 `edgeone.json` 已记录安装、构建和输出目录设置；项目根目录需要在 Makers 中选择。

域名注册及 DNS 由腾讯云 DNSPod 管理；裸域名 `ferecord.com` 使用 EdgeOne Makers 301 转发到 www，产品子站按需添加独立域名。

完整操作见 [部署说明](docs/deployment.md)，架构约定见 [设计文档](docs/design.md)。

## 新增产品

博客已选择 Astro + AstroPaper，名称为 **FErecord · Blog**，作者 **tumars**。写作、预览和发布流程见 [博客说明](sites/blog/README.md)。博客需要安装依赖并构建，不能使用主站的 `true` 命令直接发布。

1. 复制 `sites/product-example` 为 `sites/<产品英文标识>`。
2. 修改该目录下的页面标题、描述、正文及素材。
3. 在 Makers 中关联同一个仓库，选择新目录作为项目根目录。
4. 绑定 `<产品英文标识>.<真实主域名>`。
5. 将产品域名登记到设计文档；主站添加真实产品链接。

正式上线前，替换示例内容，在页脚添加真实备案信息，并移除初始化页面中的 `noindex`。
