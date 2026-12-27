// A static family of cubic curves between two profiles, drawn only in the preview.
export function Contour() {
  return (
    <svg className="contour" viewBox="0 0 660 200" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ribbon">
          <stop stopColor="#779DFF" stopOpacity="0" />
          <stop offset=".3" stopColor="#779DFF" />
          <stop offset=".66" stopColor="#79D5E6" />
          <stop offset="1" stopColor="#779DFF" stopOpacity=".08" />
        </linearGradient>
        <pattern id="registration" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="0.9" fill="#779DFF" opacity=".35" />
        </pattern>
      </defs>
      <path fill="url(#registration)" d="M0 0H660V200H0Z" />
      <g stroke="url(#ribbon)" strokeWidth=".95" transform="translate(0 16) scale(1 .86)">
        {Array.from({ length: 36 }, (_, i) => {
          const t = i / 35
          return <path key={i} d={`M0 ${98 + 65*t}
            C145 ${210 - 220*t} 200 ${-48 + 304*t} 335 ${104 + 14*t}
            S490 ${211 - 308*t} 660 ${50 + 103*t}`} />
        })}
      </g>
      <path stroke="var(--color-muted)" d="M85 50h10m-5-5v10m475 95h10m-5-5v10M265 170h10m-5-5v10" />
    </svg>
  )
}
