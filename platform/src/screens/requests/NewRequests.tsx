// New request flows from the Requests tab: training (E12), expense claim (E13) and raise a concern (E10 · 03 – 18).
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { firstMonday, saveToCalendar } from '../../data/calendarFile'
import { CheckCircleIcon, XCircleIcon, HourglassMediumIcon, CameraIcon, CopyIcon, HandPalmIcon, GraduationCapIcon, LockIcon, FileTextIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Field, RadioCards, Row, Select, Toggle, Upload } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { ago, concernAdd, concernLines, concernNoun, concernTo, type WbLine } from '../../data/live'
import { skillsFor, devNeeded } from '../../data/skills'
import { coursesFor, laterThan, planOf, timesOf, type PlanCourse } from '../../data/training'
import { outcomeFor, type Req } from '../../data/requests'
import { groupDigits, naira, parseDate, parseNaira } from '../../data/dates'
import { ResultHead, Timeline, useManager } from '../common'

/* ---------------- Training ---------------- */
const OTHER = { value: 'other', label: 'A course not in the plan', sub: 'Your manager and HR decide' }
const TODAY = new Date(2026, 11, 7)
const noYear = (w: string) => w.replace(' 2027', '')

export function AskTraining() {
  const { s, addRequest, pflag } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const st = (useLocation().state ?? {}) as { course?: string; when?: string; other?: string; from?: string }
  // One course per request. Courses that build a skill she needs to develop come first, marked "For: skill",
  // and the first of them is chosen when she comes from My skills (RESERVATIONS #85).
  const need = devNeeded(skillsFor(s.persona, !!pflag<boolean>('courseDone')))
  // The list is HR's training plan, live: a course HR adds shows here for the people it is meant for.
  const mine = coursesFor(s.flags, s.persona, need)
  const again = st.course && !mine.some((x) => x.id === st.course) ? planOf(s.flags).filter((x) => x.id === st.course) : []
  const forNeed = (x?: PlanCourse) => !!x?.skill && need.includes(x.skill)
  const list = [...mine.filter(forNeed), ...mine.filter((x) => !forNeed(x)), ...again]
  const options = [...list.map((x) => ({ value: x.id, label: x.course, sub: forNeed(x) ? `For: ${x.skill} · ${x.line}` : x.line })), OTHER]
  const [picked, setC] = useState(st.course ?? list[0]?.id ?? 'other')
  // HR can take a course back while this page is open.
  const c = options.some((x) => x.value === picked) ? picked : options[0].value
  const cc = list.find((x) => x.id === c)
  const [month, setWhen] = useState(st.when)
  // A planned course runs when HR planned it, or at the later time her manager asked for. Any other course has its own dates.
  const times = cc ? [...new Set([...timesOf(cc), ...(st.when && cc.id === st.course ? [st.when] : [])])] : []
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const a = parseDate(from), b = parseDate(to)
  const toErr = !to ? 'Enter the end date.' : a && b && b < a ? 'The end date must be on or after the start date.' : undefined
  const when = cc ? (month && times.includes(month) ? month : times[0]) : from === to ? from : `${from} – ${to}`
  const [other, setOther] = useState(st.other ?? '')
  const [why, setWhy] = useState('')
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!why.trim() || (!cc && (!other.trim() || !from || toErr))) return
    const id = 'TR-' + Date.now().toString().slice(-4)
    const name = cc ? cc.course : other.trim()
    const later = laterThan(when)
    addRequest({
      id, persona: s.persona, type: 'training', title: `Training: ${name}`, sub: `Sent to ${m.name} · ${when}`, status: 'waiting', waitingOn: 'Manager', to: `/requests/${id}`,
      rejectReason: cc ? `${name} training will be scheduled for ${noYear(later)}${later === 'March 2027' ? ', after the year-end close' : ''}.` : 'Please request a later date for this course.',
      data: { course: c, other, from: cc ? undefined : from, to: cc ? undefined : to, provider: cc?.provider, short: cc?.short, when, why, autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  return (
    <Page title="Request training" back={st.from === 'skills' ? '/training/skills' : '/requests'} backLabel={st.from === 'skills' ? 'My skills' : 'Requests'} width="form" bar={<Btn block onClick={send}>Send to {m.name}</Btn>}>
      <div className="form-grid">
        <Select className="full" label="Course" required value={c} onChange={(v) => { setC(v); setWhen(undefined) }} options={options} title="Course"
          help={forNeed(cc) ? `For: ${cc!.skill} · in the 2027 training plan` : cc ? 'In the 2027 training plan' : `${m.first} and HR decide`} />
        {c === 'other' && <Field className="full" label="Course name" required value={other} onChange={setOther} error={tried && !other.trim() ? 'Enter the course name.' : undefined} />}
        {cc ? (
          <Select className="full" label="When" value={when} onChange={setWhen} title="When"
            options={times.map((x) => ({ value: x, label: x, sub: x === 'February 2027' && c === 'crm' ? '4 weeks, 2 hours a week' : undefined }))}
            help={c === 'crm' && when === 'February 2027' ? '4 weeks, 2 hours a week' : undefined} />
        ) : (
          <>
            <DateField label="Start date" required value={from} onChange={setFrom} min={TODAY} title="Start date" error={tried && !from ? 'Enter the start date.' : undefined} />
            <DateField label="End date" required value={to} onChange={setTo} min={a ?? TODAY} title="End date" error={(tried || to) && toErr ? toErr : undefined} />
          </>
        )}
        <Field className="full" label="How the course supports your work" required multiline maxLength={500} count value={why} onChange={setWhy}
          placeholder="So I can train the Lagos customer desk on the CRM after their move." error={tried && !why.trim() ? 'State how the course supports your work.' : undefined} />
      </div>
      <Alert tone="info">{m.name} approves it, then HR books your place. It shows on your record and counts towards your next appraisal.</Alert>
    </Page>
  )
}

/** E12 · 07 sent, E12 · 12 booked, E12 · 11 not approved yet. */
export function TrainingStatus({ r }: { r: Req }) {
  const { s, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const d = r.data ?? {}
  // The provider is kept with the request; older requests look it up in the plan.
  const cc = planOf(s.flags).find((x) => x.id === d.course)
  const provider = String(d.provider ?? cc?.provider ?? '').replace(/^Online/, 'online').replace(/^In-house/, 'in-house'), short = String(d.short ?? cc?.short ?? '')
  const name = r.title.replace('Training: ', '')
  const when = String(d.when ?? 'February 2027'), later = laterThan(when)
  const dated = !!d.from
  const crm = d.course === 'crm' && when === 'February 2027'
  if (r.status === 'approved') {
    return (
      <Page title="Training request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Your place is booked">{m.name} approved it and HR booked you on the course.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Course', `${name}${provider ? ' · ' + provider : ''}`], [dated ? 'Dates' : 'Starts', <span className="num">{crm ? `${d.start ?? '01/02/2027'} · 2 hours a week for 4 weeks` : when}</span>], [/^online/.test(provider) ? 'Joining link' : 'Joining details', 'Sent to your work email']]} />
        <div className="stack gsm">
          <Btn block onClick={() => {
            // Only the month is known until the joining details arrive, so the entry goes on its first Monday.
            const day = dated ? String(d.from) : crm ? String(d.start ?? '01/02/2027') : firstMonday(when)
            saveToCalendar({ title: `Training: ${name}`, date: day, from: '09:00', to: crm ? '11:00' : '17:00', note: 'The joining details are sent to your work email. Check them for the exact time.' })
            toast('Calendar file downloaded. Open it to add the training to your calendar.')
          }}>Add to my calendar</Btn>
          <Btn block v="secondary" to="/">Back to Home</Btn>
        </div>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Training request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Training not approved yet">{m.name} has asked you to take the course at a later date.</ResultHead>
        <Details variant="stacked-boxed" rows={[[`${m.first}’s reason`, r.rejectReason], ['Course', `${name}${short ? ' · ' + short : ''}`]]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/requests/new/training', { state: d.course === 'other' ? { course: 'other', other: name } : { course: d.course, when: later } })}>Request {d.course === 'other' ? 'other dates' : `${noYear(later)} instead`}</Btn>
          <Btn block v="secondary" to="/">Back to Home</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Training request" back="/requests" backLabel="Requests" width="narrow" noHeading>
      <ResultHead tone="success" icon={<GraduationCapIcon />} title="Request sent" overline={<Badge tone="warning">Waiting for {m.name}</Badge>}>{m.name} approves it, then HR books your place.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Course', `${name}${short ? ' · ' + short : ''}`], [dated ? 'Dates' : 'When', <span className="num">{when}</span>]]} />
      <Btn block v="secondary" to="/">Back to Home</Btn>
    </Page>
  )
}

/* ---------------- Expense claim ---------------- */
const EXP_TYPES = [
  { value: 'Hotel', label: 'Hotel', sub: 'Up to ₦60,000 a night', limit: 60000, per: 'a night' },
  { value: 'Transport and fuel', label: 'Transport and fuel', sub: 'Up to ₦30,000 a day', limit: 30000, per: 'a day' },
  { value: 'Meals with clients', label: 'Meals with clients', sub: 'Up to ₦25,000 a meal', limit: 25000, per: 'a meal' },
  { value: 'Airtime and data', label: 'Airtime and data', sub: 'Up to ₦10,000 a month', limit: 10000, per: 'a month' },
  { value: 'Something else', label: 'Something else', sub: 'HR checks it', limit: 0, per: '' },
]
// Two fields, never one: what kind of purpose, then which visit or training (Goodness, 27/12: one input, one piece of data).
const EXP_FOR = ['Client visit', 'Training', 'Something else'].map((x) => ({ value: x, label: x }))
const EXP_EVENTS: Record<string, { value: string; label: string; sub: string }[]> = {
  'Client visit': [
    { value: 'FCT Water Board pitch', label: 'FCT Water Board pitch', sub: 'Abuja · 02/12 – 03/12' },
    { value: 'Lagos State Waterways', label: 'Lagos State Waterways', sub: 'Lagos · 26/11' },
  ],
  Training: [{ value: 'Lagos HQ', label: 'Lagos HQ', sub: '25/11 – 26/11' }],
}
/** The stored purpose is one line, such as "Client visit · FCT Water Board pitch". This splits it for editing. */
function splitPurpose(text: string, kind?: string) {
  const k = kind ?? (!text ? '' : Object.keys(EXP_EVENTS).find((x) => text === x || EXP_EVENTS[x].some((e) => text === `${x} · ${e.value}`)) ?? 'Something else')
  if (!EXP_EVENTS[k]) return { kind: k, event: '', other: text }
  return { kind: k, event: text.startsWith(k + ' · ') ? text.slice(k.length + 3) : '', other: '' }
}

function SampleReceipt({ guest }: { guest: string }) {
  return (
    <div className="photo-frame">
      <div className="receipt" aria-label="Photo of a receipt from Sahel Suites">
        <div style={{ textAlign: 'center', fontWeight: 700 }}>SAHEL SUITES</div>
        <div style={{ textAlign: 'center' }}>Plot 14, Wuse 2, Abuja</div>
        <div style={{ textAlign: 'center' }}>Receipt no. SS-0041287</div>
        <hr />
        <div className="r"><span>Deluxe room × 2 nights</span><span>₦110,000.00</span></div>
        <div>30/11 – 02/12/2026</div>
        <div className="r"><span>VAT 7.5%</span><span>₦8,250.00</span></div>
        <div className="r"><span>Service</span><span>₦1,750.00</span></div>
        <hr />
        <div className="r" style={{ fontWeight: 700 }}><span>TOTAL</span><span>₦120,000.00</span></div>
        <div>Guest: {guest} · Paid by card</div>
      </div>
    </div>
  )
}

const RECEIPT_MAX = 10 * 1024 * 1024
/** The receipt chosen in the first step. `url` shows a photo; it only lives on this device and is never uploaded. */
interface Receipt { name?: string; url?: string; sample?: boolean }

/** First step of a claim: take or select the receipt. No Figma frame yet (RESERVATIONS #21). */
function AddReceipt({ onPick }: { onPick: (r: Receipt) => void }) {
  const mobile = useIsMobile()
  const camera = useRef<HTMLInputElement>(null)
  const files = useRef<HTMLInputElement>(null)
  const [err, setErr] = useState('')
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const image = f.type.startsWith('image/')
    if (!image && f.type !== 'application/pdf') { setErr('Select a photo or a PDF of the receipt.'); return }
    if (f.size > RECEIPT_MAX) { setErr('The file is larger than 10 MB. Select a smaller one.'); return }
    onPick({ name: f.name, url: image ? URL.createObjectURL(f) : undefined })
  }
  return (
    <Page title="New expense" back="/requests" backLabel="Requests" width="narrow">
      <div className="stack g2xs">
        <h2 className="h3">Add your receipt</h2>
        <p className="body c2">{mobile ? 'Take a photo of the receipt, or select one saved on your phone.' : 'Upload a photo or PDF of the receipt.'} You can check it before you continue.</p>
      </div>
      {mobile ? (
        <div className="stack gsm">
          <Btn block icon={<CameraIcon />} onClick={() => camera.current?.click()}>Take a photo</Btn>
          <Btn block v="secondary" icon={<UploadSimpleIcon />} onClick={() => files.current?.click()}>Select a photo or file</Btn>
        </div>
      ) : (
        <button type="button" className="upload" onClick={() => files.current?.click()}>
          <UploadSimpleIcon />
          <span className="stack g2xs"><span className="label cb">Select a file</span><span className="small c2">JPG, PNG or PDF · up to 10 MB</span></span>
        </button>
      )}
      {err && <span className="small ce" role="alert">{err}</span>}
      <p className="small c2">Make sure the date, the total and the receipt number are clear.</p>
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={pick} aria-label="Take a photo of the receipt" />
      <input ref={files} type="file" accept="image/*,application/pdf" hidden onChange={pick} aria-label="Select a photo or PDF of the receipt" />
      <Btn block v="tertiary" onClick={() => onPick({ sample: true })}>Use a sample receipt</Btn>
    </Page>
  )
}

/** The receipt that was added: the photo itself, a file row for a PDF, or the sample. */
function ReceiptPreview({ r, guest }: { r: Receipt; guest: string }) {
  const [failed, setFailed] = useState(false)
  if (r.sample) return <SampleReceipt guest={guest} />
  if (r.url && !failed) return <div className="photo-frame"><img className="receipt-img" src={r.url} alt="Your receipt" onError={() => setFailed(true)} /></div>
  return <div className="file-row"><FileTextIcon /><span className="grow ellipsis body">{r.name}</span></div>
}

export function ClaimExpense() {
  const { s, person, addRequest, updateRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const loc = useLocation()
  const editing = s.requests.find((r) => r.id === (loc.state as { edit?: string } | null)?.edit)
  const d = editing?.data ?? {}
  const [step, setStep] = useState<'add' | 'check' | 'form'>(editing ? 'form' : 'add')
  const [receipt, setReceipt] = useState<Receipt>({ sample: true })
  // Release the photo when it is replaced or the page closes.
  useEffect(() => () => { if (receipt.url) URL.revokeObjectURL(receipt.url) }, [receipt.url])
  const [type, setType] = useState(String(d.type ?? ''))
  const [amount, setAmount] = useState(d.amount ? groupDigits(String(d.amount)) : '')
  const [date, setDate] = useState(String(d.date ?? ''))
  const was = splitPurpose(String(d.purpose ?? ''), d.purposeKind as string | undefined)
  const [kind, setKind] = useState(was.kind)
  const [event, setEvent] = useState(was.event)
  const [other, setOther] = useState(was.other)
  const events = EXP_EVENTS[kind]
  // One line for the approvers, the status page and the draft.
  const purpose = events ? [kind, event].filter(Boolean).join(' · ') : other.trim()
  const [tried, setTried] = useState(false)
  const amt = parseNaira(amount)
  const t = EXP_TYPES.find((x) => x.value === type)
  const per = type === 'Hotel' ? amt / 2 : amt
  const over = !!t && t.limit > 0 && per > t.limit
  const big = amt > 100000
  if (step === 'add') return <AddReceipt onPick={(r) => {
    setReceipt(r); setStep('check')
    // The sample receipt is read like a real one. A person's own photo cannot be read here, so its details start empty.
    if (!editing) { setType(r.sample ? 'Hotel' : ''); setAmount(r.sample ? '120,000' : ''); setDate(r.sample ? '02/12/2026' : '') }
  }} />
  if (step === 'check') {
    const photo = receipt.sample || !!receipt.url
    return (
      <Page title="New expense" back="/requests" backLabel="Requests" width="narrow" bar={
        <div className="row gsm" style={{ width: '100%' }}>
          <Btn v="secondary" className="grow" icon={photo ? <CameraIcon /> : <UploadSimpleIcon />} onClick={() => setStep('add')}>{photo ? 'Retake' : 'Replace'}</Btn>
          <Btn className="grow" onClick={() => setStep('form')}>{photo ? 'Use this photo' : 'Use this file'}</Btn>
        </div>}>
        <ReceiptPreview r={receipt} guest={`${person.first} ${person.last}`} />
        {receipt.sample && <div className="card pad-md stack g2xs"><span className="label">Read from the receipt</span><span className="small c2 num">Sahel Suites · 02/12/2026 · ₦120,000.00 · receipt SS-0041287</span></div>}
        {!receipt.sample && <Alert tone="info">This prototype cannot read a real receipt, so enter the details on the next screen. Your {receipt.url ? 'photo' : 'file'} stays on this device.</Alert>}
      </Page>
    )
  }
  const send = () => {
    setTried(true)
    if (!t || !amt || !date || !kind || (events ? !event : !other.trim()) || over) return
    const data = { type, amount: amt, date, purpose, purposeKind: kind, receipt: String(d.receipt ?? (receipt.sample ? 'SS-0041287' : receipt.name)), sentAt: '03/12/2026, 18:20', big, autoDecide: outcomeFor(s.persona) }
    const sub = `${naira(amt)} · ${purpose}`
    if (editing) {
      updateRequest(editing.id, { status: 'waiting', sub, title: `${type} · ${naira(amt)}`, to: `/requests/${editing.id}`, data: { ...data, decideAt: Date.now() + 20000 }, waitingOn: m.name })
      nav(`/requests/${editing.id}`, { replace: true })
      return
    }
    const id = 'EX-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'expense', title: `${type} · ${naira(amt)}`, sub, status: 'waiting', waitingOn: m.name, to: `/requests/${id}`,
      rejectReason: 'FCT Water Board paid for this hotel, so McGeorge cannot refund it as well.', data,
    })
    nav(`/requests/${id}`, { replace: true })
  }
  const saveDraft = () => {
    const t = new Date(); const at = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`
    const data = { type, amount: amt, date, purpose, purposeKind: kind, receipt: String(d.receipt ?? (receipt.sample ? 'SS-0041287' : receipt.name)), savedAt: at, big }
    const title = `${type || 'Expense'}${data.purpose ? ' · ' + data.purpose.split(' · ')[0] : ''}`
    if (editing) updateRequest(editing.id, { status: 'draft', title, sub: `Not sent · saved ${at}`, data })
    else addRequest({ id: 'EX-' + Date.now().toString().slice(-4), persona: s.persona, type: 'expense', title, sub: `Not sent · saved ${at}`, status: 'draft', to: undefined, rejectReason: 'FCT Water Board paid for this hotel, so McGeorge cannot refund it as well.', data })
    toast({ text: `Draft saved on this phone at ${at}. If your network drops, no information is lost.`, tone: 'success' })
    nav('/expenses', { replace: true })
  }
  return (
    <Page title="New expense" back="/requests" backLabel="Requests" width="form" bar={<Btn block onClick={send} disabled={over}>Send claim</Btn>}>
      {editing?.status === 'draft' && <Alert tone="info">Draft saved on this phone at {String(d.savedAt)}. If your network drops, no information is lost.</Alert>}
      <div className="form-grid">
        <Select label="Type" required value={type} onChange={setType} options={EXP_TYPES} title="Type" error={tried && !type ? 'Select the type of expense.' : undefined} />
        <Field label="Amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => setAmount(groupDigits(v))} help={receipt.sample && !editing ? 'From the receipt · change it if it is incorrect' : 'The total on the receipt'}
          error={tried && !amt ? 'Enter the amount.' : undefined} />
        <DateField label="Date on the receipt" required value={date} onChange={setDate} max={new Date(2026, 11, 4)} title="Date on the receipt" error={tried && !date ? 'Select the date.' : undefined} />
        <Select label="Purpose of the expense" required value={kind} onChange={(v) => { if (v !== kind) { setKind(v); setEvent(''); setTried(false) } }} options={EXP_FOR} title="Purpose of the expense" error={tried && !kind ? 'Select the purpose of the expense.' : undefined} />
        {events && <Select key={kind} className="full" label={kind} required value={event} onChange={setEvent} options={events} title={kind} error={tried && !event ? `Select the ${kind.toLowerCase()}.` : undefined} />}
        {kind === 'Something else' && <Field className="full" label="Briefly state the purpose" required value={other} onChange={setOther} maxLength={80} error={tried && !other.trim() ? 'State the purpose of the expense.' : undefined} />}
      </div>
      <div className="list flush checks">
        {t && amt > 0 && t.limit > 0 && (
          <Row lead={over ? <XCircleIcon weight="fill" className="ce" /> : <CheckCircleIcon weight="fill" className="cs" />}
            title={over ? `Over the ${type.toLowerCase()} limit` : `Within the ${type.toLowerCase()} limit`}
            sub={<span className="num">{naira(t.limit, 0)} {t.per} · you spent {naira(Math.round(per), 0)}{type === 'Hotel' ? ' a night' : ''}</span>} />
        )}
        <Row lead={<CheckCircleIcon weight="fill" className="cs" />} title="This receipt has not been claimed before" />
      </div>
      <Alert tone="info">{big ? `Over ₦100,000, so after ${m.name} it also goes to Chidi Nwosu (Finance). ` : `Goes to ${m.name} to approve. `}Paid with your next salary, or sooner if Finance pays it by transfer.</Alert>
      <Btn block v="tertiary" onClick={saveDraft}>Save and finish later</Btn>
    </Page>
  )
}

/** E13 · 03 track a claim, E13 · 08 approved, E13 · 07 not approved. */
export function ExpenseStatus({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const d = r.data ?? {}
  const amt = naira(Number(d.amount))
  const fin = d.decidedBy === 'finance'
  if (r.status === 'draft') return <Navigate to="/requests/new/expense" replace state={{ edit: r.id }} />
  if (r.status === 'approved') {
    return (
      <Page title="Request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        {/* E13 · 08 (Figma 15/12): Kunle's claim is over ₦100,000, so Finance checks it and payroll pays it by transfer. */}
        <ResultHead tone="success" icon={<CheckCircleIcon />} title={d.paid ? 'Expense paid' : 'Expense approved'}>{d.paid ? `${m.name} approved your claim. ${amt} was paid on ${String(d.paid)}.` : fin ? `${m.name} and Chidi Nwosu (Finance) approved your ${amt} ${String(d.type).toLowerCase()} claim. Payroll pays it by transfer before pay day.` : d.big ? `${m.name} approved your ${amt} ${String(d.type).toLowerCase()} claim. As it is over ₦100,000, Chidi Nwosu (Finance) checks it next. Then payroll pays it by transfer before pay day.` : `${m.name} approved your claim. ${amt} is paid with your December pay on 24/12.`}</ResultHead>
        <Details variant="stacked-boxed" rows={[[`${m.first}’s minute`, String(d.minute ?? (d.trail ? 'No minute' : 'Approved. Receipts verified.'))]]} />
        <Btn block to="/requests">Back to Requests</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Claim not approved">{fin ? 'Chidi Nwosu (Finance)' : m.name} did not approve your {amt} {String(d.type).toLowerCase()} claim.</ResultHead>
        <Details variant="stacked-boxed" rows={[[`${fin ? 'Chidi' : m.first}’s reason`, r.rejectReason], ['Receipt', `${String(d.type)}${d.type === 'Hotel' ? ' · 2 nights · 30/11 – 02/12/2026' : ' · ' + String(d.date)}`]]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/requests/new/expense', { state: { edit: r.id } })}>Edit claim</Btn>
          <Btn block v="secondary" to="/requests">Back to Requests</Btn>
        </div>
      </Page>
    )
  }
  if (r.status === 'cancelled') {
    return (
      <Page title="Request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<HourglassMediumIcon />} title="Claim withdrawn">Nothing is paid for this receipt.</ResultHead>
        <Btn block to="/requests">Back to Requests</Btn>
      </Page>
    )
  }
  const withdraw = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Claim withdrawn.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
  }
  return (
    <Page title={`${String(d.type)} · ${amt}`} back="/requests" backLabel="Requests" width="narrow">
      <Timeline items={[
        { title: 'Sent', sub: String(d.sentAt), state: 'done' },
        { title: d.managerApproved ? `${m.name} approved` : `${m.name} approves`, sub: d.managerApproved && d.minute ? `“${String(d.minute)}”` : m.title, state: d.managerApproved ? 'done' : 'now' },
        ...(d.big ? [{ title: 'Chidi Nwosu (Finance)', sub: 'Over ₦100,000, so Finance checks it too', state: d.managerApproved ? 'now' as const : 'todo' as const }] : []),
        { title: 'Paid', sub: 'With December pay on 24/12, or by transfer', state: 'todo' },
      ]} />
      <Details variant="auto" rows={[['Type', d.type === 'Hotel' && (d.receipt ?? 'SS-0041287') === 'SS-0041287' ? 'Hotel · Sahel Suites, Abuja' : String(d.type)], ['For', String(d.purpose)], ['Receipt', `${String(d.receipt ?? 'SS-0041287')} · photo attached`]]} />
      <Btn block v="secondary" onClick={withdraw}>Withdraw claim</Btn>
    </Page>
  )
}

/* ---------------- Raise a concern ---------------- */
export const REPORT_CODE = 'WB-7Q4K-2M'
const ABOUT = ['Fraud or theft', 'Harassment or bullying', 'Safety at work', 'Unfair treatment', 'Something else'].map((x) => ({ value: x, label: x }))

export function RaiseConcern() {
  const { s, addRequest, setFlag } = useApp()
  const nav = useNavigate()
  const [kind, setKind] = useState('wrongdoing')
  const [anon, setAnon] = useState(true)
  const [about, setAbout] = useState('')
  const [what, setWhat] = useState('')
  const [file, setFile] = useState<string>()
  const [tried, setTried] = useState(false)
  const wrong = kind === 'wrongdoing'
  const subject = wrong ? 'Subject of the report' : 'Subject of the grievance'
  const send = () => {
    setTried(true)
    if (!about || !what.trim()) return
    if (wrong && anon) {
      // Not stored with her requests: an anonymous report isn't linked to her account.
      setFlag('report', { about, what, sent: '03/12/2026' })
      // A new report starts a new conversation.
      setFlag('wbThread', undefined); setFlag('md:wb', undefined)
      nav('/requests/new/concern/sent', { replace: true })
      return
    }
    const id = 'CN-' + Date.now().toString().slice(-4)
    addRequest({ id, persona: s.persona, type: 'concern', title: wrong ? 'Report: ' + about.toLowerCase() : 'Grievance', sub: `${about} · in confidence`, status: 'waiting', waitingOn: concernTo(s.persona, wrong) === 'Funke Adeyemi (HR)' ? 'With HR' : 'MD', to: `/requests/${id}`, data: { about, what, wrong } })
    nav(`/requests/${id}`, { replace: true, state: { sent: true } })
  }
  return (
    <Page title="Raise a concern" back="/requests" backLabel="Requests" width="narrow" bar={<><Btn block onClick={send}>{wrong ? 'Send report' : 'Send to HR'}</Btn><Btn v="tertiary" block className="only-desktop" to="/requests/check-report">Check a report you already made</Btn></>}>
      <div className="stack gsm">
        <h2 className="label">Type of concern</h2>
        <RadioCards name="kind" value={kind} onChange={setKind} options={[
          { value: 'grievance', label: 'A grievance', sub: 'A grievance about pay, treatment or workload' },
          { value: 'wrongdoing', label: 'Report wrongdoing', sub: 'Fraud, theft, harassment or safety, even if it does not affect you' },
        ]} />
        {wrong && <Toggle checked={anon} onChange={setAnon} label="Report anonymously" sub="No one sees your name. You will receive a code to check for replies." />}
      </div>
      <div className="form-grid">
        <Select className="full" label={subject} required value={about} onChange={setAbout} options={ABOUT} title={subject} error={tried && !about ? 'Select the subject.' : undefined} />
        <Field className="full" label="Description of what happened" required multiline maxLength={3000} count value={what} onChange={setWhat}
          placeholder="Cash from the front desk float is being moved to a personal account at the end of some days. I can share dates." error={tried && !what.trim() ? 'Describe what happened.' : undefined} />
        <div className="full"><Upload label="Evidence (optional)" hint="PDF, JPG or PNG · up to 5 MB" file={file} onFile={setFile} /></div>
      </div>
      <Alert tone="info">{wrong
        ? 'Goes to the people named in McGeorge’s whistleblowing policy (the MD), not to your manager. Photos are cleaned of hidden details like location before they are sent.'
        : `Goes to ${concernTo(s.persona, false)} in confidence. Your manager is not notified unless you agree.`}</Alert>
      <Btn v="tertiary" block className="only-mobile" to="/requests/check-report">Check a report you already made</Btn>
    </Page>
  )
}

/** E10 · 04 */
export function ReportSent() {
  const { toast } = useApp()
  const copy = async () => { try { await navigator.clipboard.writeText(REPORT_CODE) } catch { /* ignore */ } toast('Code copied.') }
  return (
    <Page title="Raise a concern" back="/requests" backLabel="Requests" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Report sent anonymously">Save this code. It is the only way to see replies — we do not know who sent it.</ResultHead>
      <div className="card stack gxs" style={{ alignItems: 'flex-start' }}>
        <span className="label c2">Your report code</span>
        <span className="kv-big">{REPORT_CODE}</span>
      </div>
      <p className="small c2">It is not saved on this phone or in your account. Check replies at any time under Requests › Check a report.</p>
      <div className="stack gsm">
        <Btn block icon={<CopyIcon />} onClick={copy}>Copy code</Btn>
        <Btn block v="secondary" to="/">Back to Home</Btn>
      </div>
    </Page>
  )
}

/** E10 · 17 */
export function CheckReport() {
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const check = () => {
    if (code.trim().toUpperCase() !== REPORT_CODE) { setErr('No report matches that code. Please check it and try again.'); return }
    nav(`/requests/report/${REPORT_CODE}`)
  }
  return (
    <Page title="Check a report" back="/requests" backLabel="Requests" width="narrow" bar={<Btn block onClick={check}>Check</Btn>}>
      <Field label="Your code" value={code} onChange={(v) => { setCode(v.toUpperCase()); setErr('') }} placeholder={REPORT_CODE} error={err} />
      <p className="small c2">Use the code you received when you sent the report. We do not keep it on your phone, so no one can see you made a report.</p>
    </Page>
  )
}

/** E10 · 18 */
export function ReportReplies() {
  const { code } = useParams()
  const { flag, setFlag, toast } = useApp()
  const report = flag<{ about: string; sent: string }>('report')
  const thread = flag<WbLine[]>('wbThread') ?? []
  const wb = flag<{ closed?: string }>('md:wb')
  const [reply, setReply] = useState('')
  if (code !== REPORT_CODE) return <Page title="Your report" back="/requests/check-report" backLabel="Check a report"><Alert tone="error">We could not find this report.</Alert></Page>
  const send = () => {
    if (!reply.trim()) return
    setFlag('wbThread', [...thread, { by: 'sender', text: reply.trim() }] satisfies WbLine[])
    setReply('')
    toast('Reply sent anonymously.')
  }
  return (
    <Page title="Your report" back="/requests/check-report" backLabel="Check a report" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['About', <span className="num">{report?.about ?? 'Fraud or theft'} · sent {report?.sent ?? '03/12/2026'}</span>],
        ['Status', wb?.closed ? 'Closed' : 'Under investigation by Adebayo Okafor (MD)'],
      ]} />
      <div className="card stack gxs">
        <span className="label c2 num">Reply · 05/12/2026</span>
        <p className="body">An investigation has started. Please share the dates if you can.</p>
      </div>
      {thread.map((x, i) => (
        <div key={i} className={x.by === 'md' ? 'card stack gxs' : 'card subtle stack gxs'}><span className="label c2">{x.by === 'md' ? 'Reply · just now' : 'You · just now'}</span><p className="body">{x.text}</p></div>
      ))}
      {wb?.closed && <div className="card stack gxs"><span className="label c2">Outcome</span><p className="body">{wb.closed}</p></div>}
      {!wb?.closed && <><Field label="Reply" optional multiline maxLength={200} count value={reply} onChange={setReply} placeholder="The dates were 18/11, 25/11 and 02/12." />
      <Btn block onClick={send} disabled={!reply.trim()}>Send reply</Btn></>}
    </Page>
  )
}

/** A named grievance or report: the confirmation, then the conversation with HR or the MD until they close it (no Figma frame). */
export function ConcernStatus({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const nav = useNavigate()
  const sent = (useLocation().state as { sent?: boolean } | null)?.sent
  const [text, setText] = useState('')
  const d = r.data ?? {}
  const by = concernTo(r.persona, !!d.wrong), noun = concernNoun(r), lines = concernLines(r)
  const closed = r.status !== 'waiting'
  const outcome = String(d.reply ?? d.mdMinute ?? r.rejectReason ?? '')
  if (sent && !closed && !lines.length) return (
    <Page title="Raise a concern" back="/requests" backLabel="Requests" width="narrow" noHeading>
      <ResultHead tone="success" icon={<HandPalmIcon />} title="Sent in confidence">{d.wrong ? `${by} will investigate under the whistleblowing policy.` : `${by} will contact you within 3 working days.`}</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['About', String(d.about)], ['Status', `With ${by}`],
        ['Where to follow it', `Open this ${noun} in Requests at any time to read replies and respond. You do not need a code.`],
        ['When there is a reply', 'You will receive a notification.'],
      ]} />
      <div className="stack gsm">
        <Btn block onClick={() => nav(`/requests/${r.id}`, { replace: true })}>View your {noun}</Btn>
        <Btn block v="secondary" to="/requests">Back to Requests</Btn>
      </div>
    </Page>
  )
  const send = () => {
    if (!text.trim()) return
    updateRequest(r.id, concernAdd(r, text.trim()))
    setText('')
    toast(`Reply sent to ${by}.`)
  }
  return (
    <Page title={`Your ${noun}`} back="/requests" backLabel="Requests" width="narrow">
      {closed && <Alert tone="success" title={`This ${noun} is closed`}>{outcome}</Alert>}
      <Details variant="stacked-boxed" rows={[['About', String(d.about)], ['Status', closed ? 'Closed' : d.wrong ? `Under investigation by ${by}` : `With ${by}`]]} />
      <div className="card subtle stack gxs"><span className="label c2">Your {noun}</span><p className="body">{String(d.what ?? '')}</p></div>
      {lines.map((x, i) => (
        <div key={i} className={x.by === 'handler' ? 'card stack gxs' : 'card subtle stack gxs'}><span className="label c2 num">{x.by === 'handler' ? x.who : 'You'} · {ago(x.t).toLowerCase()}</span><p className="body">{x.text}</p></div>
      ))}
      {!closed && (
        <>
          <Field label={lines.length ? 'Reply' : 'Add more information'} optional multiline maxLength={500} count value={text} onChange={setText} />
          <Btn block onClick={send} disabled={!text.trim()}>{lines.length ? 'Send reply' : 'Send'}</Btn>
        </>
      )}
      <p className="small c2">{closed ? 'Raise a new concern if you need to add anything.' : `Your line manager is not notified. You will receive a notification when ${by} replies or closes this ${noun}.`}</p>
    </Page>
  )
}
