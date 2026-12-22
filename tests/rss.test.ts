import { expect, it } from 'vitest'
import { generateRss } from '@/lib/rss'
import type { Post } from '@/lib/notion'

const post: Post = {
  id: 'id',
  title: 'A & <B>',
  slug: '中文',
  summary: '',
  date: '2024-05-06',
  type: 'Post'
}

it('escapes text, encodes links and keeps guids unencoded', () => {
  const rss = generateRss([post])
  expect(rss).toContain('<title>A &amp; &lt;B&gt;</title>')
  expect(rss).toContain('<link>https://www.vicya.com/%E4%B8%AD%E6%96%87</link>')
  expect(rss).toContain('>https://www.vicya.com/中文</guid>')
  expect(rss).toContain('<pubDate>Mon, 06 May 2024 00:00:00 GMT</pubDate>')
})
