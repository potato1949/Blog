import { describe, expect, it } from 'vitest'
import type { Post } from '@/lib/notion'
import { generateRss } from './rss'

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

describe('generateRss', () => {
  it('keeps the channel link and item guid stable', () => {
    const xml = generateRss([post({})])
    expect(xml).toContain('<rss version="2.0">')
    expect(xml).toContain('<link>https://www.vicya.com/</link>')
    expect(xml).toContain('<guid>https://www.vicya.com/slug</guid>')
    expect(xml).toContain('<link>https://www.vicya.com/slug</link>')
    expect(xml).toContain('<pubDate>Thu, 02 Jan 2025 00:00:00 GMT</pubDate>')
  })

  it('encodes the link of a Chinese slug but not its guid', () => {
    const xml = generateRss([post({ slug: '你好' })])
    expect(xml).toContain(
      '<link>https://www.vicya.com/%E4%BD%A0%E5%A5%BD</link>'
    )
    expect(xml).toContain('<guid>https://www.vicya.com/你好</guid>')
  })

  it('wraps special characters in CDATA', () => {
    const xml = generateRss([post({ title: 'a & <b> ]]> c' })])
    expect(xml).toContain('<![CDATA[a & <b> ]]]]><![CDATA[> c]]>')
  })

  it.each(['', 'not a date'])('omits the invalid date %j', (date) => {
    const xml = generateRss([post({ date })])
    expect(xml).toContain('<guid>')
    expect(xml).not.toContain('<pubDate>')
  })
})
