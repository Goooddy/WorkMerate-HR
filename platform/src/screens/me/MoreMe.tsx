// Me: My assets (E8 · 26 – 28), My insurance (E8 · 29, 33, 34), Expenses (E13 · 09 – 11), Contribution passport (E9 · 02 – 04),
// Refer someone (R3 · 01 – 03), Resign and leaving (E11 · 01 – 08).
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LaptopIcon, IdentificationCardIcon, HeadsetIcon, TShirtIcon, CheckCircleIcon, DownloadSimpleIcon, CurrencyNgnIcon, HourglassMediumIcon, ListChecksIcon, UserPlusIcon, UserMinusIcon, BankIcon, CertificateIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Empty, Field, RadioCards, Row, Select, Skeleton, Upload, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { naira, fmtDate, parseDate, TODAY, isWorkingDay } from '../../data/dates'
import { leaveFor } from '../../data/leave'
import { contractOf } from '../../data/contracts'
import { OFFICE } from '../../data/goals'
import { clinicsFor, hmoLast, hospitalOf, laptopTag, lifeCover, startOf } from '../../data/mine'
import type { PersonaId } from '../../data/people'
import { taxOffice } from '../../data/ids'
import { months2026, sumOf } from '../../data/myPay'
import { outcomeFor, type Req } from '../../data/requests'
import { ResultHead, Timeline, useManager } from '../common'
import { PENSION } from './Me'
import { useIsMobile } from '../../components/useIsMobile'
import { hrDecision } from '../hr/state'
import { download, review } from '../../docs'

/* ---------------- My assets ---------------- */
const assetsOf = (p: PersonaId, since: string) => [
  { k: 'laptop', title: 'Laptop · HP ProBook 450', sub: `Tag ${laptopTag(p)} · since ${since}`, icon: <LaptopIcon /> },
  { k: 'id', title: 'Staff ID card', sub: `since ${since}`, icon: <IdentificationCardIcon /> },
  // Headsets and uniforms are for the staff who serve customers, not the managers and office roles.
  ...(OFFICE.has(p) ? [] : [
    { k: 'headset', title: 'Headset · Jabra Evolve2', sub: since.slice(6) < '2025' ? 'Tag MCG-IT-0977 · since 02/2025' : `Tag MCG-IT-0977 · since ${since}`, icon: <HeadsetIcon /> },
    { k: 'uniform', title: 'Uniform', sub: `2 sets · ${since}`, icon: <TShirtIcon /> },
  ]),
]
const WHAT = [{ value: 'lost', label: 'Lost' }, { value: 'broken', label: 'Broken' }, { value: 'stolen', label: 'Stolen' }]

export function AssetsPage() {
  const { person, pflag, s } = useApp()
  const loading = useLoading()
  const assets = assetsOf(s.persona, startOf(s))
  const rep = pflag<Record<string, string>>('assets') ?? {}
  return (
    <Page title="My assets" back="/me" backLabel="Me" width="narrow">
      {loading ? <Skeleton lines={5} /> : (
        <>
          <div className="stack gsm">
            <h2 className="h4">Issued to you</h2>
            <div className="list card flush">
              {assets.map((a) => (
                <Row key={a.k} leadPlain lead={a.icon} chevron={false} title={a.title} sub={<span className="num">{a.k === 'id' ? `${person.staffId} · ${a.sub}` : a.sub}</span>}
                  end={rep[a.k] ? <Badge tone="warning">Reported {rep[a.k]}</Badge> : <Badge tone="success">Issued</Badge>} />
              ))}
            </div>
          </div>
          <Alert tone="info">You return these when you leave. Report any lost, damaged or stolen item to HR immediately.</Alert>
          <Btn block v="secondary" to="/me/assets/report">Report a lost or broken item</Btn>
        </>
      )}
    </Page>
  )
}

export function ReportAsset() {
  const { s, pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const [item, setItem] = useState<string>()
  const [what, setWhat] = useState<string>()
  const [more, setMore] = useState('')
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!item || !what || !more.trim()) return
    setPflag('assets', { ...(pflag<Record<string, string>>('assets') ?? {}), [item]: what })
    toast({ text: 'Reported. IT will contact you about a replacement.', tone: 'success' })
    nav('/me/assets', { replace: true })
  }
  return (
    <Page title="Report an item" back="/me/assets" backLabel="My assets" width="form" bar={<Btn block onClick={send}>Send to HR and IT</Btn>}>
      <div className="stack gsm">
        <h2 className="label">Which item? <span className="ce">*</span></h2>
        <RadioCards name="item" value={item} onChange={setItem} options={assetsOf(s.persona, startOf(s)).map((a) => ({ value: a.k, label: a.title }))} />
        {tried && !item && <span className="field-help ce">Choose the item.</span>}
      </div>
      <div className="stack gsm">
        <h2 className="label">Description of what happened <span className="ce">*</span></h2>
        <RadioCards name="what" value={what} onChange={setWhat} options={WHAT} />
        {tried && !what && <span className="field-help ce">Choose what happened.</span>}
      </div>
      <Field label="Further details" required multiline maxLength={200} count value={more} onChange={setMore}
        placeholder={OFFICE.has(s.persona) ? 'The laptop screen cracked when it fell off the desk on 03/12.' : 'The left ear cup cracked when it fell off the desk on 03/12.'} error={tried && !more.trim() ? 'Describe what happened.' : undefined} />
      <Alert tone="info">IT will contact you about a replacement. You will not be charged for normal wear or accidents.</Alert>
    </Page>
  )
}

