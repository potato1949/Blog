import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...typescript,
  {
    rules: {
      // 图片来自 Notion 和外链，不经过 Next.js 的图片优化
      '@next/next/no-img-element': 'off'
    }
  },
  { ignores: ['.next/', '.claude/', 'next-env.d.ts'] }
]

export default config
