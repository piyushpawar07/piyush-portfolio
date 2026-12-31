import { ArrowUp } from 'lucide-react'
import { personal } from '../../data/personal'
import { contactLinks } from '../../data/socials'
import { Container } from './Container'

export function Footer() {
  return (
    <footer className="site-footer">
      <Container>
        <img src="/pp.svg" width="40" height="30" alt={personal.displayName} />
        <p>© {new Date().getFullYear()} · Designed and developed by {personal.displayName}.</p>
        <div>
          {contactLinks.map(({ name, href }) => (
            <a key={name} href={href} target={name === 'Email' ? '_self' : '_blank'}
              rel="noopener noreferrer">{name}</a>
          ))}
          <a href={personal.resume} download>Resume</a>
        </div>
        <a className="back-top" href="#home">Back to top <ArrowUp aria-hidden size={17} /></a>
      </Container>
    </footer>
  )
}
