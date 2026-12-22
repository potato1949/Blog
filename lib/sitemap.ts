import type { Post } from '@/lib/notion'
import { getAllTagsFromPosts } from '@/lib/notion/tags'
import { siteUrl } from '@/lib/url'

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;'
}

const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => entities[char])

const toEntry = (url: string, date = '') => {
  const lastmod = Number.isNaN(Date.parse(date))
    ? ''
    : `<lastmod>${escapeXml(date.slice(0, 10))}</lastmod>`
  return `<url><loc>${escapeXml(url)}</loc>${lastmod}</url>`
}

/** Lists the home page, all the given posts and pages, and the tag pages. */
export function generateSitemap(entries: Post[]): string {
  const posts = entries.filter(({ type }) => type === 'Post')
  const pages = entries.filter(({ type }) => type === 'Page')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    toEntry(siteUrl()),
    ...[...pages, ...posts].map(({ slug, date }) =>
      toEntry(siteUrl(slug), date)
    ),
    ...Object.keys(getAllTagsFromPosts(posts)).map((tag) =>
      toEntry(siteUrl('tag', tag))
    ),
    '</urlset>',
    ''
  ].join('\n')
}
