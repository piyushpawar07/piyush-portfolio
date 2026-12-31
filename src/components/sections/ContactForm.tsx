import { useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import { personal } from '../../data/personal'
import { Button } from '../common/Button'

const fields = [
  { name: 'name', label: 'Full name', maxLength: 100 },
  { name: 'email', label: 'Email address', maxLength: 254 },
  { name: 'subject', label: 'Subject', maxLength: 150 },
  { name: 'message', label: 'Message', maxLength: 4000 },
] as const

type Field = typeof fields[number]['name']
type Errors = Partial<Record<Field, string>>
type Status = 'idle' | 'sending' | 'success' | 'failed' | 'unavailable'

function validate(form: HTMLFormElement) {
  const errors: Errors = {}
  for (const { name, label, maxLength } of fields) {
    const input = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement
    const value = input.value.trim()
    if (!value) errors[name] = label + ' is required.'
    else if (value.length > maxLength) errors[name] = 'Use up to ' + maxLength + ' characters.'
    else if (name === 'email' && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      errors.email = 'Enter a valid email address.'
    }
  }
  return errors
}

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const pending = useRef(false)
  const sending = status === 'sending'
  const sent = status === 'success'
  // Only a Netlify-processed static form has this injected input.
  const enabled = !!document.querySelector('#contact-schema input[name="form-name"][value="contact"]')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || sent) return
    const form = event.currentTarget
    const data = new FormData(form)
    if (data.get('bot-field')) return
    const issues = validate(form)
    setErrors(issues)
    const first = fields.find(field => issues[field.name])
    if (first) {
      setStatus('idle')
      form.querySelector<HTMLElement>('#contact-' + first.name)?.focus()
      return
    }
    if (!enabled) {
      setStatus('unavailable')
      return
    }

    pending.current = true
    setStatus('sending')
    try {
      const body = new URLSearchParams()
      data.forEach((value, key) => body.append(key, String(value).trim()))
      const response = await fetch('/', {
        method: 'POST', body, signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      // Static hosts can serve the SPA shell with HTTP 200 for unmatched paths.
      if (!response.ok || (await response.text()).includes('contact-schema')) {
        setStatus('failed')
        return
      }
      form.reset()
      setStatus('success')
    } catch {
      setStatus('failed')
    } finally {
      pending.current = false
    }
  }

  return (
    <form className="contact-form" name="contact" aria-label="Contact form" method="post"
      noValidate onSubmit={submit} aria-busy={sending}>
      <input type="hidden" name="form-name" value="contact" />
      <label hidden>Leave this empty<input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
      {fields.map(({ name, label, maxLength }) => {
        const id = 'contact-' + name
        const props = {
          id, name, required: true, maxLength, readOnly: sending,
          'aria-invalid': !!errors[name],
          'aria-describedby': errors[name] ? id + '-error' : undefined,
          onChange: () => {
            if (errors[name]) setErrors({ ...errors, [name]: undefined })
            if (!sending) setStatus('idle')
          },
        }
        return (
          <div key={name} className={'field field-' + name}>
            <label htmlFor={id}>{label}</label>
            {name === 'message'
              ? <textarea {...props} rows={5} />
              : <input {...props} type={name === 'email' ? 'email' : 'text'}
                  autoComplete={name === 'subject' ? 'off' : name} />}
            <p id={id + '-error'} className="field-error" aria-live="polite">{errors[name]}</p>
          </div>
        )
      })}
      <div className="send-row">
        <Button type="submit" disabled={sending || sent}>
          {sending ? <>Sending… <LoaderCircle className="spinner" aria-hidden size={18} /></>
            : sent ? <>Message sent <Check className="sent-check" aria-hidden size={18} /></>
            : <>Send message <ArrowUpRight className="send-arrow" aria-hidden size={18} /></>}
        </Button>
        <div role="status" className="send-status" data-state={status}>
          {sent && 'Thank you for getting in touch.'}
          {sending && 'Submitting your message…'}
          {!sending && !sent && (!enabled || status === 'failed') && (
            <>
              {status === 'failed' ? 'Submission unconfirmed. ' :
                status === 'unavailable' ? 'Message not sent. ' : 'Form delivery is offline. '}
              <a href={'mailto:' + personal.email}>Email me directly</a>
            </>
          )}
        </div>
      </div>
    </form>
  )
}
