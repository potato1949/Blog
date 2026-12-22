import { describe, expect, it } from 'vitest'
import { formatDate, mapPageUrl } from './utils'

describe('formatDate', () => {
  it('returns an empty string for empty or invalid dates', () => {
    expect(formatDate('')).toBe('')
    expect(formatDate('not a date')).toBe('')
  })

  it('formats a plain date', () => {
    expect(formatDate('2024-01-31')).toBe('2024-01-31')
  })

  it('keeps the written day of a zoned ISO timestamp', () => {
    // Timestamps chosen so the UTC day differs from the written one
    expect(formatDate('2024-01-01T00:30:00+08:00')).toBe('2024-01-01')
    expect(formatDate('2024-01-01T23:30:00-08:00')).toBe('2024-01-01')
  })
})

describe('mapPageUrl', () => {
  it('strips dashes from the page id', () => {
    expect(mapPageUrl('a1b2c3d4-e5f6-7890-abcd-ef1234567890')).toBe(
      'https://www.notion.so/a1b2c3d4e5f67890abcdef1234567890'
    )
  })
})
