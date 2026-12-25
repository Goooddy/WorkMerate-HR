// Me › Rent relief (E2 · 16), Tax ID and NIN (E8 · 12), Job (E8 · 13), Memos (E1 · 08), Documents (E8 · 14, 30 – 32).
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MegaphoneIcon, FileTextIcon, CertificateIcon, UsersIcon, IdentificationCardIcon, CheckCircleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Details, Empty, FilterChip, DateFilterChip, inDateFilter, Row, Tabs, Upload, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { contractOf, termsText } from '../../data/contracts'
import { ContractRow } from '../hr/Contracts'
import type { PersonaId } from '../../data/people'
import { docRows } from '../memos/HrDocs'
import { useMemo087 } from '../memos/Memo087'
import { STEP_WORD } from '../../data/memos'
import { CIRCULAR } from '../memos/Circular'
import { naira } from '../../data/dates'
import { review } from '../../docs'

export function MeRentRelief() {
  const { s } = useApp()
  const r = s.requests.find((x) => x.persona === s.persona && x.type === 'rent' && x.status !== 'cancelled')
  if (!r) return <Navigate to="/tax/rent-relief" replace />
  if (r.status !== 'approved') return <Navigate to={`/requests/${r.id}`} replace />
  const d = r.data ?? {}
  return (
    <Page title="Rent relief" back="/me" backLabel="Me" width="narrow">
      <h2 className="h4">2027</h2>
      <Details variant="stacked-boxed" rows={[
        ['Status', <span className="num">Applied · checked by payroll on 08/12/2026</span>],
        ['Annual rent', <span className="num">{naira(Number(d.rent), 0)}</span>],
        ['Relief', <span className="num">{naira(Number(d.relief), 0)} a year · about ₦2,700 less tax a month</span>],
        ['Proof', String(d.proof)],
      ]} />
      <Alert tone="info">Upload proof of your 2028 rent by 31/12/2027 to keep the relief next year.</Alert>
      <Btn block v="secondary" to="/tax/rent-relief">Upload new proof</Btn>
    </Page>
  )
}

export const IDS: Record<PersonaId, { tin: string; nin: string; bvn: string; office: string }> = {
  halima: { tin: '2290018830', nin: '70451224417', bvn: '22198742291', office: 'Kano State Internal Revenue Service' },
  kunle: { tin: '1180045521', nin: '61230987714', bvn: '22145530098', office: 'Lagos State Internal Revenue Service' },
  tunde: { tin: '2290032290', nin: '58812345509', bvn: '22100988321', office: 'Kano State Internal Revenue Service' },
  zainab: { tin: '2290031177', nin: '74419023361', bvn: '22233109845', office: 'Kano State Internal Revenue Service' },
  aisha: { tin: '2290077120', nin: '80120994431', bvn: '22198743561', office: 'Kano State Internal Revenue Service' },
  peace: { tin: '2290081377', nin: '80120995518', bvn: '22198750214', office: 'Lagos State Internal Revenue Service' },
  ngozi: { tin: '1180011274', nin: '51120334981', bvn: '22100432215', office: 'Lagos State Internal Revenue Service' },
  bala: { tin: '2290010455', nin: '49981221034', bvn: '22100512876', office: 'Kano State Internal Revenue Service' },
  funke: { tin: '2290061183', nin: '50013448210', bvn: '22100733519', office: 'Lagos State Internal Revenue Service' },
  tolulope: { tin: '2318840276', nin: '61205539812', bvn: '22388104526', office: 'Lagos State Internal Revenue Service' },
  ibrahim: { tin: '2318807731', nin: '61205582214', bvn: '22388190375', office: 'Lagos State Internal Revenue Service' },
  chidi: { tin: '2318811402', nin: '61205501973', bvn: '22388120944', office: 'Lagos State Internal Revenue Service' },
  adebayo: { tin: '2318800215', nin: '61205500118', bvn: '22388100027', office: 'Lagos State Internal Revenue Service' },
  olumide: { tin: '2318800215', nin: '61205500118', bvn: '22388100027', office: 'Lagos State Internal Revenue Service' },
  yetunde: { tin: '2318815526', nin: '61205583307', bvn: '22388194416', office: 'Kano State Internal Revenue Service' },
  chiamaka: { tin: '2318816640', nin: '61205584125', bvn: '22388195508', office: 'Lagos State Internal Revenue Service' },
  amaka: { tin: '2318812973', nin: '61205582960', bvn: '22388191132', office: 'Lagos State Internal Revenue Service' },
  oluwaseun: { tin: '—', nin: '—', bvn: '—', office: '—' },
  platform: { tin: '—', nin: '—', bvn: '—', office: '—' },
  emekan: { tin: '—', nin: '—', bvn: '—', office: '—' },
}
function Secret({ v, label }: { v: string; label: string }) {
  const [show, setShow] = useState(false)
  return <span className="row gsm"><span className="num">{show ? v : '•'.repeat(v.length - 4) + v.slice(-4)}</span><button className="link" aria-label={`${show ? 'Hide' : 'Show'} ${label}`} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>
}

