import { Frown, Meh, Music2, ScanFace, Smile } from 'lucide-react'

const expressions = [
  { name: 'Happy', Icon: Smile },
  { name: 'Neutral', Icon: Meh },
  { name: 'Sad', Icon: Frown },
]

// A deterministic illustration, independent of camera or audio input.
const bars = Array.from({ length: 97 }, (_, index) => {
  const x = index / 96
  const envelope = Math.sin(x * Math.PI) * (0.68 + 0.32 * Math.cos(x * 10 * Math.PI))
  return 1.6 + 57 * envelope * (0.33 + 0.67 * Math.cos(index * 1.73) ** 2)
})

export function MoodifyPreview() {
  return (
    <div className="illustration moodify">
      <div className="preview-heading">
        <ScanFace aria-hidden /> Expression mix <span>Illustrative preview</span>
      </div>
      <div className="mood-content">
        <ul className="expressions" aria-label="Expressions">
          {expressions.map(({ name, Icon }) => (
            <li key={name}>
              <Icon aria-hidden />{name}
              {name === 'Happy' && <span className="sr-only">selected</span>}
            </li>
          ))}
        </ul>
        <svg className="sound-wave" viewBox="0 0 600 128" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="amplitude" gradientUnits="userSpaceOnUse" x2="600">
              <stop stopColor="#737aff" stopOpacity=".35" />
              <stop offset=".25" stopColor="#8b90ff" />
              <stop offset=".55" stopColor="#d1acff" />
              <stop offset=".85" stopColor="#a27bff" />
              <stop offset="1" stopColor="#a27bff" stopOpacity=".3" />
            </linearGradient>
          </defs>
          <g stroke="url(#amplitude)" strokeWidth="3.4" strokeLinecap="round">
            {bars.map((half, index) => (
              <path key={index} d={`M${12 + index * 6} ${64 - half}v${half * 2}`} />
            ))}
          </g>
        </svg>
        <div className="mix">
          <svg viewBox="0 0 56 56" aria-hidden="true">
            <rect width="56" height="56" fill="#5651aa" />
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} cx="28" cy="28" rx="13" ry="32" fill="none" stroke="#ddd5ff" strokeWidth=".85"
                transform={`rotate(${i * 8 - 26} 28 28)`} />
            ))}
          </svg>
          <div><small>Recommended for you</small>Upbeat mix</div>
          <Music2 aria-hidden />
        </div>
      </div>
    </div>
  )
}
