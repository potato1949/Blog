import type { Post } from './types'

/** Maps each lowercased tag to the number of posts using it. */
export function getAllTagsFromPosts(posts: Post[]): Record<string, number> {
  const counts = new Map<string, number>()
  for (const tag of posts.flatMap((post) => post.tags)) {
    const key = tag.toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Object.fromEntries(counts)
}
