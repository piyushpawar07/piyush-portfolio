import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { Navigation } from '../components/layout/Navigation'
import { Hero } from '../components/sections/Hero'
import { WorkSection } from '../components/sections/WorkSection'
import { ButtonLink } from '../components/common/Button'
import { navigation } from '../data/navigation'
import { personal } from '../data/personal'
import { contactLinks } from '../data/socials'
import type { SectionLink } from '../types/content'
import '../styles/home.css'

// A real section with the matching id automatically takes precedence.
const [, , email] = contactLinks
const alternatives = {
  '#about': { text: 'My resume covers my education, skills and experience.', label: 'View resume', href: personal.resume },
  '#services': { text: 'Have a project in mind? Email me to discuss what you need.', label: 'Email me', href: email.href },
  '#contact': { text: personal.availability, label: personal.email, href: email.href },
}

export function Home() {
  const [pending, setPending] = useState<Extract<SectionLink, { href: keyof typeof alternatives }> | null>(() => {
    const target = navigation.find(link => link.href === window.location.hash)
    return target && target.href !== '#home' && target.href !== '#work' ? target : null
  })
  const dialog = useRef<HTMLDialogElement>(null)
  const fallback = pending && alternatives[pending.href]

  useEffect(() => {
    // A direct fragment request can arrive before React mounts the target.
    const target = navigation.find(link => link.href === window.location.hash)
    const element = target && document.querySelector<HTMLElement>(target.href)
    element?.focus({ preventScroll: true })
    element?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (pending) dialog.current?.showModal()
  }, [pending])

  function follow(event: MouseEvent<HTMLAnchorElement>) {
    const section = navigation.find(link => link.href === event.currentTarget.hash)
    if (!section || section.href === '#home' || section.href === '#work' || document.querySelector(section.href)) return
    event.preventDefault()
    setPending(section)
  }

  return (
    <div className="portfolio">
      <a className="skip" href="#home">Skip to content</a>
      <Navigation onFollow={follow} />
      <main id="home" tabIndex={-1}>
        <title>Piyush Pawar · Full Stack Developer</title>
        <meta name="description" content={personal.introduction} />
        <Hero />
        <WorkSection />
      </main>
      <dialog ref={dialog} className="section-dialog" aria-labelledby="section-name"
        onClose={() => setPending(null)}
        onClick={event => {
          if (event.target === dialog.current) dialog.current?.close()
        }}>
        {pending && fallback && (
          <div>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={20} aria-hidden />
            </button>
            <h2 id="section-name">{pending.label}</h2>
            <p>{fallback.text}</p>
            <ButtonLink href={fallback.href} target={fallback.href.startsWith('mailto:') ? '_self' : '_blank'}
              rel="noopener noreferrer">
              {fallback.label}<ArrowUpRight size={16} aria-hidden />
            </ButtonLink>
          </div>
        )}
      </dialog>
    </div>
  )
}
