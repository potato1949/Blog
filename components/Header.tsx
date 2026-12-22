import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { IoSunnyOutline, IoMoonSharp } from 'react-icons/io5'
import { useTheme } from 'next-themes'
import cs from 'classnames'
import BLOG from '@/blog.config'
import { useLocale } from '@/lib/locale'

const NavBar = () => {
  const locale = useLocale()

  const links = [
    { name: locale.NAV.INDEX, to: '/', show: true },
    { name: locale.NAV.ABOUT, to: '/about', show: BLOG.showAbout },
    { name: locale.NAV.SEARCH, to: '/search', show: true },
    { name: locale.NAV.RSS, to: '/atom.xml', show: true, external: true }
  ].map((link, id) => ({ ...link, id }))

  return (
    <div className='shrink-0'>
      <ul className='flex flex-row items-center'>
        {links.map(
          (link) =>
            link.show && (
              <li
                key={link.id}
                className='block mx-2 text-black dark:text-gray-50 nav'
              >
                <Link
                  className='tracking-wider'
                  target={link.external ? '_blank' : undefined}
                  href={link.to}
                >
                  {link.name}
                </Link>
              </li>
            )
        )}
      </ul>
    </div>
  )
}

interface HeaderProps {
  fullWidth?: boolean
  // Passed by Container, currently not rendered
  navBarTitle?: string | null
}

const useSticky = !BLOG.autoCollapsedNavBar

const Header = ({ fullWidth }: HeaderProps) => {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const [hasMounted, setHasMounted] = useState(false)
  const [isStuck, setIsStuck] = useState(false)

  // The theme is unknown on the server, so nothing that depends on it may be
  // rendered before mount
  const isDark = hasMounted && resolvedTheme === 'dark'

  useEffect(() => {
    setHasMounted(true)
  }, [])

  // The nav bar is stuck once the sentinel above it has scrolled out of view
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!useSticky || !sentinel) return

    const observer = new window.IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1]
      if (entry) setIsStuck(!entry.isIntersecting)
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className='observer-element h-4 md:h-12' ref={sentinelRef}></div>
      <div
        className={cs(
          'sticky-nav m-auto w-full h-6 flex flex-row justify-between items-center mb-4 md:mb-12 py-8 bg-opacity-60',
          fullWidth ? 'px-4 md:px-24' : 'max-w-4xl px-4',
          { 'sticky-nav-full': isStuck, 'remove-sticky': !useSticky }
        )}
        id='sticky-nav'
      >
        <div className='flex items-center'>
          <Link
            className='md:text-lg text-base text-black dark:text-white'
            aria-label={BLOG.title}
            href='/'
          >
            ✨ {BLOG.title}
          </Link>
        </div>
        <NavBar />
        <div>
          <button
            type='button'
            onClick={() =>
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }
            aria-label='Toggle dark mode'
            title={
              hasMounted
                ? `Toggle dark mode - current ${resolvedTheme}`
                : undefined
            }
            className='block hover:text-blue-400 cursor-pointer text-xl'
          >
            {isDark ? <IoMoonSharp /> : <IoSunnyOutline />}
          </button>
        </div>
      </div>
    </>
  )
}

export default Header
