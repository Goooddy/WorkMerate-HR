// Personal details (E8 · 09) and asking HR to change them (E8 · 10, E8 · 11).
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, HourglassMediumIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Details, Field, Select } from '../../components/ui'
import { ResultHead } from '../common'
import { hrDecision } from '../hr/state'
import { useApp } from '../../store/app'
import { outcomeFor } from '../../data/requests'
import type { PersonaId } from '../../data/people'
import { STATE_OPTIONS, lgaOptions } from '../../data/places'

interface Info { dob: string; address: string; street: string; lga: string; state: string; kin: string; kinPhone: string; kinPhoneFull: string }
export const INFO: Record<PersonaId, Info> = {
  halima: { dob: '14/06/1996', street: '14 Zoo Road, Kano', lga: 'Nassarawa', state: 'Kano', address: '14 Zoo Road, Nassarawa Local Government Area (LGA), Kano State', kin: 'Abdullahi Bello · spouse', kinPhone: '+234 806 ••• 1190', kinPhoneFull: '+234 806 221 1190' },
  kunle: { dob: '02/09/1991', street: '22 Adeniran Ogunsanya Street, Surulere', lga: 'Surulere', state: 'Lagos', address: '22 Adeniran Ogunsanya Street, Surulere Local Government Area (LGA), Lagos State', kin: 'Bisi Adebisi · spouse', kinPhone: '+234 802 ••• 7731', kinPhoneFull: '+234 802 114 7731' },
  tunde: { dob: '19/03/1988', street: '22 Murtala Mohammed Way, Kano', lga: 'Nassarawa', state: 'Kano', address: '22 Murtala Mohammed Way, Nassarawa Local Government Area (LGA), Kano State', kin: 'Kemi Bakare · sister', kinPhone: '+234 805 ••• 2290', kinPhoneFull: '+234 805 330 2290' },
  aisha: { dob: '11/08/2000', street: '3 Gidan Murtala Road, Kano', lga: 'Nassarawa', state: 'Kano', address: '3 Gidan Murtala Road, Nassarawa Local Government Area (LGA), Kano State', kin: 'Musa Lawal · father', kinPhone: '+234 803 ••• 6612', kinPhoneFull: '+234 803 440 6612' },
  peace: { dob: '02/02/1999', street: '7 Admiralty Way, Lekki Phase 1', lga: 'Eti-Osa', state: 'Lagos', address: '7 Admiralty Way, Lekki Phase 1, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Grace Uche · mother', kinPhone: '+234 803 ••• 2290', kinPhoneFull: '+234 803 551 2290' },
  ngozi: { dob: '07/05/1982', street: '9 Admiralty Way, Lekki', lga: 'Eti-Osa', state: 'Lagos', address: '9 Admiralty Way, Lekki, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Chinedu Eze · spouse', kinPhone: '+234 803 ••• 9054', kinPhoneFull: '+234 803 118 9054' },
  bala: { dob: '21/10/1979', street: '27 Sultan Road, Kano', lga: 'Nassarawa', state: 'Kano', address: '27 Sultan Road, Nassarawa Local Government Area (LGA), Kano State', kin: 'Amina Usman · spouse', kinPhone: '+234 806 ••• 4410', kinPhoneFull: '+234 806 551 4410' },
  funke: { dob: '22/03/1985', street: '5 Adeola Odeku Street, Victoria Island, Lagos', lga: 'Eti-Osa', state: 'Lagos', address: '5 Adeola Odeku Street, Victoria Island, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Tayo Adeyemi · spouse', kinPhone: '+234 803 ••• 2290', kinPhoneFull: '+234 803 118 2290' },
  tolulope: { dob: '11/09/1992', street: '21 Allen Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', address: '21 Allen Avenue, Ikeja Local Government Area (LGA), Lagos State', kin: 'Bisi Ade · mother', kinPhone: '+234 802 ••• 4471', kinPhoneFull: '+234 802 650 4471' },
  ibrahim: { dob: '14/03/1990', street: '8 Adeniyi Jones Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', address: '8 Adeniyi Jones Avenue, Ikeja Local Government Area (LGA), Lagos State', kin: 'Amina Musa · spouse', kinPhone: '+234 803 ••• 2290', kinPhoneFull: '+234 803 441 2290' },
  chidi: { dob: '02/10/1982', street: '5 Bourdillon Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', address: '5 Bourdillon Road, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Ngozi Nwosu · spouse', kinPhone: '+234 809 ••• 6612', kinPhoneFull: '+234 809 310 6612' },
  adebayo: { dob: '19/06/1970', street: '12 Glover Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', address: '12 Glover Road, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Folake Okafor · spouse', kinPhone: '+234 802 ••• 1180', kinPhoneFull: '+234 802 555 1180' },
  olumide: { dob: '19/06/1970', street: '12 Glover Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', address: '12 Glover Road, Eti-Osa Local Government Area (LGA), Lagos State', kin: 'Folake Okafor · spouse', kinPhone: '+234 802 ••• 1180', kinPhoneFull: '+234 802 555 1180' },
  yetunde: { dob: '11/05/1988', street: '6 Maiduguri Road, Tarauni, Kano', lga: 'Tarauni', state: 'Kano', address: '6 Maiduguri Road, Tarauni Local Government Area (LGA), Kano State', kin: 'Segun Bakare · spouse', kinPhone: '+234 803 ••• 7140', kinPhoneFull: '+234 803 118 7140' },
  chiamaka: { dob: '23/01/1994', street: '19 Allen Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', address: '19 Allen Avenue, Ikeja Local Government Area (LGA), Lagos State', kin: 'Obinna Okeke · brother', kinPhone: '+234 806 ••• 3315', kinPhoneFull: '+234 806 240 3315' },
  amaka: { dob: '30/08/1987', street: '4 Bode Thomas Street, Surulere, Lagos', lga: 'Surulere', state: 'Lagos', address: '4 Bode Thomas Street, Surulere Local Government Area (LGA), Lagos State', kin: 'Uche Obi · spouse', kinPhone: '+234 805 ••• 8821', kinPhoneFull: '+234 805 772 8821' },
  oluwaseun: { dob: '—', street: '—', lga: '—', state: '—', address: '—', kin: '—', kinPhone: '—', kinPhoneFull: '—' },
  platform: { dob: '—', street: '—', lga: '—', state: '—', address: '—', kin: '—', kinPhone: '—', kinPhoneFull: '—' },
  emekan: { dob: '—', street: '—', lga: '—', state: '—', address: '—', kin: '—', kinPhone: '—', kinPhoneFull: '—' },
  zainab: { dob: '25/01/1993', street: '8 Ibrahim Taiwo Road, Kano', lga: 'Fagge', state: 'Kano', address: '8 Ibrahim Taiwo Road, Fagge Local Government Area (LGA), Kano State', kin: 'Ibrahim Sani · brother', kinPhone: '+234 809 ••• 5521', kinPhoneFull: '+234 809 772 5521' },
}

