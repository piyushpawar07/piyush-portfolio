import { useState } from 'react'
import { Frown, Meh, Pause, Play, RotateCcw, ScanFace, Smile } from 'lucide-react'
import { DemoHeading } from './DemoHeading'
import { useDemoPlayback } from '../../hooks/useDemoPlayback'

const expressions = [
  { name: 'Happy', Icon: Smile, mix: 'Upbeat mix', height: 1, speed: 4.4, depth: 0.36, angle: 8 },
  { name: 'Neutral', Icon: Meh, mix: 'Focus mix', height: 0.76, speed: 3.2, depth: 0.28, angle: 13 },
  { name: 'Sad', Icon: Frown, mix: 'Calm mix', height: 0.52, speed: 2.1, depth: 0.21, angle: 4 },
] as const

// A deterministic illustration, independent of camera or audio input.
const bars = Array.from({ length: 97 }, (_, index) => {
  const x = index / 96
  const envelope = Math.sin(x * Math.PI) * (0.68 + 0.32 * Math.cos(x * 10 * Math.PI))
  return 1.6 + 57 * envelope * (0.33 + 0.67 * Math.cos(index * 1.73) ** 2)
})
const duration = 4800

export function MoodifyPreview() {
  const [expression, setExpression] = useState<(typeof expressions)[number]>(expressions[0])
  const { root, graphic, state, play, togglePause, reduced } = useDemoPlayback(duration, (elapsed, wave) => {
    // Fade the pulse at both ends. Scaling toward the center keeps every bar in bounds.
    const depth = expression.depth * Math.sin(Math.PI * elapsed / duration)
    const phase = elapsed / 1000 * expression.speed
    const lines = wave.children
    for (let i = 0; i < lines.length; i++) {
      const scale = 1 - depth * (1 + 0.78 * Math.sin(i * 0.21 - phase) + 0.22 * Math.sin(i * 0.09 + phase * 1.4))
      const transform = 'scale(1 ' + scale.toFixed(3) + ')'
      const bar = lines[i]!
      if (bar.getAttribute('transform') !== transform) bar.setAttribute('transform', transform)
    }
  })
  const playing = state === 'playing'
  const paused = state === 'paused'

  return (
    <div ref={root} className="illustration moodify" data-mood={expression.name}>
      <DemoHeading><ScanFace aria-hidden /> Expression mix</DemoHeading>
      <div className="mood-content">
        <div className="expressions" role="group" aria-label="Expressions">
          {expressions.map(item => (
            <button key={item.name} type="button" aria-pressed={item === expression}
              onClick={() => { setExpression(item); play() }}>
              <item.Icon aria-hidden />{item.name}
            </button>
          ))}
        </div>
        <svg className="sound-wave" viewBox="0 0 600 128" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="amplitude" gradientUnits="userSpaceOnUse" x2="600">
              <stop stopColor="var(--cool)" stopOpacity=".35" />
              <stop offset=".25" stopColor="var(--cool)" />
              <stop offset=".55" stopColor="var(--tint)" />
              <stop offset=".85" stopColor="var(--warm)" />
              <stop offset="1" stopColor="var(--warm)" stopOpacity=".3" />
            </linearGradient>
          </defs>
          <g transform="translate(0 64)" stroke="url(#amplitude)" strokeWidth="3.4" strokeLinecap="round">
            <g ref={graphic} style={{ transform: 'scaleY(' + expression.height + ')' }}>
              {bars.map((half, index) => <path key={index} d={`M${12 + index * 6} ${-half}v${half * 2}`} />)}
            </g>
          </g>
        </svg>
        <div className="mix">
          <svg viewBox="0 0 56 56" aria-hidden="true">
            <rect width="56" height="56" fill="var(--art)" />
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} cx="28" cy="28" rx="13" ry="32" fill="none" stroke="#ddd5ff" strokeWidth=".85"
                style={{ transform: 'rotate(' + (i * expression.angle - 26) + 'deg)' }} />
            ))}
          </svg>
          <div role="status"><small>Silent preview</small><span key={expression.name}>{expression.mix}</span></div>
          {!reduced && (
            <div className="wave-controls">
              <button type="button" className="demo-icon"
                aria-label={playing ? 'Pause waveform' : paused ? 'Resume waveform' : 'Animate waveform'}
                onClick={playing || paused ? togglePause : play}>
                {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
              </button>
              <button type="button" className="demo-icon" aria-label="Replay waveform" onClick={play}>
                <RotateCcw aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
