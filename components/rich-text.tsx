import type { RichTextItemResponse } from '@notionhq/client'
import katex from 'katex'
import type { ReactNode } from 'react'

/** 公式输出为 MathML，由浏览器直接显示，不需要样式和字体 */
export function Equation({
  expression,
  block = false
}: {
  expression: string
  block?: boolean
}) {
  const html = katex.renderToString(expression, {
    output: 'mathml',
    displayMode: block,
    throwOnError: false
  })
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

/** 指向其它 Notion 页面的链接改为 /<页面 ID>，由文章页跳转到对应的网址 */
function toHref(item: RichTextItemResponse): string | null {
  if (item.type === 'mention' && item.mention.type === 'page') {
    return `/${item.mention.page.id.replaceAll('-', '')}`
  }
  return item.href
}

function RichTextItem({ item }: { item: RichTextItemResponse }) {
  const { bold, italic, strikethrough, underline, code } = item.annotations

  let node: ReactNode =
    item.type === 'equation' ? (
      <Equation expression={item.equation.expression} />
    ) : (
      item.plain_text
    )
  if (code) node = <code>{node}</code>
  if (bold) node = <strong>{node}</strong>
  if (italic) node = <em>{node}</em>
  if (strikethrough) node = <s>{node}</s>
  if (underline) node = <u>{node}</u>
  const href = toHref(item)
  if (href) node = <a href={href}>{node}</a>
  return node
}

export const RichText = ({ value }: { value: RichTextItemResponse[] }) =>
  value.map((item, index) => <RichTextItem key={index} item={item} />)

export const toPlainText = (value: RichTextItemResponse[]) =>
  value.map((item) => item.plain_text).join('')
