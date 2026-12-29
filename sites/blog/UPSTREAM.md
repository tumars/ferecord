# 博客主题与字体来源

## Astro Theme Pure

- 上游仓库：https://github.com/cworld1/astro-theme-pure
- 列表与正文结构参考上游提交 `ed7d65b424333271955ba2ff8e9d8832a6bbdfb4`，卡片、封面与目录样式适配自 `astro-pure@1.4.9`。
- 许可证为 Apache-2.0，原文见 `LICENSE-PURE`。移植后的组件匹配本站的中文界面、数据字段与原有链接。

## Nunito

- 英文和数字使用 `@fontsource-variable/nunito@5.3.1`，通过本站构建产物按字符范围加载。
- 许可证为 OFL-1.1，原文见 `public/licenses/nunito-OFL.txt`。

## Noto Sans SC

- 网页字体来自 `@fontsource-variable/noto-sans-sc@5.3.1`，通过本站构建产物提供 WOFF2 子集。
- 许可证为 OFL-1.1，原文见 `public/licenses/noto-sans-sc-OFL.txt`。

## AstroPaper 基础代码

- 上游仓库：https://github.com/satnaing/astro-paper
- 基础版本：v7.0.0（官方发布归档，2026-10-31 接入）。
- 许可证：MIT，原文保留在 `LICENSE`。
- 本项目只引入主题源码，未引入上游示例文章、截图、GitHub 工作流和部署身份。
- 保留内容集合、文章链接和构建流程，以及站点元数据、静态分享图、ICP 页脚入口、草稿预览和写作脚本。
- 动态 OG 图片已关闭并移除生成路由，避免构建依赖远程字体；文章仍可通过 `ogImage` 指定分享图。
- 依赖的精确解析版本由 `package-lock.json` 固定，部署使用 `npm ci`。升级时一起核对主题、Astro 和 Node.js 版本。
