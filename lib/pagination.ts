import BLOG from '@/blog.config'
import type { Post } from '@/lib/notion'

export interface PostPage {
  /** Starts at 1 */
  page: number
  postsToShow: Post[]
  showNext: boolean
}

export function paginate(posts: Post[], page: number): PostPage {
  const end = page * BLOG.postsPerPage
  return {
    page,
    postsToShow: posts.slice(end - BLOG.postsPerPage, end),
    showNext: posts.length > end
  }
}
