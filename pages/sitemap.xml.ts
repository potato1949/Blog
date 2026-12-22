import type { GetServerSideProps } from 'next'
import { getAllPostsList } from '@/lib/notion'
import { sendFile } from '@/lib/response'
import { generateSitemap } from '@/lib/sitemap'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const entries = await getAllPostsList({ includePages: true })
  return sendFile(res, generateSitemap(entries), {
    type: 'application/xml',
    sMaxAge: 600
  })
}

const Sitemap = () => null
export default Sitemap
