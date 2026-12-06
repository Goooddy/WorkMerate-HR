// Me › Rent relief (E2 · 16), Tax ID and NIN (E8 · 12), Job (E8 · 13), Memos (E1 · 08), Documents (E8 · 14, 30 – 32).
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MegaphoneIcon, FileTextIcon, CertificateIcon, UsersIcon, IdentificationCardIcon, CheckCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Row, Upload, Skeleton, useLoading } from '../../components/ui'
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

const JOB: Record<PersonaId, { branch: string; state: string; grade: string; started: string; contract: string }> = {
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
  'christmas-closure': { title: 'Christmas closure', meta: 'From Adebayo Okafor (MD) · 20/11/2026 · circular MCG/ADM/2026/196', state: 'Confirmed on 25/11/2026',
    body: 'All offices close from Thursday 24/12/2026 at 13:00 and open again on Tuesday 29/12/2026. December pay comes early, on 24/12.' },
  'overtime-policy': { title: 'Overtime policy', meta: 'From Funke Adeyemi (HR) · 19/11/2026 · memo MCG/HR/2026/188', state: 'Read on 19/11/2026',
    body: 'Overtime must be agreed with your manager before the shift. Approved overtime is paid at 1.5× your hourly rate with the next pay.' },
}
export function MemosPage() {
  const { s, pflag } = useApp()
  const loading = useLoading()
  const kano = s.persona === 'halima' || s.persona === 'zainab'
  const conf = pflag<string>('circularConfirmed')
  const survey = pflag('surveyDone')
  const k = s.persona === 'kunle'
  const out = (x: string) => !!pflag('outcome-' + x)
  const act = [
    k && !pflag('queryReplied') && { title: 'Query: absent 24/11 and 25/11', sub: 'Reply by 04/12, 17:00 · from HR', to: '/memos/query', icon: <FileTextIcon /> },
    k && !out('warning') && { title: 'Outcome: written warning', sub: 'Confirm · appeal by 17/12 · from HR', to: '/memos/outcome/warning', icon: <FileTextIcon /> },
    k && !out('suspension') && { title: 'Outcome: suspension without pay', sub: 'Confirm · appeal by 11/12 · from HR', to: '/memos/outcome/suspension', icon: <FileTextIcon /> },
    k && !out('demotion') && { title: 'Outcome: demotion', sub: 'Confirm · appeal by 17/12 · from HR', to: '/memos/outcome/demotion', icon: <FileTextIcon /> },
    kano && !conf && { title: 'Kano branch closing time', sub: 'Confirm by 11/12 · from the MD', to: `/memos/${CIRCULAR.id}`, icon: <MegaphoneIcon /> },
    !survey && { title: 'Staff survey', sub: 'Answer by 11/12 · from HR · anonymous', to: '/notifications/survey', icon: <FileTextIcon /> },
  ].filter(Boolean) as { title: string; sub: string; to: string; icon: React.ReactNode }[]
  const earlier = [
    k && !!pflag('queryReplied') && { title: 'Query: absent 24/11 and 25/11', sub: 'Replied · from HR', to: '/memos/query/sent', icon: <FileTextIcon /> },
    ...(['warning', 'suspension', 'demotion'] as const).map((x) => k && out(x) && { title: `Outcome: ${x === 'warning' ? 'written warning' : x === 'suspension' ? 'suspension without pay' : 'demotion'}`, sub: 'Confirmed · from HR', to: `/memos/outcome/${x}`, icon: <FileTextIcon /> }),
    kano && conf && { title: 'Kano branch closing time', sub: `Confirmed · ${conf.slice(0, 5)} · from the MD`, to: `/memos/${CIRCULAR.id}`, icon: <MegaphoneIcon /> },
    survey && { title: 'Staff survey', sub: 'Answered · anonymous', to: '/notifications/survey', icon: <FileTextIcon /> },
    { title: 'Christmas closure', sub: 'Confirmed · 25/11 · from the MD', to: '/memos/old/christmas-closure', icon: <MegaphoneIcon /> },
    { title: 'Overtime policy', sub: 'Read · 19/11 · from HR', to: '/memos/old/overtime-policy', icon: <FileTextIcon /> },
  ].filter(Boolean) as { title: string; sub: string; to: string; icon: React.ReactNode }[]
  return (
    <Page title="Memos" back="/me" backLabel="Me">
      {loading ? <Skeleton lines={5} /> : (
        <>
          {act.length > 0 && <div className="stack gsm"><h2 className="h4">To act on · {act.length}</h2><div className="list card flush">{act.map((m) => <Row key={m.title} lead={m.icon} title={m.title} sub={m.sub} to={m.to} />)}</div></div>}
          <div className="stack gsm"><h2 className="h4">Earlier</h2><div className="list card flush">{earlier.map((m) => <Row key={m.title} lead={m.icon} title={m.title} sub={m.sub} to={m.to} />)}</div></div>
        </>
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
