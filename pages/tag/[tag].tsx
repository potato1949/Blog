import type { GetServerSideProps, PageConfig } from 'next'
import BLOG from '@/blog.config'
import SearchLayout from '@/layouts/search'
import { useLocale } from '@/lib/locale'
import { getAllPostsList, getAllTagsFromPosts, type Post } from '@/lib/notion'
import { cachePage } from '@/lib/response'

interface TagProps {
  tags: Record<string, number>
  posts: Post[]
  currentTag: string
}

export default function Tag({ tags, posts, currentTag }: TagProps) {
  const locale = useLocale()

  return (
    <SearchLayout
      title={`${locale.TAG} ${currentTag} - ${BLOG.title}`}
      tags={tags}
      posts={posts}
      currentTag={currentTag}
    />
  )
}

export const config: PageConfig = {
  runtime: 'experimental-edge'
}

export const getServerSideProps: GetServerSideProps<TagProps> = async ({
  params,
  res
}) => {
  const currentTag = (params.tag as string).toLowerCase()
  const allPosts = await getAllPostsList()
  const posts = allPosts.filter((post) =>
    post.tags.some((tag) => tag.toLowerCase() === currentTag)
  )
  if (!posts.length) return { notFound: true }

  cachePage(res)
  return { props: { tags: getAllTagsFromPosts(allPosts), posts, currentTag } }
}