export function TaxIds() {
  const { s } = useApp()
  const i = IDS[s.persona]
  return (
    <Page title="Tax ID and National Identification Number (NIN)" back="/me" backLabel="Me" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Tax office', i.office], ['Tax ID (TIN)', <Secret v={i.tin} label="tax ID" />], ['NIN', <Secret v={i.nin} label="NIN" />],
        ['Bank Verification Number (BVN)', <Secret v={i.bvn} label="BVN" />],
      ]} />
      <Alert tone="info">To correct any of these details, contact HR. They check them against NIMC and your bank. Every “Show” is recorded.</Alert>
      <Btn block v="secondary" to="/me/ask">Contact HR</Btn>
    </Page>
  )
}

export const JOB: Record<PersonaId, { branch: string; state: string; grade: string; started: string; contract: string }> = {
  halima: { branch: 'Operations · Kano, Bompai Road', state: 'Kano', grade: 'Grade 5 · Step 2', started: '06/03/2023', contract: 'Permanent · 1 month’s notice' },
  kunle: { branch: 'Sales · Head office, Lagos', state: 'Lagos', grade: 'Grade 4 · Step 4', started: '20/07/2022', contract: 'Permanent · 1 month’s notice' },
  tunde: { branch: 'Sales · Kano, Bompai Road', state: 'Kano', grade: 'Grade 4 · Step 3', started: '05/12/2022', contract: 'Permanent · leaving on 31/12/2026' },
  zainab: { branch: 'Operations · Kano, Bompai Road', state: 'Kano', grade: 'Grade 5 · Step 1', started: '11/09/2022', contract: 'Permanent · 1 month’s notice' },
  aisha: { branch: 'Sales · Kano, Bompai Road', state: 'Kano', grade: 'Grade 4 · Step 2', started: '04/05/2026', contract: 'Permanent from 04/11/2026 · 1 month’s notice' },
  peace: { branch: 'Sales · Head office, Lagos', state: 'Lagos', grade: 'Grade 4 · Step 1', started: '18/06/2026', contract: 'Permanent from 18/12/2026 · 1 month’s notice' },
  ngozi: { branch: 'Sales · Head office, Lagos', state: 'Lagos', grade: 'Grade 9 · Step 1', started: '11/04/2018', contract: 'Permanent · 3 months’ notice' },
  bala: { branch: 'Operations · Kano, Bompai Road', state: 'Kano', grade: 'Grade 9 · Step 3', started: '15/08/2017', contract: 'Permanent · 3 months’ notice' },
  funke: { branch: 'Human resources · Lagos HQ', state: 'Lagos', grade: 'Grade 9 · Step 1', started: '01/06/2019', contract: 'Permanent · 3 months’ notice' },
  tolulope: { branch: 'Human resources · Lagos HQ', state: 'Lagos', grade: 'Grade 6 · Step 1', started: '02/05/2022', contract: 'Permanent · 1 month’s notice' },
  ibrahim: { branch: 'Finance · Lagos HQ', state: 'Lagos', grade: 'Grade 6 · Step 2', started: '14/09/2021', contract: 'Permanent · 1 month’s notice' },
  chidi: { branch: 'Finance · Lagos HQ', state: 'Lagos', grade: 'Grade 9 · Step 2', started: '03/02/2018', contract: 'Permanent · 3 months’ notice' },
  adebayo: { branch: 'Management · Lagos HQ', state: 'Lagos', grade: 'Grade 12 · Step 1', started: '02/01/2014', contract: 'Permanent · 3 months’ notice' },
  olumide: { branch: 'Management · Lagos HQ', state: 'Lagos', grade: 'Grade 12 · Step 1', started: '01/03/2014', contract: 'Permanent · 3 months’ notice' },
  yetunde: { branch: 'Operations · Kano', state: 'Kano', grade: 'Grade 5 · Step 1', started: '14/09/2020', contract: 'Permanent · 1 month’s notice' },
  chiamaka: { branch: 'Sales · Lagos HQ', state: 'Lagos', grade: 'Grade 5 · Step 2', started: '07/07/2022', contract: 'Permanent · 1 month’s notice' },
  amaka: { branch: 'HR · Lagos HQ', state: 'Lagos', grade: 'Grade 6 · Step 3', started: '02/03/2020', contract: 'Permanent · 1 month’s notice' },
  oluwaseun: { branch: '—', state: '—', grade: '—', started: '—', contract: '—' },
  platform: { branch: '—', state: '—', grade: '—', started: '—', contract: '—' },
  emekan: { branch: '—', state: '—', grade: '—', started: '—', contract: '—' },
}
export function JobPage() {
  const { s, person } = useApp()
  const j = JOB[s.persona]
  const c = contractOf(s.flags, s.persona)
  return (
    <Page title="Job" back="/me" backLabel="Me" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Job title', person.title], ['Department and branch', j.branch], ['State of work', j.state], ['Line manager', person.manager],
        ['Grade', j.grade], ['Started', <span className="num">{j.started}</span>], ['Staff ID', <span className="num">{person.staffId}</span>], ['Contract', c ? termsText(c) : j.contract],
      ]} />
      {c && <div className="list card flush"><ContractRow c={c} /></div>}
      <Alert tone="info">Only HR can change your job details. If anything is incorrect, contact HR.</Alert>
      <Btn block v="secondary" to="/me/ask">Contact HR</Btn>
    </Page>
  )
}

