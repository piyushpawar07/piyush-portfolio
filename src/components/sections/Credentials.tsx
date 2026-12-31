import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, FileText, X, ZoomIn, ZoomOut } from 'lucide-react'
import { animate, motion, useInView, useScroll, useSpring, useTransform } from 'motion/react'
import { education } from '../../data/education'
import { certifications } from '../../data/certifications'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease, entrance, inView, springs, timing } from '../animations/motion'
import { Button, TextLink } from '../common/Button'
import { Container } from '../layout/Container'

const [credential] = certifications
const date = new Date(credential.issued).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

function Grade() {
  const [{ cgpa, scale }] = education
  const number = useRef<HTMLSpanElement>(null)
  const visible = useInView(number, { once: true })
  const { reduced } = useMotionSettings()
  const finished = useRef(false)

  useEffect(() => {
    const node = number.current
    if (!node || finished.current) return
    if (reduced) {
      node.textContent = cgpa.toFixed(2)
      finished.current = true
      return
    }
    if (!visible) {
      node.textContent = '0.00'
      return
    }
    const count = animate(0, cgpa, {
      duration: 0.85, ease,
      onUpdate: value => { node.textContent = value.toFixed(2) },
      onComplete: () => { finished.current = true },
    })
    return () => count.stop()
  }, [visible, reduced, cgpa])

  return (
    <p className="grade">
      CGPA <span className="sr-only">{cgpa.toFixed(2)}</span>
      <strong aria-hidden ref={number}>{cgpa.toFixed(2)}</strong>/{scale}
    </p>
  )
}

function Timeline() {
  const list = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 82%', 'end 82%'] })
  const line = useSpring(scrollYProgress, springs.responsive)
  const { reduced } = useMotionSettings()

  return (
    <section aria-labelledby="education-title">
      <motion.div {...inView(reduced)}>
        <p className="work-label">ACADEMIC BACKGROUND</p>
        <h2 id="education-title">Education<span>.</span></h2>
      </motion.div>
      <ol ref={list} className="timeline">
        {education.map((item, index) => (
          <motion.li key={item.from} initial={reduced ? false : 'hidden'} whileInView="visible"
            viewport={{ once: true, margin: '0px 0px -8% 0px' }} {...(reduced && { animate: 'visible' })}>
            {index === 0 && <motion.span aria-hidden className="timeline-line"
              style={{ scaleY: reduced ? 1 : line }} />}
            <motion.span aria-hidden className="timeline-node" variants={{
              hidden: { opacity: 0.2, scale: 0.6 },
              visible: { opacity: 1, scale: 1, transition: { ...springs.responsive, delay: reduced ? 0 : index * timing.stagger } },
            }} />
            <motion.div variants={entrance(reduced)}>
              <p className="years">{item.from}–{item.to}</p>
              <h3>{item.degree}</h3>
              <p>{item.institution}</p>
              {'cgpa' in item ? <Grade /> : <p className="score">Percentage: {item.percentage.toFixed(2)}%</p>}
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

function Preview({ close, imageAvailable }: { close: () => void; imageAvailable: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { smallScreen } = useMotionSettings()
  const [zoom, setZoom] = useState(false)
  const [showPdf, setShowPdf] = useState(!imageAvailable)
  const canEmbed = !smallScreen && navigator.pdfViewerEnabled && !matchMedia('(any-pointer: coarse)').matches

  const embed = showPdf && canEmbed

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  const image = imageAvailable
    ? <img src={credential.image} alt={credential.name} width="1584" height="1224" />
    : <p>Use the PDF link to open the original certificate.</p>

  return (
    <dialog className="certificate-dialog" ref={dialog} aria-labelledby="preview-title"
      onClose={close} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div>
        <header>
          <h3 id="preview-title">{credential.name}</h3>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close certificate"><X aria-hidden /></button>
        </header>
        {embed ? (
          <object type="application/pdf" data={credential.file + '#view=Fit'} aria-label={credential.name}>
            {image}
          </object>
        ) : (
          <div className="certificate-page" data-zoom={zoom} tabIndex={0} role="region" aria-label="Certificate page">
            {image}
          </div>
        )}
        <div className="preview-tools">
          {!embed && imageAvailable && (
            <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? 'Fit to screen' : 'Zoom in'}>
              {zoom ? <ZoomOut /> : <ZoomIn />}
            </button>
          )}
          {canEmbed && imageAvailable && (
            <button type="button" className="switch-view" onClick={() => setShowPdf(!showPdf)}>
              {embed ? 'Image view' : 'PDF viewer'}
            </button>
          )}
          <TextLink href={credential.file} target="_blank" rel="noopener noreferrer">
            Open PDF in a new tab <ArrowUpRight size={17} aria-hidden />
          </TextLink>
        </div>
      </div>
    </dialog>
  )
}

function Certificate() {
  const [open, setOpen] = useState(false)
  const [available, setAvailable] = useState(true)
  const trigger = useRef<HTMLButtonElement>(null)
  const { allowPerspective, reduced } = useMotionSettings()
  const x = useSpring(0, springs.gentle)
  const y = useSpring(0, springs.gentle)
  const light = useTransform(x, [-3, 3], ['-65%', '65%'])

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (!allowPerspective || event.pointerType !== 'mouse') return
    const { offsetX, offsetY } = event.nativeEvent
    x.set((offsetX / event.currentTarget.clientWidth - 0.5) * 6)
    y.set((0.5 - offsetY / event.currentTarget.clientHeight) * 6)
  }

  function reset() {
    x.set(0)
    y.set(0)
  }

  return (
    <section className="credential" aria-labelledby="certification-title">
      <motion.div {...inView(reduced)}>
        <p className="work-label">PROFESSIONAL CREDENTIAL</p>
        <h2 id="certification-title">Certification<span>.</span></h2>
      </motion.div>
      {available && (
        <button type="button" className="certificate-art" aria-label="Preview Azure certificate"
          aria-haspopup="dialog" onClick={event => {
            trigger.current = event.currentTarget
            setOpen(true)
          }}
          onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset} onBlur={reset}>
          <motion.span style={allowPerspective ? { rotateX: y, rotateY: x } : { rotateX: 0, rotateY: 0 }}>
            <img src={credential.image} width="1584" height="1224" loading="lazy" alt=""
              onError={() => setAvailable(false)} />
            {allowPerspective && <motion.i aria-hidden style={{ x: light }} />}
          </motion.span>
        </button>
      )}
      <h3>{credential.name}</h3>
      <p className="issued">{credential.issuer} · {credential.exam} · Issued <time dateTime={credential.issued}>{date}</time></p>
      <div className="certificate-actions">
        <Button variant="secondary" aria-haspopup="dialog" onClick={event => {
          trigger.current = event.currentTarget
          setOpen(true)
        }}>
          <FileText size={16} aria-hidden /> View Certificate
        </Button>
        <TextLink href={credential.verification} target="_blank" rel="noopener noreferrer">
          Verify Credential <ArrowUpRight size={16} aria-hidden />
        </TextLink>
      </div>
      <p className="verify-note">Use the code on the certificate to verify it on Certiport.</p>
      {open && <Preview imageAvailable={available} close={() => {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
        trigger.current = null
      }} />}
    </section>
  )
}

export function Credentials() {
  return (
    <div id="education" className="profile-section credentials" tabIndex={-1}>
      <Container>
        <Timeline />
        <Certificate />
      </Container>
    </div>
  )
}