/* ---------------- My insurance ---------------- */
/** Funke's decision on adding Abdullahi (HR approvals hmo-halima), seen on Halima's side as E8 · 37 / 38. */
function useHmoDecision() {
  const { s } = useApp()
  const r = s.requests.find((x) => x.persona === s.persona && x.data?.kind === 'hmo' && x.status !== 'cancelled')
  if (r) return r.status === 'approved' || r.status === 'rejected' ? { status: r.status, text: r.rejectReason, name: String(r.data?.name).split(' ')[0] } : undefined
  const d = s.persona === 'halima' ? hrDecision(s, 'hmo-halima') : undefined
  return d && (d.status === 'approved' || d.status === 'rejected') ? { status: d.status, text: d.text, name: 'Abdullahi' } : undefined
}

export function InsurancePage() {
  const { s } = useApp()
  const dec = useHmoDecision()
  const fam = s.requests.find((r) => r.persona === s.persona && r.data?.kind === 'hmo' && r.status !== 'cancelled') ?? (dec ? { status: dec.status, data: { name: 'Abdullahi Bello' } } : undefined)
  return (
    <Page title="My insurance" back="/me" backLabel="Me" width="narrow">
      {dec && (dec.status === 'approved'
        ? <Alert tone="success" title={`${dec.name} is added`} action={<Btn v="secondary" size="sm" to="/me/insurance/family/outcome">View details</Btn>}>Funke Adeyemi (HR) approved it on 07/12/2026.</Alert>
        : <Alert tone="error" title={`${dec.name} not added yet`} action={<Btn v="secondary" size="sm" to="/me/insurance/family/outcome">View why</Btn>}>Funke Adeyemi (HR) requires one correction.</Alert>)}
      <div className="stack gsm">
        <h2 className="h4">Group life</h2>
        <Details variant="stacked-boxed" rows={[['Insurer', 'Leadway Assurance · policy MCG-GL-2026'], ['Cover', <span className="num">{lifeCover(contractOf(s.flags, s.persona))} · 3 × your annual pay</span>], ['Renews', <span className="num">31/12/2026</span>]]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Health (HMO)</h2>
        <Details variant="stacked-boxed" rows={[
          ['Plan', 'Hygeia HMO · Silver'], ['Member ID', <span className="num">HYG-••••-{hmoLast(s.persona)}</span>], ['Your hospital', hospitalOf(s.persona)], ['Valid until', <span className="num">31/03/2027</span>],
          fam ? ['Family', <span className="row gsm">{String(fam.data?.name)} <Badge tone={fam.status === 'approved' ? 'success' : fam.status === 'rejected' ? 'error' : 'warning'}>{fam.status === 'approved' ? 'Added' : fam.status === 'rejected' ? 'Not added yet' : 'With HR'}</Badge></span>] : false,
        ]} />
      </div>
      <Alert tone="info">To change your hospital, contact HR. Beneficiaries for group life are under Me › Beneficiaries.</Alert>
      <div className="stack gsm">
        <Btn block to="/me/insurance/family">Add family to your HMO</Btn>
        <Btn block v="secondary" to="/me/beneficiaries">View beneficiaries</Btn>
      </div>
    </Page>
  )
}

const WHO = [{ value: 'Spouse', label: 'Spouse' }, { value: 'Child', label: 'Child under 18' }]
export function AddFamily() {
  const { s, addRequest, setFlag } = useApp()
  const nav = useNavigate()
  const [who, setWho] = useState('Spouse')
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [clinic, setClinic] = useState(hospitalOf(s.persona))
  const [proof, setProof] = useState<string>()
  const [tried, setTried] = useState(false)
  const d = parseDate(dob)
  const tooOld = who === 'Child' && d && TODAY.getFullYear() - d.getFullYear() > 18
  const send = () => {
    setTried(true)
    if (!name.trim() || !d || !clinic || !proof || tooOld) return
    const id = 'HMO-' + Date.now().toString().slice(-4)
    // Sending again after HR said no puts it back in Funke's Approvals.
    if (s.persona === 'halima' && hrDecision(s, 'hmo-halima')?.status === 'rejected') setFlag('hr:dec:hmo-halima', undefined)
    addRequest({ id, persona: s.persona, type: 'details', title: 'Add family to HMO', sub: `${name} · with HR`, status: 'waiting', waitingOn: 'With HR', to: '/me/insurance/family/sent',
      rejectReason: 'The marriage certificate is hard to read. Upload a clearer copy.'.replace('marriage', who === 'Spouse' ? 'marriage' : 'birth'), data: { kind: 'hmo', who, name, dob, clinic, autoDecide: outcomeFor(s.persona) } })
    nav('/me/insurance/family/sent', { replace: true })
  }
  return (
    <Page title="Add family" back="/me/insurance" backLabel="My insurance" width="form" bar={<Btn block onClick={send}>Send to HR</Btn>}>
      <Alert tone="info">Enrolment is open until 31/01/2027. McGeorge pays for you, your spouse and up to 4 children under 18 on the Silver plan.</Alert>
      <div className="form-grid">
        <Select label="Relationship" required value={who} onChange={setWho} options={WHO} title="Relationship" />
        <Field label="Full name" required value={name} onChange={setName} placeholder="Abdullahi Bello" error={tried && !name.trim() ? 'Enter their full name.' : undefined} />
        <DateField label="Date of birth" required value={dob} onChange={setDob} dob max={TODAY} title="Date of birth"
          error={tried && !d ? 'Enter their date of birth.' : tooOld ? 'Children must be under 18.' : undefined} />
        <Select label="Their hospital" required value={clinic} onChange={setClinic} options={clinicsFor(s.persona)} title="Their hospital" />
        <div className="full"><Upload label="Proof" required hint={who === 'Spouse' ? 'Marriage certificate · PDF or photo' : 'Birth certificate · PDF or photo'} file={proof} onFile={setProof} /></div>
        {tried && !proof && <span className="field-help ce full">Upload the proof.</span>}
      </div>
    </Page>
  )
}

/** E8 · 37 Abdullahi is added, E8 · 38 Abdullahi not added yet. */
export function FamilyOutcome() {
  const { s } = useApp()
  const mine = s.requests.find((x) => x.persona === s.persona && x.data?.kind === 'hmo' && x.status !== 'cancelled')?.data?.clinic
  const d = useHmoDecision()
  if (!d) return <Navigate to="/me/insurance" replace />
  if (d.status === 'approved') {
    return (
      <Page title="HMO family" back="/me/insurance" backLabel="My insurance" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title={`${d.name} is added`}>Hygeia texts the member ID within 5 working days.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Plan', `Hygeia HMO · Silver · ${String(mine ?? hospitalOf(s.persona))}`], ['Approved by', <span className="num">Funke Adeyemi (HR) · 07/12/2026, 09:45</span>]]} />
        <Btn block to="/me/insurance">Back to My insurance</Btn>
      </Page>
    )
  }
  return (
    <Page title="HMO family" back="/me/insurance" backLabel="My insurance" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title={`${d.name} not added yet`}>Funke Adeyemi (HR) requires one correction. Enrolment stays open until 31/01/2027.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Funke’s reason', d.text]]} />
      <div className="stack gsm">
        <Btn block to="/me/insurance/family">Upload a clearer copy</Btn>
        <Btn block v="secondary" to="/me/insurance">Back to My insurance</Btn>
      </div>
    </Page>
  )
}

export function FamilySent() {
  const { s } = useApp()
  const r = s.requests.find((x) => x.persona === s.persona && x.data?.kind === 'hmo')
  if (!r) return <Navigate to="/me/insurance" replace />
  if (r.status === 'approved' || r.status === 'rejected') return <Navigate to="/me/insurance/family/outcome" replace />
  const first = String(r.data?.name).split(' ')[0]
  return (
    <Page title="Add family" back="/me/insurance" backLabel="My insurance" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Sent to HR">HR checks it and adds {first} to your plan. Hygeia texts {r.data?.who === 'Spouse' ? 'the' : 'the'} member ID within 5 working days.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Plan', 'Hygeia HMO · Silver'], ['Cover starts', 'When HR approves']]} />
      <Btn block to="/me/insurance">Back to My insurance</Btn>
    </Page>
  )
}

/* ---------------- Expenses ---------------- */
function expBadge(r: Req) {
  const w = r.status === 'waiting' ? `With ${String(r.waitingOn ?? 'your manager').split(' ')[0]}` : r.status === 'approved' ? 'Paid' : r.status === 'rejected' ? 'Not approved' : r.status === 'cancelled' ? 'Withdrawn' : 'Draft'
  return <span className="label">{w}</span>
}
export function ExpensesPage() {
  const { s } = useApp()
  const nav = useNavigate()
  const loading = useLoading()
  const mine = s.requests.filter((r) => r.persona === s.persona && r.type === 'expense')
  const drafts = mine.filter((r) => r.status === 'draft')
  const open = mine.filter((r) => r.status === 'waiting')
  const done = mine.filter((r) => ['approved', 'rejected', 'cancelled'].includes(r.status))
  const list = (rs: Req[]) => <div className="list card flush">{rs.map((r) => <Row key={r.id} title={r.title} sub={r.sub} to={`/requests/${r.id}`} end={expBadge(r)} />)}</div>
  return (
    <Page title="Expenses" back="/me" backLabel="Me" section="Expenses" width="narrow" boxed dTitle="Expenses">
      {loading ? <Skeleton lines={5} /> : (
        <>
          <Btn block to="/requests/new/expense">New claim</Btn>
          {drafts.length > 0 && (
            <div className="stack gsm"><h2 className="h4">Drafts · {drafts.length}</h2>
              <div className="list card flush">{drafts.map((r) => <Row key={r.id} title={r.title} sub={r.sub} onClick={() => nav('/requests/new/expense', { state: { edit: r.id } })} end={<span className="label">Continue</span>} />)}</div>
            </div>
          )}
          {open.length > 0 && <div className="stack gsm"><h2 className="h4">Open · {open.length}</h2>{list(open)}</div>}
          {done.length > 0 && <div className="stack gsm"><h2 className="h4">Done</h2>{list(done)}</div>}
          {mine.length === 0 && <Alert tone="info">No claims yet. Take a photo of a receipt to start one.</Alert>}
          <Alert tone="info">Approved claims are paid with your next salary, or by transfer if finance agrees.</Alert>
        </>
      )}
    </Page>
  )
}

/* ---------------- Contribution passport ---------------- */
/** Whole naira where there are no kobo, as on the design. */
const short = (n: number) => naira(n, Number.isInteger(n) ? 0 : 2)
export function PassportPage() {
  const { s, toast } = useApp()
  const loading = useLoading()
  const nav = useNavigate()
  const tax = taxOffice(s.persona)
  const months = months2026(s)
  const nhf = sumOf(months, 'nhf')
  const mobile = useIsMobile()
  return (
    <Page title="Contribution passport" back="/me" backLabel="Me" section="Contribution passport" width="narrow" boxed dTitle="Contribution passport">
      {loading ? <Skeleton lines={6} /> : !months.length ? <div className="card"><Empty icon={<ListChecksIcon />} title="No contributions yet">Your pension and tax payments will appear here after your first pay day.</Empty></div> : (
        <>
          <div className="stack gsm">
            <h2 className="h4">2026 so far</h2>
            <Details variant="stacked-boxed" rows={[
              ['Pension', <span className="num">{naira(sumOf(months, 'pension') + sumOf(months, 'employer'))} · you 8%, McGeorge 10%</span>],
              ['National Housing Fund (NHF)', <span className="num">{nhf ? naira(nhf) : 'You do not pay into it'}</span>],
              ['PAYE (income tax)', <span className="num">{naira(sumOf(months, 'paye'))} · {tax}</span>],
            ]} />
          </div>
          <div className="stack gsm">
            <h2 className="h4">Month by month</h2>
            <div className="list card flush">
              {months.map((m, i) => (
                <Row key={m.id} lead={mobile ? <ListChecksIcon /> : undefined} title={`${m.name} 2026`} sub={<span className="num">Pension {short(m.pension + m.employer)}{m.nhf ? ` · NHF ${short(m.nhf)}` : ''} · PAYE {short(m.paye)}</span>}
                  onClick={() => nav(`/passport/${m.name.toLowerCase()}`)} end={<Badge tone={i === 0 ? 'warning' : 'success'}>{i === 0 ? 'Not confirmed' : 'Confirmed'}</Badge>} />
              ))}
            </div>
          </div>
          <Alert tone="info">Confirmed means the pension fund administrator (PFA) or tax office has confirmed receiving it. If a month stays unconfirmed for long, inform HR.</Alert>
          <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('contributions')}>Download contribution statement</Btn>
        </>
      )}
    </Page>
  )
}

