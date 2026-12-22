import type { ExtendedRecordMap } from 'notion-types'
import { describe, expect, it } from 'vitest'
import { getPageMeta } from './blocks'

const pageId = '11111111-2222-3333-4444-555555555555'
const headingId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'
const cover = 'https://example.com/cover.png'

const page = {
  id: pageId,
  type: 'page',
  content: [headingId],
  format: { page_full_width: true, page_cover: cover }
}

const heading = {
  id: headingId,
  type: 'header',
  properties: { title: [['Heading']] }
}

const recordMap = (block: Record<string, unknown>) =>
  ({ block } as unknown as ExtendedRecordMap)

const newFormat = (value: unknown, role = 'editor') => ({
  value: { value, role }
})
const oldFormat = (value: unknown, role = 'editor') => ({ value, role })

describe('getPageMeta', () => {
  const expected = {
    fullWidth: true,
    coverImage: cover,
    tableOfContent: [
      { id: headingId.replace(/-/g, ''), text: 'Heading', indentLevel: 0 }
    ]
  }

  it('reads the new record map format', () => {
    const map = recordMap({
      [pageId]: newFormat(page),
      [headingId]: newFormat(heading)
    })
    expect(getPageMeta(map, pageId)).toEqual(expected)
  })

  it('reads the old record map format', () => {
    const map = recordMap({
      [pageId]: oldFormat(page),
      [headingId]: oldFormat(heading)
    })
    expect(getPageMeta(map, pageId)).toEqual(expected)
  })

  it('returns defaults when the page block is missing', () => {
    const map = recordMap({})
    expect(getPageMeta(map, pageId)).toEqual({
      fullWidth: false,
      coverImage: '',
      tableOfContent: []
    })
  })

  it('returns an empty coverImage when the page has no cover', () => {
    const bare = { ...page, format: { page_full_width: true } }
    const map = recordMap({ [pageId]: newFormat(bare) })
    expect(getPageMeta(map, pageId)).toEqual({
      fullWidth: true,
      coverImage: '',
      tableOfContent: []
    })
  })
})
