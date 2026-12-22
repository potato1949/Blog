import BLOG from '@/blog.config'
import BlogPost from '@/components/BlogPost'
import Container from '@/components/Container'
import Pagination from '@/components/Pagination'
import { useLocale } from '@/lib/locale'
import type { PostPage } from '@/lib/pagination'
import { siteUrl } from '@/lib/url'

/** One page of the post list, the first one being the home page. */
const PostListLayout = ({ page, postsToShow, showNext }: PostPage) => {
  const locale = useLocale()
  const isHome = page === 1

  return (
    <Container
      title={
        isHome ? BLOG.title : `${locale.PAGINATION.PAGE(page)} - ${BLOG.title}`
      }
      url={isHome ? siteUrl() : siteUrl('page', String(page))}
    >
      {postsToShow.map((post) => (
        <BlogPost key={post.id} post={post} />
      ))}
      {(!isHome || showNext) && <Pagination page={page} showNext={showNext} />}
    </Container>
  )
}

export default PostListLayout
