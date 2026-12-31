import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, MapPin } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { personal } from '../../data/personal'
import { socials } from '../../data/socials'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { entrance, stagger } from '../animations/motion'
import { PortraitWave } from '../animations/PortraitWave'
import { TextLink } from '../common/Button'
import { Container } from '../layout/Container'
import { ContactForm } from './ContactForm'

function CopyEmail() {
  const [feedback, setFeedback] = useState('')
  const timer = useRef<number>(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(personal.email)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the email to copy it')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFeedback(''), 2800)
  }

  return (
    <div className="email-row">
      <a href={'mailto:' + personal.email}>{personal.email}</a>
      <button type="button" aria-label="Copy email" onClick={copy}>
        {feedback === 'Copied' ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
      </button>
      <span role="status">{feedback}</span>
    </div>
  )
}

export function Contact() {
  const section = useRef<HTMLElement>(null)
  const visible = useInView(section)
  const { reduced } = useMotionSettings()
  const item = entrance(reduced, 10)
  return (
    <section id="contact" ref={section} tabIndex={-1} aria-labelledby="contact-title">
      <PortraitWave moving={visible && !reduced} />
      <Container>
        <motion.div className="contact-info" initial={reduced ? false : 'hidden'}
          whileInView="visible" viewport={{ once: true }} variants={reduced ? {} : stagger}
          {...(reduced && { animate: 'visible' })}>
          <motion.p className="work-label" variants={item}>CONTACT</motion.p>
          <h2 id="contact-title">
            <motion.span variants={entrance(reduced, 22)}>
              Let's build something together<span className="text-accent">.</span>
            </motion.span>
          </h2>
          <motion.p className="contact-intro" variants={item}>{personal.contactIntro}</motion.p>
          <motion.div variants={item}>
            <p className="contact-name">{personal.fullName}</p>
            <p className="contact-place"><MapPin aria-hidden size={16} />{personal.location}</p>
          </motion.div>
          <motion.div variants={item}>
            <CopyEmail />
            <div className="contact-links">
              {socials.map(({ name, href }) => (
                <TextLink key={name} href={href} target="_blank" rel="noopener noreferrer">
                  {name} <ArrowUpRight size={15} aria-hidden />
                </TextLink>
              ))}
              <TextLink href={personal.resume} download>Resume <Download size={15} aria-hidden /></TextLink>
            </div>
          </motion.div>
        </motion.div>
        <ContactForm />
      </Container>
    </section>
  )
}
