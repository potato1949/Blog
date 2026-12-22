import type { ServerResponse } from 'http'

const cacheControl = (sMaxAge: number, stale: number) =>
  `public, s-maxage=${sMaxAge}, stale-while-revalidate=${stale}`

/** Lets the CDN cache a server rendered page for a few seconds. */
export const cachePage = (res: ServerResponse) => {
  res.setHeader('Cache-Control', cacheControl(10, 59))
}

/** Ends the response with a plain file, to be used in getServerSideProps. */
export const sendFile = (
  res: ServerResponse,
  body: string,
  { type, sMaxAge }: { type: string; sMaxAge: number }
) => {
  res.setHeader('Content-Type', `${type}; charset=utf-8`)
  res.setHeader('Cache-Control', cacheControl(sMaxAge, 86400))
  res.end(body)
  return { props: {} }
}
