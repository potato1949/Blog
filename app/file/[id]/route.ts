import { APIResponseError } from '@notionhq/client'
import { getFileUrl } from '@/lib/notion'

/** 缓存时间要短于 Notion 文件地址的有效期（一小时） */
const headers = { 'Cache-Control': 'public, max-age=1500, s-maxage=1500' }

const notFound = () => new Response('Not found', { status: 404 })

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!/^[\da-f-]{32,36}$/.test(id)) return notFound()

  try {
    const url = await getFileUrl(id)
    if (!url) return notFound()
    return new Response(null, {
      status: 302,
      headers: { ...headers, Location: url }
    })
  } catch (error) {
    if (APIResponseError.isAPIResponseError(error) && error.status === 404) {
      return notFound()
    }
    throw error
  }
}
