import BLOG from '@/blog.config'
import dayjs from 'dayjs'

export const mapPageUrl = (id: string) => {
  return 'https://www.notion.so/' + id.replace(/-/g, '')
}

/**
 * Formats the calendar day of an ISO date as written, ignoring its time zone,
 * so that the server and the browser always render the same text.
 */
export const formatDate = (date: string) => {
  const day = dayjs(date.slice(0, 10))
  return date && day.isValid() ? day.format(BLOG.dateFormat) : ''
}
