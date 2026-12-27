// Personal details (E8 · 09) and asking HR to change them (E8 · 10, E8 · 11).
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, HourglassMediumIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Details, Field, Select } from '../../components/ui'
import { ResultHead } from '../common'
import { hrDecision } from '../hr/state'
import { useApp } from '../../store/app'
import { outcomeFor } from '../../data/requests'
import { changeRequest, changesBetween, dateOfBirth, detailsNow, homeAddress, maskPhone, type ChangeRequest, type DetailsRecord } from '../../data/details'
import { STATE_OPTIONS, lgaOptions } from '../../data/places'

const DECIDED_ON = '07/12/2026'
const phoneOnly = (c: ChangeRequest) => c.changes.length === 1 && c.changes[0].label === 'Phone'
const COMPARE = { waiting: ['Current', 'Requested'], approved: ['Previous', 'Approved'], rejected: ['Current, not changed', 'Requested, not approved'] } as const

/** Each detail in a change request: what the record showed before, beside what was requested or approved. */
function Compare({ c }: { c: ChangeRequest }) {
  const [was, now] = COMPARE[c.status]
  return (
    <div className="details stacked boxed">
      {c.changes.map((x) => (
        <div key={x.label} className="drow compare">
          <h2 className="label">{x.label}</h2>
          <dl>
            <div><dt>{was}</dt><dd className={c.status === 'approved' ? 'c2' : undefined}>{x.before}</dd></div>
            <div><dt>{now}</dt><dd className={c.status === 'rejected' ? 'c2' : undefined}>{x.after}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  )
}

export function PersonalDetails() {
  const { s, person } = useApp()
  const i = detailsNow(s, s.persona)
  const dob = dateOfBirth(s.persona)
  const [show, setShow] = useState(false)
  const c = changeRequest(s, s.persona)
  const what = c && phoneOnly(c) ? 'Phone number' : 'Details'
  const view = (label: string) => <Btn v="secondary" size="sm" to="/me/details/phone">{label}</Btn>
  return (
    <Page title="Personal details" back="/me" backLabel="Me" width="narrow">
      {c?.status === 'approved' && <Alert tone="success" title={`${what} updated`} action={view('View details')}>Funke Adeyemi (HR) approved it on {c.at?.slice(0, 10) ?? DECIDED_ON}.</Alert>}
      {c?.status === 'rejected' && <Alert tone="error" title={`${what} not changed`} action={view('View why')}>Funke Adeyemi (HR) gave a reason.</Alert>}
      {c?.status === 'waiting' && <Alert tone="info" icon={<HourglassMediumIcon />} title="Change request awaiting HR" action={view('View request')}>Your record stays the same until HR approves it.</Alert>}
      <div className="stack gsm">
        <h2 className="h4">You</h2>
        <Details variant="stacked-boxed" rows={[
          ['Full name', `${person.first} ${person.last}`],
          ['Date of birth', <span className="row gsm"><span className="num">{show ? dob : `••/••/${dob.slice(6)}`}</span><button className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>],
          ['Phone', <span className="num">{maskPhone(i.phone)}</span>],
          ['Personal email', person.personalEmail],
          ['Home address', homeAddress(i)],
          ['State you live in', `${i.state} · your income tax (PAYE) goes here`],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Next of kin</h2>
        <Details variant="stacked-boxed" rows={[['Name', i.kin], ['Phone', <span className="num">{maskPhone(i.kinPhone)}</span>]]} />
      </div>
      {c?.status !== 'waiting' && <Alert tone="info">Changes go to HR to approve. Your record stays the same until they do.</Alert>}
      <Btn block v={c?.status === 'waiting' ? 'secondary' : 'primary'} to="/me/details/change">Request a change</Btn>
    </Page>
  )
}

/** A change request: awaiting HR, approved (E8 · 35) or not approved (E8 · 36), with the old and new details side by side. */
export function ChangeRequestPage() {
  const { s } = useApp()
  const [q] = useSearchParams()
  const c = changeRequest(s, s.persona, q.get('req'))
  if (!c) return <Navigate to="/me/details" replace />
  const phone = phoneOnly(c), what = phone ? 'Phone number' : 'Details'
  return (
    <Page title="Change request" back="/me/details" backLabel="My profile" width="narrow" noHeading>
      {c.status === 'waiting' && <ResultHead tone="info" icon={<HourglassMediumIcon />} title="Awaiting HR">Your record stays the same until HR approves this change.</ResultHead>}
      {c.status === 'approved' && <ResultHead tone="success" icon={<CheckCircleIcon />} title={`${what} updated`}>{phone ? <>Your record now shows <span className="num">{c.changes[0].after}</span>. We have sent a text message to your old and new numbers.</> : 'Funke Adeyemi (HR) approved your change.'}</ResultHead>}
      {c.status === 'rejected' && <ResultHead tone="error" icon={<XCircleIcon />} title={`${what} not changed`}>{phone ? <>Your record keeps <span className="num">{c.changes[0].before}</span>.</> : 'Your record stays the same.'} Funke Adeyemi (HR) gave a reason.</ResultHead>}
      {c.status === 'rejected' && <Details variant="stacked-boxed" rows={[['Funke’s reason', c.reason]]} />}
      <Compare c={c} />
      {c.status === 'approved' && <Details variant="stacked-boxed" rows={[['Approved by', <span className="num">Funke Adeyemi (HR) · {c.at ?? DECIDED_ON}</span>]]} />}
      <div className="stack gsm">
        {c.status === 'rejected' && <Btn block to="/me/details/change">Amend and resubmit</Btn>}
        <Btn block v={c.status === 'rejected' ? 'secondary' : 'primary'} to="/me">Back to My profile</Btn>
      </div>
    </Page>
  )
}

const RELS = ['Spouse', 'Mother', 'Father', 'Daughter', 'Son', 'Sister', 'Brother', 'Other'].map((x) => ({ value: x, label: x }))
export function ChangeDetails() {
  const { s, addRequest, setFlag, toast } = useApp()
  const nav = useNavigate()
  const i = detailsNow(s, s.persona)
  const [phone, setPhone] = useState(i.phone)
  const [street, setStreet] = useState(i.street)
  const [state, setState] = useState(i.state)
  const [lga, setLga] = useState(i.lga)
  const [kinName0, kinRel0] = i.kin.split(' · ')
  const [kinName, setKinName] = useState(kinName0)
  const [kinRel, setKinRel] = useState(kinRel0 ? kinRel0[0].toUpperCase() + kinRel0.slice(1) : '')
  const kin = kinRel ? `${kinName.trim()} · ${kinRel.toLowerCase()}` : kinName.trim()
  const [kinPhone, setKinPhone] = useState(i.kinPhone)
  const [err, setErr] = useState<Record<string, string>>({})
  const phoneOk = (v: string) => /^\+234\s?\d{3}\s?\d{3}\s?\d{4}$/.test(v.trim())
  const send = () => {
    const e: Record<string, string> = {}
    if (!phoneOk(phone)) e.phone = 'Enter a Nigerian number, like +234 812 334 9020.'
    if (!lga.trim()) e.lga = 'Choose your Local Government Area.'
    if (!kinName.trim()) e.kin = 'Enter your next of kin’s name.'
    if (!phoneOk(kinPhone)) e.kinPhone = 'Enter a Nigerian number, like +234 806 221 1190.'
    setErr(e)
    if (Object.keys(e).length) return
    const after: DetailsRecord = { phone: phone.trim(), street: street.trim(), lga, state, kin, kinPhone: kinPhone.trim() }
    const changes = changesBetween(i, after), has = (...l: string[]) => changes.some((x) => l.includes(x.label))
    if (!changes.length) { toast('No changes have been made.'); return }
    const changed = [has('Phone') && `Phone change to ${after.phone}`, has('Home address') && 'Address change', has('Next of kin', 'Next of kin phone') && 'Next of kin change'].filter(Boolean) as string[]
    const summary = changed.map((x, n) => (n ? x[0].toLowerCase() + x.slice(1) : x)).join(', ').replace(/, ([^,]*)$/, ' and $1')
    const id = 'DC-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'details', title: 'Change my details', sub: `${summary} · with HR`, status: 'waiting', waitingOn: 'With HR', to: `/me/details/phone?req=${id}`,
      rejectReason: has('Phone') ? 'We could not reach you on the new number. Call HR on +234 700 626 4367, then resubmit it.' : 'We could not confirm the new details. Call HR on +234 700 626 4367, then resubmit it.',
      data: { kind: 'personal', summary, autoDecide: outcomeFor(s.persona), before: i, after },
    })
    // Sending again after HR said no puts it back in Funke's Approvals.
    if (s.persona === 'halima' && hrDecision(s, 'ph-halima')?.status === 'rejected') setFlag('hr:dec:ph-halima', undefined)
    toast('Sent to HR. We will text you when it is approved.')
    nav('/me/details', { replace: true })
  }
  return (
    <Page title="Change details" back="/me/details" backLabel="Personal details" width="form" bar={<Btn block onClick={send}>Send to HR</Btn>}>
      <div className="form-grid">
        <Field className="full" label="Phone" inputMode="tel" value={phone} onChange={setPhone} error={err.phone} />
        <Field className="full" label="Street address" value={street} onChange={setStreet} />
        <Select label="State" required value={state} onChange={(v) => { setState(v); if (v !== state) { setLga(''); setErr({ ...err, lga: '' }) } }} options={STATE_OPTIONS} title="State" />
        <Select label="Local Government Area (LGA)" required value={lga} onChange={(v) => { setLga(v); setErr({ ...err, lga: '' }) }} options={lgaOptions(state)} title={`Local Government Area (LGA) in ${state}`} error={err.lga} />
        <Field label="Next of kin’s name" value={kinName} onChange={(v) => { setKinName(v); setErr({ ...err, kin: '' }) }} error={err.kin} />
        <Select label="Relationship" value={kinRel} onChange={setKinRel} options={RELS} title="Relationship" />
        <Field className="full" label="Next of kin phone" inputMode="tel" value={kinPhone} onChange={setKinPhone} error={err.kinPhone} />
      </div>
      <Alert tone="info">HR checks the change, then updates your record. We will text your old and new numbers.</Alert>
    </Page>
  )
}
