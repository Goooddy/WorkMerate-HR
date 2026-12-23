'use client'
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { PRODUCT, parent } from '@/config'
import { needs, sectorOptions, staffSizes, states, systems, versions, type DemoKind } from '@/content/demo-form'
import { isEmail, isNigerianPhone } from '@/lib/form-rules'
import { sourcePage } from '@/lib/last-page'
import { Select } from './Select'
import { A, buttonClass, cx } from './ui'

const filled = (v: string) => v.trim() !== ''
const rules = {
  name: ['Enter your full name', filled],
  email: ['Enter a work email, like name@company.com', isEmail],
  phone: ['Enter a Nigerian phone number, like 803 000 0000', isNigerianPhone],
  organisation: ['Enter your organisation', filled],
  job: ['Enter your job title', filled],
  staff: ['Choose your number of staff', filled],
  sector: ['Choose your sector', filled],
  state: ['Choose your state', filled],
  need: ['Choose what you need', filled],
  consent: ['Tick the box to agree before sending', filled],
} as const
type Required = keyof typeof rules
type Field = Required | 'system' | 'message'
const order = Object.keys(rules) as Required[]
const empty: Record<Field, string> = { name: '', email: '', phone: '', organisation: '', job: '', staff: '', sector: '', state: '', need: '', system: '', message: '', consent: '' }

