import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { site } from '@/site.config'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s - ${site.title}` },
  description: site.description,
  authors: { name: site.author },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' }
}

export const viewport: Viewport = { colorScheme: 'light dark' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.lang}>
      <body>
        {children}
        <footer>
          {site.footer.map(({ name, href }) => (
            <a key={href} href={href}>
              {name}
            </a>
          ))}
        </footer>
      </body>
    </html>
  )
}