/* ---------------- Memos ---------------- */
const OLD_MEMOS: Record<string, { title: string; meta: string; body: string; state: string }> = {
  'christmas-closure': { title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'From Adebayo Okafor (MD) · 25/11/2026 · circular MCG/ADM/2026/044', state: 'Confirmed on 25/11/2026',
    body: 'All offices close from Thursday 24/12/2026 at 13:00 and open again on Monday 04/01/2027. December pay comes early, on 24/12.' },
  'overtime-policy': { title: 'Overtime policy from 01/12/2026', meta: 'From Funke Adeyemi (HR) · 19/11/2026 · circular MCG/HR/2026/0158', state: 'Read on 19/11/2026',
    body: 'Overtime must be agreed with your manager before the shift. Approved overtime is paid at 1.5× your hourly rate with the next pay.' },
}
interface MemoItem { title: string; meta: string; mobileSub: string; from: string; role: string; initials: string; date: string; status: string; tone: string; to: string; act: boolean; icon: ReactNode; box: 'inbox' }
const HR = { from: 'Funke Adeyemi', role: 'HR manager', initials: 'FA' }
const MD = { from: 'Adebayo Okafor', role: 'Managing Director', initials: 'AO' }

function useMemos(): MemoItem[] {
  const { s, pflag } = useApp()
  const m087 = useMemo087()
  const kano = s.persona === 'halima' || s.persona === 'zainab'
  const conf = pflag<string>('circularConfirmed')
  const survey = pflag('surveyDone')
  const k = s.persona === 'kunle'
  const out = (x: string) => !!pflag('outcome-' + x)
  const replied = pflag<string>('queryReplied')
  const cq = s.requests.find((r) => r.id === 'CQ-0208' && r.persona === s.persona && r.status === 'done')
  const items: (MemoItem | false)[] = [
    k && { title: 'Query: absent without permission on 24/11 and 25/11', meta: 'MCG/HRM/2026/402 · query', mobileSub: replied ? 'Replied · from HR' : 'Reply by 04/12, 17:00 · from HR', ...HR, date: '02/12/2026', status: replied ? 'Replied' : 'Reply by 04/12', tone: replied ? 'success' : 'warning', to: replied ? '/memos/query/sent' : '/memos/query', act: !replied, icon: <FileTextIcon />, box: 'inbox' },
    ...(['warning', 'suspension', 'demotion'] as const).map((x) => k && {
      title: `Outcome: ${x === 'warning' ? 'written warning' : x === 'suspension' ? 'suspension without pay' : 'demotion'}`, meta: `MCG/HR/2026/015${x === 'warning' ? 1 : x === 'suspension' ? 2 : 3} · outcome`,
      mobileSub: out(x) ? 'Confirmed · from HR' : `Confirm · appeal by ${x === 'suspension' ? '11/12' : '17/12'} · from HR`, ...HR, date: '10/12/2026',
      status: out(x) ? 'Confirmed' : 'Confirm', tone: out(x) ? 'success' : 'warning', to: `/memos/outcome/${x}`, act: !out(x), icon: <FileTextIcon />, box: 'inbox' as const,
    }),
    kano && { title: 'New closing time for the Kano branch from 04/01/2027', meta: 'MCG/ADM/2026/208 · circular', mobileSub: conf ? `Confirmed · ${conf.slice(0, 5)} · from the MD` : 'Confirm by 11/12 · from the MD', ...MD, date: '01/12/2026', status: conf ? 'Confirmed' : 'Confirm by 11/12', tone: conf ? 'success' : 'warning', to: `/memos/${CIRCULAR.id}`, act: !conf, icon: <MegaphoneIcon />, box: 'inbox' },
    // E17 · 04: HR's reply to her question about the Kano circular (Figma 17/12).
    !!cq && { title: 'Reply from HR: new closing time for the Kano branch', meta: 'About circular MCG/ADM/2026/208 · reply', mobileSub: conf ? 'Read · from HR' : 'Confirm the circular · from HR', ...HR, date: '04/12/2026', status: conf ? 'Read' : 'Confirm the circular', tone: conf ? '' : 'warning', to: '/memos/MCG-ADM-2026-208/reply', act: !conf, icon: <FileTextIcon />, box: 'inbox' as const },
    { title: 'Staff engagement survey · December 2026', meta: 'Anonymous · closes 11/12/2026', mobileSub: survey ? 'Answered · anonymous' : 'Answer by 11/12 · from HR · anonymous', ...HR, date: '01/12/2026', status: survey ? 'Answered' : 'Answer by 11/12', tone: survey ? 'success' : 'warning', to: '/notifications/survey', act: !survey, icon: <FileTextIcon />, box: 'inbox' },
    { title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'MCG/ADM/2026/044 · circular', mobileSub: 'Confirmed · 25/11 · from the MD', ...MD, date: '25/11/2026', status: 'Confirmed', tone: 'success', to: '/memos/old/christmas-closure', act: false, icon: <MegaphoneIcon />, box: 'inbox' },
    { title: 'Overtime policy from 01/12/2026', meta: 'MCG/HR/2026/0158 · circular', mobileSub: 'Read · 19/11 · from HR', ...HR, date: '19/11/2026', status: 'Read', tone: '', to: '/memos/old/overtime-policy', act: false, icon: <FileTextIcon />, box: 'inbox' },
  ]
  for (const d of docRows(s, s.persona)) items.unshift({ title: d.title, meta: d.meta, mobileSub: d.mobileSub, ...HR, date: d.date, status: d.status, tone: d.tone, to: d.to, act: d.act, icon: d.circular ? <MegaphoneIcon /> : <FileTextIcon />, box: 'inbox' })
  if (s.persona === 'zainab') {
    // Her own memo to the MD: where it is, and the signed copy once it's done.
    const mine = m087.step === 'zainab'
    items.push({ title: 'Temporary staff for December', meta: 'MCG/OPS/2026/087 · you sent this', mobileSub: `${mine ? 'Returned to you' : STEP_WORD[m087.step][0]} · your memo`, from: 'You', role: 'To Adebayo Okafor (MD)', initials: 'ZI', date: '03/12/2026', status: mine ? 'Returned to you' : STEP_WORD[m087.step][0], tone: STEP_WORD[m087.step][1], to: '/memos/087', act: mine, icon: <FileTextIcon />, box: 'inbox' })
  }
  // Employees only read and respond to memos; her replies sit inside each memo and her questions in Requests.
  return items.filter(Boolean) as MemoItem[]
}

