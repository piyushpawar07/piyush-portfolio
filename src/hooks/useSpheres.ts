import { useLayoutEffect, useRef } from 'react'
import { useSectionProgress } from './useSectionProgress'
import { useMotionSettings } from './useMotionSettings'
import { springs } from '../components/animations/motion'

function layout(buttons: HTMLButtonElement[], width: number, height: number) {
  // A centre, six neighbours and an outer ring. Stretch the spacing, never the logos.
  const size = Math.min(110, (Math.min(width, height) - 14) / 4.9)
  const stretchX = Math.min(1.56, (width - size - 12) / (4 * size))
  const stretchY = Math.min(1.48, (height - size - 12) / (4 * size))
  return buttons.map((button, i) => {
    const ring = i === 0 ? 0 : i <= 6 ? 1 : 1.94
    const angle = (i <= 6 ? i / 6 : (i - 7) / (buttons.length - 7)) * 2 * Math.PI
      + (i <= 6 ? 0.18 : -0.13) + 0.045 * Math.sin(4 * i)
    const r = Math.max(21, size * (0.383 + 0.044 * Math.cos(i * 2.3)))
    const dx = ring * Math.cos(angle) * stretchX * size
    const dy = ring * Math.sin(angle) * stretchY * size
    button.style.width = 2 * r + 'px'
    return {
      button, r, dx, dy, x: width / 2 + dx * 0.82, y: height / 2 + dy * 0.82,
      vx: 0, vy: 0, phase: i * 2.4, frequency: 0.68 + 0.19 * Math.sin(i * 3.7),
      shift: NaN, pinned: false,
    }
  })
}

type Body = ReturnType<typeof layout>[number]

function separate(bodies: Body[], width: number, height: number) {
  for (let pass = 0; pass < 6; pass++) {
    let contact = false
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i]!
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]!
        const dx = a.x - b.x
        const dy = a.y - b.y
        const minimum = a.r + b.r + 5
        const squared = dx * dx + dy * dy
        if (squared >= minimum * minimum) continue
        contact = true
        const distance = Math.sqrt(squared) || 1
        const push = (minimum - distance) / distance
        const share = a.pinned ? 0 : b.pinned ? 1 : 0.5
        a.x += dx * push * share
        a.y += dy * push * share
        b.x -= dx * push * (1 - share)
        b.y -= dy * push * (1 - share)
      }
      const edge = a.r + 5
      const x = Math.max(edge, Math.min(width - edge, a.x))
      const y = Math.max(edge, Math.min(height - edge, a.y))
      if (x !== a.x) { a.vx = 0; contact = true }
      if (y !== a.y) { a.vy = 0; contact = true }
      a.x = x
      a.y = y
    }
    if (!contact) break
  }
}

export function useSpheres() {
  const field = useRef<HTMLDivElement>(null)
  const { reduced, allowPerspective, smallScreen } = useMotionSettings()
  const precise = allowPerspective && !smallScreen
  const { expansion } = useSectionProgress(field)

  useLayoutEffect(() => {
    const el = field.current
    if (!el) return
    const buttons = Array.from(el.querySelectorAll('button'))
    let bodies: Body[] = []
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let clock = 0
    let visible = false
    let pointer: { x: number; y: number; target: Element | null } | null = null

    function track(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target.closest('button') : null
      const rect = el!.getBoundingClientRect()
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, target }
    }
    function clear() { pointer = null }

    function paint() {
      for (const b of bodies) {
        const rotation = Math.max(-1.5, Math.min(1.5, b.vx * 0.026))
        b.button.style.transform = 'translate3d(' + (b.x - b.r).toFixed(2) + 'px,' +
          (b.y - b.r).toFixed(2) + 'px,0) rotate(' + rotation.toFixed(2) + 'deg)'
        const shift = Math.round(Math.max(110 - b.x, Math.min(width - 110 - b.x, 0)))
        if (shift !== b.shift) {
          b.button.style.setProperty('--shift', shift + 'px')
          b.shift = shift
        }
      }
    }

    function tick(now: number) {
      const elapsed = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      clock += elapsed
      // Substeps keep the spring response consistent at different refresh rates.
      const steps = Math.max(1, Math.ceil(elapsed * 120))
      const dt = elapsed / steps
      const spread = Math.sin(expansion.get() * Math.PI / 2)
      const focus = document.activeElement
      const { stiffness, damping } = springs.sphere
      for (const b of bodies) {
        b.pinned = b.button === pointer?.target || (!pointer && b.button === focus && b.button.matches(':focus-visible'))
        if (b.pinned) {
          b.vx = b.vy = 0
          continue
        }
        const phase = clock * b.frequency + b.phase
        const scale = 0.79 + spread * (0.21 + Math.sin(b.phase * 3) * 0.036)
        const twist = 0.1 * (1 - spread)
        let tx = width / 2 + b.dx * scale - b.dy * twist + Math.cos(phase) * b.r * 0.13
        let ty = height / 2 + b.dy * scale + b.dx * twist + Math.sin(phase * 1.19) * b.r * 0.16
        if (pointer) {
          const dx = b.x - pointer.x
          const dy = b.y - pointer.y
          const d = Math.hypot(dx, dy)
          const force = Math.max(0, 1 - d / 178) ** 2 * 29 / Math.max(36, d)
          tx += dx * force
          ty += dy * force
        }
        for (let n = 0; n < steps; n++) {
          b.vx += ((tx - b.x) * stiffness - b.vx * damping) * dt
          b.vy += ((ty - b.y) * stiffness - b.vy * damping) * dt
          b.x += b.vx * dt
          b.y += b.vy * dt
        }
      }
      separate(bodies, width, height)
      paint()
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (visible && !document.hidden && !reduced) frame = requestAnimationFrame(tick)
      else clear()
    }

    function resize() {
      const w = el!.clientWidth
      const h = el!.clientHeight
      if (!w || !h || (w === width && h === height)) return
      const next = layout(buttons, w, h)
      next.forEach((b, i) => {
        const old = bodies[i]
        if (!old) return
        b.x = old.x * w / width
        b.y = old.y * h / height
      })
      width = w
      height = h
      bodies = next
      separate(bodies, width, height)
      paint()
    }
    const size = new ResizeObserver(resize)
    const view = new IntersectionObserver(entries => {
      visible = !!entries.at(-1)?.isIntersecting
      sync()
    })
    resize()
    size.observe(el)
    view.observe(el)
    document.addEventListener('visibilitychange', sync)
    if (precise) {
      window.addEventListener('scroll', clear, { passive: true })
      el.addEventListener('pointermove', track)
      el.addEventListener('pointerleave', clear)
      el.addEventListener('pointercancel', clear)
    }
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('scroll', clear)
      el.removeEventListener('pointermove', track)
      el.removeEventListener('pointerleave', clear)
      el.removeEventListener('pointercancel', clear)
    }
  }, [reduced, precise, expansion])
  return field
}
