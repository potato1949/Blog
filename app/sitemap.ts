import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/notion'
import { absoluteUrl } from '@/site.config'

export const revalidate = 600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts()
  return [
    { url: absoluteUrl() },
    ...posts.map(({ slug, date }) => ({
      url: absoluteUrl(slug),
      lastModified: date
    }))
  ]
}
