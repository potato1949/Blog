import { Feed } from 'feed'
import BLOG from '@/blog.config'
import type { Post } from '@/lib/notion'
import { siteUrl } from '@/lib/url'

export function generateRss(posts: Post[]): string {
  const year = new Date().getFullYear()
  const feed = new Feed({
    title: BLOG.title,
    description: BLOG.description,
    id: `${siteUrl()}/`,
    link: `${siteUrl()}/`,
    language: BLOG.lang,
    favicon: `${BLOG.link}/favicon.png`,
    copyright: `All rights reserved ${year}, ${BLOG.author}`,
    author: {
      name: BLOG.author,
      email: BLOG.email,
      link: BLOG.link
    }
  })
  posts.forEach((post) => {
    const date = new Date(post.date)
    feed.addItem({
      title: post.title,
      // DO NOT CHANGE: readers use it to tell which posts they have already
      // seen. It's not encoded, unlike the link.
      id: `${BLOG.link}/${post.slug}`,
      link: siteUrl(post.slug),
      description: post.summary,
      date: Number.isNaN(date.getTime()) ? undefined : date
    })
  })
  return feed.rss2()
}
