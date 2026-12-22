import type { GetServerSideProps } from 'next'
import { sendFile } from '@/lib/response'
import { siteUrl } from '@/lib/url'

export const getServerSideProps: GetServerSideProps = async ({ res }) =>
  sendFile(
    res,
    `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl('sitemap.xml')}\n`,
    { type: 'text/plain', sMaxAge: 86400 }
  )

const Robots = () => null
export default Robots
