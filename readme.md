# VicYa's Blog

用 Notion 写作、Next.js 渲染的个人博客，部署在 Vercel：[www.vicya.com](https://www.vicya.com)

基于 [ycjcl868/blog](https://github.com/ycjcl868/blog) 的 Notion 版本修改。上游后来改用 Astro 和 Obsidian，本仓库继续使用 Notion，不再与上游同步。

## 功能

- 在 Notion 里发布或修改文章，无需重新部署，通常一分钟内生效
- 标签、搜索、分页、文章目录
- 浅色 / 深色主题，默认跟随系统
- [giscus](https://giscus.app/zh-CN) 评论
- 实时生成的 RSS（`/atom.xml`）、`/sitemap.xml` 和 `/robots.txt`（缓存 10 分钟以上）

## Notion 数据库

可以复制这个 [Notion 模板](https://ycjcl868.notion.site/b7e25fb9b29a48269e92e36f65a3ffbb)。字段名和选项名区分大小写：

| 字段      | 类型 | 说明                                                    |
| --------- | ---- | ------------------------------------------------------- |
| `title`   | 标题 | 必填                                                    |
| `slug`    | 文本 | 必填，文章地址，如 `my-post`                            |
| `status`  | 单选 | 值为 `Published` 时才会显示                             |
| `type`    | 单选 | `Post` 是文章；`Page` 是独立页面，不进列表，如 `/about` |
| `date`    | 日期 | 用于排序和显示，留空时使用创建时间                      |
| `summary` | 文本 | 摘要                                                    |
| `tags`    | 多选 | 标签                                                    |

缺少 `title` 或 `slug` 的条目会被忽略。

需要两项授权，缺一不可：

1. **把数据库连接到集成**：文章列表通过官方接口读取，需要 Token。
2. **把数据库发布到网页（Share → Publish）**：文章正文通过公开页面读取，未公开的文章打不开。

## 本地开发

需要 Node.js 22 和 pnpm 9。

```bash
pnpm install
cp .env.example .env.local   # 填写 NOTION_PAGE_ID 和 NOTION_ACCESS_TOKEN
pnpm dev                     # http://localhost:3000
```

| 命令                           | 作用                                     |
| ------------------------------ | ---------------------------------------- |
| `pnpm build` / `pnpm start`    | 生产构建 / 启动，构建时会检查类型和 lint |
| `pnpm test`                    | 单元测试                                 |
| `pnpm typecheck` / `pnpm lint` | 单独检查类型 / lint                      |

设置 `NOTION_API_BASE_URL` 可以把文章列表的请求指向本地的模拟接口，便于测试。

## 部署

在 Vercel 导入仓库，配置环境变量 `NOTION_PAGE_ID`、`NOTION_ACCESS_TOKEN`，Node.js 版本选 22.x。

站点名称、域名、评论、统计等都在 `blog.config.js` 里修改。

## 目录结构

| 路径          | 内容                                 |
| ------------- | ------------------------------------ |
| `pages/`      | 路由                                 |
| `layouts/`    | 页面布局：文章、文章列表、搜索与标签 |
| `components/` | 界面组件                             |
| `lib/notion/` | Notion 数据层：文章列表、正文、标签  |
| `lib/`        | RSS、sitemap、分页、URL 等工具       |
