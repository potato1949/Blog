# VicYa's Blog

用 Notion 写作的极简个人博客：[www.vicya.com](https://www.vicya.com)

只有两种页面：首页列出所有文章，文章页显示正文。内容通过 Notion 官方接口读取，用 Next.js 渲染，部署在 Vercel。

## 写文章

在 Notion 数据库里新建一条，写好正文，把 `status` 改成 `Published`。大约一分钟后刷新博客就能看到，修改和下架也一样，不需要重新部署。

| 字段      | 类型 | 说明                                           |
| --------- | ---- | ---------------------------------------------- |
| `title`   | 标题 | 必填                                           |
| `slug`    | 文本 | 必填，文章网址，如 `my-post`                   |
| `status`  | 单选 | 值为 `Published` 时才会显示                    |
| `type`    | 单选 | `Post` 是文章；`Page` 是独立页面，不出现在首页 |
| `date`    | 日期 | 显示和排序用，留空时使用创建日期               |
| `summary` | 文本 | 选填，不显示在页面上，用于 RSS 和搜索引擎      |

字段名和选项名区分大小写。缺少必填字段的条目会被忽略。

## 本地开发

需要 Node.js 22 和 pnpm 9。

```bash
pnpm install
cp .env.example .env.local # 填写 Notion 数据库 ID 和 Token
pnpm dev                   # http://localhost:3000
```

提交前运行 `pnpm check`，会依次检查类型、代码规范、格式和单元测试。`pnpm format` 可以自动整理格式。

## 代码结构

| 路径                    | 内容                                            |
| ----------------------- | ----------------------------------------------- |
| `site.config.ts`        | 站名、简介、域名、页脚链接                      |
| `app/`                  | 页面和路由，样式都在 `globals.css`              |
| `app/file/[id]/`        | Notion 里的图片和附件，跳转到最新的临时地址     |
| `components/blocks.tsx` | 把 Notion 的内容块渲染成 HTML，新增块类型改这里 |
| `lib/notion.ts`         | 读取 Notion 数据，所有接口调用都在这里          |
| `tests/`                | 单元测试                                        |

## 部署

在 Vercel 导入仓库，设置环境变量 `NOTION_PAGE_ID` 和 `NOTION_ACCESS_TOKEN`。对应的 Notion 集成需要连接到数据库，并有读取内容的权限；数据库不需要公开。

## 致谢

最初基于 [ycjcl868/blog](https://github.com/ycjcl868/blog)，2.0 版已重写。
