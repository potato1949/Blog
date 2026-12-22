import { getPosts } from '@/lib/notion'
import { generateRss } from '@/lib/rss'

export const dynamic = 'force-static'
export const revalidate = 600

export async function GET() {
  const posts = (await getPosts()).filter((post) => post.type === 'Post')
  return new Response(generateRss(posts.slice(0, 10)), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  })
}
