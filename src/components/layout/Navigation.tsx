import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { motion, useMotionValue } from 'motion/react'
import { navigation } from '../../data/navigation'
import { personal } from '../../data/personal'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import type { SectionLink } from '../../types/content'
import { reveal, springs } from '../animations/motion'
import { Container } from './Container'
import { ButtonLink } from '../common/Button'

export function Navigation() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const home = useLocation().pathname === '/'
  const prefix = home ? '' : '/'
  const [section, setActive] = useState<SectionLink['href']>('#home')
  const active = home ? section : '#work'
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { reduced, smallScreen } = useMotionSettings()

  const progress = useMotionValue(0)

  useEffect(() => {
    const sections = home ? navigation.map(({ href }) => ({ href, element: document.querySelector(href), top: 0 })).reverse() : []
    let range = 0
    let raised = false
    let previous: SectionLink['href'] | undefined

    function track() {
      const y = window.scrollY
      progress.set(range ? Math.max(0, Math.min(1, y / range)) : 0)
      if ((y > 8) !== raised) {
        raised = y > 8
        setScrolled(raised)
      }
      if (!home) return
      const marker = y + window.innerHeight * 0.35
      const current = range && y >= range - 2 ? '#contact'
        : sections.find(section => section.top <= marker)?.href ?? '#home'
      if (current !== previous) {
        previous = current
        setActive(current)
      }
    }

    function measure() {
      range = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      for (const section of sections) {
        section.top = section.element ? section.element.getBoundingClientRect().top + window.scrollY : Infinity
      }
      track()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    measure()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', measure)
    }
  }, [home, progress])

  useEffect(() => {
    if (!open) return
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    function closeOnResize() {
      if (toggle.current?.offsetParent === null) setOpen(false)
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    window.addEventListener('resize', closeOnResize)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      window.removeEventListener('resize', closeOnResize)
    }
  }, [open])

  return (
    <header ref={header} className="site-header" data-raised={scrolled || open}>
      <Container>
        <motion.div className="nav-bar" {...reveal(reduced, 0, 0.44, -8)}>
          <a className="initials" href={prefix + '#home'} aria-label={`${personal.displayName} home`}
            onClick={() => setOpen(false)}>
            <img src="/pp.svg" width="50" height="37" alt="" />
          </a>
          <button type="button" className="nav-toggle" ref={toggle}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open} aria-controls="primary-navigation"
            onClick={() => setOpen(!open)}>
            <span className="menu-icon" aria-hidden="true"><span /></span>
          </button>
          <nav aria-label="Primary" id="primary-navigation" data-open={open} inert={smallScreen && !open}>
            {navigation.map(({ label, href }, index) => (
              <a key={href} href={prefix + href} aria-current={active === href ? 'location' : undefined}
                style={{ '--link-index': index } as CSSProperties}
                onClick={() => {
                  if (open) {
                    toggle.current?.focus()
                    setOpen(false)
                  }
                }}>
                {label}
                {active === href && (
                  <motion.span className="active-line" aria-hidden
                    {...(!reduced && !smallScreen && { layoutId: 'active-section' })}
                    initial={false}
                    transition={springs.responsive} />
                )}
              </a>
            ))}
          </nav>
          <ButtonLink className="nav-resume" variant="secondary" href={personal.resume}
            target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            Resume <ArrowUpRight aria-hidden size={17} />
          </ButtonLink>
        </motion.div>
      </Container>
      <motion.div className="scroll-progress" aria-hidden style={{ scaleX: progress }} />
    </header>
  )
}
