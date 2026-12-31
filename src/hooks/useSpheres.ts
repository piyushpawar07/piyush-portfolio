import { useLayoutEffect, useRef } from 'react'
import { useInView, useScroll } from 'motion/react'
import { midpointProgress } from '../utils/scroll'
import { useMotionSettings } from './useMotionSettings'

// Pick the closest sites in an elliptical patch of a triangular lattice.
function layout(field: HTMLDivElement) {
  const width = field.clientWidth
  const height = field.clientHeight
  const sites = []
  for (let row = -6; row <= 6; row++) {
    for (let col = -9; col <= 9; col++) {
      const x = col + Math.abs(row % 2) / 2
      const y = row * 0.87
      sites.push({ x, y, distance: Math.hypot(x / width, y / height) })
    }
  }
  const buttons = Array.from(field.querySelectorAll('button'))
  const chosen = sites.sort((a,b) => a.distance - b.distance).slice(0, buttons.length)
  const xs = chosen.map(p => p.x)
  const ys = chosen.map(p => p.y)
  const spanX = Math.max(...xs) - Math.min(...xs)
  const spanY = Math.max(...ys) - Math.min(...ys)
  const spacing = Math.min(113, (width - 12) / (spanX + 1), (height - 12) / (spanY + 1))
  return buttons.map((button,i) => {
    const site = chosen[i]!
    const r = spacing * (0.335 + 0.052 * Math.cos(i * 2.3))
    const dx = (site.x - Math.min(...xs) - spanX / 2) * spacing
    const dy = (site.y - Math.min(...ys) - spanY / 2) * spacing
    button.style.width = 2 * r + 'px'
    return { button, r, dx, dy, x: width / 2 + dx * 0.82, y: height / 2 + dy * 0.82, vx: 0, vy: 0 }
  })
}

type Body = ReturnType<typeof layout>[number]

function resolve(bodies: Body[], width: number, height: number) {
  for (let pass = 0; pass < 4; pass++) {
    for (const [i, a] of bodies.entries()) {
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]!
        const dx = a.x - b.x
        const dy = a.y - b.y
        const distance = Math.hypot(dx, dy)
        const overlap = (a.r + b.r) * 1.055 + 3 - distance
        if (overlap <= 0) continue
        const push = overlap / (2 * (distance || 1))
        a.x += dx * push
        a.y += dy * push
        b.x -= dx * push
        b.y -= dy * push
      }
      const edge = a.r * 1.1 + 3
      a.x = Math.max(edge, Math.min(width - edge, a.x))
      a.y = Math.max(edge, Math.min(height - edge, a.y))
    }
  }
}

export function useSpheres(group: string, paused: boolean) {
  const field = useRef<HTMLDivElement>(null)
  const { reduced, allowPerspective, smallScreen } = useMotionSettings()
  const precisePointer = allowPerspective && !smallScreen
  const visible = useInView(field)
  const { scrollYProgress } = useScroll({ target: field, offset: ['start end', 'end start'] })

  useLayoutEffect(() => {
    const el = field.current
    if (!el) return
    let bodies: Body[] = []
    let frame = 0
    let previous = 0
    let width = 0
    let height = 0
    let pointer: { x: number; y: number } | null = null
    const moving = visible && !paused && !reduced
    function track(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const rect = el!.getBoundingClientRect()
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    function clear() { pointer = null }
    function draw(now: number) {
      const dt = Math.min(0.032, (now - previous) / 1000)
      previous = now
      const progress = midpointProgress(scrollYProgress.get())
      const spread = moving ? Math.sin(progress * Math.PI / 2) : 0
      for (const [i, b] of bodies.entries()) {
        const phase = now * 0.00085 + i * 4.1
        const scale = 0.77 + spread * (0.26 + 0.065 * Math.cos(i * 7))
        const twist = 0.14 - spread * 0.07
        let tx = width / 2 + b.dx * scale - b.dy * twist + Math.sin(i * 3.7) * b.r * 0.3
        let ty = height / 2 + b.dy * scale + b.dx * twist + Math.cos(i * 2.6) * b.r * 0.3
        if (moving) {
          tx += Math.sin(phase) * 2
          ty += Math.cos(phase * 1.2) * 3
          if (pointer) {
            const dx = b.x - pointer.x
            const dy = b.y - pointer.y
            const d = Math.hypot(dx, dy)
            const force = Math.max(0, 1 - d / 155) ** 2 * 35 / Math.max(34, d)
            tx += dx * force
            ty += dy * force
          }
        }
        if (!moving || !now) { b.x = tx; b.y = ty }
        b.vx += ((tx - b.x) * 105 - b.vx * 19) * dt
        b.vy += ((ty - b.y) * 105 - b.vy * 19) * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
      }
      resolve(bodies, width, height)
      for (const b of bodies) {
        b.button.style.transform = 'translate3d(' + (b.x-b.r) + 'px,' + (b.y-b.r) + 'px,0) rotate(' + Math.max(-2, Math.min(2, b.vx * 0.045)) + 'deg)'
        const shift = Math.max(112 - b.x, Math.min(width - 112 - b.x, 0))
        b.button.style.setProperty('--shift', shift + 'px')
      }
      if (moving) frame = requestAnimationFrame(draw)
    }
    function resize() {
      cancelAnimationFrame(frame)
      width = el!.clientWidth
      height = el!.clientHeight
      bodies = layout(el!)
      draw(0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()
    if (moving && precisePointer) {
      el.addEventListener('pointermove', track)
      el.addEventListener('pointerleave', clear)
    }
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', track)
      el.removeEventListener('pointerleave', clear)
    }
  }, [visible, paused, group, reduced, precisePointer, scrollYProgress])
  return field
}
