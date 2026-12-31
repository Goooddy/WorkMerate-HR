// Recruitment · Requisitions (R5), Jobs (R6), job states (R16).
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  BriefcaseIcon, UserListIcon, CheckCircleIcon, LockIcon, WhatsappLogoIcon, LinkedinLogoIcon, LinkIcon, ArrowSquareOutIcon, WarningCircleIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, TextLink, Check, DateField, Details, Field, Kpi, Row, Select, Sheet, Skeleton, Empty, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { amountOf, groupDigits } from '../../data/dates'
import { ResultHead } from '../common'
import { Who } from '../hr/parts'
import { CAREERS, CLOSE_WHY, JOB_LINK_029, JOB_TYPES, POST_029, REQ_029, POST_SUP, REQ_SUPERVISOR, REQUISITIONS, SHARE_TO, supState, type Requisition } from '../../data/rec'
import { PoolPreview, PoolStrip } from './Recommend'
import { useRec } from './state'

export interface JobInfo { id: '021' | '093' | '029'; title: string; ref: string; line: string; places: string; hm: string; hmFull: string }
export const JOBS: Record<string, JobInfo> = {
  '021': { id: '021', title: 'Sales officer · Kano', ref: 'MCG/SAL/2026/021', line: 'Sales · Kano · Grade 4', places: '2 places', hm: 'Ngozi', hmFull: 'Ngozi Eze, Head of Sales' },
  '093': { id: '093', title: 'Store keeper · Kano', ref: 'MCG/OPS/2026/093', line: 'Operations · Kano · Grade 3', places: '1 place', hm: 'Bala', hmFull: 'Bala Usman, Head of Operations' },
  '029': { id: '029', title: 'Sales officer · Kano', ref: 'MCG/SAL/2026/029', line: 'Sales · Kano · Grade 4', places: '1 place', hm: 'Ngozi', hmFull: 'Ngozi Eze, Head of Sales' },
}
export const close029 = (r: ReturnType<typeof useRec>) => r.get<string>('date029') ?? r.get<{ closes: string }>('posted029')?.closes ?? '23/12/2026'

export function copyText(r: { toast: (t: string) => void }, text: string, what = 'Link') {
  navigator.clipboard?.writeText('https://' + text).catch(() => {})
  r.toast(`${what} copied: ${text}`)
}