const NEW_PHONE = '+234 812 334 9020'
const maskPhone = (p: string) => p.replace(/^(\+234\s?\d{3})\s?\d{3}\s?(\d{4})$/, '$1 ••• $2')
/** Funke's decision on Halima's phone change (HR approvals ph-halima), seen on her side as E8 · 35 / 36. */
function usePhoneDecision() {
  const { s, person } = useApp()
  const r = useDetailsReq()
  if (r) return r.status === 'approved' || r.status === 'rejected' ? { status: r.status, text: r.rejectReason, phone: String(r.data?.phone), isPhone: r.data?.phone !== person.phone, summary: String(r.data?.summary) } : undefined
  const d = s.persona === 'halima' ? hrDecision(s, 'ph-halima') : undefined
  return d && (d.status === 'approved' || d.status === 'rejected') ? { status: d.status, text: d.text, phone: NEW_PHONE, isPhone: true, summary: '' } : undefined
}
/** The last change this person asked HR for. */
function useDetailsReq() {
  const { s } = useApp()
  return s.requests.find((x) => x.persona === s.persona && x.data?.kind === 'personal' && x.status !== 'cancelled')
}

export function PersonalDetails() {
  const { s, person } = useApp()
  const i = INFO[s.persona]
  const [show, setShow] = useState(false)
  const phoneDec = usePhoneDecision()
  const req = useDetailsReq()
  const pending = req?.status === 'waiting' ? { summary: String(req.data?.summary) } : undefined
  return (
    <Page title="Personal details" back="/me" backLabel="Me" width="narrow">
      {phoneDec && (phoneDec.status === 'approved'
        ? <Alert tone="success" title={phoneDec.isPhone ? 'Phone number updated' : 'Details updated'} action={<Btn v="secondary" size="sm" to="/me/details/phone">View details</Btn>}>Funke Adeyemi (HR) approved it on 07/12/2026.</Alert>
        : <Alert tone="error" title={phoneDec.isPhone ? 'Phone number not changed' : 'Details not changed'} action={<Btn v="secondary" size="sm" to="/me/details/phone">View why</Btn>}>Funke Adeyemi (HR) gave a reason.</Alert>)}
      {pending && <Alert tone="info" icon={<HourglassMediumIcon />}>{pending.summary} {pending.summary.includes(' and ') ? 'are' : 'is'} waiting for HR. Your record stays the same until they approve {pending.summary.includes(' and ') ? 'them' : 'it'}.</Alert>}
      <div className="stack gsm">
        <h2 className="h4">You</h2>
        <Details variant="stacked-boxed" rows={[
          ['Full name', `${person.first} ${person.last}`],
          ['Date of birth', <span className="row gsm"><span className="num">{show ? i.dob : `••/••/${i.dob.slice(6)}`}</span><button className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>],
          ['Phone', <span className="num">{phoneDec?.status === 'approved' && phoneDec.isPhone ? maskPhone(phoneDec.phone) : person.phoneMasked}</span>],
          ['Personal email', person.personalEmail],
          ['Home address', i.address],
          ['State you live in', `${i.state} · your income tax (PAYE) goes here`],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Next of kin</h2>
        <Details variant="stacked-boxed" rows={[['Name', i.kin], ['Phone', <span className="num">{i.kinPhone}</span>]]} />
      </div>
      {!pending && <Alert tone="info">Changes go to HR to approve. Your record stays the same until they do.</Alert>}
      <Btn block v={pending ? 'secondary' : 'primary'} to="/me/details/change">Request a change</Btn>
    </Page>
  )
}

/** E8 · 35 Phone number updated, E8 · 36 Phone number not changed. */
export function PhoneOutcome() {
  const { person } = useApp()
  const d = usePhoneDecision()
  if (!d) return <Navigate to="/me/details" replace />
  if (!d.isPhone) {
    const ok = d.status === 'approved'
    return (
      <Page title="Change request" back="/me/details" backLabel="My profile" width="narrow" noHeading>
        <ResultHead tone={ok ? 'success' : 'error'} icon={ok ? <CheckCircleIcon /> : <XCircleIcon />} title={ok ? 'Details updated' : 'Details not changed'}>{ok ? 'Funke Adeyemi (HR) approved your change.' : 'Your record stays the same. Funke Adeyemi (HR) gave a reason.'}</ResultHead>
        <Details variant="stacked-boxed" rows={[['Change', d.summary], !ok && ['Funke’s reason', d.text]]} />
        <Btn block to="/me">Back to My profile</Btn>
      </Page>
    )
  }
  if (d.status === 'approved') {
    return (
      <Page title="Change request" back="/me/details" backLabel="My profile" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Phone number updated">Your record now shows {d.phone}. We have sent a text message to your old and new numbers.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Phone', <span className="num">{d.phone}</span>], ['Approved by', <span className="num">Funke Adeyemi (HR) · 07/12/2026, 09:40</span>]]} />
        <Btn block to="/me">Back to My profile</Btn>
      </Page>
    )
  }
  return (
    <Page title="Change request" back="/me/details" backLabel="My profile" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title="Phone number not changed">Your record keeps {person.phoneMasked}. Funke Adeyemi (HR) gave a reason.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Funke’s reason', d.text]]} />
      <div className="stack gsm">
        <Btn block to="/me/details/change">Amend and resubmit</Btn>
        <Btn block v="secondary" to="/me">Back to My profile</Btn>
      </div>
    </Page>
  )
}

const RELS = ['Spouse', 'Mother', 'Father', 'Daughter', 'Son', 'Sister', 'Brother', 'Other'].map((x) => ({ value: x, label: x }))
export function ChangeDetails() {
  const { s, person, addRequest, setFlag, toast } = useApp()
  const nav = useNavigate()
  const i = INFO[s.persona]
  const [phone, setPhone] = useState(person.phone)
  const [street, setStreet] = useState(i.street)
  const [state, setState] = useState(i.state)
  const [lga, setLga] = useState(i.lga)
  const [kinName0, kinRel0] = i.kin.split(' · ')
  const [kinName, setKinName] = useState(kinName0)
  const [kinRel, setKinRel] = useState(kinRel0 ? kinRel0[0].toUpperCase() + kinRel0.slice(1) : '')
  const kin = kinRel ? `${kinName.trim()} · ${kinRel.toLowerCase()}` : kinName.trim()
  const [kinPhone, setKinPhone] = useState(i.kinPhoneFull)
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
    const changed = [
      phone !== person.phone && `Phone change to ${phone}`,
      (street !== i.street || lga !== i.lga || state !== i.state) && 'Address change',
      (kin !== i.kin || kinPhone !== i.kinPhoneFull) && 'Next of kin change',
    ].filter(Boolean) as string[]
    if (!changed.length) { toast('No changes have been made.'); return }
    const summary = changed.map((x, n) => (n ? x[0].toLowerCase() + x.slice(1) : x)).join(', ').replace(/, ([^,]*)$/, ' and $1')
    addRequest({
      id: 'DC-' + Date.now().toString().slice(-4), persona: s.persona, type: 'details', title: 'Change my details', sub: `${summary} · with HR`, status: 'waiting', waitingOn: 'With HR', to: '/me/details',
      rejectReason: 'We could not reach you on the new number. Call HR on +234 700 626 4367, then resubmit it.',
      data: { kind: 'personal', phone, summary, autoDecide: outcomeFor(s.persona), changes: [
        ...(phone !== person.phone ? [['New phone number', phone]] : []),
        ...(street !== i.street || lga !== i.lga || state !== i.state ? [['New address', `${street}, ${lga}, ${state} State`]] : []),
        ...(kin !== i.kin || kinPhone !== i.kinPhoneFull ? [['Next of kin', `${kin} · ${kinPhone}`]] : []),
      ] },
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
