import { CalendarDays, Check, FileText, House, TestTubeDiagonal } from 'lucide-react'

const dates = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function DiagnosticsPreview() {
  return (
    <div className="illustration diagnostics">
      <div className="preview-heading">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6Z" />
        </svg>
        Lab booking <span>Illustrative preview</span>
      </div>
      <div className="booking">
        <svg className="ecg" viewBox="0 0 700 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 84h19l7-14 13 37 14-84 14 106 12-45H550l11-15 12 35 16-85 15 116 14-51h22l7-12 10 12h43"
            stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
        <div className="booking-sheet">
          <div className="test-selection">
            <TestTubeDiagonal aria-hidden />
            <div><small>Selected test</small>Blood count</div>
            <Check aria-hidden />
          </div>
          <div className="appointment">
            <CalendarDays aria-hidden /> June 2026
          </div>
          <div className="date-grid" aria-label="Appointment on June 10">
            {dates.map((day, index) => <span key={index}>{day}</span>)}
            {Array.from({ length: 14 }, (_, index) => (
              <span key={index} className={index === 9 ? 'chosen-day' : ''}>{index + 1}</span>
            ))}
          </div>
        </div>
        <div className="booking-extras">
          <div><House aria-hidden /><div>Home collection<small>10 Jun · 9:00 AM</small></div></div>
          <div><FileText aria-hidden /><div>Digital report<small>View report</small></div></div>
        </div>
      </div>
    </div>
  )
}
