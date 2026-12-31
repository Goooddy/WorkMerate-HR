// Contracts (no Figma frame: stand-in pages that follow the existing WorkMerate). HR's list and one contract, the
// employee's own copy to sign (Me › Job › Contract), and the stand-in who signs when that person isn't signed in.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, DownloadSimpleIcon, FileTextIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Empty, Field, FilterChip, Row, Select, Sheet, Skeleton, Upload, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { usePresence, usePresenceKnown } from '../../store/sync'
import { CONTRACT_TODAY, CONTRACT_TONE, contractOf, contractsOf, grossOf, noticeText, signedFlag, termsText, type Contract, type ContractFlag, type ContractStatus, type ContractType, type Pending } from '../../data/contracts'
import { addMonths, naira, parseDate, stampOn } from '../../data/dates'
import { workOut } from '../../data/payroll'
import { InfoCard, ReasonSheet, RouteTabs, ShowValue, Who } from './parts'
import { useHr } from './state'
import { ResultHead } from '../common'
import { ContactHrSheet } from '../auth/Activate'
import { review } from '../../docs'

type Tab = 'all' | 'new' | 'running' | 'expired' | 'cancelled'
const STATUS: Record<Exclude<Tab, 'all'>, ContractStatus> = { new: 'New', running: 'Running', expired: 'Expired', cancelled: 'Cancelled' }
export const ContractPills = ({ c }: { c: Contract }) => <span className="row gsm wrap-row"><Badge tone={CONTRACT_TONE[c.status]}>{c.status}</Badge>{c.pending && <Badge tone="warning">Waiting for a signature</Badge>}</span>
const ends = (c: Contract) => (c.type === 'Permanent' ? (c.leaving ? c.leaving : 'No end date') : c.end ?? '')
const endLabel = (c: Contract) => (c.type === 'Probation' ? 'Probation ends' : c.type === 'Fixed term' ? 'Ends' : c.leaving ? 'Last day' : 'Ends')

