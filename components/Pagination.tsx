import Link from 'next/link'
import BLOG from '@/blog.config'
import { useLocale } from '@/lib/locale'

interface PaginationProps {
  // A string when it comes straight from the route params
  page: number | string
  showNext: boolean
}

const Pagination = ({ page, showNext }: PaginationProps) => {
  const locale = useLocale()
  const currentPage = +page
  let additionalClassName = 'justify-between'
  if (currentPage === 1 && showNext) additionalClassName = 'justify-end'
  if (currentPage !== 1 && !showNext) additionalClassName = 'justify-start'
  return (
    <div
      className={`flex font-medium text-black dark:text-gray-100 ${additionalClassName}`}
    >
      {currentPage !== 1 && (
        <Link
          href={
            currentPage - 1 === 1
              ? `${BLOG.path || '/'}`
              : `/page/${currentPage - 1}`
          }
          rel='prev'
          className='block'
        >
          ← {locale.PAGINATION.PREV}
        </Link>
      )}
      {showNext && (
        <Link href={`/page/${currentPage + 1}`} rel='next' className='block'>
          {locale.PAGINATION.NEXT} →
        </Link>
      )}
    </div>
  )
}

export default Pagination
