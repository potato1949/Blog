export const site = {
  title: "VicYa's Blog",
  description: '写写文章的地方',
  author: 'potato1949',
  url: 'https://www.vicya.com',
  lang: 'zh-CN',
  footer: [
    { name: '关于', href: '/about' },
    { name: 'RSS', href: '/atom.xml' }
  ]
}

/** 站内页面的完整地址，如 `absoluteUrl('my-post')` */
export const absoluteUrl = (path = '') =>
  `${site.url}/${encodeURIComponent(path)}`
