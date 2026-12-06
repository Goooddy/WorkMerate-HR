// Me › Rent relief (E2 · 16), Tax ID and NIN (E8 · 12), Job (E8 · 13), Memos (E1 · 08), Documents (E8 · 14, 30 – 32).
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MegaphoneIcon, FileTextIcon, CertificateIcon, UsersIcon, IdentificationCardIcon, CheckCircleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Details, Empty, FilterChip, Row, Tabs, Upload, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import type { PersonaId } from '../../data/people'
import { CIRCULAR } from '../memos/Circular'
import { naira } from '../../data/dates'

export function MeRentRelief() {
  const { s } = useApp()
  const r = s.requests.find((x) => x.persona === s.persona && x.type === 'rent' && x.status !== 'cancelled')
  if (!r) return <Navigate to="/tax/rent-relief" replace />
  if (r.status !== 'approved') return <Navigate to={`/requests/${r.id}`} replace />
  const d = r.data ?? {}
  return (
    <Page title="Rent relief" back="/me" backLabel="Me" width="narrow" sub="2027">
      <Details variant="stacked-boxed" rows={[
        ['Status', <span className="row gsm"><Badge tone="success">Applied</Badge><span className="small c2 num">checked by payroll on 08/12/2026</span></span>],
        ['Yearly rent', <span className="num">{naira(Number(d.rent), 0)}</span>],
        ['Relief', <span className="num">{naira(Number(d.relief), 0)} a year · about ₦2,700 less tax a month</span>],
        ['Proof', String(d.proof)],
      ]} />
      <Alert tone="info">Upload proof of your 2028 rent by 31/12/2027 to keep the relief next year.</Alert>
      <Btn block v="secondary" to="/tax/rent-relief">Upload new proof</Btn>
    </Page>
  )
}

const IDS: Record<PersonaId, { tin: string; nin: string; bvn: string; office: string }> = {
  halima: { tin: '2290018830', nin: '70451224417', bvn: '22198742291', office: 'Kano State Internal Revenue Service' },
  kunle: { tin: '1180045521', nin: '61230987714', bvn: '22145530098', office: 'Lagos State Internal Revenue Service' },
  tunde: { tin: '1180032290', nin: '58812345509', bvn: '22100988321', office: 'Lagos State Internal Revenue Service' },
  zainab: { tin: '2290031177', nin: '74419023361', bvn: '22233109845', office: 'Kano State Internal Revenue Service' },
  aisha: { tin: '2290077120', nin: '80120994431', bvn: '22198743561', office: 'Kano State Internal Revenue Service' },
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
      <Alert tone="info">To fix any of these, ask HR. They check them against NIMC and your bank. Every “Show” is recorded.</Alert>
      <Btn block v="secondary" to="/me/ask">Ask HR</Btn>
    </Page>
  )
}

export const JOB: Record<PersonaId, { branch: string; state: string; grade: string; started: string; contract: string }> = {
  halima: { branch: 'Operations · Kano, Bompai Road', state: 'Kano', grade: 'Grade 5 · Step 2', started: '06/03/2023', contract: 'Permanent · 1 month’s notice' },
  kunle: { branch: 'Sales · Head office, Lagos', state: 'Lagos', grade: 'Grade 5 · Step 1', started: '14/01/2022', contract: 'Permanent · 1 month’s notice' },
  tunde: { branch: 'Sales · Head office, Lagos', state: 'Lagos', grade: 'Grade 5 · Step 3', started: '02/05/2021', contract: 'Permanent · leaving on 31/12/2026' },
  zainab: { branch: 'Sales · Kano, Bompai Road', state: 'Kano', grade: 'Grade 5 · Step 1', started: '11/09/2022', contract: 'Permanent · 1 month’s notice' },
  aisha: { branch: 'Sales · Kano, Bompai Road', state: 'Kano', grade: 'Grade 4 · Step 1', started: '04/05/2026', contract: 'Probation until 04/11/2026 · 2 weeks’ notice' },
}
export function JobPage() {
  const { s, person } = useApp()
  const j = JOB[s.persona]
  return (
    <Page title="Job" back="/me" backLabel="Me" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Job title', person.title], ['Department and branch', j.branch], ['State of work', j.state], ['Line manager', person.manager],
        ['Grade', j.grade], ['Started', <span className="num">{j.started}</span>], ['Staff ID', <span className="num">{person.staffId}</span>], ['Contract', j.contract],
      ]} />
      <Alert tone="info">Only HR can change your job details. If something is wrong, ask HR.</Alert>
      <Btn block v="secondary" to="/me/ask">Ask HR</Btn>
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
interface MemoItem { title: string; meta: string; mobileSub: string; from: string; role: string; initials: string; date: string; status: string; tone: string; to: string; act: boolean; icon: ReactNode; box: 'inbox' | 'sent' }
const HR = { from: 'Funke Adeyemi', role: 'HR manager', initials: 'FA' }
const MD = { from: 'Adebayo Okafor', role: 'Managing Director', initials: 'AO' }

