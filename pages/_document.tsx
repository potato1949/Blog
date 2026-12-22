import Document, { Html, Head, Main, NextScript } from 'next/document'
import BLOG from '@/blog.config'
import CJK from '@/lib/cjk'

const isSerif = BLOG.font === 'serif'

const fontFiles = isSerif
  ? ['/fonts/SourceSerif.var.woff2', '/fonts/SourceSerif-Italic.var.woff2']
  : ['/fonts/IBMPlexSansVar-Roman.woff2', '/fonts/IBMPlexSansVar-Italic.woff2']

// Noto variant for the site language, null when it isn't a CJK language
const cjk = CJK()
const cjkFontUrl =
  cjk &&
  `https://fonts.loli.net/css2?family=Noto+${
    isSerif ? 'Serif' : 'Sans'
  }+${cjk}:wght@400;500;700&display=swap`

class MyDocument extends Document {
  render() {
    return (
      <Html lang={BLOG.lang}>
        <Head>
          {fontFiles.map((href) => (
            <link
              key={href}
              rel='preload'
              href={href}
              as='font'
              type='font/woff2'
              crossOrigin='anonymous'
            />
          ))}

          {cjkFontUrl && (
            <>
              {/* loli.net mirrors Google Fonts: stylesheets come from fonts., font files from gstatic. */}
              <link rel='preconnect' href='https://fonts.loli.net' />
              <link
                rel='preconnect'
                href='https://gstatic.loli.net'
                crossOrigin='anonymous'
              />
              <link rel='stylesheet' href={cjkFontUrl} />
            </>
          )}
          <link rel='icon' href='/favicon.png' />
          <link
            rel='apple-touch-icon'
            sizes='192x192'
            href='/apple-touch-icon.png'
          />
          <link
            rel='alternate'
            type='application/rss+xml'
            title='RSS 2.0'
            href='/atom.xml'
          />
          {BLOG.appearance === 'auto' ? (
            <>
              <meta
                name='theme-color'
                content={BLOG.lightBackground}
                media='(prefers-color-scheme: light)'
              />
              <meta
                name='theme-color'
                content={BLOG.darkBackground}
                media='(prefers-color-scheme: dark)'
              />
            </>
          ) : (
            <meta
              name='theme-color'
              content={
                BLOG.appearance === 'dark'
                  ? BLOG.darkBackground
                  : BLOG.lightBackground
              }
            />
          )}
        </Head>
        <body className='bg-day dark:bg-night'>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
