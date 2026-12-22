import type { NextConfig } from 'next'

const redirects = {
  '/feed': '/atom.xml',
  '/rss': '/atom.xml',
  // 旧版博客的页面
  '/sitemap-0.xml': '/sitemap.xml',
  '/search': '/',
  '/tag/:path*': '/',
  '/page/:path*': '/'
}

const config: NextConfig = {
  poweredByHeader: false,
  redirects: async () =>
    Object.entries(redirects).map(([source, destination]) => ({
      source,
      destination,
      permanent: true
    }))
}

export default config