export function PassportMonth({ month }: { month: string }) {
  const { s } = useApp()
  const P = PENSION[s.persona]
  const m = month.charAt(0).toUpperCase() + month.slice(1)
  const pay = months2026(s).find((x) => x.name === m)
  if (!pay) return <Navigate to="/passport" replace />
  const nov = m === 'November'
  const tax = taxOffice(s.persona)
  const mi = Number(pay.id.slice(5)) // 1..11
  const next = (d: number) => `${String(d).padStart(2, '0')}/${String(mi + 1).padStart(2, '0')}/2026`
  return (
    <Page title={`${m} 2026`} back="/passport" backLabel="Contribution passport" section="Contribution passport" width="narrow">
      <div className="stack gsm">
        <h2 className="h4">Pension</h2>
        <Details variant="stacked-boxed" rows={[
          ['Paid in', <span className="num">You {naira(pay.pension)} + McGeorge {naira(pay.employer)} = {naira(pay.pension + pay.employer)}</span>],
          ['Sent', <span className="num">{next(2)} to {`${P.pfa} Pension Managers`.replace('Pension Pension', 'Pension')}</span>],
          ['Status', nov ? <Badge tone="warning">Waiting for {P.pfa} to confirm</Badge> : <span className="num">Confirmed by {P.pfa} · {next(6)}</span>],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">National Housing Fund (NHF)</h2>
        <Details variant="stacked-boxed" rows={!pay.nhf ? [['Paid in', 'Nothing this month. You do not pay into it.']] : [['Paid in', <span className="num">{naira(pay.nhf)}</span>], ['Status', nov ? <Badge tone="warning">Due 25/12/2026 · not paid yet</Badge> : <span className="num">Confirmed by the Federal Mortgage Bank · {next(3)}</span>]]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">PAYE (income tax)</h2>
        <Details variant="stacked-boxed" rows={[['Paid in', <span className="num">{naira(pay.paye)}</span>], ['Status', <span className="num">Paid to {tax} · receipt {tax.startsWith('Kano') && nov ? 'KIRS/PAYE/1126/88210' : `${tax.startsWith('Kano') ? 'KIRS' : 'LIRS'}/PAYE/${String(mi).padStart(2, '0')}26/${88210 - (11 - mi) * 371}`} · confirmed</span>]]} />
      </div>
      <Btn block v="secondary" to="/passport">Back to Contribution passport</Btn>
    </Page>
  )
}

/* ---------------- Refer someone ---------------- */
const VACANCIES = [
  { value: 'Store keeper · Kano', label: 'Store keeper · Kano', sub: 'Operations · closes 31/12/2026' },
  { value: 'Sales officer · Lagos', label: 'Sales officer · Lagos', sub: 'Sales · closes 15/01/2027' },
]
const HOW = ['We worked together before', 'We studied together', 'Family or friend', 'Church, mosque or community', 'Other'].map((x) => ({ value: x, label: x }))
interface Referral { name: string; job: string; date: string; stage: string; tone: string }
const SEEDED: Referral[] = [
  { name: 'Aisha Lawal', job: 'Sales officer · Kano', date: '08/04', stage: 'Hired · probation ends 04/11', tone: 'success' },
  { name: 'Sani Musa', job: 'Sales officer · Lagos', date: '02/02', stage: 'Not taken forward', tone: '' },
]
export function ReferPage() {
  const { pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const [job, setJob] = useState(VACANCIES[0].value)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [how, setHow] = useState('')
  const [cv, setCv] = useState<string>()
  const [told, setTold] = useState(false)
  const [tried, setTried] = useState(false)
  const first = name.trim().split(' ')[0] || 'them'
  const phoneOk = /^\+?234\d{10}$|^0\d{10}$/.test(phone.replace(/\s/g, ''))
  const send = () => {
    setTried(true)
    if (!name.trim() || !phoneOk || !how || !told) return
    const list = pflag<Referral[]>('referrals') ?? []
    setPflag('referrals', [{ name: name.trim(), job, date: fmtDate(TODAY).slice(0, 5), stage: 'Applied', tone: 'info' }, ...list])
    toast({ text: `Referral sent. We will text ${first} a link to finish the application.`, tone: 'success' })
    nav('/me/referrals', { replace: true })
  }
  return (
    <Page title="Refer someone" back="/me" backLabel="Me" width="narrow" actions={<Btn v="secondary" to="/me/referrals">My referrals</Btn>} bar={<Btn block onClick={send} disabled={!told}>Send referral</Btn>}>
      <div className="row end only-mobile"><button className="link" onClick={() => nav('/me/referrals')}>My referrals</button></div>
      <div className="form-grid">
        <Select className="full" label="Job" required value={job} onChange={setJob} options={VACANCIES} title="Job" help={VACANCIES.find((v) => v.value === job)?.sub} />
        <Field label="Their full name" required value={name} onChange={setName} placeholder="Ibrahim Danladi" error={tried && !name.trim() ? 'Enter their full name.' : undefined} />
        <Field label="Phone" required type="tel" inputMode="tel" value={phone} onChange={setPhone} placeholder="+234 816 000 2240" error={tried && !phoneOk ? 'Enter a Nigerian mobile number, like +234 816 000 2240.' : undefined} />
        <Field label="Email" optional type="email" value={email} onChange={setEmail} placeholder="name@example.com" />
        <Select label="Your relationship to the candidate" required value={how} onChange={setHow} options={HOW} title="Your relationship to the candidate" error={tried && !how ? 'Choose how you know them.' : undefined} />
        <div className="full"><Upload label="CV" hint="PDF or Word · optional" file={cv} onFile={setCv} /></div>
        <div className="full">
          <Check checked={told} onChange={setTold} sub={`We will text ${first} a link to finish the application.`}>
            I have informed {first} that I am referring them, and they agreed to McGeorge contacting them about this job.
          </Check>
        </div>
      </div>
      <Alert tone="info">If they are hired and pass probation, you receive ₦50,000 with your next pay.</Alert>
    </Page>
  )
}

export function ReferralsPage() {
  const { s, pflag } = useApp()
  // The two earlier referrals and the reward are Halima's.
  const hal = s.persona === 'halima'
  const list = [...(pflag<Referral[]>('referrals') ?? []), ...(hal ? SEEDED : [])]
  return (
    <Page title="My referrals" back="/me/refer" backLabel="Refer someone" width="narrow">
      <p className="small c2">You see the stage each person is at. Interview notes and reasons stay with HR.</p>
      {list.length === 0 ? <div className="card"><Empty icon={<UserPlusIcon />} title="No referrals yet">People you refer appear here with the stage they are at.</Empty></div> : <div className="list card flush">
        {list.map((r) => <Row key={r.name + r.date} chevron={false} title={r.name} sub={<span className="num">{r.job} · {r.date}</span>} end={<Badge tone={r.tone}>{r.stage}</Badge>} />)}
      </div>}
      {hal && <Alert tone="success" title="₦50,000 referral reward">For Aisha Lawal, who passed probation on 04/11 · paid with your December pay.</Alert>}
      <Btn block v="secondary" to="/me/refer">{list.length ? 'Refer someone else' : 'Refer someone'}</Btn>
    </Page>
  )
}

/* ---------------- Resign and leaving ---------------- */
const REASONS = ['A new job', 'Further studies', 'Moving to another city', 'Family reasons', 'Pay', 'My manager or team', 'Prefer not to say'].map((x) => ({ value: x, label: x }))
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function lastDay(from: Date, weeks?: number) {
  const d = new Date(from)
  if (weeks) d.setDate(d.getDate() + weeks * 7 - 1)
  else { d.setMonth(d.getMonth() + 1); d.setDate(d.getDate() - 1) }
  while (!isWorkingDay(d)) d.setDate(d.getDate() - 1)
  return d
}
export function useResignation() {
  const { s } = useApp()
  return s.requests.find((r) => r.persona === s.persona && r.data?.kind === 'resign' && r.status !== 'cancelled')
}

export function ResignPage() {
  const { s, addRequest } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const r = useResignation()
  const [date, setDate] = useState(fmtDate(TODAY))
  const [reason, setReason] = useState('')
  const [more, setMore] = useState('')
  if (s.persona === 'tunde' || r) return <Navigate to="/me/leaving" replace />
  const d = parseDate(date) ?? TODAY
  const last = lastDay(d)
  const leave = leaveFor(s).annualFree
  const send = () => {
    const id = 'RS-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'other', title: 'Resignation', sub: `Last day ${fmtDate(last)} · waiting for ${m.name}`, status: 'waiting', waitingOn: m.name, to: '/me/leaving',
      data: { kind: 'resign', date, last: fmtDate(last), lastDay: DAY[last.getDay()], reason, more, leave, autoDecide: 'approved' },
    })
    nav('/me/leaving', { replace: true })
  }
  return (
    <Page title="Resign" back="/me" backLabel="Me" width="narrow" bar={<Btn block onClick={send}>Send to {m.name}</Btn>}>
      <p className="body c2">Before you send this, we recommend speaking with {m.name}, your line manager. Once {m.first} accepts it, it can only be withdrawn with {m.first}’s agreement.</p>
      <DateField label="Date of notice" required value={date} onChange={setDate} min={TODAY} title="Date of notice" />
      <Details variant="stacked-boxed" className="brand" rows={[
        ['Notice in your contract', '1 month'],
        ['Last working day', <span className="num">{DAY[last.getDay()]} {fmtDate(last)}</span>],
        ['Unused annual leave', `${leave} days · paid in your final settlement`],
      ]} />
      <Select label="Main reason (optional)" value={reason} onChange={setReason} options={REASONS} title="Main reason" help="Only HR sees this; it helps us understand why people leave" />
      <Field label="Any other comments?" optional multiline maxLength={500} count value={more} onChange={setMore} placeholder="Thank you for the last four years." />
    </Page>
  )
}

export function LeavingPage() {
  const { s, updateRequest, toast, pflag } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const r = useResignation()
  const survey = pflag('exitSurvey')
  const tunde = s.persona === 'tunde'
  if (!tunde && !r) return <Navigate to="/me/resign" replace />
  if (r && r.status === 'waiting') {
    const d = r.data ?? {}
    return (
      <Page title="Resign" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="success" icon={<UserMinusIcon />} title="Resignation sent" overline={<Badge tone="warning">Waiting for {m.name}</Badge>}>{m.name} accepts it, then HR starts your clearance.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Date you told us', <span className="num">{String(d.date)}</span>], ['Last working day', <span className="num">{String(d.lastDay)} {String(d.last)}</span>]]} />
        <div className="stack gsm">
          <Btn block to="/">Back to Home</Btn>
          <Btn block v="tertiary" onClick={() => { updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } }); toast('Resignation withdrawn.'); nav('/me') }}>Withdraw resignation</Btn>
        </div>
      </Page>
    )
  }
  const last = tunde ? '31/12/2026' : String(r?.data?.last)
  const accepted = tunde ? '02/12/2026' : fmtDate(TODAY)
  const clearance: [string, string, boolean][] = tunde ? [
    ['Laptop and charger', 'IT · returned 03/12', true],
    ['Staff loan', 'Payroll · ₦60,000 moves to your settlement', true],
    ['Cooperative', 'Secretary · ₦145,000 paid by the society', true],
    ['Customer list handover', `Sales · ${m.name} · 04/12`, true],
    ['ID card and office key', 'Admin · on your last day', false],
    ['Exit interview (optional)', 'HR · Funke Adeyemi · book a time', false],
  ] : [
    ['Laptop and charger', 'IT · return by your last day', false],
    ['Staff loan', 'Payroll · balance moves to your settlement', false],
    ['Work handover', `${m.name} · before your last day`, false],
    ['ID card and office key', 'Admin · on your last day', false],
    ['Exit interview (optional)', 'HR · Funke Adeyemi · book a time', false],
  ]
  const doneN = clearance.filter((c) => c[2]).length
  return (
    <Page title="Leaving McGeorge" back="/me" backLabel="Me" width="narrow" sub={`Last working day: ${last}`}>
      {!!survey && <Alert tone="success" icon={<CheckCircleIcon />}>Exit survey sent. Thank you.</Alert>}
      <Alert tone="success" title="Resignation accepted">Accepted by {m.name} on {accepted}.</Alert>
      <Timeline items={[
        { title: 'Resignation accepted', sub: `${m.name} · ${accepted}`, state: 'done' },
        { title: `Clearance · ${doneN} of ${clearance.length} done`, sub: 'Hand over and return company items', state: 'now' },
        { title: 'Final settlement', sub: tunde ? 'After your last day · paid by 15/01/2027' : 'After your last day · calculated by payroll', state: 'todo' },
      ]} />
      <div className="list card flush">
        <Row lead={<CurrencyNgnIcon />} title="Final settlement" sub={tunde ? 'Paid by 15/01/2027, after the MD approves' : 'Payroll calculates it after your last day'} to="/me/leaving/settlement" />
        <Row lead={<CertificateIcon />} title="Certificate of service" sub="With a QR code anyone can check" onClick={() => toast(`Your certificate of service is issued on your last day, ${last}.`)} />
        <Row lead={<BankIcon />} title="Your pension after you leave" sub="Next steps with your RSA PIN (Retirement Savings Account number)" to="/me/leaving/pension" />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Clearance</h2>
        <div className="list card flush">
          {clearance.map(([t, sub, ok]) => (
            <Row key={t} title={t} sub={sub} chevron={false}
              onClick={t.startsWith('Exit interview') ? () => toast('Funke Adeyemi will send you times for the exit interview.') : undefined}
              end={<Badge tone={ok ? 'success' : 'warning'}>{ok ? 'Done' : 'To do'}</Badge>} />
          ))}
        </div>
      </div>
      <Alert tone="info">Your WorkMerate HR account closes at 18:00 on {last}. You can still download your payslips and letters until then.</Alert>
      {!survey && <Btn block to="/me/leaving/survey">Take the exit survey</Btn>}
    </Page>
  )
}

