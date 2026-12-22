import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Blocks } from '@/components/blocks'
import { getBlocks, getPost } from '@/lib/notion'
import { absoluteUrl, site } from '@/site.config'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

/** 构建时不生成文章，第一次访问时生成并缓存 */
export const generateStaticParams = () => []

async function loadPost({ params }: Props) {
  const { slug } = await params
  return (await getPost(decodeURIComponent(slug))) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary, slug, type, date } = await loadPost(props)
  const description = summary || site.description
  const url = absoluteUrl(slug)

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: site.title,
      ...(type === 'Post'
        ? { type: 'article', publishedTime: date }
        : { type: 'website' })
    }
  }
}

export default async function PostPage(props: Props) {
  const post = await loadPost(props)

  return (
    <main>
      <Link href='/'>{site.title}</Link>
      <article>
        <h1>{post.title}</h1>
        {post.type === 'Post' && <time dateTime={post.date}>{post.date}</time>}
        <div className='content'>
          <Blocks blocks={await getBlocks(post.id)} />
        </div>
      </article>
    </main>
  )
}
