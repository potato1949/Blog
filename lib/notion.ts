import {
  APIErrorCode,
  APIResponseError,
  Client,
  collectPaginatedAPI,
  isFullBlock,
  isFullPage,
  type BlockObjectResponse,
  type PageObjectResponse
} from '@notionhq/client'
import pLimit from 'p-limit'
import { cache } from 'react'

export interface Post {
  id: string
  title: string
  slug: string
  summary: string
  /** YYYY-MM-DD */
  date: string
  /** Post 是文章，会出现在首页；Page 是独立页面，如 /about */
  type: 'Post' | 'Page'
}

export type Block = BlockObjectResponse & { children: Block[] }

type Property = PageObjectResponse['properties'][string]

const notion = new Client({
  auth: process.env.NOTION_ACCESS_TOKEN,
  retry: { maxRetries: 6 },
  // 渲染期间相同的请求会被合并，重试时只会拿到上一次的失败结果。传入 signal 可以关闭合并
  fetch: (url, init) =>
    fetch(url, {
      ...init,
      signal: new AbortController().signal
    } as RequestInit),
  // 本地测试时可以指向模拟接口，不设置则使用官方地址
  baseUrl: process.env.NOTION_API_BASE_URL || undefined
})

// Notion 平均每秒只允许约 3 次请求，嵌套内容多的文章要排队读取
const limit = pLimit(3)

/** 读取文字类属性，单选和状态取选项名 */
function readText(property?: Property): string {
  switch (property?.type) {
    case 'title':
      return property.title.map((text) => text.plain_text).join('')
    case 'rich_text':
      return property.rich_text.map((text) => text.plain_text).join('')
    case 'select':
      return property.select?.name ?? ''
    case 'status':
      return property.status?.name ?? ''
    default:
      return ''
  }
}

/** 未发布，或缺少标题、网址的条目返回 null */
export function toPost({
  id,
  properties,
  created_time: createdTime
}: PageObjectResponse): Post | null {
  const title = readText(properties.title).trim()
  const slug = readText(properties.slug).trim().replace(/^\/+/, '')
  const type = readText(properties.type)

  if (readText(properties.status) !== 'Published' || !title || !slug) {
    return null
  }
  if (type !== 'Post' && type !== 'Page') return null

  const { date } = properties
  const start = date?.type === 'date' ? date.date?.start : undefined

  return {
    id,
    title,
    slug,
    type,
    summary: readText(properties.summary).trim(),
    date: (start ?? createdTime).slice(0, 10)
  }
}

/** 所有已发布的文章和独立页面，新的在前。同一次渲染内只请求一次 */
export const getPosts = cache(async (): Promise<Post[]> => {
  const database = await notion.databases.retrieve({
    database_id: process.env.NOTION_PAGE_ID ?? ''
  })
  if (!('data_sources' in database) || !database.data_sources.length) {
    throw new Error('NOTION_PAGE_ID 不是数据库，或集成没有访问权限')
  }

  const rows = await collectPaginatedAPI(notion.dataSources.query, {
    data_source_id: database.data_sources[0].id
  })

  return rows
    .map((row) => (isFullPage(row) ? toPost(row) : null))
    .filter((post) => post !== null)
    .sort((a, b) => b.date.localeCompare(a.date))
})

/** 按网址查找，也接受页面 ID，因为 Notion 里文章之间的链接用的是 ID */
export async function getPost(slugOrId: string): Promise<Post | undefined> {
  const posts = await getPosts()
  return (
    posts.find(({ slug }) => slug === slugOrId) ??
    posts.find(({ id }) => id.replaceAll('-', '') === slugOrId)
  )
}

/** 读取页面正文，包含所有嵌套的块 */
export async function getBlocks(parentId: string): Promise<Block[]> {
  const blocks = await limit(() =>
    collectPaginatedAPI(notion.blocks.children.list, { block_id: parentId })
  )

  return Promise.all(
    blocks.filter(isFullBlock).map(async (block) => ({
      ...block,
      children: hasContent(block) ? await getChildren(block.id) : []
    }))
  )
}

/** 子页面和子数据库是另外的页面，不属于正文 */
const hasContent = ({ has_children: hasChildren, type }: BlockObjectResponse) =>
  hasChildren && type !== 'child_page' && type !== 'child_database'

/** 同步块的来源可能没有授权给集成，这时跳过它，不影响文章的其余部分 */
async function getChildren(blockId: string): Promise<Block[]> {
  try {
    return await getBlocks(blockId)
  } catch (error) {
    if (
      APIResponseError.isAPIResponseError(error) &&
      error.code === APIErrorCode.ObjectNotFound
    ) {
      return []
    }
    throw error
  }
}

/** 上传到 Notion 的文件的临时地址，约一小时后失效 */
export async function getFileUrl(blockId: string): Promise<string | null> {
  const block = await notion.blocks.retrieve({ block_id: blockId })
  if (!isFullBlock(block)) return null

  switch (block.type) {
    case 'image':
      return uploadedUrl(block.image)
    case 'video':
      return uploadedUrl(block.video)
    case 'audio':
      return uploadedUrl(block.audio)
    case 'pdf':
      return uploadedUrl(block.pdf)
    case 'file':
      return uploadedUrl(block.file)
    default:
      return null
  }
}

const uploadedUrl = (
  media: { type: 'file'; file: { url: string } } | { type: 'external' }
) => (media.type === 'file' ? media.file.url : null)
