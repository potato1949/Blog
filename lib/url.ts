import BLOG from '@/blog.config'

const root = [BLOG.link, BLOG.path.replace(/^\/|\/$/g, '')]
  .filter(Boolean)
  .join('/')

/** Absolute URL of a page: `siteUrl('tag', '中文')`, or the home page. */
export const siteUrl = (...segments: string[]) =>
  [root, ...segments.map(encodeURIComponent)].join('/')
