import { absoluteUrl, site } from '@/site.config'
import type { Post } from './notion'

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;'
}

const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => entities[char])

const toItem = ({ title, slug, summary, date }: Post) => `
    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(absoluteUrl(slug))}</link>
      <guid isPermaLink="false">${escapeXml(`${site.url}/${slug}`)}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <description>${escapeXml(summary)}</description>
    </item>`

// guid 用来判断文章是否读过，不要改动它的格式，否则订阅者会看到重复的文章
export const generateRss = (
  posts: Post[]
) => `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(site.title)}</title>
    <link>${site.url}/</link>
    <description>${escapeXml(site.description)}</description>
    <language>${site.lang}</language>${posts.map(toItem).join('')}
  </channel>
</rss>
`
