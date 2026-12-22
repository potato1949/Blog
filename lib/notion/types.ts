export interface Post {
  id: string
  title: string
  /** URL path without the leading slash */
  slug: string
  summary: string
  tags: string[]
  /** ISO date, or an empty string when unknown */
  date: string
  type: string
  status: string
}
