import type { GetServerSideProps, PageConfig } from 'next'
import BLOG from '@/blog.config'
import { getAllPostsList } from '@/lib/notion'
import { paginate, type PostPage } from '@/lib/pagination'
import { cachePage } from '@/lib/response'

export { default } from '@/layouts/postList'

export const config: PageConfig = {
  runtime: 'experimental-edge'
}

export const getServerSideProps: GetServerSideProps<PostPage> = async ({
  params,
  res
}) => {
  const page = params.page as string

  if (!/^[1-9]\d*$/.test(page)) return { notFound: true }
  if (page === '1') {
    return { redirect: { destination: BLOG.path || '/', permanent: true } }
  }

  const props = paginate(await getAllPostsList(), Number(page))
  if (!props.postsToShow.length) return { notFound: true }

  cachePage(res)
  return { props }
}
