import type { GetServerSideProps, PageConfig } from 'next'
import { getAllPostsList } from '@/lib/notion'
import { paginate, type PostPage } from '@/lib/pagination'
import { cachePage } from '@/lib/response'

export { default } from '@/layouts/postList'

export const config: PageConfig = {
  runtime: 'experimental-edge'
}

export const getServerSideProps: GetServerSideProps<PostPage> = async ({
  res
}) => {
  const posts = await getAllPostsList()
  cachePage(res)
  return { props: paginate(posts, 1) }
}