export function ExitSurvey() {
  const { setPflag } = useApp()
  const nav = useNavigate()
  const [nps, setNps] = useState<number>()
  const [why, setWhy] = useState<string>()
  const [change, setChange] = useState('')
  const finish = (sent: boolean) => { setPflag('exitSurvey', sent ? 'sent' : 'skipped'); nav(sent ? '/me/leaving/survey/done' : '/me/leaving', { replace: true }) }
  return (
    <Page title="Exit survey" back="/me/leaving" backLabel="Leaving McGeorge" width="form" bar={
      <div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={() => finish(true)} disabled={nps == null && !why && !change.trim()}>Send survey</Btn><Btn block v="tertiary" onClick={() => finish(false)}>Skip</Btn></div>}>
      <Alert tone="info">Your manager never sees your answers. HR only sees them in groups of 5 or more people.</Alert>
      <fieldset className="plain stack gsm">
        <legend className="label" style={{ padding: 0 }}>How likely are you to recommend McGeorge as a place to work?</legend>
        <div className="scale scale-11" role="radiogroup" aria-label="How likely are you to recommend McGeorge">
          {Array.from({ length: 11 }, (_, n) => <button key={n} type="button" role="radio" aria-checked={nps === n} className={nps === n ? 'on' : undefined} onClick={() => setNps(n)}>{n}</button>)}
        </div>
        <div className="row small c2" style={{ justifyContent: 'space-between' }}><span>Not at all likely</span><span>Very likely</span></div>
      </fieldset>
      <div className="stack gsm">
        <h2 className="label">Main reason you are leaving</h2>
        <RadioCards name="why" value={why} onChange={setWhy} options={['Better pay somewhere else', 'Career growth', 'My manager or team', 'Moving to another city', 'Something else'].map((x) => ({ value: x, label: x }))} />
      </div>
      <Field label="What should McGeorge change?" optional multiline maxLength={200} count value={change} onChange={setChange} placeholder="A clearer path from officer to supervisor." />
    </Page>
  )
}

