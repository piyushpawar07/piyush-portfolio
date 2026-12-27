import { useEffect, useRef, useState, type CSSProperties, type MouseEventHandler } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { navigation } from '../../data/navigation'
import { personal } from '../../data/personal'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import type { SectionLink } from '../../types/content'
import { reveal, springs } from '../animations/motion'
import { Container } from './Container'
import { ButtonLink } from '../common/Button'

export function Navigation({ onFollow }: { onFollow?: MouseEventHandler<HTMLAnchorElement> }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const prefix = onFollow ? '' : '/'
  const [section, setActive] = useState<SectionLink['href']>('#home')
  const active = onFollow ? section : '#work'
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { reduced, smallScreen } = useMotionSettings()

  useEffect(() => {
    const sections = navigation.map(({ href }) => ({ href, element: document.querySelector(href) }))
    function track() {
      setScrolled(window.scrollY > 8)
      const current = sections.filter(({ element }) =>
        element && element.getBoundingClientRect().top <= window.innerHeight * 0.35,
      ).at(-1)
      setActive(current?.href ?? '#home')
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])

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
                onClick={event => {
                  if (open) {
                    toggle.current?.focus()
                    setOpen(false)
                  }
                  onFollow?.(event)
                }}>
                {label}
                {active === href && (
                  <motion.span className="active-line" aria-hidden
                    {...(!reduced && !smallScreen && { layoutId: 'active-section' })}
                    initial={reduced ? false : { scaleX: 0 }} animate={{ scaleX: 1 }}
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
    </header>
  )
}
