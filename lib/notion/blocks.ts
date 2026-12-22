import { NotionAPI } from 'notion-client'
import type { ExtendedRecordMap, PageBlock } from 'notion-types'
import {
  defaultMapImageUrl,
  getBlockValue,
  getPageTableOfContents,
  uuidToId,
  type TableOfContentsEntry
} from 'notion-utils'

export type TocItem = Pick<TableOfContentsEntry, 'id' | 'text' | 'indentLevel'>

export interface PageMeta {
  fullWidth: boolean
  coverImage: string
  tableOfContent: TocItem[]
}

const api = new NotionAPI({
  ofetchOptions: {
    // The client defaults to `no-cors`, which forbids JSON content types
    mode: undefined,
    // By default it waits over a minute after a 429, too long for a page render
    retry: 2,
    retryDelay: 500,
    timeout: 10_000
  }
})

export function getPostBlocks(id: string): Promise<ExtendedRecordMap> {
  return api.getPage(id)
}

export function getPageMeta(
  recordMap: ExtendedRecordMap,
  pageId: string
): PageMeta {
  const page = getBlockValue(recordMap.block[pageId]) as PageBlock | undefined
  if (!page) return { fullWidth: false, coverImage: '', tableOfContent: [] }

  return {
    fullWidth: page.format?.page_full_width ?? false,
    // Used for social cards, so it has to be a stable URL and not a signed one
    coverImage: defaultMapImageUrl(page.format?.page_cover, page) ?? '',
    tableOfContent: getPageTableOfContents(page, recordMap).map(
      ({ id, text, indentLevel }) => ({ id: uuidToId(id), text, indentLevel })
    )
  }
}
