import layers from './layers.svg'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight, Check, Copy, Download, Image, MoveHorizontal,
  MousePointer2, Palette, Play, RotateCcw, Spline, Type, type LucideIcon,
} from 'lucide-react'
import { Button, ButtonLink, TextLink } from '../components/common/Button'
import { Container } from '../components/layout/Container'
import { entrance, stagger } from '../components/animations/motion'
import { personal } from '../data/personal'
import { socials } from '../data/socials'
import { useMotionSettings } from '../hooks/useMotionSettings'
import { Contour } from './Contour'
import './design-system.css'

const tokens = ['canvas', 'panel', 'surface', 'line', 'ink', 'muted', 'accent', 'cyan', 'available'] as const
const swatches = tokens.map(name => ({
  name,
  value: getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim().toUpperCase(),
}))

function Title({ icon: Icon, children, note }: {
  icon: LucideIcon
  children: ReactNode
  note?: ReactNode
}) {
  return (
    <div className="spec-title">
      <h2><Icon size={20} aria-hidden="true" />{children}</h2>
      <span className="spec-note">{note}</span>
    </div>
  )
}

function ColourPalette() {
  const [notice, setNotice] = useState('')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setNotice(`Copied ${value}`)
    } catch {
      setNotice(`Copy unavailable`)
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 2200)
  }

  return (
    <section>
      <Title icon={Palette} note={
        <span role="status" className="flex items-center gap-2">
          {notice.startsWith('Copied') ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {notice || 'Click to copy'}
        </span>
      }>Colour palette</Title>
      <div className="swatches">
        {swatches.map(({ name, value }) => (
          <button key={name} aria-label={`Copy ${name} ${value}`} onClick={() => copy(value)}>
            <span className="chip" style={{ backgroundColor: value }} />
            <span className="capitalize">{name}</span>
            <code>{value}</code>
          </button>
        ))}
      </div>
    </section>
  )
}

function Typography() {
  return (
    <section>
      <Title icon={Type} note="Geist Sans / Mono">Typography</Title>
      <dl className="type-scale">
        <dt>Display</dt><dd className="text-display font-semibold tracking-[-0.06em]">Geist Sans</dd>
        <dt>Heading</dt><dd className="text-heading font-medium tracking-[-0.045em]">Section heading</dd>
        <dt>Body</dt><dd className="text-body">I build software for the web.</dd>
        <dt>Label</dt><dd className="font-mono text-label text-cyan">Geist Mono · Aa 0123456789</dd>
      </dl>
    </section>
  )
}

function Portrait() {
  const [missing, setMissing] = useState(false)
  return (
    <section>
      <Title icon={Image} note="390 × 480 px">Portrait</Title>
      <figure>
        <div className="photo-mount">
          {missing ? <span>Portrait unavailable</span> : (
            <img {...personal.portrait} alt={personal.displayName} onError={() => setMissing(true)} />
          )}
        </div>
        <figcaption>
          <span>profile.webp</span>
          <TextLink href={personal.portrait.src} target="_blank" rel="noreferrer">
            Open image <ArrowUpRight size={16} aria-hidden />
          </TextLink>
        </figcaption>
      </figure>
    </section>
  )
}

function Spacing() {
  return (
    <section>
      <Title icon={MoveHorizontal} note="8 px base">Spacing</Title>
      <div className="spacing-scale">
        {[1, 2, 3, 4, 6, 8].map(step => (
          <div key={step}>
            <span style={{ height: `calc(var(--spacing-unit) * ${step})` }} />
            {step * 8}
          </div>
        ))}
      </div>
    </section>
  )
}

function MotionSample({ run, replay }: { run: number; replay: () => void }) {
  const { reduced } = useMotionSettings()
  return (
    <section id="motion" tabIndex={-1}>
      <Title icon={Spline} note={reduced ? 'Reduced motion' : '480 ms / 80 ms stagger'}>Motion</Title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <motion.div key={run} className="flex gap-2" aria-hidden="true"
          initial={reduced ? false : 'hidden'} animate="visible" variants={stagger}>
          {[0, 1, 2, 3].map(i => (
            <motion.span key={i} variants={entrance(reduced)}
              className="size-8 rounded-md bg-accent" style={{ backgroundColor: `color-mix(in srgb, var(--color-accent) ${100 - i * 25}%, var(--color-cyan))` }} />
          ))}
        </motion.div>
        <Button variant="secondary" disabled={reduced} onClick={replay}>
          <RotateCcw size={16} aria-hidden />Replay
        </Button>
      </div>
    </section>
  )
}

export default function DesignSystem() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(count => count + 1)

  return (
    <Container>
      <header className="preview-header">
        <div><img width="26" height="26" src={layers} alt="" />{personal.displayName}</div>
        <div className="spec-note"><span className="status-dot" />Development<span className="version">v0.1.0</span></div>
      </header>
      <main className="preview">
        <div className="masthead">
          <Contour />
          <h1>Design system<span className="text-accent">.</span></h1>
          <p>Portfolio foundations, components and motion.</p>
        </div>
        <div className="specs">
          <div>
            <ColourPalette />
            <Typography />
            <section>
              <Title icon={MousePointer2}>Buttons &amp; links</Title>
              <div className="flex flex-wrap items-center gap-4">
                <ButtonLink href="#motion" onClick={replay}><Play size={16} aria-hidden />Motion demo</ButtonLink>
                <ButtonLink href={personal.resume} variant="secondary" download>
                  Resume<Download size={16} aria-hidden />
                </ButtonLink>
                {socials.map(({ name, href }) => (
                  <TextLink href={href} key={name} target="_blank" rel="noreferrer">
                    {name}<ArrowUpRight size={16} aria-hidden />
                  </TextLink>
                ))}
              </div>
            </section>
          </div>
          <div>
            <Portrait />
            <Spacing />
            <MotionSample run={run} replay={replay} />
          </div>
        </div>
      </main>
    </Container>
  )
}
