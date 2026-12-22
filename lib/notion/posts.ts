import BLOG from '@/blog.config'
import { Client, isFullPage } from '@notionhq/client'
import type {
  PageObjectResponse,
  QueryDatabaseParameters
} from '@notionhq/client/build/src/api-endpoints'
import type { Post } from './types'

type Property = PageObjectResponse['properties'][string]
type Filter = QueryDatabaseParameters['filter']

const notion = new Client({
  auth: BLOG.notionAccessToken,
  // Point this at a local mock server for testing, defaults to the official API
  baseUrl: process.env.NOTION_API_BASE_URL || undefined
})

const isPublished = {
  property: 'status',
  select: { equals: 'Published' }
}

const getText = (property?: Property): string => {
  switch (property?.type) {
    case 'title':
      return property.title.map((t) => t.plain_text).join('')
    case 'rich_text':
      return property.rich_text.map((t) => t.plain_text).join('')
    case 'select':
      return property.select?.name ?? ''
    case 'status':
      return property.status?.name ?? ''
    default:
      return ''
  }
}

const getTags = (property?: Property): string[] =>
  property?.type === 'multi_select'
    ? property.multi_select.map((tag) => tag.name)
    : []

const getDate = (property?: Property): string =>
  property?.type === 'date' ? property.date?.start ?? '' : ''

const normalizeSlug = (slug: string) => slug.trim().replace(/^\//, '')

/** Returns null when the entry can't be linked to, i.e. has no title or slug. */
const toPost = ({
  id,
  properties,
  created_time: createdTime
}: PageObjectResponse): Post | null => {
  const title = getText(properties.title).trim()
  const slug = normalizeSlug(getText(properties.slug))
  if (!title || !slug) return null

  return {
    id,
    title,
    slug,
    summary: getText(properties.summary),
    tags: getTags(properties.tags),
    date: getDate(properties.date) || createdTime || '',
    type: getText(properties.type),
    status: getText(properties.status)
  }
}

/** The API returns at most 100 entries per request, so follow the cursor. */
async function queryPosts(filter: Filter): Promise<Post[]> {
  const posts: Post[] = []
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: BLOG.notionPageId,
      filter,
      page_size: 100,
      start_cursor: cursor
    })
    for (const page of response.results) {
      const post = isFullPage(page) ? toPost(page) : null
      if (post) posts.push(post)
    }
    cursor = response.has_more ? response.next_cursor : undefined
  } while (cursor)

  return posts
}

export async function getAllPostsList({
  includePages = false
}: { includePages?: boolean } = {}): Promise<Post[]> {
  const posts = await queryPosts({
    and: [
      isPublished,
      ...(includePages
        ? []
        : [{ property: 'type', select: { equals: 'Post' } }])
    ]
  })

  // Sorted here rather than by the API, which can't fall back to created_time
  return BLOG.sortByDate
    ? posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    : posts
}

export async function getPost({
  slug: rawSlug
}: {
  slug: string
}): Promise<Post | null> {
  const slug = normalizeSlug(rawSlug)
  const [post] = await queryPosts({
    and: [
      isPublished,
      {
        or: [slug, `/${slug}`].map((equals) => ({
          property: 'slug',
          rich_text: { equals }
        }))
      }
    ]
  })

  return post ?? null
}
