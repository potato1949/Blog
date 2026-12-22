import type { Metadata } from 'next'
import Link from 'next/link'
import { getPosts } from '@/lib/notion'
import { site } from '@/site.config'

export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: '/', types: { 'application/rss+xml': '/atom.xml' } }
}

export default async function Home() {
  const posts = await getPosts()

  return (
    <main>
      <header>
        <h1>{site.title}</h1>
        <p>{site.description}</p>
      </header>
      <ul className='posts'>
        {posts
          .filter((post) => post.type === 'Post')
          .map((post) => (
            <li key={post.id}>
              <time dateTime={post.date}>{post.date}</time>
              <Link href={`/${encodeURIComponent(post.slug)}`}>
                {post.title}
              </Link>
            </li>
          ))}
      </ul>
    </main>
  )
}
