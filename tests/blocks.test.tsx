import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Blocks } from '@/components/blocks'
import type { Block } from '@/lib/notion'

const text = (
  content: string,
  annotations = {},
  href: string | null = null
) => ({
  type: 'text',
  plain_text: content,
  href,
  annotations
})

let id = 0
const block = (type: string, data: object, children: Block[] = []) =>
  ({ id: `block-${++id}`, type, [type]: data, children }) as unknown as Block

const textBlock = (type: string, content: string, children?: Block[]) =>
  block(type, { rich_text: [text(content)] }, children)

const render = (...blocks: Block[]) =>
  renderToStaticMarkup(<Blocks blocks={blocks} />)

describe('Blocks', () => {
  it('groups adjacent list items of the same kind', () => {
    expect(
      render(
        textBlock('bulleted_list_item', 'a', [
          textBlock('numbered_list_item', 'a1')
        ]),
        textBlock('bulleted_list_item', 'b'),
        textBlock('numbered_list_item', 'c'),
        textBlock('paragraph', 'd'),
        textBlock('numbered_list_item', 'e')
      )
    ).toBe(
      '<ul><li>a<ol><li>a1</li></ol></li><li>b</li></ul>' +
        '<ol><li>c</li></ol><p>d</p><ol><li>e</li></ol>'
    )
  })

  it('escapes text and applies formatting', () => {
    const paragraph = block('paragraph', {
      rich_text: [
        text('<i>', { bold: true, code: true }),
        text('link', {}, 'https://example.com/'),
        text('page', {}, '/abc'),
        {
          ...text('mention', {}, 'https://www.notion.so/ab12'),
          type: 'mention',
          mention: { type: 'page', page: { id: 'ab-12' } }
        }
      ]
    })
    expect(render(paragraph)).toBe(
      '<p><strong><code>&lt;i&gt;</code></strong>' +
        '<a href="https://example.com/">link</a>' +
        '<a href="/abc">page</a><a href="/ab12">mention</a></p>'
    )
  })

  it('links uploaded files through /file and external ones directly', () => {
    const uploaded = block('image', {
      type: 'file',
      file: { url: 'https://s3/expiring' },
      caption: []
    })
    const external = block('image', {
      type: 'external',
      external: { url: 'https://example.com/a.png' },
      caption: [text('Caption')]
    })
    expect(render(uploaded)).toContain(`src="/file/${uploaded.id}"`)
    expect(render(external)).toContain('src="https://example.com/a.png"')
    expect(render(external)).toContain('<figcaption>Caption</figcaption>')
  })

  it('embeds YouTube videos', () => {
    const video = (url: string) =>
      render(
        block('video', { type: 'external', external: { url }, caption: [] })
      )
    expect(video('https://youtu.be/dQw4w9WgXcQ')).toContain(
      'src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"'
    )
    expect(video('https://example.com/a.mp4')).toContain('<video')
  })

  it('renders equations as MathML', () => {
    expect(render(block('equation', { expression: 'x^2' }))).toContain('<math')
  })

  it('ignores unknown blocks', () => {
    expect(render(block('unsupported', {}))).toBe('')
  })
})
