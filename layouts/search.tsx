import { useMemo, useState, FC } from 'react'
import BlogPost from '@/components/BlogPost'
import Container from '@/components/Container'
import Tags from '@/components/Tags'
import type { Post } from '@/lib/notion'
import { siteUrl } from '@/lib/url'

/** How many posts the search page lists before anything is typed */
const INITIAL_POSTS = 20

interface SearchLayoutProps {
  title?: string
  posts: Post[]
  tags: Record<string, number>
  /** Set on tag pages, which list all of the tag's posts without a search box */
  currentTag?: string
}

const matches = (post: Post, terms: string[]) => {
  const content = [post.title, post.summary, ...post.tags]
    .join(' ')
    .toLowerCase()
  return terms.every((term) => content.includes(term))
}

const SearchLayout: FC<SearchLayoutProps> = ({
  title,
  tags,
  posts,
  currentTag
}) => {
  const [searchValue, setSearchValue] = useState('')
  const isTagPage = currentTag !== undefined

  const visiblePosts = useMemo(() => {
    if (isTagPage) return posts
    const terms = searchValue.toLowerCase().split(/\s+/).filter(Boolean)
    return terms.length
      ? posts.filter((post) => matches(post, terms))
      : posts.slice(0, INITIAL_POSTS)
  }, [isTagPage, posts, searchValue])

  const visibleTags = useMemo(() => {
    if (!isTagPage) return tags
    return currentTag in tags ? { [currentTag]: tags[currentTag] } : {}
  }, [isTagPage, tags, currentTag])

  return (
    <Container
      title={title}
      url={isTagPage ? siteUrl('tag', currentTag) : siteUrl('search')}
      noindex={!isTagPage}
    >
      {!isTagPage && (
        <div className='relative'>
          <input
            type='text'
            placeholder='Search Articles'
            className='block w-full border px-4 py-2 border-black bg-white text-black dark:bg-night dark:border-white dark:text-white'
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <svg
            className='absolute right-3 top-3 h-5 w-5 text-black dark:text-white'
            xmlns='http://www.w3.org/2000/svg'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
              d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
            ></path>
          </svg>
        </div>
      )}
      <Tags tags={visibleTags} currentTag={currentTag} />
      <div className={'article-container my-8'}>
        {!visiblePosts.length && (
          <p className='text-gray-500 dark:text-gray-300'>No posts found.</p>
        )}
        {visiblePosts.map((post) => (
          <BlogPost key={post.id} post={post} />
        ))}
      </div>
    </Container>
  )
}
export default SearchLayout