export function ExitSurveyDone() {
  return (
    <Page title="Exit survey" back="/me/leaving" backLabel="Leaving McGeorge" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Thank you">Your answers help McGeorge keep good people. Nothing you said affects your final settlement or certificate of service.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Next', 'Your clearance checklist and last working day are under Leaving McGeorge.']]} />
      <Btn block to="/me/leaving">Back to Leaving McGeorge</Btn>
    </Page>
  )
}

export function FinalSettlement() {
  const { s, toast } = useApp()
  if (s.persona !== 'tunde') {
    return (
      <Page title="Final settlement" back="/me/leaving" backLabel="Leaving McGeorge" width="narrow">
        <Alert tone="info" icon={<HourglassMediumIcon />} title="Calculated after your last day">Payroll calculates your unused leave and any gratuity, deducts tax and any loan balance, and shows it here before the MD approves it.</Alert>
        <Btn block v="secondary" to="/me/leaving">Back to Leaving McGeorge</Btn>
      </Page>
    )
  }
  return (
    <Page title="Final settlement" back="/me/leaving" backLabel="Leaving McGeorge" width="narrow">
      <div className="stack gsm">
        <h2 className="h4">Settlement due</h2>
        <Details variant="stacked-boxed" rows={[
          ['Unused leave (5 days)', <span className="num">₦59,090.91</span>],
          ['Gratuity (4 full years)', <span className="num">₦260,000.00 · half a month’s basic for each full year</span>],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Deductions</h2>
        <Details variant="stacked-boxed" rows={[
          ['Tax on gratuity (PAYE)', <span className="num">−₦46,800.00 · gratuity is taxed under the Nigeria Tax Act 2025</span>],
          ['Staff loan balance', <span className="num">−₦60,000.00</span>],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">You will receive</h2>
        <Details variant="stacked-boxed" rows={[['Total', <strong className="num">₦212,290.91</strong>], ['Paid by', <span className="num">15/01/2027, after the MD approves</span>]]} />
      </div>
      <p className="small c2">Your December salary is paid as usual. The cooperative pays your ₦145,000 savings separately.</p>
      <Alert tone="info" icon={<HourglassMediumIcon />}>Waiting for second approval: the MD checks every final settlement before payroll pays it.</Alert>
      <div className="stack gsm">
        <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('settlement')}>Download statement (PDF)</Btn>
        <Btn block v="secondary" to="/me/leaving">Back to Leaving McGeorge</Btn>
      </div>
    </Page>
  )
}

export function PensionAfter() {
  const { s, toast } = useApp()
  const P = PENSION[s.persona]
  const last = s.persona === 'tunde' ? 'December 2026' : 'your last'
  return (
    <Page title="Pension" back="/me/leaving" backLabel="Leaving McGeorge" width="narrow" heading="Your pension after you leave">
      <Details variant="stacked-boxed" rows={[
        ['Pension fund administrator', `${P.pfa} Pension Managers`.replace('Pension Pension', 'Pension')],
        ['RSA PIN (Retirement Savings Account number)', <span className="num">PEN••••••{P.pin.slice(-4)}</span>],
        ['Last contribution', s.persona === 'tunde' ? <span className="num">From your December 2026 pay · sent by 10/01/2027</span> : `From ${last} pay`],
      ]} />
      <div className="stack gsm">
        <h2 className="h4">Next steps</h2>
        <Details variant="stacked-boxed" rows={[
          ['Starting a new job', 'Give your RSA PIN to your new employer. Your RSA moves with you, so do not open a new one.'],
          ['If you are out of work', 'After 4 months without a job, PenCom rules let you ask your pension fund administrator (PFA) for up to 25% of your balance.'],
        ]} />
      </div>
      <div className="stack gsm">
        <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('pension-notice')}>Download pension notice (PDF)</Btn>
        <Btn block v="secondary" to="/me/leaving">Back to Leaving McGeorge</Btn>
      </div>
    </Page>
  )
}
