import { useLayoutEffect, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'

// Keep short-lived scroll positions for client-side page changes. Native in-page
// fragments still belong to the browser, including its Back/Forward behaviour.
const positions = new Map<string, number>()

export function usePagePosition(page: 'home' | 'study') {
  const location = useLocation()
  const action = useNavigationType()
  const [entry] = useState({ location, action })

  useLayoutEffect(() => {
    const { key, hash, state } = entry.location
    const saved = entry.action === 'POP' ? positions.get(key) : undefined
    const section = page === 'study' ? 'study' : hash.slice(1)
    const target = document.getElementById(section)
    const project = section === 'work' && typeof state?.returnTo === 'string'
      ? document.getElementById(state.returnTo)?.closest('article') : null

    if (target?.matches('main, section, #education')) target.focus({ preventScroll: true })
    let frame = 0
    if (saved !== undefined || page === 'study') {
      const restore = () => window.scrollTo({ top: saved ?? 0, behavior: 'instant' })
      restore()
      // Native fragment scrolling on POP can run after React's layout effects.
      frame = requestAnimationFrame(restore)
    } else if (target) (project ?? target).scrollIntoView({ behavior: 'instant' })

    return () => {
      cancelAnimationFrame(frame)
      positions.set(key, window.scrollY)
      if (positions.size > 40) positions.delete(positions.keys().next().value!)
    }
  }, [entry, page])
}
