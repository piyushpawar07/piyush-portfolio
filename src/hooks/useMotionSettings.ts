import { useSyncExternalStore } from 'react'

function mediaQuery(query: string) {
  const media = window.matchMedia(query)
  return {
    subscribe(callback: () => void) {
      media.addEventListener('change', callback)
      return () => media.removeEventListener('change', callback)
    },
    matches: () => media.matches,
  }
}

const reduce = mediaQuery('(prefers-reduced-motion: reduce)')
const compact = mediaQuery('(max-width: 47.99rem)')
const fine = mediaQuery('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))')

export function useMotionSettings() {
  const reduced = useSyncExternalStore(reduce.subscribe, reduce.matches)
  const smallScreen = useSyncExternalStore(compact.subscribe, compact.matches)
  const precisePointer = useSyncExternalStore(fine.subscribe, fine.matches)

  return {
    reduced,
    smallScreen,
    allowPerspective: precisePointer && !reduced,
    density: reduced ? 'static' : smallScreen ? 'limited' : 'full',
  } as const
}
