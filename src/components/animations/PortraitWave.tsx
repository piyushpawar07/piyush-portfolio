import { memo, useId } from 'react'

// Interpolate between two cubic profiles. Only the outer layer moves.
const lines = Array.from({ length: 32 }, (_, index) => {
  const t = index / 31
  return `M0 ${290 - 165*t}
    C130 ${395 - 65*t} 160 ${-55 + 380*t} 316 ${170 + 86*t}
    S520 ${470 - 190*t} 662 ${192 - 34*t}
    S845 ${4 + 330*t} 990 ${145 + 145*t}`
})

export const PortraitWave = memo(function PortraitWave({ moving }: { moving: boolean }) {
  const ink = useId()
  return (
    <svg className="portrait-wave" data-moving={moving} viewBox="0 0 990 400" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={ink}>
          <stop stopColor="var(--color-accent)" stopOpacity="0" />
          <stop offset=".22" stopColor="var(--color-accent)" stopOpacity=".57" />
          <stop offset=".54" stopColor="var(--color-accent)" stopOpacity=".14" />
          <stop offset=".76" stopColor="var(--color-cyan)" stopOpacity=".53" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke={'url(#' + ink + ')'} strokeWidth=".95">
        {lines.map(line => <path d={line} key={line} />)}
      </g>
    </svg>
  )
})
