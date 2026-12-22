import type { GetServerSideProps, PageConfig } from 'next'
import type { ExtendedRecordMap } from 'notion-types'
import Layout from '@/layouts/layout'
import {
  getPageMeta,
  getPost,
  getPostBlocks,
  type PageMeta,
  type Post
} from '@/lib/notion'
import { cachePage } from '@/lib/response'

interface BlogPostProps extends PageMeta {
  post: Post
  blockMap: ExtendedRecordMap
}

const BlogPost = ({ post, ...props }: BlogPostProps) => (
  <Layout frontMatter={post} {...props} />
)

export const config: PageConfig = {
  runtime: 'experimental-edge'
}

export const getServerSideProps: GetServerSideProps<BlogPostProps> = async ({
  params,
  res
}) => {
  const post = await getPost({ slug: params.slug as string })

  if (!post) {
    return {
      notFound: true
    }
  }

  const blockMap = await getPostBlocks(post.id)

  cachePage(res)

  return {
    props: { post, blockMap, ...getPageMeta(blockMap, post.id) }
  }
}

export default BlogPost