function useMemos(): MemoItem[] {
  const { s, pflag } = useApp()
  const kano = s.persona === 'halima' || s.persona === 'zainab'
  const conf = pflag<string>('circularConfirmed')
  const survey = pflag('surveyDone')
  const k = s.persona === 'kunle'
  const out = (x: string) => !!pflag('outcome-' + x)
  const replied = pflag<string>('queryReplied')
  const items: (MemoItem | false)[] = [
    k && { title: 'Query: absent without permission on 24/11 and 25/11', meta: 'MCG/HRM/2026/402 · query', mobileSub: replied ? 'Replied · from HR' : 'Reply by 04/12, 17:00 · from HR', ...HR, date: '02/12/2026', status: replied ? 'Replied' : 'Reply by 04/12', tone: replied ? 'success' : 'warning', to: replied ? '/memos/query/sent' : '/memos/query', act: !replied, icon: <FileTextIcon />, box: 'inbox' },
    ...(['warning', 'suspension', 'demotion'] as const).map((x) => k && {
      title: `Outcome: ${x === 'warning' ? 'written warning' : x === 'suspension' ? 'suspension without pay' : 'demotion'}`, meta: `MCG/HR/2026/015${x === 'warning' ? 1 : x === 'suspension' ? 2 : 3} · outcome`,
      mobileSub: out(x) ? 'Confirmed · from HR' : `Confirm · appeal by ${x === 'suspension' ? '11/12' : '17/12'} · from HR`, ...HR, date: '10/12/2026',
      status: out(x) ? 'Confirmed' : 'Confirm', tone: out(x) ? 'success' : 'warning', to: `/memos/outcome/${x}`, act: !out(x), icon: <FileTextIcon />, box: 'inbox' as const,
    }),
    kano && { title: 'New closing time for the Kano branch from 04/01/2027', meta: 'MCG/ADM/2026/208 · circular', mobileSub: conf ? `Confirmed · ${conf.slice(0, 5)} · from the MD` : 'Confirm by 11/12 · from the MD', ...MD, date: '01/12/2026', status: conf ? 'Confirmed' : 'Confirm by 11/12', tone: conf ? 'success' : 'warning', to: `/memos/${CIRCULAR.id}`, act: !conf, icon: <MegaphoneIcon />, box: 'inbox' },
    { title: 'Staff survey: How is work going?', meta: 'Anonymous · closes 11/12/2026', mobileSub: survey ? 'Answered · anonymous' : 'Answer by 11/12 · from HR · anonymous', ...HR, date: '01/12/2026', status: survey ? 'Answered' : 'Answer by 11/12', tone: survey ? 'success' : 'warning', to: '/notifications/survey', act: !survey, icon: <FileTextIcon />, box: 'inbox' },
    { title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'MCG/ADM/2026/044 · circular', mobileSub: 'Confirmed · 25/11 · from the MD', ...MD, date: '25/11/2026', status: 'Confirmed', tone: 'success', to: '/memos/old/christmas-closure', act: false, icon: <MegaphoneIcon />, box: 'inbox' },
    { title: 'Overtime policy from 01/12/2026', meta: 'MCG/HR/2026/0158 · circular', mobileSub: 'Read · 19/11 · from HR', ...HR, date: '19/11/2026', status: 'Read', tone: '', to: '/memos/old/overtime-policy', act: false, icon: <FileTextIcon />, box: 'inbox' },
    k && !!replied && { title: 'Your reply: absent 24/11 and 25/11', meta: 'Reply to query MCG/HRM/2026/402', mobileSub: 'Sent to HR', from: 'To Funke Adeyemi', role: 'HR manager', initials: 'FA', date: '04/12/2026', status: 'Sent', tone: 'success', to: '/memos/query/sent', act: false, icon: <FileTextIcon />, box: 'sent' },
  ]
  // Questions she sent to HR about a circular or her records
  s.requests.filter((r) => r.persona === s.persona && r.type === 'question').forEach((r) => items.push({ title: String(r.data?.q ?? r.title), meta: `Question · ${r.id}`, mobileSub: 'Sent to HR', from: 'To Funke Adeyemi', role: 'HR manager', initials: 'FA', date: r.created === 'Today' ? '04/12/2026' : r.created, status: 'Waiting for reply', tone: 'warning', to: `/requests/${r.id}`, act: false, icon: <FileTextIcon />, box: 'sent' }))
  return items.filter(Boolean) as MemoItem[]
}

