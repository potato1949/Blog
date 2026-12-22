import type { PageObjectResponse } from '@notionhq/client'
import { describe, expect, it, vi } from 'vitest'
import { getBlocks, getFileUrl, getPosts, toPost } from '@/lib/notion'

// Notion SDK 在导入时就保存了 fetch，所以要在导入之前替换
const fetchMock = vi.hoisted(() => {
  const mock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>()
  vi.stubGlobal('fetch', mock)
  vi.stubEnv('NOTION_PAGE_ID', 'db')
  return mock
})

const text = (content: string) => [{ plain_text: content }]
const select = (name: string) => ({ type: 'select', select: { name } })

const row = (properties: object = {}, id = 'id') =>
  ({
    object: 'page',
    id,
    url: 'https://notion.so/x',
    created_time: '2024-01-02T03:04:05.000Z',
    properties: {
      title: { type: 'title', title: text('Hello') },
      slug: { type: 'rich_text', rich_text: text('hello') },
      status: select('Published'),
      type: select('Post'),
      date: { type: 'date', date: { start: '2024-05-06' } },
      ...properties
    }
  }) as unknown as PageObjectResponse

const block = (id: string, extra: object = {}) => ({
  object: 'block',
  id,
  type: 'paragraph',
  paragraph: { rich_text: [] },
  has_children: false,
  ...extra
})

const list = (results: object[], cursor: string | null = null) => ({
  object: 'list',
  results,
  has_more: cursor !== null,
  next_cursor: cursor
})

/** 按 "路径?游标" 返回预设的响应，没有预设的返回 404 */
function mockApi(responses: Record<string, object>) {
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(input)
    const cursor =
      url.searchParams.get('start_cursor') ??
      JSON.parse((init?.body as string) || '{}').start_cursor
    const key = url.pathname.replace('/v1/', '') + (cursor ? `?${cursor}` : '')
    const missing = { object: 'error', status: 404, code: 'object_not_found' }
    return Response.json(responses[key] ?? { ...missing, message: key }, {
      status: key in responses ? 200 : 404
    })
  })
}

describe('toPost', () => {
  it('reads the properties', () => {
    const summary = { type: 'rich_text', rich_text: text('Summary') }
    expect(toPost(row({ summary }))).toEqual({
      id: 'id',
      title: 'Hello',
      slug: 'hello',
      summary: 'Summary',
      date: '2024-05-06',
      type: 'Post'
    })
  })

  it.each([
    ['draft', { status: select('Draft') }],
    ['without title', { title: { type: 'title', title: [] } }],
    ['without slug', { slug: undefined }],
    [
      'with a blank slug',
      { slug: { type: 'rich_text', rich_text: text(' ') } }
    ],
    ['of another type', { type: select('Note') }]
  ])('skips an entry %s', (_, properties) => {
    expect(toPost(row(properties))).toBeNull()
  })

  it('accepts status properties, leading slashes and missing dates', () => {
    const post = toPost(
      row({
        status: { type: 'status', status: { name: 'Published' } },
        slug: { type: 'rich_text', rich_text: text(' /hello ') },
        date: { type: 'date', date: null }
      })
    )
    expect(post).toMatchObject({ slug: 'hello', date: '2024-01-02' })
  })
})

describe('getPosts', () => {
  it('fetches every page and sorts by date', async () => {
    const at = (start: string) => ({ date: { type: 'date', date: { start } } })
    mockApi({
      'databases/db': { object: 'database', data_sources: [{ id: 'ds' }] },
      'data_sources/ds/query': list([row(at('2024-01-01'), 'old')], 'next'),
      'data_sources/ds/query?next': list([row(at('2024-12-01'), 'new')])
    })
    expect((await getPosts()).map(({ id }) => id)).toEqual(['new', 'old'])
  })
})

describe('getBlocks', () => {
  it('fetches every page and nested blocks', async () => {
    mockApi({
      'blocks/page/children': list(
        [block('a', { has_children: true })],
        'next'
      ),
      'blocks/page/children?next': list([block('b')]),
      'blocks/a/children': list([block('a1')])
    })
    expect(await getBlocks('page')).toMatchObject([
      { id: 'a', children: [{ id: 'a1', children: [] }] },
      { id: 'b', children: [] }
    ])
  })

  it('ignores nested blocks it has no access to', async () => {
    mockApi({
      'blocks/page/children': list([block('synced', { has_children: true })])
    })
    expect(await getBlocks('page')).toMatchObject([{ children: [] }])
  })

  it('fails when the page itself is missing', async () => {
    mockApi({})
    await expect(getBlocks('page')).rejects.toThrow()
  })
})

describe('getFileUrl', () => {
  it('only returns files uploaded to Notion', async () => {
    const image = (value: object) => block('x', { type: 'image', image: value })
    mockApi({
      'blocks/uploaded': image({ type: 'file', file: { url: 'https://s3/a' } }),
      'blocks/external': image({ type: 'external', external: { url: 'x' } }),
      'blocks/text': block('text')
    })
    expect(await getFileUrl('uploaded')).toBe('https://s3/a')
    expect(await getFileUrl('external')).toBeNull()
    expect(await getFileUrl('text')).toBeNull()
  })
})