/** TODO: connect to sales. This version only simulates sending: nothing leaves the page and nothing is stored. */
export function LeadForm({ kind, fail }: { kind: DemoKind; fail: boolean }) {
  const [values, setValues] = useState({ ...empty, need: versions[kind].need })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle')
  const [source, setSource] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLDivElement>(null)
  const failure = useRef<HTMLDivElement>(null)

  useEffect(() => { if (status === 'done') done.current?.focus(); if (status === 'failed') failure.current?.focus() }, [status])
  useEffect(() => {
    if (status !== 'sending') return
    const t = setTimeout(() => setStatus(fail ? 'failed' : 'done'), 1000)
    return () => clearTimeout(t)
  }, [status, fail])

  const check = (f: Field, v = values[f]) => (f in rules && !rules[f as Required][1](v) ? rules[f as Required][0] : undefined)
  const change = (f: Field, v: string) => {
    setValues(x => ({ ...x, [f]: v }))
    // Once a field shows an error, clear it as soon as it's fixed.
    if (errors[f]) setErrors(x => ({ ...x, [f]: check(f, v) }))
  }
  const props = (f: Field) => ({
    id: f, name: f, value: values[f],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(f, e.target.value),
    onBlur: () => setErrors(x => ({ ...x, [f]: check(f) })),
    required: f in rules, 'aria-invalid': errors[f] ? true : undefined, 'aria-describedby': errors[f] ? `${f}-error` : undefined,
  })
  const box = (f: Field) => cx('w-full rounded-lg border bg-white px-4 text-base placeholder:text-muted', errors[f] ? 'border-bad' : 'border-transparent')
  const single = 'h-[54px] lg:h-14'
  const error = (f: Field) => errors[f] && <p id={`${f}-error`} className="t-small mt-1.5 text-bad">{errors[f]}</p>
  const label = (f: Field, text: string) => <label htmlFor={f} className="t-h6 mb-2 block">{text}{f in rules ? ' *' : ' (optional)'}</label>
  const text = (f: Field, name: string, extra: React.ComponentProps<'input'> = {}) => <div>{label(f, name)}<input placeholder={name} {...props(f)} {...extra} className={cx(box(f), single)} />{error(f)}</div>
  const pick = (f: Field, name: string, options: string[], wide?: boolean) => (
    <div className={cx(wide && 'sm:col-span-2')}>
      {label(f, name)}
      <Select {...props(f)} className={cx(box(f), single, !values[f] && 'text-muted')}>
        <option value="" disabled={f in rules}>Select…</option>
        {options.map(o => <option key={o} className="text-ink">{o}</option>)}
      </Select>
      {error(f)}
    </div>
  )

  if (status === 'done') {
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-2xl bg-stone px-6 py-12 text-center outline-none">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-green text-white"><Check aria-hidden size={28} /></span>
        <h2 className="t-h2 mt-4 break-words">Thanks, {values.name.trim().split(/\s+/)[0]}.</h2>
        <p className="t-xl mx-auto mt-2 max-w-[620px] text-muted">We’ve got your request, and our team will contact you shortly to agree a time.</p>
      </div>
    )
  }

  const requestType = values.need === needs[1] ? 'health-check' : values.need === needs[0] ? 'demo' : values.need
  return (
    <form
      ref={form} noValidate className="grid gap-5 rounded-2xl bg-stone p-5 sm:grid-cols-2 lg:p-6"
      onSubmit={e => {
        e.preventDefault()
        if (status === 'sending') return
        const found = Object.fromEntries(order.map(f => [f, check(f)]))
        setErrors(found)
        const first = order.find(f => found[f])
        if (first) { document.getElementById(first)?.focus(); return }
        setSource(sourcePage())
        setStatus('sending')
      }}
    >
      {status === 'failed' && (
        <div ref={failure} tabIndex={-1} role="alert" className="t-l rounded-lg border border-bad bg-bad-bg px-4 py-3 outline-none sm:col-span-2">
          <p className="font-semibold text-bad">Something went wrong and your request wasn’t sent.</p><p>Your details are still here, so please try again.</p>
        </div>
      )}
      <input type="hidden" name="product" value={PRODUCT} />
      <input type="hidden" name="request_type" value={requestType} />
      <input type="hidden" name="source_page" value={source} />
      {text('name', 'Full name', { autoComplete: 'name' })}
      {text('email', 'Work email', { type: 'email', autoComplete: 'email', placeholder: 'name@company.com' })}
      <div>
        {label('phone', 'Phone number')}
        <span className={cx(box('phone'), single, 'flex items-center gap-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-green')}>
          <span>+234</span><input type="tel" autoComplete="tel-national" placeholder="803 000 0000" {...props('phone')} className="h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted" />
        </span>
        {error('phone')}
      </div>
      {text('organisation', 'Organisation', { autoComplete: 'organization' })}
      {text('job', 'Job title', { autoComplete: 'organization-title' })}
      {pick('staff', 'Number of staff', staffSizes)}
      {pick('sector', 'Sector', sectorOptions)}
      {pick('state', 'State', states)}
      {pick('need', 'What do you need?', needs, true)}
      {pick('system', 'What do you use for HR and payroll today?', systems, true)}
      <div className="sm:col-span-2">{label('message', 'Anything else?')}<textarea rows={4} placeholder="Message" {...props('message')} className={cx(box('message'), 'block min-h-26 py-4')} /></div>
      <div className="sm:col-span-2">
        <label className="t-l flex gap-3 lg:leading-5">
          <span className="relative mt-0.5 size-6 shrink-0">
            <input type="checkbox" {...props('consent')} value="yes" checked={!!values.consent} onChange={e => change('consent', e.target.checked ? 'yes' : '')} className={cx('peer size-6 appearance-none rounded border bg-white', errors.consent ? 'border-bad' : 'border-green')} />
            <Check aria-hidden size={16} className="pointer-events-none absolute top-1 left-1 hidden text-green peer-checked:block" />
          </span>
          <span>I agree that WorkMerate may contact me about this request and process my details under the <A href={parent('/privacy')} target="_blank" rel="noopener" className="rounded-sm text-green underline underline-offset-2">Privacy Policy</A>. *</span>
        </label>
        <div className="pl-9">{error('consent')}</div>
      </div>
      <button type="submit" disabled={status === 'sending'} className={buttonClass('primary', 'lg', 'w-full disabled:border-[#5f7432] disabled:bg-[#5f7432] sm:col-span-2')}>{status === 'sending' ? 'Sending…' : versions[kind].submit}</button>
    </form>
  )
}
