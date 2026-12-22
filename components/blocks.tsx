import type { RichTextItemResponse } from '@notionhq/client'
import type { ReactNode } from 'react'
import type { Block } from '@/lib/notion'
import { Code } from './code'
import { Equation, RichText, toPlainText } from './rich-text'

type BlockOf<Type extends Block['type']> = Extract<Block, { type: Type }>

/** 渲染 Notion 正文。没有列出的块类型会被忽略 */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return groupLists(blocks).map((group) => {
    const [first] = group
    const items = group.map((block) => (
      <BlockView key={block.id} block={block} />
    ))

    switch (first.type) {
      case 'bulleted_list_item':
        return <ul key={first.id}>{items}</ul>
      case 'numbered_list_item':
        return <ol key={first.id}>{items}</ol>
      case 'to_do':
        return (
          <ul key={first.id} className='todo'>
            {items}
          </ul>
        )
      default:
        return items
    }
  })
}

const listTypes = ['bulleted_list_item', 'numbered_list_item', 'to_do']

/** Notion 的列表项是平铺的，把相邻的同类列表项合成一组，其它块各自一组 */
function groupLists(blocks: Block[]): Block[][] {
  const groups: Block[][] = []
  for (const block of blocks) {
    const last = groups.at(-1)
    if (last?.[0].type === block.type && listTypes.includes(block.type)) {
      last.push(block)
    } else {
      groups.push([block])
    }
  }
  return groups
}

function BlockView({ block }: { block: Block }) {
  const children = <Blocks blocks={block.children} />

  switch (block.type) {
    case 'paragraph':
      return (
        <>
          {block.paragraph.rich_text.length > 0 && (
            <p>
              <RichText value={block.paragraph.rich_text} />
            </p>
          )}
          {children}
        </>
      )

    // 文章标题是 h1，正文的标题从 h2 开始
    case 'heading_1':
      return (
        <Heading
          as='h2'
          id={block.id}
          {...block.heading_1}
          content={children}
        />
      )
    case 'heading_2':
      return (
        <Heading
          as='h3'
          id={block.id}
          {...block.heading_2}
          content={children}
        />
      )
    case 'heading_3':
      return (
        <Heading
          as='h4'
          id={block.id}
          {...block.heading_3}
          content={children}
        />
      )
    case 'heading_4':
      return (
        <Heading
          as='h5'
          id={block.id}
          {...block.heading_4}
          content={children}
        />
      )

    case 'bulleted_list_item':
      return (
        <li>
          <RichText value={block.bulleted_list_item.rich_text} />
          {children}
        </li>
      )
    case 'numbered_list_item':
      return (
        <li>
          <RichText value={block.numbered_list_item.rich_text} />
          {children}
        </li>
      )
    case 'to_do':
      return (
        <li>
          <label>
            <input type='checkbox' checked={block.to_do.checked} disabled />{' '}
            <RichText value={block.to_do.rich_text} />
          </label>
          {children}
        </li>
      )

    case 'quote':
      return (
        <blockquote>
          <RichText value={block.quote.rich_text} />
          {children}
        </blockquote>
      )
    case 'callout': {
      const { icon, rich_text: text } = block.callout
      return (
        <aside>
          {icon?.type === 'emoji' && `${icon.emoji} `}
          <RichText value={text} />
          {children}
        </aside>
      )
    }
    case 'toggle':
      return (
        <details>
          <summary>
            <RichText value={block.toggle.rich_text} />
          </summary>
          {children}
        </details>
      )

    case 'code':
      return (
        <Figure caption={block.code.caption}>
          <Code
            code={toPlainText(block.code.rich_text)}
            language={block.code.language}
          />
        </Figure>
      )
    case 'equation':
      return <Equation expression={block.equation.expression} block />
    case 'divider':
      return <hr />
    case 'table':
      return <Table block={block} />
    case 'column_list':
      return <div className='columns'>{children}</div>
    case 'column':
      return <div>{children}</div>
    case 'synced_block':
      return children

    case 'image': {
      const { caption } = block.image
      return (
        <Figure caption={caption}>
          <img
            src={mediaUrl(block.id, block.image)}
            alt={toPlainText(caption)}
            loading='lazy'
          />
        </Figure>
      )
    }
    case 'video': {
      const src = mediaUrl(block.id, block.video)
      const embed = youtubeEmbed(src)
      return (
        <Figure caption={block.video.caption}>
          {embed ? (
            <iframe
              src={embed}
              title='YouTube'
              loading='lazy'
              allowFullScreen
            />
          ) : (
            <video src={src} controls preload='metadata' />
          )}
        </Figure>
      )
    }
    case 'audio':
      return (
        <Figure caption={block.audio.caption}>
          <audio
            src={mediaUrl(block.id, block.audio)}
            controls
            preload='none'
          />
        </Figure>
      )

    case 'file':
      return (
        <LinkCard
          url={mediaUrl(block.id, block.file)}
          caption={block.file.caption}
          name={block.file.name}
        />
      )
    case 'pdf':
      return (
        <LinkCard
          url={mediaUrl(block.id, block.pdf)}
          caption={block.pdf.caption}
          name='PDF'
        />
      )
    case 'bookmark':
      return <LinkCard {...block.bookmark} />
    case 'embed':
      return <LinkCard {...block.embed} />
    case 'link_preview':
      return <LinkCard url={block.link_preview.url} />

    default:
      return null
  }
}

function Heading({
  as: Tag,
  id,
  rich_text: text,
  is_toggleable: isToggle,
  content
}: {
  as: 'h2' | 'h3' | 'h4' | 'h5'
  id: string
  rich_text: RichTextItemResponse[]
  is_toggleable: boolean
  content: ReactNode
}) {
  const heading = (
    <Tag id={id.replaceAll('-', '')}>
      <RichText value={text} />
    </Tag>
  )
  if (!isToggle) return heading
  return (
    <details>
      <summary>{heading}</summary>
      {content}
    </details>
  )
}

function Table({ block }: { block: BlockOf<'table'> }) {
  const { has_column_header: columnHeader, has_row_header: rowHeader } =
    block.table
  return (
    <div className='table'>
      <table>
        <tbody>
          {block.children.map(
            (row, y) =>
              row.type === 'table_row' && (
                <tr key={row.id}>
                  {row.table_row.cells.map((cell, x) => {
                    const isHeader =
                      (columnHeader && y === 0) || (rowHeader && x === 0)
                    const Cell = isHeader ? 'th' : 'td'
                    return (
                      <Cell key={x}>
                        <RichText value={cell} />
                      </Cell>
                    )
                  })}
                </tr>
              )
          )}
        </tbody>
      </table>
    </div>
  )
}

function Figure({
  caption,
  children
}: {
  caption: RichTextItemResponse[]
  children: ReactNode
}) {
  return (
    <figure>
      {children}
      {caption.length > 0 && (
        <figcaption>
          <RichText value={caption} />
        </figcaption>
      )}
    </figure>
  )
}

function LinkCard({
  url,
  caption = [],
  name
}: {
  url: string
  caption?: RichTextItemResponse[]
  name?: string
}) {
  return (
    <p>
      <a href={url}>{toPlainText(caption) || name || url}</a>
    </p>
  )
}

type Media =
  | { type: 'file'; file: { url: string } }
  | { type: 'external'; external: { url: string } }

/** 上传到 Notion 的文件地址会过期，由 /file/[id] 跳转到最新的地址 */
const mediaUrl = (blockId: string, media: Media) =>
  media.type === 'external' ? media.external.url : `/file/${blockId}`

function youtubeEmbed(url: string): string | null {
  const id =
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(
      url
    )?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
}
