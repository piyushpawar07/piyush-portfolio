import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { useMotionSettings } from './useMotionSettings'

type Playback = 'idle' | 'playing' | 'paused' | 'finished'

// Only elapsed, visible time advances the demo. React tracks playback changes,
// while SVG attributes are updated directly by the frame callback.
export function useDemoPlayback(duration: number, draw: (elapsed: number, graphic: SVGGElement) => void) {
  const root = useRef<HTMLDivElement>(null)
  const graphic = useRef<SVGGElement>(null)
  const elapsed = useRef(0)
  const [state, setState] = useState<Playback>('idle')
  const visible = useInView(root)
  const { reduced } = useMotionSettings()
  const renderFrame = useEffectEvent(draw)

  useEffect(() => {
    if (state === 'idle' || state === 'finished') return
    let frame: number
    let previous: number | undefined

    function tick(now: number) {
      elapsed.current = reduced ? duration : Math.min(duration, elapsed.current + now - (previous ?? now))
      previous = now
      if (graphic.current) renderFrame(elapsed.current, graphic.current)
      if (elapsed.current >= duration) setState('finished')
      else frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      previous = undefined
      if (reduced || (state === 'playing' && visible && !document.hidden)) {
        frame = requestAnimationFrame(tick)
      }
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [duration, reduced, state, visible])

  function play() {
    elapsed.current = reduced ? duration : 0
    if (graphic.current) draw(elapsed.current, graphic.current)
    setState(reduced ? 'finished' : 'playing')
  }

  function reset() {
    elapsed.current = 0
    if (graphic.current) draw(0, graphic.current)
    setState('idle')
  }

  function togglePause() {
    setState(current => current === 'playing' ? 'paused' : 'playing')
  }

  return { root, graphic, state, play, reset, togglePause, reduced }
}
