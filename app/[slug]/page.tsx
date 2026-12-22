import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { Blocks } from '@/components/blocks'
import { getBlocks, getPost } from '@/lib/notion'
import { absoluteUrl, site } from '@/site.config'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

/** 构建时不生成文章，第一次访问时生成并缓存 */
export const generateStaticParams = () => []

/** 中文网址传进来时是编码过的。含 % 的网址可能已经解码，这时保持原样 */
function decode(slug: string) {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

async function loadPost({ params }: Props) {
  const slug = decode((await params).slug)
  const post = (await getPost(slug)) ?? notFound()
  if (post.slug !== slug) permanentRedirect(`/${encodeURIComponent(post.slug)}`)
  return post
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
