import { describe, expect, it } from 'vitest'
import { getAllTagsFromPosts } from './tags'
import type { Post } from './types'

const post = (tags: string[]): Post => ({
  id: 'id',
  title: 'title',
  slug: 'slug',
  summary: '',
  tags,
  date: '',
  type: 'Post',
  status: 'Published'
})

describe('getAllTagsFromPosts', () => {
  it('merges tags case-insensitively', () => {
    const posts = [post(['React', 'TypeScript']), post(['react', 'REACT'])]
    expect(getAllTagsFromPosts(posts)).toEqual({ react: 3, typescript: 1 })
  })

  it('handles tags named like Object properties', () => {
    const posts = [post(['constructor', '__proto__', 'Constructor'])]
    expect(Object.entries(getAllTagsFromPosts(posts))).toEqual([
      ['constructor', 2],
      ['__proto__', 1]
    ])
  })

  it('returns an empty object without posts', () => {
    expect(getAllTagsFromPosts([])).toEqual({})
  })
})