const DATE_OPTS = [{ value: 'any', label: 'Any date' }, { value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]
export function MemosPage() {
  const loading = useLoading()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const all = useMemos()
  const actN = all.filter((m) => m.act).length
  const [tab, setTab] = useState<'act' | 'all'>(actN ? 'act' : 'all')
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('any')
  const [date, setDate] = useState('any')
  const senders = [...new Set(all.map((m) => m.from))]
  const rows = all
    .filter((m) => tab === 'all' || m.act)
    .filter((m) => !q.trim() || `${m.title} ${m.meta} ${m.from}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => from === 'any' || m.from === from)
    .filter((m) => inDateFilter(m.date, date, { dec: (d) => d.getMonth() === 11 && d.getFullYear() === 2026, nov: (d) => d.getMonth() === 10 && d.getFullYear() === 2026 }))
    .sort((a, b) => Number(b.act) - Number(a.act))
  const tabs = (
    <Tabs value={tab} onChange={setTab} tabs={[
      { value: 'act', label: <span className="row gsm">To act on{actN > 0 && <span className="count-pill num">{actN}</span>}</span> },
      { value: 'all', label: <span className="row gsm">All<span className="count-pill num">{all.length}</span></span> },
    ]} />
  )
  const empty = tab === 'act' && !q.trim() && from === 'any' && date === 'any'
    ? <Empty icon={<CheckCircleIcon />} title="No outstanding items">Nothing to confirm or reply to. All memos you have received are under All.</Empty>
    : <Empty icon={<FileTextIcon />} title="No memos match">Try another search term or clear the filters.</Empty>
  const filters = (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search memos" aria-label="Search memos" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="From" value={from} onChange={setFrom} options={[{ value: 'any', label: 'Anyone' }, ...senders.map((x) => ({ value: x, label: x }))]} />
      <DateFilterChip label="Date" value={date} onChange={setDate} options={DATE_OPTS} />
    </div>
  )
  if (mobile) {
    return (
      <Page title="Internal Memos" back="/me" backLabel="Me">
        {tabs}
        {filters}
        {loading ? <Skeleton lines={5} /> : rows.length === 0 ? <div className="card">{empty}</div> : (
          <div className="list card flush">{rows.map((m) => <Row key={m.to + m.title} lead={m.icon} title={m.title} sub={m.mobileSub} to={m.to} />)}</div>
        )}
      </Page>
    )
  }
  return (
    <Page title="Internal Memos" sub="Circulars, queries and outcomes sent to you. Ones that ask you to confirm or reply stay under To act on until you do.">
      {tabs}
      {filters}
      {loading ? <Skeleton lines={4} kind="table" /> : rows.length === 0 ? (
        <div className="card">{empty}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '41%' }} /><col style={{ width: '25%' }} /><col style={{ width: '13.5%' }} /><col /></colgroup>
            <thead><tr><th>Subject</th><th>From</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.to + m.title} className="click" tabIndex={0} onClick={() => nav(m.to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(m.to) }}>
                  <td><div className="stack"><span className="body">{m.title}</span><span className="small c2">{m.meta}</span></div></td>
                  <td><div className="row gsm"><Avatar initials={m.initials} size="sm" /><div className="stack"><span className="label">{m.from}</span><span className="small c2">{m.role}</span></div></div></td>
                  <td className="num">{m.date}</td>
                  <td><Badge tone={m.tone}>{m.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  )
}
export function OldMemo() {
  const { id = '' } = useParams()
  const m = OLD_MEMOS[id]
  if (!m) return <Navigate to="/memos" replace />
  return (
    <Page title="Internal Memo" back="/memos" backLabel="Memos" width="narrow" noHeading>
      <div className="stack gsm"><Badge tone="success" icon={<CheckCircleIcon weight="fill" />}>{m.state}</Badge><h1 className="h2">{m.title}</h1><p className="small c2 num">{m.meta}</p></div>
      <div className="doc"><p className="body">{m.body}</p></div>
      <Btn block v="secondary" to="/memos">Back to Memos</Btn>
    </Page>
  )
}

/* ---------------- Documents ---------------- */
export function Documents() {
  const { pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const [q] = useSearchParams()
  const uploaded = pflag<string>('medicalUploaded')
  const expiring = q.get('expiring') === '1' && !uploaded
  return (
    <Page title="Documents" back="/me" backLabel="Me" width="narrow">
      {expiring && <Alert tone="warning">Your medical certificate expires on 31/03/2027. Upload a new one before then. We remind you 60, 30 and 7 days before.</Alert>}
      <div className="stack gsm"><h2 className="h4">Certificates</h2><div className="list card flush">
        <Row lead={<CertificateIcon />} title="B.Sc. Business Administration" sub="Uploaded 02/2023" onClick={() => review('own-file', 'bsc')} />
        <Row lead={<CertificateIcon />} title="NYSC discharge certificate" sub="Uploaded 02/2023" onClick={() => review('own-file', 'nysc')} />
      </div></div>
      <div className="stack gsm"><h2 className="h4">Guarantors</h2><div className="list card flush">
        <Row lead={<UsersIcon />} title="Musa Bello" sub="Form signed · checked by HR" />
        <Row lead={<UsersIcon />} title="Aisha Lawal" sub="Form signed · checked by HR" />
      </div></div>
      <div className="stack gsm"><h2 className="h4">ID and medical</h2><div className="list card flush">
        <Row lead={<IdentificationCardIcon />} title="Staff ID card" sub="Issued 06/03/2023" />
        <Row lead={<FileTextIcon />} title="Medical certificate" to={uploaded ? undefined : '/me/documents/medical'}
          sub={uploaded ? `New one uploaded ${uploaded} · HR is checking it` : expiring ? 'Expires 31/03/2027 · upload a new one' : 'Expires 03/2027'}
          end={uploaded ? <Badge tone="info">Checking</Badge> : expiring ? <Badge tone="warning">Expiring</Badge> : undefined} />
      </div></div>
      <Btn block v="secondary" onClick={() => nav('/me/documents/medical')}>Upload a document</Btn>
      {false && setPflag}
    </Page>
  )
}
export function UploadMedical() {
  const { setPflag, toast } = useApp()
  const nav = useNavigate()
  const [file, setFile] = useState<string>()
  const [err, setErr] = useState(false)
  const up = () => {
    if (!file) { setErr(true); return }
    setPflag('medicalUploaded', '05/12')
    toast('Uploaded. HR will check it and notify you.')
    nav('/me/documents', { replace: true })
  }
  return (
    <Page title="New medical certificate" back="/me/documents" backLabel="Documents" width="narrow" bar={<Btn block onClick={up} disabled={!file}>Upload</Btn>}>
      <Details variant="stacked-boxed" rows={[['What we need', 'A medical fitness report from a registered hospital, dated in the last 3 months'], ['Reason', 'Your current one expires on 31/03/2027']]} />
      <Upload label="Medical certificate" required file={file} onFile={(f) => { setFile(f); setErr(false) }} hint="PDF, JPG or PNG · up to 5 MB" />
      {err && <span className="small ce">Choose a file to upload.</span>}
      <Alert tone="info">Take a clear photo or upload a PDF, up to 10 MB. Only the HR staff McGeorge names can see medical documents.</Alert>
    </Page>
  )
}