/* ---------------- Locked on Essentials (R16 · 04) ---------------- */
export function RecLocked({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Page title={title} tab top width="narrow">
      <div className="card">
        <Empty icon={<LockIcon />} title="Recruitment is on the Growth plan" action={<Btn onClick={() => setOpen(true)}>View what Growth includes</Btn>}>
          McGeorge is on Essentials, which does not include jobs, the careers page or the pipeline. Funke Adeyemi or your admin can upgrade. No data is lost when you upgrade.
        </Empty>
      </div>
      <Alert>Requisitions still work on Essentials: heads of department can ask to hire and the MD approves.</Alert>
      <Btn v="secondary" to="/rec/requisitions">Open requisitions</Btn>
      {open && (
        <Sheet title="What Growth includes" onClose={() => setOpen(false)}>
          <div className="list">
            {['Jobs and your careers page', 'The pipeline for every job', 'Interviews, scorecards and offers', 'The talent pool and referrals'].map((x) => <Row key={x} title={x} chevron={false} />)}
          </div>
          <p className="small c2">Contact Funke Adeyemi or your admin to upgrade.</p>
          <Btn block v="secondary" onClick={() => setOpen(false)}>Close</Btn>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- Requisitions (R5 · 01) ---------------- */
export function Requisitions() {
  const r = useRec()
  const loading = useLoading()
  const sup = supState(r.f)
  const list: Requisition[] = REQUISITIONS.map((q) => q.id === 'supervisor' && sup.d
    ? { ...q, group: sup.posted ? 'posted' : sup.d.status === 'approved' ? 'ready' : sup.d.status === 'rejected' ? 'no' : 'waiting', sub: `Ngozi Eze · ${sup.line.toLowerCase()}${sup.posted ? ` · posted ${sup.posted.at.slice(0, 10)}` : ''}`, status: sup.status === 'Approved' ? 'Ready to post' : sup.status, tone: sup.tone }
    : q.id === '029' && r.posted029
    ? { ...q, group: 'posted', title: 'Sales officer · Kano · Grade 4 · 1 place', sub: 'MCG/SAL/2026/029 · approved 08/12/2026 · posted 09/12/2026', status: 'Live', tone: 'success', to: '/rec/jobs/029/about' }
    : q.id === '093' && r.get('closed093') ? { ...q, status: 'Closed', tone: '', sub: 'MCG/OPS/2026/093 · approved 20/11/2026 · 9 applicants · closed 09/12/2026' } : q)
  const groups: [Requisition['group'], string][] = [['ready', 'Ready to post'], ['waiting', 'Waiting for approval'], ['posted', 'Posted'], ['no', 'Not approved'], ['filled', 'Filled this year']]
  return (
    <Page title="Requisitions" tab={false} back="/rec/jobs" backLabel="Jobs" top dSub="Requests to hire from heads of department. Approved ones become jobs." boxed>
      <Alert>A job can be posted only after its requisition is approved.</Alert>
      {loading ? <Skeleton lines={6} card={false} kind="list" /> : groups.map(([g, label]) => {
        const items = list.filter((q) => q.group === g)
        if (!items.length) return null
        return (
          <section key={g} className="stack gsm">
            <h2 className="label c2">{label} · <span className="num">{items.length}</span></h2>
            <div className="list">
              {items.map((q) => <Row key={q.id} title={q.title} sub={<span className="num">{q.sub}</span>} end={<Badge tone={q.tone}>{q.status}</Badge>} to={q.to} chevron={!!q.to} />)}
            </div>
          </section>
        )
      })}
    </Page>
  )
}

/* ---------------- Requisition 029 (R5 · 02) and the one with the MD (R5 · 08) ---------------- */
export function Requisition029() {
  const r = useRec()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const btn = r.posted029 ? <Btn block={mobile} onClick={() => nav('/rec/jobs/029/about')}>Open the job</Btn> : <Btn block={mobile} onClick={() => nav('/rec/jobs/029/post')} disabled={r.locked}>Post this job</Btn>
  return (
    <Page title="Requisition" dTitle="Sales officer · Kano" back="/rec/requisitions" backLabel="Requisitions" width="form" sub="Sales · Kano · Grade 4 · 1 place"
      bar={mobile ? btn : undefined}>
      <Details variant="stacked-boxed" rows={REQ_029.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      <section className="stack gsm">
        <h2 className="label c2">Approvals</h2>
        <div className="list">{REQ_029.approvals.map(([t, d]) => <Row key={t} lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title={t} sub={<span className="num">{d}</span>} chevron={false} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Headcount and budget</h2>
        <Details variant="stacked-boxed" rows={REQ_029.budget.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      </section>
      {r.locked && <Alert icon={<LockIcon />}>Posting jobs is on the Growth plan. The requisition stays approved.</Alert>}
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
    </Page>
  )
}

export function RequisitionSupervisor() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const sup = supState(r.f), st = sup.d?.status
  const btn = sup.posted || st === 'rejected' ? undefined : <Btn block={mobile} disabled={st !== 'approved' || r.locked} onClick={() => nav('/rec/jobs/supervisor/post')}>Post this job</Btn>
  const alert = sup.posted ? <Alert tone="success" title="Job posted"><span className="num">Posted {sup.posted.at} by Tolulope Ade. Applications close on {sup.posted.closes}. Ngozi Eze has been notified.</span></Alert>
    : st === 'approved' ? <Alert tone="success" title="Approved by the MD"><span className="num">Adebayo Okafor approved it on {sup.d!.at}. You can post the job.</span></Alert>
      : st === 'rejected' ? <Alert tone="error" title="Not approved by the MD"><span className="num">{sup.d!.text} · Adebayo Okafor, {sup.d!.at}</span></Alert>
        : st === 'returned' ? <Alert tone="warning" title="Returned to Ngozi Eze"><span className="num">{sup.d!.text} · Adebayo Okafor, {sup.d!.at}</span></Alert>
          : <Alert tone="warning" title="Waiting for the MD"><span className="num">{REQ_SUPERVISOR.note}</span></Alert>
  return (
    <Page title="Requisition" dTitle="Sales supervisor · Lagos HQ" back="/rec/requisitions" backLabel="Requisitions" width="form" sub="Sales · Lagos HQ · Grade 6 · 1 place" bar={mobile ? btn : undefined}>
      {alert}
      <Details variant="stacked-boxed" rows={REQ_SUPERVISOR.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      {r.locked && <Alert icon={<LockIcon />}>Posting jobs is on the Growth plan.</Alert>}
      {!mobile && btn && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
    </Page>
  )
}

/* ---------------- Post a job (R5 · 03 – 05) ---------------- */
const parseD = (s: string) => { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d) }
/** The title, branch, type, places and pay come from the approved requisition. The advert itself starts empty. */
export function PostJob({ sup }: { sup?: boolean }) {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const P = sup ? POST_SUP : POST_029
  const home = sup ? '/rec/requisitions/supervisor' : '/rec/requisitions/029'
  const key = sup ? 'draftSup' : 'draft029'
  const state = supState(r.f)
  const d = r.get<{ title: string; branch: string; office: string; type: string; places: string; low: string; high: string; closes: string; showPay: boolean; about: string; need: string; send: { certs: boolean; nysc: boolean; cover: boolean }; q: string }>(key)
  const [title, setTitle] = useState(d?.title ?? (sup ? 'Sales supervisor' : 'Sales officer'))
  const [branch, setBranch] = useState(d?.branch ?? (sup ? 'Lagos HQ' : 'Kano'))
  const [office, setOffice] = useState(d?.office ?? '')
  const [type, setType] = useState(d?.type ?? 'Full-time')
  const [places, setPlaces] = useState(d?.places ?? '1')
  const [low, setLow] = useState(d?.low ?? (sup ? '380,000' : '200,000'))
  const [high, setHigh] = useState(d?.high ?? (sup ? '450,000' : '280,000'))
  const payBad = amountOf(low) > amountOf(high)
  const [closes, setCloses] = useState(d?.closes ?? '')
  const [showPay, setShowPay] = useState(d?.showPay ?? true)
  const [about, setAbout] = useState(d?.about ?? '')
  const [need, setNeed] = useState(d?.need ?? '')
  const [send, setSend] = useState(d?.send ?? { certs: true, nysc: true, cover: false })
  const [q, setQ] = useState(d?.q ?? '')
  const [tried, setTried] = useState(false)
  if (sup ? state.d?.status !== 'approved' || state.posted : r.locked) return <Navigate to={home} replace />
  if (!sup && r.posted029) return <JobPosted />
  const req = (v: string) => (tried && !v.trim() ? 'This is needed.' : undefined)
  const earliest = sup ? new Date(2027, 0, 5) : new Date(2026, 11, 23)
  const tooSoon = parseD(closes) < earliest
  const post = () => {
    setTried(true)
    if (![title, office, type, places, low, high, closes, about, need].every((v) => v.trim()) || tooSoon || payBad) return
    if (sup) { r.put('postedSup', { at: '22/12/2026, 11:30', closes, about: about.trim(), need: need.trim() }); r.toast('Job posted. Ngozi Eze has been notified.'); nav(home, { replace: true }); return }
    r.put('posted029', { at: '09/12/2026, 09:30', closes, about: about.trim(), need: need.trim(), by: 'Tolulope Ade' })
    nav('/rec/jobs/029/posted', { replace: true })
  }
  const buttons = <><Btn block={mobile} onClick={post}>Post job</Btn><Btn block={mobile} v="secondary" onClick={() => { r.put(key, { title, branch, office, type, places, low, high, closes, showPay, about, need, send, q }); r.toast('Saved as a draft. Only you and Ngozi can see it.'); nav(home) }}>Save as draft</Btn></>
  return (
    <Page title="Post a job" dTitle={sup ? 'Post Sales supervisor · Lagos HQ' : 'Post Sales officer · Kano'} back={home} backLabel={sup ? 'Requisition · Sales supervisor' : 'Requisition MCG/SAL/2026/029'} width="form" bar={mobile ? buttons : undefined}>
      <Alert><span className="num">{sup ? `From Ngozi Eze’s requisition, approved by Adebayo Okafor (MD) on ${state.d?.at.slice(0, 10)}.` : 'From requisition MCG/SAL/2026/029, approved by Adebayo Okafor (MD) on 08/12/2026.'}</span></Alert>
      <div className="form-grid">
        <Field label="Job title" required value={title} onChange={setTitle} error={req(title)} />
        <Select label="Job type" required value={type} onChange={setType} options={JOB_TYPES} />
        <Select label="Branch" required value={branch} onChange={setBranch} options={['Kano', 'Lagos HQ', 'Abuja'].map((x) => ({ value: x, label: x }))} />
        <Field label="Office address" required value={office} onChange={setOffice} error={req(office)} />
        <Field label="Lowest pay a month" required prefix="₦" inputMode="numeric" value={low} onChange={(v) => setLow(groupDigits(v))} help={sup ? 'Grade 6 band' : 'Grade 4 band'} error={req(low)} />
        <Field label="Highest pay a month" required prefix="₦" inputMode="numeric" value={high} onChange={(v) => setHigh(groupDigits(v))} error={req(high) ?? (tried && payBad ? 'This must be at least the lowest pay.' : undefined)} />
        <Field label="Places" required value={places} onChange={(v) => setPlaces(v.replace(/\D/g, ''))} inputMode="numeric" error={req(places)} />
        <DateField label="Applications close" required value={closes} onChange={setCloses} min={earliest} help="At least 14 days from posting" error={tried && !closes ? 'Select the closing date.' : tried && tooSoon ? 'Select a date at least 14 days from today.' : undefined} />
        <div className="full"><Check checked={showPay} onChange={setShowPay}>Show the pay range on the careers page</Check></div>
        <div className="full"><Field label="About the role" required multiline value={about} onChange={setAbout} maxLength={1000} count error={req(about)} /></div>
        <div className="full"><Field label="What you need" required multiline value={need} onChange={setNeed} maxLength={1000} count error={req(need)} /></div>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">What applicants send</h2>
        <Check checked onChange={() => r.toast('A CV is always requested.')} sub="Always requested">CV</Check>
        <Check checked={send.certs} onChange={(v) => setSend({ ...send, certs: v })}>Certificates</Check>
        <Check checked={send.nysc} onChange={(v) => setSend({ ...send, nysc: v })} sub="Discharge or exemption certificate">National Youth Service Corps (NYSC)</Check>
        <Check checked={send.cover} onChange={(v) => setSend({ ...send, cover: v })}>Cover letter</Check>
      </section>
      <Field label="Screening question (yes or no)" value={q} onChange={setQ} />
      <section className="stack gxs">
        <h2 className="label c2">Interview scorecard</h2>
        <p className="small c2">{P.scorecard}</p>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Hiring team</h2>
        <div className="list">
          <div className="lrow"><Who initials="NE" name="Ngozi Eze" sub="Hiring manager · agrees the shortlist and the hire choice" /></div>
          {!sup && <div className="lrow"><Who initials="MB" name="Musa Bello" sub="Senior sales officer, Kano · interview panel" /></div>}
          <div className="lrow"><Who initials="TA" name="Tolulope Ade" sub="HR · you" /></div>
        </div>
      </section>
      <Alert><span className="num">{sup ? 'Once it is posted, Ngozi is notified.' : 'Once it is posted, the link works and Ngozi is notified.'}{closes && ` Applications close automatically on ${closes}.`}</span></Alert>
      {!mobile && <div className="stack gsm">{buttons}</div>}
    </Page>
  )
}

/* ---------------- Job posted and share (R5 · 06 – 07) ---------------- */
const SHARE_URL: Record<string, (link: string) => string> = {
  wa: (link) => `https://wa.me/?text=${encodeURIComponent(`We are hiring. View the job and apply: ${link}`)}`,
  li: (link) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
}
export function ShareSheet({ link, onClose }: { link: string; onClose: () => void }) {
  const r = useRec()
  const icons: Record<string, ReactNode> = { wa: <WhatsappLogoIcon />, li: <LinkedinLogoIcon />, jb: <ArrowSquareOutIcon /> }
  return (
    <Sheet title="Share the job" onClose={onClose}>
      <div className="list">
        {SHARE_TO.map((x) => <Row key={x.key} lead={icons[x.key]} title={x.label} sub={x.sub} onClick={() => {
          onClose()
          const go = SHARE_URL[x.key]
          if (go) window.open(go(link), '_blank', 'noopener')
          else r.toast(`${x.label} opened with the job link.`)
        }} />)}
        <Row lead={<LinkIcon />} title="Copy link" sub={<span className="ellipsis">{link}</span>} onClick={() => { onClose(); copyText(r, link) }} chevron={false} />
      </div>
    </Sheet>
  )
}

export function JobPosted() {
  const r = useRec()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [share, setShare] = useState(false)
  const p = r.get<{ at: string; closes: string }>('posted029')
  const closes = close029(r)
  const btns = <><Btn block={mobile} onClick={() => setShare(true)}>Share the link</Btn><Btn block={mobile} v="secondary" onClick={() => nav('/rec/jobs')}>Back to Jobs</Btn></>
  return (
    <Page title="Job posted" back="/rec/jobs" backLabel="Jobs" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Sales officer · Kano is live"><span className="num">Applications close on {closes}. Ngozi Eze has been notified.</span></ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Job link', <span className="ellipsis">{JOB_LINK_029}</span>],
        ['Requisition', <span className="num">MCG/SAL/2026/029</span>],
        ['Posted', <span className="num">{p?.at ?? '09/12/2026, 09:30'} by Tolulope Ade</span>],
        ['Closes', <span className="num">{closes}</span>],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
      <PoolPreview job="029" />
      {share && <ShareSheet link={JOB_LINK_029} onClose={() => setShare(false)} />}
    </Page>
  )
}

/* ---------------- Jobs (R6 · 01) with loading, didn't load and offline (R16 · 01 – 03) ---------------- */
let jobsSeenAt: string | undefined
export function JobsPage() {
  const r = useRec()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const [failed, setFailed] = useState(!r.s.online && !jobsSeenAt)
  useEffect(() => {
    if (r.s.online && !loading) { const d = new Date(); jobsSeenAt = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }
  }, [r.s.online, loading])
  if (r.locked) return <RecLocked title="Jobs" />
  const sup = supState(r.f)
  const apps029 = r.cands('029').length, apps093 = r.cands('093').length
  const rows: { key: string; title: string; sub: string; status: string; tone: string; to: string }[] = [
    { key: '021', title: 'Sales officer · Kano · 2 places', sub: `MCG/SAL/2026/021 · 38 applicants · closed 30/11${r.invited && r.day === '09/12' ? ' · interviews today' : ''}`, status: 'Interviewing', tone: 'info', to: '/rec/jobs/021' },
    r.get('closed093')
      ? { key: '093', title: 'Store keeper · Kano · 1 place', sub: `MCG/OPS/2026/093 · ${apps093} applicants · closed 09/12/2026`, status: 'Closed', tone: '', to: '/rec/jobs/093/about' }
      : { key: '093', title: 'Store keeper · Kano · 1 place', sub: `MCG/OPS/2026/093 · ${apps093} applicants · closes 31/12/2026`, status: 'Live', tone: 'success', to: '/rec/jobs/093/about' },
    r.posted029
      ? { key: '029', title: 'Sales officer · Kano · 1 place', sub: `MCG/SAL/2026/029 · ${apps029 ? `${apps029} ${apps029 === 1 ? 'applicant' : 'applicants'}` : 'no applicants yet'} · closes ${close029(r)}`, status: 'Live', tone: 'success', to: '/rec/jobs/029/about' }
      : { key: '029', title: 'Sales officer · Kano · 1 place', sub: 'MCG/SAL/2026/029 · approved 08/12 · not posted yet', status: 'Ready to post', tone: 'warning', to: '/rec/requisitions/029' },
    ...(sup.d?.status === 'approved' ? [{ key: 'sup', title: 'Sales supervisor · Lagos HQ · 1 place', sub: sup.posted ? `No applicants yet · closes ${sup.posted.closes}` : `${sup.line} · not posted yet`, status: sup.posted ? 'Live' : 'Ready to post', tone: sup.posted ? 'success' : 'warning', to: '/rec/requisitions/supervisor' }] : []),
    { key: '318', title: 'Accountant · Lagos HQ · 1 place', sub: 'MCG/FIN/2026/318 · filled 30/11/2026', status: 'Filled', tone: '', to: '' },
  ]
  const copy = <Btn v="secondary" block icon={<LinkIcon />} onClick={() => copyText(r, CAREERS, 'Careers page link')}>Copy careers page link</Btn>
  let body: ReactNode
  if (failed) {
    body = (
      <div className="card"><Empty icon={<WarningCircleIcon />} title="Your jobs could not be loaded" action={<Btn onClick={() => { if (r.s.online) setFailed(false); else r.toast('You are still offline. Try again when you are back online.') }}>Try again</Btn>}>
        A system error occurred. None of your work was lost. Please try again shortly.
      </Empty></div>
    )
  } else if (loading) {
    body = <div className="stack gsm"><p className="small c2" role="status">Loading your jobs…</p><Skeleton lines={4} kpis={2} card={false} /></div>
  } else {
    body = (
      <>
        {!r.s.online && <Alert tone="warning"><span className="num">You are offline. You are seeing jobs as they were at {jobsSeenAt ?? '08:52'}. Changes will wait until you are back online.</span></Alert>}
        <div className="kpi-grid two">
          <Kpi label="Open jobs" value={<span className="num">{2 + (r.posted029 ? 1 : 0) + (sup.posted ? 1 : 0)}</span>} icon={<BriefcaseIcon />} />
          <Kpi label="Applicants since 01/11" value={<span className="num">{38 + apps093 + apps029}</span>} icon={<UserListIcon />} />
        </div>
        <section className="stack gsm">
          <h2 className="label c2 only-desktop">Jobs</h2>
          <div className="list">
            {rows.map((j) => <Row key={j.key} title={j.title} sub={<span className="num">{j.sub}</span>} end={<Badge tone={j.tone}>{j.status}</Badge>} onClick={j.to ? () => nav(j.to) : () => r.toast('This job is filled. Its candidates are kept for 6 months.')} />)}
          </div>
        </section>
        {r.s.online && copy}
      </>
    )
  }
  return (
    <Page title="Jobs" tab top boxed dSub="Jobs open to apply for and jobs being filled.">
      {mobile && (
        <section className="card stack gsm">
          <h2 className="h4">More recruitment</h2>
          <p className="body">
            {([['/rec/requisitions', `Requisitions${r.reqCount ? ` (${r.reqCount} ready to post)` : ''}`], ['/rec/offers', 'Offers'], ['/rec/talent-pool', 'Talent Pool'], ['/rec/referrals', 'Referrals'], ['/rec/memos', 'Memos']] as const)
              .map(([to, label], i) => <span key={to}>{i > 0 && <span className="c2"> · </span>}<TextLink to={to}>{label}</TextLink></span>)}
          </p>
        </section>
      )}
      {body}
    </Page>
  )
}

/* ---------------- About a job: 093 close early (R6 · 02 – 05), 029 change the date (R6 · 06 – 08), 021 ---------------- */
export function JobAbout({ job }: { job: '021' | '093' | '029' }) {
  const r = useRec()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [closing, setClosing] = useState(false)
  const [dating, setDating] = useState(false)
  const [changed, setChanged] = useState(false)
  if (r.locked) return <RecLocked title="Jobs" />
  if (job === '029' && !r.posted029) return <Navigate to="/rec/requisitions/029" replace />
  const j = JOBS[job]
  const ad = job === '029' ? r.get<{ about?: string; need?: string }>('posted029') : undefined
  const closed093 = r.get<{ at: string; why: string }>('closed093')
  let rows: [ReactNode, ReactNode][] = []
  let btns: ReactNode
  if (job === '093') {
    const all = r.cands('093'), at = (st: string) => all.filter((c) => c.live === st).length
    rows = [
      ['Status', closed093 ? `Closed ${closed093.at} · was due 31/12/2026` : 'Live since 01/12/2026 · closes 31/12/2026'],
      ['Applicants', `${all.length} · Applied ${at('applied')} · Screened ${at('screened')}${at('rejected') ? ` · Rejected ${at('rejected')}` : ''}`],
      ['Hiring manager', j.hmFull],
      ['Referrals', 'Ibrahim Danladi, referred by Halima Bello on 04/12/2026'],
    ]
    btns = <><Btn block={mobile} onClick={() => nav('/rec/jobs/093')}>Open the pipeline</Btn>{!closed093 && <Btn block={mobile} v="secondary" onClick={() => setClosing(true)}>Close applications now</Btn>}</>
  } else if (job === '029') {
    const n = r.cands('029').length
    rows = [
      ['Status', `Live since 09/12/2026 · closes ${close029(r)}`],
      ['Applicants', n ? `${n} so far` : 'None yet'],
      ['Hiring manager', j.hmFull],
    ]
    btns = <><Btn block={mobile} onClick={() => nav('/rec/jobs/029')}>Open the pipeline</Btn><Btn block={mobile} v="secondary" onClick={() => setDating(true)}>Change the closing date</Btn></>
  } else {
    rows = [
      ['Status', 'Closed to applications on 30/11/2026 · interviewing'],
      ['Applicants', '38'],
      ['Hiring manager', j.hmFull],
      ['Job link', <span className="ellipsis">{CAREERS}/sales-officer-kano</span>],
    ]
    btns = <Btn block={mobile} onClick={() => nav('/rec/jobs/021')}>Open the pipeline</Btn>
  }
  return (
    <Page title={j.title} back="/rec/jobs" backLabel="Jobs" width="form" sub={<span className="num">{j.line} · {j.places} · {j.ref}</span>} bar={mobile ? btns : undefined}>
      {changed && <Alert tone="success"><span className="num">Closes on {close029(r)} now. Ngozi has been notified.</span></Alert>}
      <Details variant="stacked-boxed" rows={rows.map(([k, v]) => [k, typeof v === 'string' ? <span className="num">{v}</span> : v])} />
      {ad?.about && <Details variant="stacked-boxed" rows={[['About the role', <span className="wrap-any">{ad.about}</span>], ['What you need', <span className="wrap-any">{ad.need}</span>]]} />}
      <PoolStrip job={job} />
      {!mobile && <div className="row gsm">{btns}</div>}
      {closing && <CloseSheet onClose={() => setClosing(false)} onDone={(why) => { r.put('closed093', { at: '09/12/2026, 11:40', why }); nav('/rec/jobs/093/closed', { replace: true }) }} />}
      {dating && <DateSheet onClose={() => setDating(false)} onDone={(d) => { r.put('date029', d); setDating(false); setChanged(true); r.toast(`Closes on ${d} now. Ngozi has been notified.`) }} />}
    </Page>
  )
}

function CloseSheet({ onClose, onDone }: { onClose: () => void; onDone: (why: string) => void }) {
  const [why, setWhy] = useState('Enough strong applicants')
  const [note, setNote] = useState('We have 3 good people screened. Closing so we can interview before the holidays.')
  return (
    <Sheet title="Close applications now?" onClose={onClose}>
      <p className="body c2">The link stops working and the job is removed from the careers page. The 9 people who applied stay in the pipeline.</p>
      <Select label="Reason" required value={why} onChange={setWhy} options={CLOSE_WHY} />
      <Field label="Note for Bala Usman" multiline value={note} onChange={setNote} maxLength={300} count error={why === 'Something else' && !note.trim() ? 'State the reason in the note.' : undefined} />
      <div className="stack gsm">
        <Btn block onClick={() => { if (why !== 'Something else' || note.trim()) onDone(why) }}>Close applications</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

function DateSheet({ onClose, onDone }: { onClose: () => void; onDone: (d: string) => void }) {
  const r = useRec()
  const was = close029(r)
  const [d, setD] = useState('30/12/2026')
  const [why, setWhy] = useState('Only 6 applicants so far, and 25–26/12 are public holidays.')
  const [tried, setTried] = useState(false)
  return (
    <Sheet title="Change the closing date" onClose={onClose}>
      <DateField label="Applications close" required value={d} onChange={setD} min={new Date(2026, 11, 10)} help={<span className="num">Was {was}</span>} />
      <Field label="Reason (visible to Ngozi)" multiline value={why} onChange={setWhy} maxLength={300} count error={tried && !why.trim() ? 'Notify Ngozi why.' : undefined} />
      <div className="stack gsm">
        <Btn block onClick={() => { setTried(true); if (why.trim()) onDone(d) }}>Save date</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

export function JobClosed() {
  const r = useRec()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const c = r.get<{ at: string; why: string }>('closed093')
  const btns = <><Btn block={mobile} onClick={() => nav('/rec/jobs/093')}>Open the pipeline</Btn><Btn block={mobile} v="secondary" onClick={() => nav('/rec/jobs')}>Back to Jobs</Btn></>
  return (
    <Page title="Applications closed" back="/rec/jobs" backLabel="Jobs" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Applications closed">The store keeper job has been removed from the careers page. Bala Usman has been notified.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Job', <span className="num">Store keeper · Kano · MCG/OPS/2026/093</span>],
        ['Closed', <span className="num">{c?.at ?? '09/12/2026, 11:40'} by Tolulope Ade · was due 31/12/2026</span>],
        ['Reason', c?.why ?? 'Enough strong applicants'],
        ['In the pipeline', '9 people · no one was removed'],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
