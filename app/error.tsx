'use client'

import Link from 'next/link'

export default function ErrorPage() {
  return (
    <main>
      <h1>页面暂时打不开</h1>
      <p>
        请稍后再试，或<Link href='/'>返回首页</Link>
      </p>
    </main>
  )
}
