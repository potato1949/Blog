import Head from 'next/head'
import Link from 'next/link'
import { BsArrowLeft } from 'react-icons/bs'

export default function NotFound() {
  return (
    <div className='flex flex-col items-center justify-center h-screen text-center text-black dark:text-white'>
      <Head>
        <title>404 - 页面不存在</title>
      </Head>
      <div>
        <h1 className='inline-block mr-5 pr-[23px] border-r border-black/30 dark:border-white/30 text-2xl leading-[49px] font-medium align-top'>
          404
        </h1>
        <div className='inline-block h-[49px] text-left text-sm leading-normal align-middle'>
          <h2>页面不存在</h2>
          <Link href='/' className='group block'>
            <BsArrowLeft className='relative inline-block align-middle group-hover:left-0 left-1 mr-1 transition-all ease-out' />{' '}
            <span className='inline-block align-middle'>返回首页</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
