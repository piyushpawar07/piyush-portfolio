import {
  CalendarCheck, ChartNoAxesColumn, ChevronRight, FileCheck2, ShieldCheck, UserPlus, Workflow,
} from 'lucide-react'

const steps = [
  { label: 'Lead input', Icon: UserPlus, x: 16, y: 23 },
  { label: 'Validation', Icon: ShieldCheck, x: 50, y: 23 },
  { label: 'Scoring', Icon: ChartNoAxesColumn, x: 84, y: 23 },
  { label: 'Meeting scheduling', Icon: CalendarCheck, x: 68, y: 71 },
  { label: 'Proposal generation', Icon: FileCheck2, x: 32, y: 71 },
]

export function TechCRMPreview() {
  return (
    <div className="illustration crm">
      <div className="preview-heading">
        <Workflow aria-hidden /> Lead workflow <span>Illustrative preview</span>
      </div>
      <div className="flow-map">
        <svg viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
          <path d="M160 115H901Q975 115 975 189V281Q975 355 901 355H320"
            stroke="currentColor" fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d="M15 115H160M320 355H15" stroke="currentColor" strokeDasharray="4 5"
            strokeWidth="1" vectorEffect="non-scaling-stroke" opacity=".65" />
        </svg>
        <div className="flow-arrows" aria-hidden="true">
          <ChevronRight /><ChevronRight /><ChevronRight /><ChevronRight />
        </div>
        <ol>
          {steps.map(({ label, Icon, x, y }) => (
            <li key={label} style={{ left: `${x}%`, top: `${y}%` }}>
              <span><Icon aria-hidden /></span>
              <strong>{label}</strong>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
