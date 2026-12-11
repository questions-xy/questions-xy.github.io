# Pichint 的手账小站

一个独立的个人博客项目，用 [Astro](https://astro.build) 搭建，部署到 GitHub Pages。
清新手账二次元风：浅色纸面、粉色与浅蓝点缀、樱花飘落、终端打字副标题、身份卡、公告便利贴、标签雨、时间线归档和作品筛选。全部装饰都是 CSS/SVG，不依赖外部图片。

页面：

- `/` 首页：Hero、身份卡、公告、最新文章、精选作品、标签
- `/blog/` 博客时间线归档，支持搜索与分类/标签筛选
- `/blog/<slug>/` 文章页，来自 `src/content/blog/` 的 Markdown
- `/works/` 作品陈列，支持类别筛选
- `/about/` 关于页（资料、技能条、兴趣）

## 网页编辑（Pages CMS）

不用碰代码也能新增作品和文章：

1. 打开 [app.pagescms.org](https://app.pagescms.org)，用 GitHub 账号登录。
2. 首次使用需按提示安装 Pages CMS 的 GitHub App，并授权 `questions-xy.github.io` 仓库。
3. 打开仓库后，在「作品集」里点新增，填标题、类别、状态、介绍，上传封面图（会自动存到 `public/images/`），保存即可；写文章则进「手账文章」新增：正文是可视化编辑器，可直接排版（标题、加粗、列表、引用、分割线），插入链接，也可上传图片/二维码插入文中（图片同样存到 `public/images/`）。
4. 保存后 Pages CMS 会把改动提交到仓库，GitHub Actions 自动部署，等 1–2 分钟刷新网站就能看到。

## 本地运行

环境要求：Node.js 24（与 GitHub Pages 工作流一致）和 npm。

```bash
npm install   # 安装依赖
npm run dev   # 本地开发，默认 http://localhost:4321
npm run build # 构建到 dist/
npm run preview # 预览构建产物
```

## 写一篇文章

在 `src/content/blog/` 下新建一个 `.md` 文件，文件名就是文章网址的一部分（例如 `my-first-post.md` → `/blog/my-first-post/`）。文件开头写 frontmatter：

```markdown
---
title: "文章标题"
description: "一句话摘要，会显示在列表和搜索结果里"
pubDate: 2026-12-11
updatedDate: 2026-12-20
tags: ["游戏开发", "开发日志"]
category: "游戏开发"
draft: false
---

正文内容，支持 Markdown。
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `description` | 是 | 一句话摘要 |
| `pubDate` | 是 | 发布日期，格式 `YYYY-MM-DD` |
| `updatedDate` | 否 | 更新日期，填了会在文章页显示 |
| `tags` | 否 | 标签数组，默认空 |
| `category` | 否 | 分类，默认「随记」 |
| `draft` | 否 | `true` 时不发布，默认 `false` |

写完后提交并推送到 `main` 分支，GitHub Actions 会自动构建发布。

改站点文案（站名、公告、身份卡、技能等）去 `src/data/site.ts`；作品列表在 `src/data/works.json`，推荐用上面的 Pages CMS 网页编辑。

## 部署到 GitHub Pages

这个项目按「用户站点」配置：仓库名必须是 `<你的 GitHub 用户名>.github.io`，网址就是 `https://<你的 GitHub 用户名>.github.io`。

1. 在 GitHub 上新建仓库，仓库名填 `<你的用户名>.github.io`（例如用户名是 `pichint`，仓库名就是 `pichint.github.io`），设为 Public，不要勾选初始化 README。
2. 把本项目推送到这个仓库的 `main` 分支：

   ```bash
   git init
   git add .
   git commit -m "init: personal blog"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<你的用户名>.github.io.git
   git push -u origin main
   ```

3. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 里把 **Source** 选为 **GitHub Actions**。
4. 推送后到仓库的 **Actions** 页签看 `Deploy to GitHub Pages` 工作流，跑绿之后打开 `https://<你的用户名>.github.io` 就能看到站点。以后每次推送到 `main` 都会自动重新发布。

部署工作流已经写好在 `.github/workflows/deploy.yml`（官方 `withastro/action` + `actions/deploy-pages`，Node 24），不用改。

## 设置站点网址（重要）

知道用户名后，把网址填进 `astro.config.mjs` 顶部标了 ★ 的那一行：

```js
const SITE_URL = 'https://<你的用户名>.github.io';
```

这会影响 canonical 链接和 Open Graph 的 `og:url`。不填也能正常部署，只是少了这两项元数据。

## 绑定自定义域名（可选，以后想绑再做）

1. 在域名服务商处添加 DNS 记录：把域名 CNAME 到 `<你的用户名>.github.io`（根域名则按 GitHub 文档添加 A/AAAA 记录指向 GitHub Pages 的 IP）。
2. 仓库 **Settings → Pages → Custom domain** 填入你的域名并保存，GitHub 会自动申请 HTTPS 证书；勾选 **Enforce HTTPS**。
3. 把 `astro.config.mjs` 里的 `SITE_URL` 改成 `https://你的域名`，推送一次。

## 目录结构

```text
src/
├─ content/blog/     文章 Markdown
├─ content.config.ts 文章集合的字段定义
├─ data/site.ts      站名、公告、技能等可编辑资料
├─ data/works.json   作品列表（Pages CMS 编辑）
├─ components/       文章卡片、作品卡片
├─ layouts/          页面布局（导航、花瓣、页脚）
├─ pages/            首页 / 博客 / 文章 / 作品 / 关于 / 404
└─ styles/global.css 全部样式
public/              favicon 等静态文件
.github/workflows/   GitHub Pages 自动部署
astro.config.mjs     Astro 配置（站点网址在这里改）
```

## 说明

本项目为原创代码与文案，风格灵感来自公开的二次元手账风个人站，未使用任何第三方角色素材或文章。起始文章是可编辑的占位内容，替换成你自己的记录即可。
