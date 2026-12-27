import type { MouseEventHandler } from 'react'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { motion } from 'motion/react'
import { personal } from '../../data/personal'
import { contactLinks } from '../../data/socials'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease, reveal, timing } from '../animations/motion'
import { ButtonLink, TextLink } from '../common/Button'
import { Container } from '../layout/Container'
import { Portrait } from './Portrait'

const icons = {
  GitHub: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.13v3.16c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .8Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M3.3 1h17.4A2.3 2.3 0 0 1 23 3.3v17.4a2.3 2.3 0 0 1-2.3 2.3H3.3A2.3 2.3 0 0 1 1 20.7V3.3A2.3 2.3 0 0 1 3.3 1ZM6.1 4a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 1 0 0-3.7ZM4.5 9v10.6h3.2V9Zm5.5 0v10.6h3.25v-5.2c0-1.4.28-2.7 2.02-2.7 1.69 0 1.7 1.56 1.7 2.8v5.1h3.26v-5.78c0-2.85-.61-5.08-3.99-5.08-1.58 0-2.64.85-3.08 1.68V9Z" />
    </svg>
  ),
  Email: <Mail aria-hidden strokeWidth={1.75} />,
}

export function Hero({ onFollow }: { onFollow: MouseEventHandler<HTMLAnchorElement> }) {
  const { reduced } = useMotionSettings()
  return (
    <Container>
      <section className="hero" aria-labelledby="hero-name">
        <div className="intro">
          <motion.p className="availability" {...reveal(reduced, 0.1, 0.4, 8)}>
            {personal.availability}
          </motion.p>
          <h1 id="hero-name">
            <motion.span initial={reduced ? false : { y: '104%' }} animate={{ y: 0 }}
              transition={{ ease, duration: reduced ? 0 : timing.hero, delay: reduced ? 0 : 0.15 }}>
              {personal.displayName}<span className="text-accent">.</span>
            </motion.span>
          </h1>
          <motion.p className="job" {...reveal(reduced, 0.25, 0.55)}>
            {personal.role}
          </motion.p>
        </div>
        <Portrait />
        <div className="details">
          <motion.p className="description" {...reveal(reduced, 0.35, 0.5)}>
            {personal.introduction}
          </motion.p>
          <motion.div className="hero-actions" {...reveal(reduced, 0.45, 0.5)}>
            <ButtonLink href="#work" onClick={onFollow}>
              Explore my work <ArrowRight aria-hidden size={18} />
            </ButtonLink>
            <ButtonLink href={personal.resume} variant="secondary" download>
              <Download aria-hidden size={17} /> Download resume
            </ButtonLink>
          </motion.div>
          <motion.div className="socials" {...reveal(reduced, 0.52, 0.46)}>
            {contactLinks.map(({ name, href }) => (
              <TextLink href={href} key={name}
                target={name === 'Email' ? '_self' : '_blank'} rel="noopener noreferrer">
                {icons[name]} {name}
              </TextLink>
            ))}
          </motion.div>
        </div>
      </section>
    </Container>
  )
}
