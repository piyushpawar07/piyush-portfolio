import { useLayoutEffect, useRef, useState } from 'react'
import { CalendarDays, Check, ChevronDown, FileText, Hospital, House, RotateCcw, TestTubeDiagonal } from 'lucide-react'
import { DemoHeading } from './DemoHeading'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const tests = ['Blood count', 'Lipid panel', 'Glucose']
const slots = ['9 AM', '11 AM', '2 PM']
const initial = { test: 'Blood count', date: 10, time: '9 AM', home: true }
type Panel = 'report' | 'confirmation'

export function DiagnosticsPreview() {
  const [booking, setBooking] = useState(initial)
  const [panel, setPanel] = useState<Panel | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const { test, date, time, home } = booking

  useLayoutEffect(() => {
    if (panel) back.current?.focus({ preventScroll: true })
    else opener.current?.focus({ preventScroll: true })
  }, [panel])

  function show(next: Panel, button: HTMLButtonElement) {
    opener.current = button
    setPanel(next)
  }

  function reset() {
    setBooking(initial)
    setPanel(null)
  }

  return (
    <div className="illustration diagnostics" onKeyDown={event => {
      if (event.key === 'Escape') setPanel(null)
    }}>
      <DemoHeading>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6Z" />
        </svg>
        Lab booking
      </DemoHeading>
      <div className="booking">
        <svg className="ecg" viewBox="0 0 700 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 84h19l7-14 13 37 14-84 14 106 12-45H550l11-15 12 35 16-85 15 116 14-51h22l7-12 10 12h43"
            stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
        <div className="booking-sheet" inert={!!panel}>
          <label className="test-selection">
            <TestTubeDiagonal key={test} aria-hidden />
            <span>
              <small>Sample test</small>
              <select aria-label="Sample test" value={test} onChange={event => setBooking({ ...booking, test: event.target.value })}>
                {tests.map(name => <option key={name}>{name}</option>)}
              </select>
            </span>
            <ChevronDown aria-hidden />
          </label>
          <div className="appointment">
            <CalendarDays aria-hidden /> June 2026
          </div>
          <div className="date-grid" role="group" aria-label="Sample dates in June 2026">
            {weekdays.map(day => <span key={day} aria-hidden>{day[0]}</span>)}
            {/* June 1 falls on Monday. The sample lab is closed on Sundays. */}
            {Array.from({ length: 14 }, (_, i) => (
              <button type="button" key={i} aria-label={weekdays[i % 7] + ', June ' + (i + 1)}
                disabled={i % 7 === 6} aria-pressed={date === i + 1}
                onClick={() => setBooking({ ...booking, date: i + 1 })}>{i + 1}</button>
            ))}
          </div>
          <div className="choice" role="group" aria-label="Time slot">
            {slots.map(slot => (
              <button type="button" key={slot} aria-pressed={time === slot}
                onClick={() => setBooking({ ...booking, time: slot })}>{slot}</button>
            ))}
          </div>
        </div>
        <div className="booking-extras" inert={!!panel}>
          <div role="group" aria-label="Collection method">
            <button type="button" aria-pressed={home} onClick={() => setBooking({ ...booking, home: true })}>
              <House aria-hidden />Home collection
            </button>
            <button type="button" aria-pressed={!home} onClick={() => setBooking({ ...booking, home: false })}>
              <Hospital aria-hidden />Lab visit
            </button>
          </div>
          <button type="button" className="report-button" onClick={event => show('report', event.currentTarget)}>
            <FileText aria-hidden /> View report
          </button>
        </div>
        <div className="demo-controls" inert={!!panel}>
          <button type="button" className="demo-primary" onClick={event => show('confirmation', event.currentTarget)}>
            Preview booking
          </button>
          <button type="button" className="demo-icon" aria-label="Reset booking" onClick={reset}>
            <RotateCcw aria-hidden />
          </button>
        </div>
        {panel && (
          <div className="booking-panel" data-panel={panel}>
            {panel === 'report' ? <FileText aria-hidden /> : <Check aria-hidden />}
            <div role="status" id="booking-details">
              <strong>{panel === 'report' ? 'Fictional report' : 'Simulated confirmation'}</strong>
              <p>{test} · {date} Jun · {time}</p>
              <p>{home ? 'Home collection' : 'Lab visit'}</p>
              <small>{panel === 'report' ? 'Sample LAB-014 · Analysis complete' : 'No appointment has been made.'}</small>
            </div>
            <div className="demo-controls">
              <button type="button" ref={back} className="demo-primary" aria-describedby="booking-details"
                onClick={() => setPanel(null)}>Back to booking</button>
              <button type="button" className="demo-icon" aria-label="Reset booking" onClick={reset}>
                <RotateCcw aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