export function ContractsPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as Tab) || 'all'
  const [term, setTerm] = useState('')
  const [type, setType] = useState('all')
  const all = contractsOf(h.s.flags)
  const t = term.trim().toLowerCase()
  const rows = all.filter((c) => tab === 'all' || c.status === STATUS[tab]).filter((c) => type === 'all' || c.type === type).filter((c) => !t || `${c.name} ${c.staffId} ${c.ref}`.toLowerCase().includes(t))
  const n = (s: ContractStatus) => all.filter((c) => c.status === s).length
  return (
    <Page title="Contracts" back="/hr/staff" backLabel="Staff" sub="One contract for each person: their grade, pay, dates and notice. Payroll calculates pay from it.">
      <RouteTabs value={tab} base="/hr/staff/contracts" tabs={[{ value: 'all', label: 'All' }, { value: 'new', label: 'New', count: n('New') }, { value: 'running', label: 'Running', count: n('Running') }, { value: 'expired', label: 'Expired', count: n('Expired') }, { value: 'cancelled', label: 'Cancelled', count: n('Cancelled') }]} />
      <div className="filter-bar">
        <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search by name or staff ID" aria-label="Search contracts" value={term} onChange={(e) => setTerm(e.target.value)} /></label>
        <FilterChip label="Type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, ...['Permanent', 'Probation', 'Fixed term'].map((x) => ({ value: x, label: x }))]} />
      </div>
      {loading ? <Skeleton lines={6} kind={mobile ? 'list' : 'table'} /> : !rows.length ? (
        <div className="card"><Empty icon={<FileTextIcon />} title="No contracts here">{t || type !== 'all' ? 'Check the spelling, or clear the filter.' : 'Contracts with this status show here.'}</Empty></div>
      ) : mobile ? (
        <div className="list">{rows.map((c) => <button key={c.id} className="lrow" onClick={() => nav(`/hr/staff/contracts/${c.id}`)}><span className="t"><span className="n">{c.name} · {c.title}</span><span className="s num">{c.type} · {c.grade} · from {c.start}</span></span><Badge tone={c.pending ? 'warning' : CONTRACT_TONE[c.status]}>{c.pending ? 'To sign' : c.status}</Badge></button>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '25%' }} /><col style={{ width: '12%' }} /><col style={{ width: '14%' }} /><col style={{ width: '11%' }} /><col style={{ width: '13%' }} /><col /></colgroup>
            <thead><tr><th>Name</th><th>Type</th><th>Grade</th><th>Starts</th><th>Ends</th><th>Status</th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id} className="click" tabIndex={0} onClick={() => nav(`/hr/staff/contracts/${c.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') nav(`/hr/staff/contracts/${c.id}`) }}>
                <td><Who initials={c.initials} name={c.name} sub={c.title} /></td><td>{c.type}</td><td className="num">{c.grade}</td><td className="num">{c.start}</td><td className="num">{ends(c)}</td><td><ContractPills c={c} /></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </Page>
  )
}

/** The contract card on a staff profile. */
export function ContractCard({ id }: { id: string }) {
  const { s } = useApp()
  const c = contractOf(s.flags, id)
  if (!c) return null
  return <InfoCard title="Contract" end={<ContractPills c={c} />} rows={[['Terms', termsText(c)], ['Starts', c.start]]}><Btn v="secondary" size="sm" to={`/hr/staff/contracts/${id}`}>Open the contract</Btn></InfoCard>
}

const money = (c: Contract): [string, number][] => (c.pay ? [['Basic', c.pay.basic], ['Housing', c.pay.housing], ['Transport', c.pay.transport], ['Other allowances', c.pay.other]] : [])

export function ContractPage() {
  const { id = '' } = useParams()
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [open, setOpen] = useState<'' | 'record' | 'cancel' | 'end'>('')
  const c = contractOf(h.s.flags, id)
  if (!c) return <Navigate to="/hr/staff/contracts" replace />
  const first = c.name.split(' ')[0]
  const old = h.get<ContractFlag>('contract:' + id)
  const save = (x: ContractFlag) => h.put('contract:' + id, { ...old, ...x })
  const stop = (status: ContractStatus, word: string, why: string) => { const at = stampOn(CONTRACT_TODAY); save({ status, why, pending: null, ...(status === 'Expired' ? { end: CONTRACT_TODAY } : {}), log: [[at, `${word}: ${why}`, 'Funke Adeyemi'], ...c.log] }); setOpen('') }
  const monthly = c.pay && workOut(h.s.flags, { contract: c, month: '2027-01', reqs: h.s.requests, essentials: h.s.plan === 'essentials' })
  const live = c.status === 'New' || c.status === 'Running'
  const actions = live && (
    <>
      {c.pending ? <Btn v="secondary" block={mobile} onClick={() => { save({ pending: null }); h.toast({ text: `${first} no longer needs to sign.`, undo: () => h.put('contract:' + id, old) }) }}>Withdraw</Btn> : <Btn block={mobile} to={`/hr/staff/contracts/${id}/new`}>{c.status === 'New' ? 'Send to sign' : 'Change or renew'}</Btn>}
      {c.status === 'New' && <Btn v="secondary" block={mobile} onClick={() => setOpen('record')}>Record a signed copy</Btn>}
      {c.status === 'New' ? <Btn v="tertiary" block={mobile} onClick={() => setOpen('cancel')}>Cancel contract</Btn> : c.type === 'Fixed term' ? <Btn v="tertiary" block={mobile} onClick={() => setOpen('end')}>End contract</Btn> : <Btn v="tertiary" block={mobile} to="/hr/exit/start">Start an exit</Btn>}
    </>
  )
  return (
    <Page title={`Contract · ${c.name}`} back="/hr/staff/contracts" backLabel="Contracts" sub={<span className="num">{c.ref} · {c.staffId}</span>} bar={mobile && live ? <div className="stack gsm">{actions}</div> : undefined}>
      <ContractPills c={c} />
      {c.pending && <Alert tone="info" title={`Waiting for ${c.name} to sign`}><span className="num">Sent {c.pending.at} · {termsText(c.pending)}, from {c.pending.start}.</span> {c.status === 'Running' ? 'The current terms stay until then.' : ''}</Alert>}
      {c.status === 'New' && !c.pending && <Alert tone="warning" title="Not signed yet">Payroll cannot pay {first} until the contract is signed.</Alert>}
      {c.why && !live && <Alert tone={c.status === 'Cancelled' ? 'error' : 'info'} title={c.status === 'Cancelled' ? 'This contract was cancelled' : 'This contract ended'}>{c.why}</Alert>}
      <div className="hr-profile-grid">
        <div className="stack glg">
          <InfoCard title="Terms" rows={[['Type', c.type], ['Position', c.title], ['Department · branch', `${c.dept} · ${c.branch}`], ['Starts', c.start], [endLabel(c), ends(c)], ['Notice', c.notice], ['Signed', c.signed || 'Not signed yet']]} />
          <InfoCard title="Pay" note="Pay comes from the grade in Salary structures. A new grade or step needs the Managing Director’s (MD’s) approval."
            rows={c.pay ? [['Grade', c.grade], ...money(c).map(([k, v]) => [k, <ShowValue key={k} masked="₦•••,•••" value={naira(v)} what={`${first}’s ${k.toLowerCase()} pay`} />] as [ReactNode, ReactNode]), ['Monthly gross', <ShowValue key="g" masked="₦•••,•••" value={naira(grossOf(c.pay))} what={`${first}’s monthly gross pay`} />]] : [['Grade', c.grade], ['Monthly gross', 'Set per person by the board']]} />
        </div>
        <div className="stack glg">
          {monthly && (
            <InfoCard title="Projected income tax" note="PAYE (income tax) on a normal month under the Nigeria Tax Act 2025, from January 2027." rows={[
              ['PAYE a month', <ShowValue key="p" masked="₦••,•••" value={naira(monthly.paye)} what={`${first}’s projected PAYE`} />],
              ['Tax reliefs', monthly.reliefs.length ? monthly.reliefs.map((x) => x.name).join(', ') : 'Pension' + (c.nhf ? ' and National Housing Fund (NHF)' : '') + ' only'],
            ]} />
          )}
          <InfoCard title="History"><div className="list flush">{c.log.map((l, i) => <div key={i} className="lrow"><span className="t"><span className="n">{l[1]}</span><span className="s num">{l[0]} · {l[2]}</span></span></div>)}</div></InfoCard>
          <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('contract', c.id)}>Download contract</Btn>
        </div>
      </div>
      {!mobile && live && <div className="row gsm">{actions}</div>}
      {open === 'record' && <RecordSigned c={c} onClose={() => setOpen('')} onDone={(date, file) => { save({ status: 'Running', signed: date, pending: null, log: [[date, `Signed copy added: ${file}`, 'Funke Adeyemi'], ...c.log] }); setOpen(''); h.toast(`${c.name}’s contract is running. Payroll has been notified.`) }} />}
      {open === 'cancel' && <ReasonSheet title={`Cancel ${first}’s contract?`} text="The staff record stays, but payroll cannot pay them. You cannot undo this." button="Cancel contract" danger onClose={() => setOpen('')} onDone={(t) => { stop('Cancelled', 'Contract cancelled', t); h.toast(`${c.name}’s contract was cancelled.`) }} />}
      {open === 'end' && <ReasonSheet title={`End ${first}’s contract today?`} text="Payroll stops paying them after today." button="End contract" danger onClose={() => setOpen('')} onDone={(t) => { stop('Expired', 'Contract ended', t); nav('/hr/staff/contracts?tab=expired') }} />}
    </Page>
  )
}

function RecordSigned({ c, onClose, onDone }: { c: Contract; onClose: () => void; onDone: (date: string, file: string) => void }) {
  const [date, setDate] = useState(CONTRACT_TODAY)
  const [file, setFile] = useState<string>()
  const [tried, setTried] = useState(false)
  return (
    <Sheet title="Record a signed copy" onClose={onClose}>
      <p className="body c2">Use this when {c.name} signed on paper.</p>
      <DateField label="Date signed" required value={date} onChange={setDate} error={tried && !date ? 'Select the date.' : undefined} />
      <Upload label="Signed contract" required file={file} onFile={setFile} hint="PDF, JPG or PNG, up to 5 MB" />
      {tried && !file && <span className="small ce">Add the signed contract.</span>}
      <div className="stack gsm"><Btn block onClick={() => { setTried(true); if (date && file) onDone(date, file) }}>Save signed copy</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}

/** Send a first contract, or new terms, to the person to sign. */
export function ContractChange() {
  const { id = '' } = useParams()
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const c = contractOf(h.s.flags, id)
  const isNew = c?.status === 'New'
  const [type, setType] = useState<ContractType>(c ? (isNew ? c.type : c.type === 'Fixed term' ? 'Fixed term' : 'Permanent') : 'Permanent')
  const [start, setStart] = useState(c && isNew ? c.start : '01/01/2027')
  const [end, setEnd] = useState(c?.type === 'Fixed term' && !isNew ? addMonths('31/12/2026', 12) : (isNew && c?.end) || '')
  const [notice, setNotice] = useState(c ? (isNew || c.notice !== '2 weeks' ? c.notice : '1 month') : '1 month')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  if (!c || c.pending || (c.status !== 'New' && c.status !== 'Running')) return <Navigate to={c ? `/hr/staff/contracts/${id}` : '/hr/staff/contracts'} replace />
  const needEnd = type !== 'Permanent'
  const endBad = needEnd && (!end || (parseDate(end) ?? 0) <= (parseDate(start) ?? 0))
  const send = () => {
    setTried(true)
    if (!start || endBad) return
    const pending: Pending = { type, start, end: needEnd ? end : undefined, notice, t: Date.now(), at: stampOn(CONTRACT_TODAY), note: note.trim() || undefined }
    const old = h.get<ContractFlag>('contract:' + id)
    h.put('contract:' + id, { ...old, pending, log: [[pending.at, isNew ? 'Contract sent to sign' : 'New terms sent to sign', 'Funke Adeyemi'], ...c.log] } satisfies ContractFlag)
    h.toast(`Sent to ${c.name} to sign.`)
    nav(`/hr/staff/contracts/${id}`, { replace: true })
  }
  const btns = <><Btn v="secondary" block={mobile} to={`/hr/staff/contracts/${id}`}>Cancel</Btn><Btn block={mobile} onClick={send}>Send to sign</Btn></>
  return (
    <Page title={isNew ? 'Send the contract' : 'Change or renew the contract'} back={`/hr/staff/contracts/${id}`} backLabel={`Contract · ${c.name}`} width="form" sub={`${c.name} · ${c.title}. ${isNew ? 'It runs once they sign.' : 'The current terms stay until they sign.'}`} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        <Select label="Contract type" required value={type} onChange={(v) => { setType(v as ContractType); if (v === 'Probation' && !end) setEnd(addMonths(start, 6)) }} options={['Permanent', 'Probation', 'Fixed term'].map((x) => ({ value: x, label: x }))} />
        <DateField label={isNew ? 'Starts' : 'New terms start'} required value={start} onChange={setStart} error={tried && !start ? 'Select the start date.' : undefined} />
        {needEnd && <DateField label={type === 'Probation' ? 'Probation ends' : 'Ends'} required value={end} onChange={setEnd} error={tried && endBad ? 'Select a date after the start date.' : undefined} />}
        <Select label="Notice" required value={notice} onChange={setNotice} options={['2 weeks', '1 month', '3 months'].map((x) => ({ value: x, label: x }))} />
      </div>
      <Field label="Message to them" optional multiline value={note} onChange={setNote} maxLength={300} count />
      <Alert tone="info">Pay stays on {c.grade}. A new grade or step is a pay change and goes to the Managing Director (MD).</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- The employee's own contract ---------------- */
export function MyContract() {
  const { s, person, setFlag } = useApp()
  const mobile = useIsMobile()
  const [contact, setContact] = useState(false)
  const [ok, setOk] = useState(false)
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState(false)
  const c = contractOf(s.flags, s.persona)
  if (!c) return <Navigate to="/me/job" replace />
  const full = `${person.first} ${person.last}`
  if (done) return (
    <Page title="Contract" back="/me/job" backLabel="Job" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Contract signed">Your new terms are saved in your file. HR and payroll have been notified.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Contract', termsText(c)], ['Signed', <span className="num">{c.signed}</span>]]} />
      <Btn block to="/me/job">Back to Job</Btn>
    </Page>
  )
  const wrong = name.trim().toLowerCase() !== full.toLowerCase()
  const n = c.pending
  const sign = () => {
    setTried(true)
    if (wrong) return
    setFlag('hr:contract:' + c.id, signedFlag(c, full, stampOn(CONTRACT_TODAY), s.flags['hr:contract:' + c.id] as ContractFlag | undefined))
    setDone(true)
  }
  const btn = n && <Btn block={mobile} disabled={!ok} onClick={sign}>Sign contract</Btn>
  return (
    <Page title="Contract" back="/me/job" backLabel="Job" width="narrow" bar={mobile && n ? btn : undefined}>
      {n && <>
        <Alert tone="info" title="HR sent you new terms to sign"><span className="num">Funke Adeyemi (HR) · {n.at}</span>{n.note ? <><br />“{n.note}”</> : null}</Alert>
        <h2 className="label c2">New terms</h2>
        <Details variant="stacked-boxed" rows={[['Type', n.type], ['From', <span className="num">{n.start}</span>], ...(n.end ? [[n.type === 'Probation' ? 'Probation ends' : 'Ends', <span className="num">{n.end}</span>] as [ReactNode, ReactNode]] : []), ['Notice', n.notice], ['Grade and pay', `${c.grade} · no change`]]} />
      </>}
      <h2 className="label c2">{n ? 'Your terms now' : 'Your terms'}</h2>
      <Details variant="stacked-boxed" rows={[['Status', <ContractPills c={{ ...c, pending: undefined }} />], ['Type', c.type], ['Started', <span className="num">{c.start}</span>], ...(c.type === 'Permanent' && !c.leaving ? [] : [[endLabel(c), <span className="num">{ends(c)}</span>] as [ReactNode, ReactNode]]), ['Notice', noticeText(c.notice)], ['Grade', c.grade], ...(c.pay ? [['Monthly gross', <span className="num">{naira(grossOf(c.pay))}</span>] as [ReactNode, ReactNode]] : [])]} />
      {n && <>
        <Check checked={ok} onChange={setOk}>I have read the new terms and I agree to them</Check>
        <Field label="Enter your full name to sign" required value={name} onChange={setName} placeholder={full} error={tried && wrong ? `Enter your name as it is on your record: ${full}.` : undefined} />
        {!mobile && <div>{btn}</div>}
      </>}
      {!n && <Btn v="secondary" block icon={<DownloadSimpleIcon />} onClick={() => review('contract')}>Download contract</Btn>}
      {n && <p className="small c2">Do you have a question? <button className="link" onClick={() => setContact(true)}>Contact HR</button> before you sign.</p>}
      {contact && <ContactHrSheet onClose={() => setContact(false)} />}
    </Page>
  )
}

/** Signs for someone who isn't signed in on another device, about 20 seconds after HR sends it. */
export function ContractDriver() {
  const { s, set, toast } = useApp()
  const present = usePresence()
  const known = usePresenceKnown()
  const st = useRef({ s, present, toast }); st.current = { s, present, toast }
  useEffect(() => {
    if (!s.signedIn || !known) return
    const id = setInterval(() => {
      const { s: cur, present: here } = st.current
      for (const c of contractsOf(cur.flags)) {
        if (!c.pending || Date.now() < c.pending.t + 20000 || cur.persona === c.id || here.some((x) => x.persona === c.id)) continue
        set((p) => ({ flags: { ...p.flags, ['hr:contract:' + c.id]: signedFlag(c, c.name, stampOn(CONTRACT_TODAY), p.flags['hr:contract:' + c.id] as ContractFlag | undefined) } }))
        return
      }
    }, 2000)
    return () => clearInterval(id)
  }, [s.signedIn, known, set])
  return null
}

export const ContractRow = ({ c }: { c: Contract }) => <Row leadPlain lead={<FileTextIcon />} title="View your contract" sub={c.pending ? 'New terms are awaiting your action' : 'Terms, pay and signature'} end={c.pending ? <Badge tone="warning">To sign</Badge> : undefined} to="/me/contract" />
