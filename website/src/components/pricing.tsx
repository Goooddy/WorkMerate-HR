'use client'
import { useState } from 'react'
import { Check, Clock, Plus, X } from 'lucide-react'
import { faqs, plans, type Plan } from '@/content/pricing'
import { cost } from '@/lib/cost'
import { Select } from './Select'
import { Button, Tag, cx } from './ui'

/** Only the selected state changes. Prices stay the same, because no discount figure is confirmed. */
export function BillingToggle() {
  const [annual, setAnnual] = useState(false)
  return (
    <div role="group" aria-label="How you pay" className="inline-flex max-w-full gap-1 rounded-xl bg-white p-1">
      {[false, true].map(a => (
        <button key={String(a)} type="button" aria-pressed={annual === a} onClick={() => setAnnual(a)} className={cx('t-button rounded-lg px-3 py-2 sm:px-4', annual === a ? 'bg-green text-white' : 'hover:text-green')}>
          {a ? 'Annual · Discount available' : 'Monthly'}
        </button>
      ))}
    </div>
  )
}

export function PlanCard({ plan }: { plan: Plan }) {
  return (
    <div className={cx('flex h-full flex-col overflow-hidden rounded-2xl border bg-white', plan.recommended ? 'border-green' : 'border-[#8f8c93]')}>
      {plan.recommended && <p className="t-small bg-green py-2.5 text-center text-white">Recommended</p>}
      <div className="p-6">
        <div className="xl:min-h-24">
          <h2 className="t-h3">{plan.name}</h2>
          <p className="t-m mt-1 text-muted">{plan.bestFor}</p>
        </div>
        <p className="t-h1 mt-3 text-green xl:mt-8">{plan.price ? `₦${plan.price.toLocaleString('en-NG')}` : 'Quoted'}</p>
        <p className="t-small">{plan.price ? 'per active employee per month' : 'per contract'}</p>
        <Button href={plan.button.href} variant={plan.recommended ? 'primary' : 'secondary'} size="card" className="mt-4">{plan.button.label}</Button>
        <h3 className="t-h5 mt-6">What’s included</h3>
        {plan.plus && <p className="t-m mt-3">{plan.plus}</p>}
        <ul className="mt-3 grid gap-3">
          {plan.included.map(x => <li key={x} className="t-m flex gap-2 text-muted"><span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[3px] bg-green text-white"><Check aria-hidden size={12} /></span>{x}</li>)}
        </ul>
        {plan.soon && (
          <>
            <p className="mt-5"><Tag name="Coming soon" /></p>
            <ul className="mt-3 grid gap-3">
              {plan.soon.map(x => <li key={x} className="t-m flex gap-2 text-muted"><Clock aria-hidden size={16} className="mt-0.5 shrink-0" />{x}</li>)}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

const priced = plans.filter(p => p.price)
const input = 'h-[54px] w-full rounded-lg bg-stone px-4 text-base'
export function CostCalculator() {
  const [staff, setStaff] = useState('200')
  const [plan, setPlan] = useState('Compliance')
  const result = cost(staff, priced.find(p => p.name === plan)!.price!)
  const note = !result ? 'Enter a whole number, like 200' : result.below ? 'Plans start at 30 employees' : ''
  return (
    <div className="grid gap-5 rounded-2xl border border-[#8f8c93] bg-white p-6 sm:max-lg:grid-cols-2 lg:grid-cols-[1fr_1fr_1.14fr] lg:gap-8">
      <div>
        <label htmlFor="calc-staff" className="t-h6 mb-2 block">Number of active staff on payroll</label>
        <input id="calc-staff" inputMode="numeric" autoComplete="off" value={staff} onChange={e => setStaff(e.target.value)} aria-invalid={!result || undefined} aria-describedby="calc-note" className={cx(input, !result && 'outline-1 outline-bad')} />
        <p id="calc-note" className={cx('t-small', note && 'mt-1.5', result ? 'text-ink' : 'text-bad')}>{note}</p>
      </div>
      <div>
        <label htmlFor="calc-plan" className="t-h6 mb-2 block">Plan</label>
        <Select id="calc-plan" value={plan} onChange={e => setPlan(e.target.value)} className={input}>{priced.map(p => <option key={p.name}>{p.name}</option>)}</Select>
      </div>
      <div aria-live="polite" aria-atomic className="rounded-lg bg-lime px-6 py-5 sm:max-lg:col-span-2">
        <p className="t-h6">Monthly cost</p>
        <p className="t-h1 mt-1 tabular-nums">{result?.monthly ?? '–'}</p>
        <p className="t-l mt-1">{result?.yearly ?? '–'} a year</p>
      </div>
    </div>
  )
}

export function Accordion() {
  const [open, setOpen] = useState<Record<number, boolean>>({ 0: true })
  return (
    <div className="mx-auto grid max-w-[824px]">
      {faqs.map((f, i) => (
        <div key={f.q} className="border-b-2 border-green">
          <h3>
            <button type="button" id={`faq-${i}`} aria-expanded={!!open[i]} aria-controls={`faq-${i}-answer`} onClick={() => setOpen({ ...open, [i]: !open[i] })} className="t-h4 flex w-full items-center justify-between gap-4 rounded-sm py-6 text-left hover:text-green">
              {f.q}{open[i] ? <X aria-hidden size={24} className="shrink-0" /> : <Plus aria-hidden size={24} className="shrink-0" />}
            </button>
          </h3>
          <div id={`faq-${i}-answer`} role="region" aria-labelledby={`faq-${i}`} hidden={!open[i]} className="t-l -mt-2 pr-10 pb-5">{f.a}</div>
        </div>
      ))}
    </div>
  )
}
