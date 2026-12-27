import type { ReactNode } from 'react'

export function DemoHeading({ children }: { children: ReactNode }) {
  return (
    <div className="preview-heading">
      {children}
      <span>Interactive demo<small>Simulated data</small></span>
    </div>
  )
}
