import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BLOG from '@/blog.config'
import Head from 'next/head'
import type { ReactNode } from 'react'

interface ContainerProps {
  children: ReactNode
  /** Absolute URL of the current page */
  url: string
  title?: string
  description?: string
  coverImage?: string
  type?: 'website' | 'article'
  /** ISO date, only used by articles */
  publishedTime?: string
  /** Keeps the page out of search results */
  noindex?: boolean
  fullWidth?: boolean
}

const Container = ({
  children,
  url,
  title = BLOG.title,
  description,
  coverImage,
  type = 'website',
  publishedTime,
  noindex = false,
  fullWidth = false
}: ContainerProps) => {
  const summary = description || BLOG.description
  const image =
    coverImage ||
    `${BLOG.ogImageGenerateURL}/${encodeURIComponent(
      title
    )}.png?theme=dark&md=1&fontSize=125px&images=https%3A%2F%2Fnobelium.vercel.app%2Flogo-for-dark-bg.svg`

  return (
    <div>
      <Head>
        <title>{title}</title>
        {/* <meta content={BLOG.darkBackground} name="theme-color" /> */}
        <link rel='canonical' href={url} />
        <meta
          name='robots'
          content={noindex ? 'noindex, follow' : 'follow, index'}
        />
        <meta charSet='UTF-8' />
        {BLOG.seo.googleSiteVerification && (
          <meta
            name='google-site-verification'
            content={BLOG.seo.googleSiteVerification}
          />
        )}
        {BLOG.seo.keywords && (
          <meta name='keywords' content={BLOG.seo.keywords.join(', ')} />
        )}
        <meta name='description' content={summary} />
        <meta property='og:locale' content={BLOG.lang.replace('-', '_')} />
        <meta property='og:title' content={title} />
        <meta property='og:description' content={summary} />
        <meta property='og:url' content={url} />
        <meta property='og:type' content={type} />
        <meta name='twitter:card' content='summary_large_image' />
        <meta name='twitter:description' content={summary} />
        <meta name='twitter:title' content={title} />
        <meta name='twitter:image' content={image} />
        <meta property='og:image' content={image} />
        {type === 'article' && publishedTime && (
          <meta property='article:published_time' content={publishedTime} />
        )}
        {type === 'article' && (
          <meta property='article:author' content={BLOG.author} />
        )}
      </Head>
      <div
        className={`wrapper ${
          BLOG.font === 'serif' ? 'font-serif' : 'font-sans'
        }`}
      >
        <Header fullWidth={fullWidth} />
        <main
          className={`m-auto flex-grow w-full transition-all ${
            !fullWidth ? 'max-w-[52rem] px-4 md:px-0' : 'px-4 md:px-24'
          }`}
        >
          {children}
        </main>
        <Footer fullWidth={fullWidth} />
      </div>
    </div>
  )
}

export default Container
