import { describe, expect, it } from 'vitest'
import type { Post } from '@/lib/notion'
import { generateSitemap } from './sitemap'

const post = (overrides: Partial<Post>): Post => ({
  id: '1',
  title: 'Title',
  slug: 'slug',
  summary: '',
  tags: [],
  date: '2025-01-02',
  type: 'Post',
  status: 'Published',
  ...overrides
})

describe('generateSitemap', () => {
  it('lists the home page, posts, pages and tags', () => {
    const xml = generateSitemap([
      post({ slug: 'a', tags: ['Tech'] }),
      post({ slug: 'b', tags: ['tech'] }),
      post({ slug: 'about', type: 'Page', tags: ['Hidden'] }),
      post({ slug: 'draft', type: 'Notice' })
    ])
    expect(xml.match(/<loc>.*?<\/loc>/g)).toEqual([
      '<loc>https://www.vicya.com</loc>',
      '<loc>https://www.vicya.com/about</loc>',
      '<loc>https://www.vicya.com/a</loc>',
      '<loc>https://www.vicya.com/b</loc>',
      '<loc>https://www.vicya.com/tag/tech</loc>'
    ])
  })

  it('encodes and escapes URLs', () => {
    const xml = generateSitemap([
      post({ slug: "你好 & it's", tags: ['c/c++'] })
    ])
    expect(xml).toContain(
      '<loc>https://www.vicya.com/%E4%BD%A0%E5%A5%BD%20%26%20it&apos;s</loc>'
    )
    expect(xml).toContain('<loc>https://www.vicya.com/tag/c%2Fc%2B%2B</loc>')
  })

  it('uses the day of the post as lastmod and omits invalid dates', () => {
    const xml = generateSitemap([
      post({ slug: 'a', date: '2025-01-02T01:00:00.000+08:00' }),
      post({ slug: 'b', date: '' }),
      post({ slug: 'c', date: 'not a date' })
    ])
    expect(xml.match(/<lastmod>.*?<\/lastmod>/g)).toEqual([
      '<lastmod>2025-01-02</lastmod>'
    ])
  })
})
