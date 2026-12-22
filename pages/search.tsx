import type { GetServerSideProps, PageConfig } from 'next'
import BLOG from '@/blog.config'
import SearchLayout from '@/layouts/search'
import { useLocale } from '@/lib/locale'
import { getAllPostsList, getAllTagsFromPosts, type Post } from '@/lib/notion'
import { cachePage } from '@/lib/response'

interface SearchProps {
  tags: Record<string, number>
  posts: Post[]
}

export default function Search({ tags, posts }: SearchProps) {
  const locale = useLocale()

  return (
    <SearchLayout
      title={`${locale.NAV.SEARCH} - ${BLOG.title}`}
      tags={tags}
      posts={posts}
    />
  )
}

export const config: PageConfig = {
  runtime: 'experimental-edge'
}

export const getServerSideProps: GetServerSideProps<SearchProps> = async ({
  res
}) => {
  const posts = await getAllPostsList()
  cachePage(res)
  return { props: { tags: getAllTagsFromPosts(posts), posts } }
}
