import { useRef, type PointerEvent } from 'react'
import { MapPin } from 'lucide-react'
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { personal } from '../../data/personal'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease, reveal, springs, timing } from '../animations/motion'
import { PortraitWave } from '../animations/PortraitWave'

function TechnicalFrame({ reduced }: { reduced: boolean }) {
  return (
    <svg className="technical-frame" viewBox="0 0 400 440" fill="none" aria-hidden="true">
      <g stroke="var(--color-accent)" strokeOpacity=".35">
        <path d="M8 102V338M392 102V338M102 8H298M102 432H298" strokeDasharray="2 6" />
        <path d="M2 220H14M386 220H398M200 2V14M200 426V438" />
      </g>
      {['M8 81V8H81', 'M363 8H392V37', 'M392 359V432H319', 'M37 432H8V403'].map((d, index) => (
        <motion.path key={d} d={d}
          stroke={index % 2 ? 'var(--color-cyan)' : 'var(--color-accent)'}
          strokeOpacity={index % 2 ? 0.56 : 0.86}
          strokeWidth="1.5" initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }} transition={{ ease, duration: reduced ? 0 : timing.hero, delay: reduced ? 0 : 0.24 }} />
      ))}
      {!reduced && <path className="frame-glint" pathLength="400" stroke="var(--color-cyan)" strokeWidth="2"
        d="M8 81V8H81 M363 8H392V37 M392 359V432H319 M37 432H8V403" />}
    </svg>
  )
}

export function Portrait() {
  const { allowPerspective, reduced } = useMotionSettings()
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const size = useRef({ width: 1, height: 1 })
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const dampedX = useSpring(x, springs.gentle)
  const dampedY = useSpring(y, springs.gentle)
  const rotateY = useTransform(dampedX, [-1, 1], [-1.7, 1.7])
  const rotateX = useTransform(dampedY, [-1, 1], [1.4, -1.4])
  const driftX = useTransform(dampedX, [-1, 1], [10, -10])
  const driftY = useTransform(dampedY, [-1, 1], [8, -8])
  const lightX = useTransform(dampedX, value => value * 58)
  const lightY = useTransform(dampedY, value => value * 44)
  const waveX = useTransform(dampedX, value => value * 22)
  const frameX = useTransform(dampedX, value => value * 4)
  const frameY = useTransform(dampedY, value => value * 3)
  const { scrollY } = useScroll()
  const parallax = useTransform(scrollY, [0, 650], [0, 14])

  function respond(event: PointerEvent<HTMLDivElement>) {
    if (!allowPerspective || event.pointerType !== 'mouse') return
    // Children ignore pointer events, so the offsets stay local to the stable stage.
    x.set(event.nativeEvent.offsetX / size.current.width * 2 - 1)
    y.set(event.nativeEvent.offsetY / size.current.height * 2 - 1)
  }

  function reset() {
    x.set(0)
    y.set(0)
  }

  return (
    <figure className="portrait">
      <div className="portrait-stage" ref={stage}
        onPointerEnter={event => {
          const { clientWidth, clientHeight } = event.currentTarget
          size.current = { width: clientWidth, height: clientHeight }
          respond(event)
        }}
        onPointerMove={respond} onPointerLeave={reset} onPointerCancel={reset}>
        <motion.div className="portrait-field" style={allowPerspective ? { x: driftX, y: driftY } : {}}>
          <motion.div className="portrait-light" style={allowPerspective ? { x: lightX, y: lightY } : {}} />
          <motion.div className="wave-depth" style={allowPerspective ? { x: waveX } : {}}>
            <PortraitWave moving={!reduced && visible} />
          </motion.div>
        </motion.div>
        <motion.div className="portrait-plane"
          style={{ rotateX: allowPerspective ? rotateX : 0, rotateY: allowPerspective ? rotateY : 0,
            y: reduced ? 0 : parallax }}>
          <motion.div className="portrait-reveal"
            initial={reduced ? false : { clipPath: 'inset(0% 0% 32% 0%)', y: 10, opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1 }}
            transition={{ ease, duration: reduced ? 0 : timing.hero, delay: reduced ? 0 : 0.12 }}>
            <img {...personal.portrait} alt={personal.displayName} fetchPriority="high" />
          </motion.div>
          <motion.div className="frame-depth" style={allowPerspective ? { x: frameX, y: frameY } : {}}>
            <TechnicalFrame reduced={reduced} />
          </motion.div>
        </motion.div>
      </div>
      <motion.figcaption {...reveal(reduced, 0.42, 0.44, 8)}>
        <MapPin aria-hidden size={16} />{personal.location}
      </motion.figcaption>
    </figure>
  )
}
