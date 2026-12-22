import { describe, expect, it, vi } from 'vitest'
import { getAllPostsList, getPost } from './posts'

const { query } = vi.hoisted(() => ({ query: vi.fn() }))

vi.mock('@notionhq/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@notionhq/client')>()
  class Client {
    databases = { query }
  }
  return { ...actual, Client }
})

// Arguments of `databases.query`
type Args = Record<string, any>
type Props = Record<string, unknown>

const title = (text: string) => ({
  type: 'title',
  title: [{ plain_text: text }]
})
const richText = (text: string) => ({
  type: 'rich_text',
  rich_text: [{ plain_text: text }]
})
const date = (start: string) => ({ type: 'date', date: { start } })

const page = (overrides: Record<string, unknown> = {}) => ({
  object: 'page',
  id: 'page-1',
  created_time: '2024-01-01T00:00:00.000Z',
  url: 'https://www.notion.so/page-1',
  properties: {
    title: title('Post 1'),
    slug: richText('post-1'),
    date: date('2024-03-01')
  },
  ...overrides
})

/** Builds a page whose properties replace the defaults, `undefined` omitting them. */
const withProps = (
  properties: Props,
  overrides: Record<string, unknown> = {}
) =>
  page({
    ...overrides,
    properties: Object.fromEntries(
      Object.entries({ ...page().properties, ...properties }).filter(
        ([, value]) => value !== undefined
      )
    )
  })

const response = (
  results: unknown[],
  hasMore = false,
  nextCursor: string | null = null
) => ({
  object: 'list',
  results,
  has_more: hasMore,
  next_cursor: nextCursor
})

/** Answers each `query` call with the next given response; returns the recorded calls. */
const mockQuery = (...responses: ReturnType<typeof response>[]) => {
  query.mockReset()
  responses.forEach((res) => query.mockResolvedValueOnce(res))
  return () => query.mock.calls.map(([args]) => args as Args)
}

describe('getAllPostsList', () => {
  it('follows next_cursor until every page is fetched', async () => {
    const calls = mockQuery(
      response(
        Array.from({ length: 100 }, (_, i) => page({ id: `p${i}` })),
        true,
        'cursor-1'
      ),
      response([page({ id: 'p100' })])
    )

    const posts = await getAllPostsList()

    expect(posts).toHaveLength(101)
    expect(calls().map((args) => args.start_cursor)).toEqual([
      undefined,
      'cursor-1'
    ])
  })

  it('skips entries without slug, with an empty slug, or without a title', async () => {
    mockQuery(
      response([
        withProps({}, { id: 'full' }),
        withProps({ slug: undefined }),
        withProps({ slug: richText('   ') }),
        withProps({ title: title('  ') })
      ])
    )

    const posts = await getAllPostsList()

    expect(posts.map((p) => p.id)).toEqual(['full'])
  })

  it('strips leading slashes and surrounding whitespace from slugs', async () => {
    mockQuery(response([withProps({ slug: richText(' /post-1 ') })]))

    const [post] = await getAllPostsList()

    expect(post.slug).toBe('post-1')
  })

  it('falls back to created_time when date is empty and sorts by date descending', async () => {
    mockQuery(
      response([
        withProps({ date: date('2024-01-01') }, { id: 'oldest' }),
        withProps(
          { date: { type: 'date', date: null } },
          { id: 'fallback', created_time: '2024-04-01T00:00:00.000Z' }
        ),
        withProps({ date: date('2024-06-01') }, { id: 'newest' })
      ])
    )

    const posts = await getAllPostsList()

    expect(posts.map((p) => [p.id, p.date])).toEqual([
      ['newest', '2024-06-01'],
      ['fallback', '2024-04-01T00:00:00.000Z'],
      ['oldest', '2024-01-01']
    ])
  })

  it('filters by type Post by default and drops the filter with includePages', async () => {
    const calls = mockQuery(response([]), response([]))

    await getAllPostsList()
    await getAllPostsList({ includePages: true })

    const statusFilter = { property: 'status', select: { equals: 'Published' } }
    const typeFilter = { property: 'type', select: { equals: 'Post' } }
    expect(calls()[0].filter).toEqual({ and: [statusFilter, typeFilter] })
    expect(calls()[1].filter).toEqual({ and: [statusFilter] })
  })

  it('reads both select and status properties', async () => {
    mockQuery(
      response([
        withProps({
          status: { type: 'status', status: { name: 'Published' } }
        }),
        withProps({
          status: { type: 'select', select: { name: 'Published' } },
          type: { type: 'status', status: { name: 'Post' } }
        })
      ])
    )

    const [first, second] = await getAllPostsList()

    expect([first.status, second.status, second.type]).toEqual([
      'Published',
      'Published',
      'Post'
    ])
  })
})

describe('getPost', () => {
  it('returns null when nothing matches', async () => {
    mockQuery(response([]))

    await expect(getPost({ slug: 'missing' })).resolves.toBeNull()
  })

  it('matches both foo and /foo and only queries Published posts', async () => {
    const calls = mockQuery(response([withProps({}, { id: 'match' })]))

    const post = await getPost({ slug: 'foo' })

    expect(post?.id).toBe('match')
    expect(calls()[0].filter).toEqual({
      and: [
        { property: 'status', select: { equals: 'Published' } },
        {
          or: ['foo', '/foo'].map((equals) => ({
            property: 'slug',
            rich_text: { equals }
          }))
        }
      ]
    })
  })
})
