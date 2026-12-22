import { useEffect } from 'react'
import { useRouter } from 'next/router'

type CnzzWindow = Window & { _czc?: { push: (command: string[]) => void } }

const Cnzz = () => {
  const router = useRouter()
  useEffect(() => {
    const handleRouteChange = (url: string) => {
      ;(window as CnzzWindow)._czc?.push(['_trackPageview', url])
    }
    router.events.on('routeChangeComplete', handleRouteChange)
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange)
    }
  }, [router.events])
  return null
}
export default Cnzz
