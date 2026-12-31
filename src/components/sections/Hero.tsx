import { ArrowRight, Download, Mail } from 'lucide-react'
import { motion } from 'motion/react'
import { personal } from '../../data/personal'
import { contactLinks } from '../../data/socials'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease, reveal, timing } from '../animations/motion'
import { ButtonLink, TextLink } from '../common/Button'
import { GitHubMark } from '../common/GitHubMark'
import { Container } from '../layout/Container'
import { Portrait } from './Portrait'

const icons = {
  GitHub: <GitHubMark />,
  LinkedIn: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M3.3 1h17.4A2.3 2.3 0 0 1 23 3.3v17.4a2.3 2.3 0 0 1-2.3 2.3H3.3A2.3 2.3 0 0 1 1 20.7V3.3A2.3 2.3 0 0 1 3.3 1ZM6.1 4a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 1 0 0-3.7ZM4.5 9v10.6h3.2V9Zm5.5 0v10.6h3.25v-5.2c0-1.4.28-2.7 2.02-2.7 1.69 0 1.7 1.56 1.7 2.8v5.1h3.26v-5.78c0-2.85-.61-5.08-3.99-5.08-1.58 0-2.64.85-3.08 1.68V9Z" />
    </svg>
  ),
  Email: <Mail aria-hidden strokeWidth={1.75} />,
}

export function Hero() {
  const { reduced } = useMotionSettings()
  return (
    <Container>
      <section className="hero" aria-labelledby="hero-name">
        <div className="intro">
          <motion.p className="availability" {...reveal(reduced, 0.04, 0.4, 8)}>
            {personal.availability}
          </motion.p>
          <h1 id="hero-name">
            <motion.span initial={reduced ? false : { y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              transition={{ ease, duration: reduced ? 0 : timing.hero, delay: reduced ? 0 : 0.1 }}>
              {personal.displayName}<span className="text-accent">.</span>
            </motion.span>
          </h1>
          <motion.p className="job" {...reveal(reduced, 0.18, 0.5)}>
            {personal.role}
          </motion.p>
        </div>
        <Portrait />
        <div className="details">
          <motion.p className="description" {...reveal(reduced, 0.26, 0.48)}>
            {personal.introduction}
          </motion.p>
          <motion.div className="hero-actions" {...reveal(reduced, 0.34, 0.46)}>
            <ButtonLink href="#work">
              Explore my work <ArrowRight aria-hidden size={18} />
            </ButtonLink>
            <ButtonLink href={personal.resume} variant="secondary" download>
              <Download aria-hidden size={17} /> Download resume
            </ButtonLink>
          </motion.div>
          <motion.div className="socials" {...reveal(reduced, 0.42, 0.44)}>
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
