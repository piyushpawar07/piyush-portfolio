import { useRef, useState } from 'react'
import {
  CalendarCheck, ChartNoAxesColumn, Check, ChevronRight, FileCheck2, Play, RotateCcw,
  FileSignature, UserCheck, ShieldCheck, UserPlus, Workflow, X,
} from 'lucide-react'
import { useDemoPlayback } from '../../hooks/useDemoPlayback'
import { DemoHeading } from './DemoHeading'

const steps = [
  { label: 'Lead input', Icon: UserPlus, x: 16, y: 13,
    detail: 'A CRM API supplies a sample lead and email address.', action: 'Reading the sample lead…' },
  { label: 'Lead validation', Icon: ShieldCheck, x: 50, y: 13,
    detail: 'SAP automation checks for required fields like email.', action: 'Checking required fields in SAP…' },
  { label: 'AI-assisted scoring', Icon: ChartNoAxesColumn, x: 84, y: 13,
    detail: 'AI-assisted scoring helps prioritize leads for review.', action: 'Sample lead score · 85/100' },
  { label: 'Meeting scheduling', Icon: CalendarCheck, x: 68, y: 46,
    detail: 'A qualified lead can move to an available meeting slot.', action: 'Confirming a sample meeting slot…' },
  { label: 'Proposal generation', Icon: FileCheck2, x: 32, y: 46,
    detail: 'An approved opportunity can trigger a proposal draft.', action: 'Preparing a sample proposal…' },
  { label: 'Contract generation', Icon: FileSignature, x: 32, y: 79,
    detail: 'Example only · Approved terms fill a contract template.', action: 'Generating a sample contract…' },
  { label: 'Customer onboarding', Icon: UserCheck, x: 68, y: 79,
    detail: 'Example only · A signed contract activates a profile.', action: 'Activating a sample customer…' },
]

// Each segment ends at the next node's center in the original 1000 × 500 viewBox.
const routes = [
  'M160 65H500', 'M500 65H840', 'M840 65H920Q985 65 985 105V190Q985 230 920 230H680',
  'M680 230H320', 'M320 230H130Q70 230 70 270V355Q70 395 130 395H320', 'M320 395H680',
]
const hold = 520
const travel = 640
const interval = hold + travel

export function TechCRMPreview() {
  const [valid, setValid] = useState(true)
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const signal = useRef<Element | null>(null)
  const last = valid ? steps.length - 1 : 1
  const duration = last * interval + hold
  const { root, graphic, state, play, reset: resetPlayback } = useDemoPlayback(duration, (elapsed, signals) => {
    const current = Math.floor(elapsed / interval)
    if (current !== step) setStep(current)
    if (current !== step || elapsed === duration) setSelected(null)
    const progress = (elapsed % interval - hold) / travel
    const path = current < last && progress > 0 ? signals.children.item(current) : null
    if (signal.current !== path) {
      signal.current?.setAttribute('stroke-dashoffset', '0.1')
      signal.current = path
    }
    if (path) {
      const distance = progress * progress * (3 - 2 * progress)
      path.setAttribute('stroke-dashoffset', String(-distance))
    }
  })
  const running = state === 'playing'
  const finished = state === 'finished'
  const failed = finished && !valid
  const result = failed ? 'Review required · Email is missing.' : 'Example complete · Customer onboarded.'
  const message = selected !== null ? steps[selected]?.detail
    : finished ? result : running ? steps[step]?.action : 'Run a sample lead or select a step to explore.'

  function reset(scenario: boolean) {
    resetPlayback()
    setStep(0)
    setSelected(null)
    setValid(scenario)
  }

  return (
    <div ref={root} className="illustration crm">
      <DemoHeading><Workflow aria-hidden /> Lead workflow</DemoHeading>
      <small className="flow-note">Simplified simulation · Contract and onboarding are illustrative only.</small>
      <div className="flow-map">
        <svg viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true" fill="none">
          {routes.map(d => <path key={d} d={d} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}
          <path d="M15 65H160M680 395H985" stroke="currentColor" strokeDasharray="4 5"
            strokeWidth="1" vectorEffect="non-scaling-stroke" opacity=".65" />
          <g ref={graphic} stroke="#a6f6ff" strokeWidth="6" strokeLinecap="round" strokeDasharray=".083 1.2">
            {routes.map(d => <path key={d} d={d} pathLength="1" strokeDashoffset="0.1" />)}
          </g>
        </svg>
        <div className="flow-arrows" aria-hidden="true">
          <ChevronRight /><ChevronRight /><ChevronRight /><ChevronRight /><ChevronRight /><ChevronRight />
        </div>
        <ol>
          {steps.map(({ label, Icon, x, y }, index) => {
            const error = failed && index === 1
            const done = index < step || (finished && index === last && !error)
            const current = running && step === index
            const status = error ? 'error' : done ? 'done' : current ? 'active' : 'waiting'
            return (
              <li key={label} style={{ left: x + '%', top: y + '%' }}>
                <button type="button" aria-pressed={selected === index} data-state={status}
                  onClick={() => setSelected(selected === index ? null : index)}>
                  {index === 2 && (done || current) ? <b>85/100</b> : <Icon aria-hidden />}
                  <strong>{label}</strong>
                  {(done || error) && <i aria-hidden>{error ? <X /> : <Check />}</i>}
                  <span className="sr-only">{status}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <p className="flow-status" role="status" data-success={finished && valid && selected === null} data-error={failed && selected === null}>{running && selected === null ? (step + 1) + '/7 · ' : ''}{message}</p>
      <div className="demo-controls">
        <div className="choice" role="group" aria-label="Sample lead">
          {[true, false].map(scenario => (
            <button key={String(scenario)} type="button" aria-pressed={valid === scenario}
              onClick={() => { if (valid !== scenario) reset(scenario) }}>
              {scenario ? 'Valid lead' : 'Invalid lead'}
            </button>
          ))}
        </div>
        <button type="button" className="demo-primary" aria-disabled={running}
          onClick={() => {
            if (running) return
            setSelected(null)
            play()
          }}>
          {finished ? <RotateCcw aria-hidden /> : <Play aria-hidden />}{running ? 'Running…' : finished ? 'Replay' : 'Run workflow'}
        </button>
        <button type="button" className="demo-icon" aria-label="Reset workflow" onClick={() => reset(true)}>
          <RotateCcw aria-hidden />
        </button>
      </div>
    </div>
  )
}