const DATE_OPTS = [{ value: 'any', label: 'Any date' }, { value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]
export function MemosPage() {
  const loading = useLoading()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const all = useMemos()
  const [tab, setTab] = useState<'inbox' | 'sent' | 'archived'>('inbox')
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('any')
  const [date, setDate] = useState('any')
  if (mobile) {
    const inbox = all.filter((m) => m.box === 'inbox')
    const act = inbox.filter((m) => m.act)
    const earlier = inbox.filter((m) => !m.act)
    return (
      <Page title="Memos" back="/me" backLabel="Me">
        {loading ? <Skeleton lines={5} /> : (
          <>
            {act.length > 0 && <div className="stack gsm"><h2 className="h4">To act on · {act.length}</h2><div className="list card flush">{act.map((m) => <Row key={m.to + m.title} lead={m.icon} title={m.title} sub={m.mobileSub} to={m.to} />)}</div></div>}
            <div className="stack gsm"><h2 className="h4">Earlier</h2><div className="list card flush">{earlier.map((m) => <Row key={m.to + m.title} lead={m.icon} title={m.title} sub={m.mobileSub} to={m.to} />)}</div></div>
          </>
        )}
      </Page>
    )
  }
  const senders = [...new Set(all.filter((m) => m.box === (tab === 'sent' ? 'sent' : 'inbox')).map((m) => m.from))]
  const month = (d: string) => d.slice(3, 5)
  const rows = tab === 'archived' ? [] : all
    .filter((m) => m.box === tab)
    .filter((m) => !q.trim() || `${m.title} ${m.meta} ${m.from}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => from === 'any' || m.from === from)
    .filter((m) => date === 'any' || (date === 'dec' ? month(m.date) === '12' : month(m.date) === '11'))
    .sort((a, b) => Number(b.act) - Number(a.act))
  const actN = all.filter((m) => m.box === 'inbox' && m.act).length
  return (
    <Page title="Memos" sub="Circulars and memos sent to you. Ones that ask you to confirm stay at the top until you do.">
      <Tabs value={tab} onChange={(v) => { setTab(v); setFrom('any') }} tabs={[
        { value: 'inbox', label: <span className="row gsm">Inbox{actN > 0 && <span className="count-pill num">{actN}</span>}</span> },
        { value: 'sent', label: 'Sent' }, { value: 'archived', label: 'Archived' },
      ]} />
      <div className="filter-bar">
        <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search memos" aria-label="Search memos" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <FilterChip label="From" value={from} onChange={setFrom} options={[{ value: 'any', label: 'Anyone' }, ...senders.map((x) => ({ value: x, label: x.replace('To ', '') }))]} />
        <FilterChip label="Date" value={date} onChange={setDate} options={DATE_OPTS} />
      </div>
      {loading ? <Skeleton lines={4} /> : rows.length === 0 ? (
        <div className="card"><Empty icon={<FileTextIcon />} title={tab === 'archived' ? 'Nothing archived' : 'No memos match'}>{tab === 'archived' ? 'Memos you archive appear here.' : tab === 'sent' ? 'Replies and questions you send to HR appear here.' : 'Try another word or clear the filters.'}</Empty></div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '41%' }} /><col style={{ width: '25%' }} /><col style={{ width: '13.5%' }} /><col /></colgroup>
            <thead><tr><th>Subject</th><th>{tab === 'sent' ? 'To' : 'From'}</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.to + m.title} className="click" tabIndex={0} onClick={() => nav(m.to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(m.to) }}>
                  <td><div className="stack"><span className="body">{m.title}</span><span className="small c2">{m.meta}</span></div></td>
                  <td><div className="row gsm"><Avatar initials={m.initials} size="sm" /><div className="stack"><span className="label">{m.from.replace('To ', '')}</span><span className="small c2">{m.role}</span></div></div></td>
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
    <Page title="Memo" back="/memos" backLabel="Memos" width="narrow" noHeading>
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
        <Row lead={<CertificateIcon />} title="B.Sc. Business Administration" sub="Uploaded 02/2023" onClick={() => toast('Opening B.Sc. Business Administration (PDF)…')} />
        <Row lead={<CertificateIcon />} title="NYSC discharge certificate" sub="Uploaded 02/2023" onClick={() => toast('Opening NYSC discharge certificate (PDF)…')} />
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
    toast('Uploaded. HR will check it and tell you.')
    nav('/me/documents', { replace: true })
  }
  return (
    <Page title="New medical certificate" back="/me/documents" backLabel="Documents" width="narrow" bar={<Btn block onClick={up} disabled={!file}>Upload</Btn>}>
      <Details variant="stacked-boxed" rows={[['What we need', 'A medical fitness report from a registered hospital, dated in the last 3 months'], ['Why', 'Your current one expires on 31/03/2027']]} />
      <Upload label="Medical certificate" required file={file} onFile={(f) => { setFile(f); setErr(false) }} hint="PDF, JPG or PNG · up to 5 MB" />
      {err && <span className="small ce">Choose a file to upload.</span>}
      <Alert tone="info">Take a clear photo or upload a PDF, up to 10 MB. Only the HR staff McGeorge names can see medical documents.</Alert>
    </Page>
  )
}
