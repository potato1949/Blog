import BLOG from '@/blog.config'
import Giscus from '@giscus/react'
import { useTheme } from 'next-themes'

// BLOG.lang -> giscus locale
const GISCUS_LANG: Record<string, string> = {
  'en-US': 'en',
  'zh-CN': 'zh-CN',
  'zh-HK': 'zh-Hant',
  'zh-TW': 'zh-TW',
  'ja-JP': 'ja',
  'es-ES': 'es'
}

interface CommentsProps {
  frontMatter?: { id?: string }
}

const Comments = ({ frontMatter }: CommentsProps) => {
  const { resolvedTheme } = useTheme()

  if (BLOG.comment.provider !== 'giscus') return null

  // giscus reads location.pathname only when it mounts, so remount it per post
  return (
    <Giscus
      key={frontMatter?.id}
      {...BLOG.comment.giscusConfig}
      theme={resolvedTheme === 'dark' ? 'transparent_dark' : 'light'}
      lang={GISCUS_LANG[BLOG.lang] ?? 'en'}
    />
  )
}

export default Comments
