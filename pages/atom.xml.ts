import type { GetServerSideProps } from 'next'
import { getAllPostsList } from '@/lib/notion'
import { sendFile } from '@/lib/response'
import { generateRss } from '@/lib/rss'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const posts = await getAllPostsList()
  return sendFile(res, generateRss(posts.slice(0, 10)), {
    // Some browsers download application/rss+xml instead of showing it
    type: 'application/xml',
    sMaxAge: 600
  })
}

const Rss = () => null
export default Rss
