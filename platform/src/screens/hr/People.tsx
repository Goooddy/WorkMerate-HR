// HR manager · Onboarding (H17 · 01 – 05, H1 · 05 – 07) and Recruitment (H1 · 01, 02, 04, 08 – 11),
// from Figma "Role · HR manager · 4". Recruitment's story time is April 2026, when Aisha was hired.
import { PHOTO_NOTE, type DetailsBack } from '../../data/onboarding'
import { useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CheckCircleIcon, WarningCircleIcon, ChatTextIcon, UserPlusIcon, CaretRightIcon, LinkIcon, PlusIcon, BriefcaseIcon, UserListIcon, UserFocusIcon, CertificateIcon,
  FileTextIcon, ShieldCheckIcon,
} from '@phosphor-icons/react'
import { addedRow, addedStaff } from '../../data/contracts'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Check, DateField, Details, Field, Kpi, Select, Sheet, Skeleton, Toggle, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useMoreRows } from '../../components/useMoreRows'
import { TableFoot, usePages } from '../../components/pages'
import { amountOf, groupDigits } from '../../data/dates'
import { ResultHead } from '../common'
import {
  AISHA_CHECKS, AISHA_DOCS, AISHA_RECORD, AISHA_TASKS, AISHA_TAX_EX, ASSET_ITEMS, CAREERS_LINK, JOBS as JOBS0, JOB_029_LIVE, JOB_POST, OFFER_LETTER, ONBOARDING, REC_KPIS as REC_KPIS0, REQUISITIONS, TALENT,
} from '../../data/hrStaff'
import { InfoCard, RouteTabs, Who } from './parts'
import { mdState, useHr } from './state'
import { useDirectory } from './useDirectory'
import { JOB_GRADE, STEPS, payFor, supState } from '../../data/rec'

/* ---------------- Onboarding list (H17 · 01) ---------------- */
export function OnboardingPage() {
  const nav = useNavigate()
  const loading = useLoading()
  const groups = ['Starting soon', 'In progress', 'Done this year']
  const go: Record<string, string> = { 'Hauwa Sani': '/hr/staff/hauwa', 'Aisha Lawal': '/hr/onboarding/aisha' }
  // R12 · 02: once Tolulope hands Khadija over, she joins this list (shared recruitment flag).
  const h = useHr()
  const added = addedStaff(h.s.flags).filter((a) => a.id !== 'bello').reverse()
  added.forEach((a) => { go[`${a.first} ${a.last}`] = `/hr/staff/${a.id}` })
  const mine = added.map((a) => { const r = addedRow(a), soon = r.status === 'Starting soon'; return { group: soon ? 'Starting soon' : 'In progress', name: r.name, sub: `${r.title}, ${r.branch} · ${soon ? 'starts' : 'started'} ${r.joined} · 1 of 7 tasks`, status: '1/7', tone: 'warning' as const } })
  const rows = [...mine, ...(h.s.flags['rec:onb:khadija']
    ? [{ group: 'Starting soon', name: 'Khadija Umar', sub: 'Sales officer, Kano · starts 04/01/2027 · from Recruitment (Tolulope Ade)', status: 'New starter steps due 28/12', tone: 'warning' as const }, ...ONBOARDING]
    : ONBOARDING)]
  return (
    <Page title="Onboarding" sub="New starters, their checklists and the checks payroll needs." width="form">
      {loading ? <Skeleton lines={4} kind="list" /> : groups.map((g) => (
        <section key={g} className="stack gsm">
          <h2 className="label c2">{g}</h2>
          <div className="list card flush">
            {rows.filter((o) => o.group === g).map((o) => {
              const inner = <><Avatar initials={o.name.split(' ').map((x) => x[0]).join('')} size="sm" /><span className="t"><span className="n">{o.name}</span><span className="s num">{o.sub}</span></span><Badge tone={o.tone}>{o.status}</Badge>{go[o.name] && <CaretRightIcon className="chev" />}</>
              return go[o.name] ? <button key={o.name} className="lrow" onClick={() => nav(go[o.name])}>{inner}</button> : <div key={o.name} className="lrow">{inner}</div>
            })}
          </div>
        </section>
      ))}
    </Page>
  )
}

/* ---------------- Aisha's payroll checks (H1 · 05 – 07) ---------------- */
interface Onb { exception?: { reason: string; details: string; by: string }; payroll?: boolean; asset?: { item: string; tag: string; on: string; cond: string } }
function useOnb() {
  const h = useHr()
  const o = h.get<Onb>('onb:aisha') ?? {}
  return { o, set: (p: Partial<Onb>) => h.put('onb:aisha', { ...o, ...p }) }
}

export function AishaOnboarding() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const { o, set } = useOnb()
  const [sheet, setSheet] = useState(false)
  const passed = !!o.exception
  const onPayroll = !!o.payroll
  const addToPayroll = () => {
    set({ payroll: true })
    h.toast({ text: 'Aisha Lawal is on payroll from May 2026. She will show under new staff in the May pre-run checks.', action: { label: 'View', onClick: () => h.toast('Payroll is Ibrahim Musa’s workspace. He sees Aisha under new staff in the May pre-run checks.') } })
  }
  const buttons = (
    <>
      <Btn v="secondary" icon={<ChatTextIcon />} onClick={() => h.toast('Message sent to Aisha in the app and by SMS.')}>Message Aisha</Btn>
      {onPayroll ? <Btn v="secondary" onClick={() => h.toast('Payroll is Ibrahim Musa’s workspace. He sees Aisha under new staff in the May pre-run checks.')}>View in payroll</Btn>
        : <Btn icon={<UserPlusIcon />} disabled={!passed || !h.s.online} onClick={addToPayroll}>Add to payroll</Btn>}
    </>
  )
  const tasks = AISHA_TASKS.map((t) => (t[0] === 'Payroll checks' && onPayroll ? [...t.slice(0, 6), 'Done'] : t))
  const done = tasks.filter((t) => t[6] === 'Done').length
  const tone = (s: string) => (s === 'Done' || s === 'Automatic' ? 'success' : s === 'Not started' ? 'neutral' : s === '4 of 5' ? 'error' : 'warning')
  return (
    <Page title={mobile ? 'Aisha Lawal' : 'Staff'} back="/hr/onboarding" backLabel="Onboarding · 3 starting in May" noHeading noH1
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      <div className="row gmd profile-head">
        <Avatar initials="AL" size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}>
          <div className="row gsm wrap-row"><h1 className="h2">Aisha Lawal</h1><Badge tone={onPayroll ? 'success' : 'warning'}>{onPayroll ? 'On payroll' : 'Onboarding'}</Badge></div>
          <span className="body c2 num">Sales officer · Kano · starts Mon 04/05/2026 · accepted the offer on 22/04/2026</span>
        </div>
        {!mobile && <div className="row gsm">{buttons}</div>}
      </div>
      {!onPayroll && <p className="small c2" style={{ textAlign: mobile ? 'left' : 'right' }}>Add to payroll unlocks when all 5 payroll checks pass, or you record an exception for the one that does not.</p>}
      <div className="hr-profile-grid">
        <div className="stack glg">
          <section className="card pad-xl stack gmd">
            <div className="row gsm"><h2 className="h3 grow">Payroll checks</h2><Badge tone={passed ? 'success' : 'error'}>{passed ? '4 passed · 1 exception' : '4 of 5 passed'}</Badge></div>
            <p className="small c2">Checked automatically when she submitted her details on 27/04/2026. <button className="link small" onClick={() => nav('/hr/onboarding/aisha/details')}>Check the details she sent</button></p>
            <ul className="check-list" role="list">
              {AISHA_CHECKS.map(([t, s]) => <li key={t} className="check-result ok"><CheckCircleIcon weight="fill" aria-label="Passed" /><span className="stack g2xs"><span className="label">{t}</span><span className="small c2">{s}</span></span></li>)}
              <li className={cx('check-result', passed ? 'warn' : 'bad')}>
                <WarningCircleIcon weight="fill" aria-label={passed ? 'Exception recorded' : 'Failed'} />
                <span className="stack g2xs grow">
                  <span className="label">{passed ? 'Tax ID · exception recorded' : 'Tax ID'}</span>
                  <span className="small c2 num">{passed ? `By Funke Adeyemi on 28/04/2026: applied at Kano IRS on 24/04/2026. Follow up by ${o.exception!.by}.` : 'No tax ID found for her BVN. She may need to register with Kano IRS.'}</span>
                </span>
                <button className="link small" onClick={() => setSheet(true)}>{passed ? 'Edit' : 'Record exception'}</button>
              </li>
            </ul>
          </section>
          <section className="card pad-xl stack gmd">
            <div className="row gsm"><h2 className="h3 grow">Onboarding checklist</h2><Badge>{`${done} of 6 done`}</Badge></div>
            {mobile ? (
              <div className="list flush">{tasks.map((t) => <div key={t[0]} className="lrow"><span className="t"><span className="n">{t[0]}</span><span className="s num">{t[3]} · {t[4]} · due {t[5]}</span></span><Badge tone={tone(t[6])}>{t[6]}</Badge></div>)}</div>
            ) : (
              <div className="table-card"><table className="table"><colgroup><col style={{ width: '36%' }} /><col style={{ width: '30%' }} /><col style={{ width: '12%' }} /><col /></colgroup>
                <thead><tr><th>Task</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead>
                <tbody>{tasks.map((t) => (
                  <tr key={t[0]}><td><div className="stack"><span>{t[0]}</span>{t[1] && <span className="small c2">{t[1]}</span>}</div></td><td><Who initials={t[2]} name={t[3]} sub={t[4]} /></td><td className="num">{t[5]}</td><td><Badge tone={tone(t[6])}>{t[6]}</Badge></td></tr>
                ))}</tbody></table></div>
            )}
          </section>
          <button className="lrow card" onClick={() => nav('/hr/onboarding/aisha/documents')}><FileTextIcon className="lead-ic" /><span className="t"><span className="n">Documents and cover</span><span className="s">Signed, uploaded and covered from her first day</span></span><CaretRightIcon className="chev" /></button>
        </div>
        <InfoCard title="Staff record" note="Filled from her application and accepted offer. Nothing was retyped." rows={AISHA_RECORD} />
      </div>
      {sheet && <ExceptionSheet onClose={() => setSheet(false)} onDone={(ex) => { set({ exception: ex }); setSheet(false); h.toast('Exception recorded under your name. You and Aisha get a reminder on the follow-up date.') }} initial={o.exception} />}
    </Page>
  )
}

function ExceptionSheet({ onClose, onDone, initial }: { onClose: () => void; onDone: (ex: NonNullable<Onb['exception']>) => void; initial?: Onb['exception'] }) {
  const [reason, setReason] = useState(initial?.reason ?? AISHA_TAX_EX.reason)
  const [details, setDetails] = useState(initial?.details ?? AISHA_TAX_EX.details)
  const [by, setBy] = useState(initial?.by ?? AISHA_TAX_EX.by)
  const [tried, setTried] = useState(false)
  const ok = reason && details.trim() && by
  return (
    <SheetShell title="Record a tax ID exception" onClose={onClose}>
      <p className="body c2">Aisha can go on payroll without a tax ID. PAYE (income tax) is still deducted; her tax ID is added when she receives it. This is logged under your name.</p>
      <Select label="Reason" required value={reason} onChange={setReason} options={[AISHA_TAX_EX.reason, 'Tax ID is with another state’s IRS', 'Other'].map((x) => ({ value: x, label: x }))} />
      <Field label="Details" required multiline value={details} onChange={setDetails} maxLength={500} count error={tried && !details.trim() ? 'Enter the details.' : undefined} />
      <DateField label="Follow up by" required value={by} onChange={setBy} help="We will remind you and Aisha on this date." />
      <div className="stack gsm">
        <Btn block onClick={() => { setTried(true); if (ok) onDone({ reason, details: details.trim(), by }) }}>Record exception</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </SheetShell>
  )
}

function SheetShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) { return <Sheet title={title} onClose={onClose}>{children}</Sheet> }

/* ---------------- Documents and cover (H17 · 02) ---------------- */
export function AishaDocuments() {
  const nav = useNavigate()
  const { o } = useOnb()
  const row = ([t, s]: string[], badge?: string) => <div key={t} className="lrow"><span className="t"><span className="n">{t}</span><span className="s num">{s}</span></span>{badge && <Badge tone="success">{badge}</Badge>}</div>
  return (
    <Page title="Aisha Lawal · documents and cover" back="/hr/onboarding/aisha" backLabel="Onboarding" width="form" sub="Sales officer · Kano · started Mon 04/05/2026">
      <section className="stack gsm"><h2 className="label c2">Signed in the app</h2><div className="list card flush">{AISHA_DOCS.signed.map((r) => row(r, 'Signed'))}</div></section>
      <section className="stack gsm"><h2 className="label c2">Uploaded and checked</h2><div className="list card flush">{AISHA_DOCS.uploaded.map((r) => row(r, 'Checked'))}</div></section>
      <InfoCard title="Cover from her first day" rows={AISHA_DOCS.cover} />
      {o.asset && <InfoCard title="Assets issued" rows={[['Item', `${o.asset.item} · tag ${o.asset.tag}`], ['Issued', `${o.asset.on} · ${o.asset.cond.toLowerCase()}`]]} />}
      <Alert tone="info" icon={<ShieldCheckIcon />}>Medical reports are shown only to HR staff McGeorge names. Ngozi sees that it was checked, not what it says.</Alert>
      <Btn onClick={() => nav('/hr/onboarding/aisha/asset')}>Record assets issued</Btn>
    </Page>
  )
}

/* ---------------- Record assets issued (H17 · 03 – 05) ---------------- */
export function RecordAsset() {
  const nav = useNavigate()
  const { set } = useOnb()
  const [item, setItem] = useState('')
  const [tag, setTag] = useState('')
  const [on, setOn] = useState('')
  const [cond, setCond] = useState('')
  const [tried, setTried] = useState(false)
  const save = () => { setTried(true); if (!item || !tag.trim() || !on || !cond) return; set({ asset: { item, tag: tag.trim(), on, cond } }); nav('/hr/onboarding/aisha/asset/done', { replace: true }) }
  return (
    <Page title="Record assets issued" back="/hr/onboarding/aisha/documents" backLabel="Aisha Lawal" width="form" sub="Aisha Lawal · Sales officer · Kano">
      <div className="form-grid">
        <Select label="Item" required value={item} onChange={setItem} options={ASSET_ITEMS.map((x) => ({ value: x, label: x }))} error={tried && !item ? 'Select the item.' : undefined} />
        <Field label="Tag number" required value={tag} onChange={setTag} error={tried && !tag.trim() ? 'Enter the tag number.' : undefined} />
        <DateField label="Issued on" required value={on} onChange={setOn} error={tried && !on ? 'Select the date.' : undefined} />
        <Select label="Condition" required value={cond} onChange={setCond} options={['New', 'Good', 'Fair'].map((x) => ({ value: x, label: x }))} error={tried && !cond ? 'Select the condition.' : undefined} />
      </div>
      <Alert tone="info">It shows in her My assets, and it is on her clearance list if she ever leaves.</Alert>
      <Btn onClick={save}>Record asset</Btn>
    </Page>
  )
}

export function AssetDone() {
  const { o } = useOnb()
  const a = o.asset ?? { item: ASSET_ITEMS[0], tag: 'MCG-IT-0533', on: '04/05/2026', cond: 'New' }
  return (
    <Page title="Assets" back="/hr/onboarding/aisha" backLabel="Aisha Lawal" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`${a.item.split(' · ')[0]} recorded against Aisha`}>It shows in her My assets and is on her clearance list.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Item', `${a.item} · tag ${a.tag}`], ['Issued', <span className="num">{a.on} · {a.cond.toLowerCase()}</span>], ['Recorded by', <span className="num">Funke Adeyemi (HR) · 04/05/2026, 10:15</span>]]} />
      <Btn block to="/hr/onboarding/aisha">Back to Aisha’s onboarding</Btn>
    </Page>
  )
}

/* ---------------- Recruitment (H1 · 01, 08, 09) ---------------- */
type RecTab = 'jobs' | 'requisitions' | 'talent'
const KPI_IC = [<BriefcaseIcon />, <UserListIcon />, <UserFocusIcon />, <CertificateIcon />]
export function RecruitmentPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as RecTab) || 'jobs'
  const live = h.get<boolean | { closes: string }>('job:posted'), posted = !!live
  const JOBS = JOBS0.map((j) => (posted && j.post ? { ...j, ...JOB_029_LIVE, ...(typeof live === 'object' ? { closes: live.closes } : {}) } : j))
  const REC_KPIS = REC_KPIS0.map((k, i) => (i === 0 && posted ? [k[0], '3', k[2]] : k))
  // Ngozi's requisition 029 follows Funke's decision, then the MD's.
  const d029 = h.dec('req-029'), m029 = mdState(d029)
  const sup = supState(h.s.flags)
  const REQS = REQUISITIONS.map((r) => r.role === 'Sales supervisor' ? { ...r, status: sup.posted ? 'Approved · job posted' : sup.status, tone: sup.tone } : !r.to || !d029 ? r : { ...r, ...(d029.status !== 'approved' ? { status: 'Returned to Ngozi', tone: 'warning' as const } : m029 === 'approved' ? { status: 'Approved', tone: 'success' as const } : m029 === 'rejected' ? { status: 'Not approved', tone: 'error' as const } : { status: 'With the MD', tone: 'info' as const }) })
  const copy = () => { navigator.clipboard?.writeText('careers.workmerate.com/mcgeorge-consulting').catch(() => {}); h.toast('Careers page link copied: careers.workmerate.com/mcgeorge-consulting') }
  const lists = useMoreRows(), pool = [...TALENT, ...(lists?.talentRest() ?? [])]
  const pg = usePages(pool, 12), foot = pool.length > 12 && <TableFoot left={`Showing ${pg.range} of ${pool.length}`} {...pg.foot} />
  const tabs = <RouteTabs value={tab} base="/hr/recruitment" tabs={[{ value: 'jobs', label: 'Jobs', count: 4 }, { value: 'requisitions', label: 'Requisitions', count: 2 }, { value: 'talent', label: 'Talent pool', count: 86 }]} />
  let body: ReactNode
  if (loading) body = <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'jobs') {
    const open = (j: (typeof JOBS)[number]) => (j.post ? nav('/hr/recruitment/post') : j.offer ? nav('/hr/approvals/offer-khadija') : undefined)
    body = mobile ? (
      <div className="list">{JOBS.map((j) => (
        <div key={j.where} className={cx('lrow', (j.post || j.offer) && 'click')} onClick={() => open(j)} role={j.post || j.offer ? 'button' : undefined} tabIndex={j.post || j.offer ? 0 : undefined}>
          <span className="t"><span className="n">{j.title}</span><span className="s num">{j.where} · {j.apps} applicants · closes {j.closes} · {j.mgr[1]}</span></span>
          <Badge tone={j.tone}>{j.status}</Badge>
        </div>))}
      </div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '26%' }} /><col style={{ width: '18%' }} /><col style={{ width: '11%' }} /><col style={{ width: '12%' }} /><col style={{ width: '20%' }} /><col /></colgroup>
          <thead><tr><th>Job</th><th>Status</th><th>Applicants</th><th>Closes</th><th>Hiring manager</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{JOBS.map((j) => (
            <tr key={j.where} className={j.offer ? 'click' : undefined} tabIndex={j.offer ? 0 : undefined} onClick={() => j.offer && open(j)} onKeyDown={(e) => { if (e.key === 'Enter' && j.offer) open(j) }}>
              <td><div className="stack"><span className="label">{j.title}</span><span className="small c2">{j.where}</span></div></td>
              <td><Badge tone={j.tone}>{j.status}</Badge></td><td className="num">{j.apps}</td><td className="num">{j.closes}</td>
              <td><Who initials={j.mgr[0]} name={j.mgr[1]} sub={j.mgr[2]} /></td>
              <td>{j.post && <Btn size="sm" onClick={() => nav('/hr/recruitment/post')}>Post job</Btn>}</td>
            </tr>
          ))}</tbody>
        </table>
        <div className="table-foot row gsm"><span className="small c2 grow">4 jobs</span><span className="small c2">Page 1 of 1</span></div>
      </div>
    )
  } else if (tab === 'requisitions') {
    body = mobile ? (
      <div className="list">{REQS.map((r) => <div key={r.role + r.raised} className={cx('lrow', r.to && 'click')} role={r.to ? 'button' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => r.to && nav(r.to)}><span className="t"><span className="n">{r.role}</span><span className="s num">{r.where} · {r.by[1]} · {r.places} place{r.places === '1' ? '' : 's'} · {r.raised}</span></span><Badge tone={r.tone}>{r.status}</Badge></div>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '24%' }} /><col style={{ width: '26%' }} /><col style={{ width: '10%' }} /><col style={{ width: '14%' }} /><col /></colgroup>
          <thead><tr><th>Role</th><th>Raised by</th><th>Places</th><th>Raised</th><th>Status</th></tr></thead>
          <tbody>{REQS.map((r) => (
            <tr key={r.role + r.raised} className={r.to ? 'click' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => r.to && nav(r.to)} onKeyDown={(e) => { if (e.key === 'Enter' && r.to) nav(r.to) }}>
              <td><div className="stack"><span className="label">{r.role}</span><span className="small c2">{r.where}</span></div></td>
              <td><Who initials={r.by[0]} name={r.by[1]} sub={r.by[2]} /></td><td className="num">{r.places}</td><td className="num">{r.raised}</td><td><Badge tone={r.tone}>{r.status}</Badge></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    )
  } else {
    body = mobile ? (
      <div className="list">{pg.shown.map((t) => <div key={t[1]} className="lrow"><Avatar initials={t[0]} size="sm" /><span className="t"><span className="n">{t[1]}</span><span className="s num">{t[3]} · reached {t[4].toLowerCase()} · kept until {t[5]}</span></span><Badge tone={t[6] === 'Agreed' ? 'success' : 'warning'}>{t[6]}</Badge></div>)}{foot}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '26%' }} /><col style={{ width: '22%' }} /><col style={{ width: '18%' }} /><col style={{ width: '14%' }} /><col /></colgroup>
          <thead><tr><th>Candidate</th><th>Applied for</th><th>Stage reached</th><th>Kept until</th><th>Consent</th></tr></thead>
          <tbody>{pg.shown.map((t) => (
            <tr key={t[1]}><td><Who initials={t[0]} name={t[1]} sub={<span className="num">{t[2]}</span>} /></td><td>{t[3]}</td><td>{t[4]}</td><td className="num">{t[5]}</td><td><Badge tone={t[6] === 'Agreed' ? 'success' : 'warning'}>{t[6]}</Badge></td></tr>
          ))}</tbody>
        </table>
        {foot}
      </div>
    )
  }
  return (
    <Page title="Recruitment" sub="Jobs open to apply for, and requisitions waiting to become jobs." actions={!mobile ? <Btn v="secondary" icon={<LinkIcon />} onClick={copy}>Copy careers page link</Btn> : undefined}>
      <div className={mobile ? "kpi-grid two" : "kpi-grid four"}>{REC_KPIS.map(([l, v, m], i) => <Kpi key={l} label={l} value={<span className="num">{v}</span>} meta={m || undefined} icon={KPI_IC[i]} />)}</div>
      {tabs}
      {body}
      {mobile && <Btn block v="secondary" icon={<LinkIcon />} onClick={copy}>Copy careers page link</Btn>}
    </Page>
  )
}

/* ---------------- Post a job (H1 · 02, 10) ---------------- */
interface TeamMember { id: string; initials: string; name: string; part: string }
interface JobDraft { title?: string; loc?: string; type?: string; low?: string; high?: string; closes?: string; showPay?: boolean; about?: string; need?: string; send?: { certs: boolean; licence: boolean; cover: boolean }; screen?: string; crit?: string[]; listed?: boolean; team?: TeamMember[] }
const TEAM_PARTS = ['Interview panel · sees the candidates they interview', 'Hiring manager · sees all candidates']

function TeamSheet({ taken, onClose, onDone }: { taken: string[]; onClose: () => void; onDone: (m: TeamMember) => void }) {
  const h = useHr()
  const dir = useDirectory()
  const [who, setWho] = useState('')
  const [part, setPart] = useState(TEAM_PARTS[0])
  const [tried, setTried] = useState(false)
  const people = (dir?.directory(h.s.flags) ?? []).filter((p) => !taken.includes(p.name))
  const p = people.find((x) => x.id === who)
  return (
    <Sheet title="Add a team member" onClose={onClose}>
      <Select label="Staff member" required value={who} onChange={setWho} placeholder="Select a staff member" error={tried && !p ? 'Select a staff member.' : undefined} options={people.map((x) => ({ value: x.id, label: x.name, sub: `${x.title} · ${x.branch}` }))} />
      <Select label="Role in the hiring team" required value={part} onChange={setPart} options={TEAM_PARTS.map((x) => ({ value: x, label: x }))} />
      <div className="stack gsm"><Btn block onClick={() => { setTried(true); if (p) onDone({ id: p.id, initials: p.initials, name: p.name, part }) }}>Add to the team</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}
function CriterionSheet({ taken, onClose, onDone }: { taken: string[]; onClose: () => void; onDone: (c: string) => void }) {
  const [t, setT] = useState('')
  const [tried, setTried] = useState(false)
  const dup = taken.some((c) => c.toLowerCase() === t.trim().toLowerCase())
  return (
    <Sheet title="Add a criterion" onClose={onClose}>
      <Field label="Criterion" required value={t} onChange={setT} maxLength={60} placeholder="Knowledge of Kano markets" error={tried && !t.trim() ? 'Enter a criterion.' : tried && dup ? 'This criterion is already on the scorecard.' : undefined} />
      <div className="stack gsm"><Btn block onClick={() => { setTried(true); if (t.trim() && !dup) onDone(t.trim()) }}>Add criterion</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}

/** The title, place, type and pay come from the approved requisition. The advert itself starts empty. */
export function PostJob() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const d = h.get<JobDraft>('job:draft') ?? {}
  const [title, setTitle] = useState(d.title ?? 'Sales officer')
  const [loc, setLoc] = useState(d.loc ?? 'Kano')
  const [type, setType] = useState(d.type ?? 'Full-time')
  const [low, setLow] = useState(d.low ?? '200,000')
  const [high, setHigh] = useState(d.high ?? '280,000')
  const payBad = amountOf(low) > amountOf(high)
  const [closes, setCloses] = useState(d.closes ?? '')
  const [showPay, setShowPay] = useState(d.showPay ?? true)
  const [about, setAbout] = useState(d.about ?? '')
  const [need, setNeed] = useState(d.need ?? '')
  const [send, setSend] = useState(d.send ?? { certs: true, licence: false, cover: false })
  const [screen, setScreen] = useState(d.screen ?? '')
  const [crit, setCrit] = useState(d.crit ?? [])
  const [listed, setListed] = useState(d.listed ?? true)
  const [team, setTeam] = useState<TeamMember[]>(d.team ?? [])
  const [sheet, setSheet] = useState<'team' | 'criterion' | null>(null)
  const [tried, setTried] = useState(false)
  const req = (v: string) => (tried && !v.trim() ? 'This is needed.' : undefined)
  const post = () => {
    setTried(true)
    if (![title, loc, type, low, high, closes, about, need].every((v) => v.trim()) || payBad || !crit.length) return
    navigator.clipboard?.writeText(CAREERS_LINK).catch(() => {})
    h.put('job:posted', { closes })
    h.put('job:draft', undefined)
    h.toast({ text: `Job posted. Link copied: ${CAREERS_LINK}`, action: { label: 'Open job', onClick: () => nav('/hr/recruitment') } })
    nav('/hr/recruitment')
  }
  const buttons = <><Btn v="secondary" onClick={() => { h.put('job:draft', { title, loc, type, low, high, closes, showPay, about, need, send, screen, crit, listed, team } satisfies JobDraft); h.toast('Saved as a draft. Only you and Ngozi can see it.'); nav('/hr/recruitment') }}>Save as draft</Btn><Btn onClick={post}>Post job</Btn></>
  return (
    <Page title={`Post ${title || 'a job'}`} back="/hr/recruitment" backLabel="Back to recruitment" width="form" sub="From requisition MCG/SAL/2026/029 · approved by Adebayo Okafor (MD) on 08/12/2026"
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">The job</h2>
        <div className="form-grid">
          <Field className="full" label="Job title" required value={title} onChange={setTitle} error={req(title)} />
          <Select label="Location" required value={loc} onChange={setLoc} options={['Kano', 'Lagos HQ', 'Abuja'].map((x) => ({ value: x, label: x }))} />
          <Select label="Job type" required value={type} onChange={setType} options={['Full-time', 'Part-time', 'Contract'].map((x) => ({ value: x, label: x }))} />
          <Field label="Lowest pay a month" required prefix="₦" inputMode="numeric" value={low} onChange={(v) => setLow(groupDigits(v))} help="Grade 4 band" error={req(low)} />
          <Field label="Highest pay a month" required prefix="₦" inputMode="numeric" value={high} onChange={(v) => setHigh(groupDigits(v))} error={req(high) ?? (tried && payBad ? 'This must be at least the lowest pay.' : undefined)} />
          <DateField label="Applications close" required value={closes} onChange={setCloses} help="At least 14 days from posting" error={req(closes)} />
          <div className="full"><Check checked={showPay} onChange={setShowPay}>Show the pay range on the careers page</Check></div>
          <div className="full"><Field label="About the role" required multiline value={about} onChange={setAbout} maxLength={1000} count error={req(about)} /></div>
          <div className="full"><Field label="What you need" required multiline value={need} onChange={setNeed} maxLength={1000} count error={req(need)} /></div>
        </div>
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">What applicants send</h2>
        <Check checked onChange={() => h.toast('A CV is always requested.')}>CV · always requested</Check>
        <Check checked={send.certs} onChange={(v) => setSend({ ...send, certs: v })}>Certificates</Check>
        <Check checked={send.licence} onChange={(v) => setSend({ ...send, licence: v })}>Professional licence</Check>
        <Check checked={send.cover} onChange={(v) => setSend({ ...send, cover: v })}>Cover letter</Check>
        <Field label="Screening question" optional value={screen} onChange={setScreen} help="Yes or no answer. Each candidate’s answer shows on their card." />
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Interview scorecard</h2>
        <p className="small c2">The panel scores each candidate from 1 to 5 on these.</p>
        {tried && !crit.length && <p className="small ce" role="alert">Add at least one criterion.</p>}
        {crit.length > 0 && <div className="list flush">{crit.map((c) => <div key={c} className="lrow"><span className="t"><span className="n">{c}</span></span><button className="link small" onClick={() => setCrit(crit.filter((x) => x !== c))}>Remove</button></div>)}</div>}
        <Btn v="secondary" size="sm" icon={<PlusIcon />} onClick={() => setSheet('criterion')}>Add criterion</Btn>
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Where it goes</h2>
        <Toggle checked={listed} onChange={setListed} label="List on your careers page" />
        <Details className="hr-kv" rows={[['Share link', <span style={{ overflowWrap: 'anywhere' }}>{CAREERS_LINK}</span>]]} />
        <p className="small c2">Works once the job is posted. Share it on WhatsApp, LinkedIn or job boards.</p>
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Hiring team</h2>
        <div className="list flush">
          <div className="lrow"><Who initials="NE" name="Ngozi Eze" sub="Hiring manager · sees all candidates" /></div>
          <div className="lrow"><Who initials="FA" name="Funke Adeyemi" sub="HR · you" /></div>
          {team.map((m) => <div key={m.id} className="lrow"><span className="grow" style={{ minWidth: 0 }}><Who initials={m.initials} name={m.name} sub={m.part} /></span><button className="link small" aria-label={`Remove ${m.name}`} onClick={() => setTeam(team.filter((x) => x.id !== m.id))}>Remove</button></div>)}
        </div>
        <Btn v="secondary" size="sm" icon={<PlusIcon />} onClick={() => setSheet('team')}>Add a team member</Btn>
      </section>
      {!mobile && <div className="row gsm">{buttons}</div>}
      {sheet === 'team' && <TeamSheet taken={['Ngozi Eze', 'Funke Adeyemi', ...team.map((m) => m.name)]} onClose={() => setSheet(null)} onDone={(m) => { setTeam([...team, m]); setSheet(null) }} />}
      {sheet === 'criterion' && <CriterionSheet taken={crit} onClose={() => setSheet(null)} onDone={(c) => { setCrit([...crit, c]); setSheet(null) }} />}
    </Page>
  )
}

/* ---------------- Make an offer (H1 · 04, 11) ---------------- */
export function MakeOffer() {
  const h = useHr()
  const mobile = useIsMobile()
  const sent = !!h.get('offer:aisha')
  const d = h.get<Record<'start' | 'grade' | 'to' | 'prob' | 'reply' | 'tpl', string>>('offer:draft')
  const [start, setStart] = useState(d?.start ?? '04/05/2026')
  const [grade, setGrade] = useState(d?.grade ?? 'Grade 4 · Step 2')
  const pay = payFor(grade)
  const [to, setTo] = useState(d?.to ?? 'Ngozi Eze · Head of Sales')
  const [prob, setProb] = useState(d?.prob ?? '6 months')
  const [reply, setReply] = useState(d?.reply ?? '24/04/2026')
  const [tpl, setTpl] = useState(d?.tpl ?? 'Offer letter · Sales staff')
  const send = () => { h.put('offer:aisha', true); h.toast('Offer sent to Adebayo Okafor as MCG/HR/2026/0174. You will be notified when he signs.') }
  const buttons = <><Btn v="secondary" disabled={sent} onClick={() => { h.put('offer:draft', { start, grade, to, prob, reply, tpl }); h.toast('Draft saved.') }}>Save draft</Btn><Btn disabled={sent || !h.s.online} onClick={send}>{sent ? 'Sent for approval' : 'Send for approval'}</Btn></>
  return (
    <Page title="Offer for Aisha Lawal" back="/hr/recruitment" backLabel="Aisha Lawal" sub="Sales officer · Kano. This goes to the MD as a memo. Once approved, she receives the letter with a QR code by email and SMS."
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      {sent && <Alert tone="info" title="With the MD">Sent to Adebayo Okafor as MCG/HR/2026/0174. You will be notified when he signs.</Alert>}
      <div className="hr-offer-grid">
        <div className="stack glg">
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Terms</h2>
            <div className="form-grid">
              <DateField label="Start date" required value={start} onChange={setStart} />
              <Select label="Reports to" required value={to} onChange={setTo} options={['Ngozi Eze · Head of Sales', 'Bisi Alade · Sales supervisor'].map((x) => ({ value: x, label: x }))} />
              <Field className="locked" label="Grade" value={JOB_GRADE.label} onChange={() => {}} readOnly help="The level of the job. It comes from the approved job." />
              <Select label="Step" required value={grade} onChange={setGrade} options={STEPS} help="The pay point inside the grade" />
              <Select className="full" label="Probation" required value={prob} onChange={setProb} options={['3 months', '6 months'].map((x) => ({ value: x, label: x }))} />
            </div>
          </section>
          <section className="card pad-xl stack gmd">
            <div className="stack g2xs"><h2 className="h3">Monthly pay</h2><p className="small c2">These amounts come from Payroll’s salary structure for this grade and step. They cannot be edited here.</p></div>
            <Details rows={[...pay.lines.map(([k, v]) => [k, <span className="num">{v}</span>] as [string, ReactNode]), ['Gross a month', <span className="num">₦{pay.gross.toLocaleString('en-NG')}.00</span>, 'total']]} />
            <Alert tone="success">Inside the Grade 4 band (₦200,000 – ₦280,000).{pay.gross === 220000 ? ' Matches what she requested.' : ''}</Alert>
            <div className="form-grid">
              <DateField label="Reply by" required value={reply} onChange={setReply} help="The link stops working after this date" />
              <Select label="Letter template" required value={tpl} onChange={setTpl} options={['Offer letter · Sales staff', 'Offer letter · General'].map((x) => ({ value: x, label: x }))} />
            </div>
          </section>
          <Alert tone="warning">Reference from Dangote Group is still pending. It will show on the memo so the MD can decide.</Alert>
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Approval</h2>
            <div className="list flush">
              <div className="lrow"><Who initials="FA" name="Funke Adeyemi" sub="HR manager · you, prepares" /></div>
              <div className="lrow"><Who initials="AO" name="Adebayo Okafor" sub="Managing Director · approves" />{sent && <Badge tone="info">Waiting</Badge>}</div>
            </div>
          </section>
          {!mobile && <div className="row gsm">{buttons}</div>}
        </div>
        <section className="stack gsm">
          <h2 className="label c2">Letter preview</h2>
          <div className="doc letter">
            <div className="row gsm"><span className="letter-logo">M</span><div className="stack"><span className="label">McGeorge Consulting Ltd</span><span className="small c2">12 Bompai Road, Kano</span></div></div>
            <div className="row gsm small c2 num"><span className="grow">Ref: MCG/HR/2026/0088</span><span>Date: on approval</span></div>
            <h3 className="h3">Offer of employment</h3>
            <p className="body">Dear Aisha,</p>
            <p className="body num">{OFFER_LETTER.replace('Step 2', grade.split(' · ')[1]).replace('₦220,000', `₦${pay.gross.toLocaleString('en-NG')}`)}</p>
            <div className="row gsm"><div className="stack grow"><span className="label">Adebayo Okafor</span><span className="small c2">Managing Director</span></div><span className="small c2">QR added on approval</span></div>
          </div>
        </section>
      </div>
    </Page>
  )
}

/* ---------------- Check Aisha's new starter details, send one thing back (H19 · 01 – 03, April 2026) ---------------- */
const AISHA_SENT_CHECKS: [string, string, boolean][] = [
  ['About you', 'Name, address in Kano and next of kin, Musa Lawal (father)', true],
  ['IDs for payroll', 'Bank Verification Number (BVN) and National Identification Number (NIN) checked · tax ID to follow', true],
  ['Pension', 'Retirement savings account (RSA) PIN and pension fund administrator added', true],
  ['Bank account', 'Account name AISHA LAWAL matches her record', true],
  ['Passport photo', 'Passport photo.jpg · face not clear', false],
  ['Signed', 'Contract, non-disclosure agreement (NDA) and staff handbook · 26/04/2026', true],
]

/** What Aisha sent for each check. ID and account numbers stay masked, as on the staff record. */
const AISHA_SENT: Record<string, [ReactNode, ReactNode][]> = {
  'About you': [['Full name', 'Aisha Lawal'], ['Phone', <span className="num">+234 803 214 7765</span>], ['Home address', '22 Ahmadu Bello Way, Tarauni LGA, Kano State'], ['Next of kin', 'Musa Lawal (father)'], ['Next of kin’s phone', <span className="num">+234 805 330 1182</span>]],
  'IDs for payroll': [['Bank Verification Number (BVN)', <span className="num">•••••••3561 · checked</span>], ['National Identification Number (NIN)', <span className="num">•••••••6789 · checked</span>], ['Tax ID', 'Not sent yet']],
  Pension: [['Retirement savings account (RSA) PIN', <span className="num">PEN••••••4651</span>], ['Pension fund administrator', 'Stanbic IBTC Pension Managers']],
  'Bank account': [['Bank', 'GTBank'], ['Account number', <span className="num">••••4412</span>], ['Account name', 'AISHA LAWAL · matches her record']],
  'Passport photo': [['File', 'Passport photo.jpg'], ['Check', 'The face must be clear, on a plain background']],
  Signed: [['Contract', <span className="num">Signed 26/04/2026</span>], ['Non-disclosure agreement (NDA)', <span className="num">Signed 26/04/2026</span>], ['Staff handbook', <span className="num">Confirmed 26/04/2026</span>]],
}

export function AishaDetailsCheck() {
  const h = useHr()
  const nav = useNavigate()
  const done = h.get<DetailsBack>('onb:aishaDetails')
  const [look, setLook] = useState<string>()
  const [back, setBack] = useState(false)
  const [note, setNote] = useState(PHOTO_NOTE)
  const [tried, setTried] = useState(false)
  if (done?.status === 'returned') return <AishaDetailsSent note={done.note ?? PHOTO_NOTE} />
  const send = () => {
    setTried(true)
    if (!note.trim()) return
    h.put('onb:aishaDetails', { status: 'returned', note: note.trim() } satisfies DetailsBack)
    // Aisha's own new-starter form (E18 · 13) shows the same note, on her device too.
    const onb = h.s.flags['onb'] as { sent?: string } | undefined
    if (onb?.sent === 'sent' || onb?.sent === 'resent') h.setFlag('onb', { ...onb, sent: 'returned' })
    setBack(false)
  }
  return (
    <Page title="Aisha Lawal · new starter details" back="/hr/onboarding/aisha" backLabel="Onboarding" width="form"
      sub="Aisha Lawal · Sales officer · Kano · starts Mon 04/05/2026. She sent her details on 26/04/2026 at 19:40.">
      <ul className="check-list card pad-xl" role="list">
        {AISHA_SENT_CHECKS.map((c): [string, string, boolean] => (c[0] === 'Passport photo' && (done?.status === 'resent' || done?.status === 'accepted') ? [c[0], done.status === 'resent' ? 'New photo received from Aisha' : 'Accepted', true] : c)).map(([t, s, ok]) => (
          <li key={t} className={cx('check-result', ok ? 'ok' : 'warn')}>
            {ok ? <CheckCircleIcon weight="fill" aria-label="Passed" /> : <WarningCircleIcon weight="fill" aria-label="Requires review" />}
            <span className="stack g2xs grow"><span className="label">{t}</span><span className="small c2 num">{s}</span></span>
            <button className="link small" aria-label={`Review ${t}`} onClick={() => setLook(t)}>Review</button>
          </li>
        ))}
      </ul>
      <Alert tone="info">Still to add by Fri 01/05/2026: guarantor forms and medical fitness certificate.</Alert>
      <div className="row gsm wrap-row">
        <Btn onClick={() => setBack(true)}>Return one item</Btn>
        <Btn v="secondary" onClick={() => { h.put('onb:aishaDetails', { status: 'accepted' } satisfies DetailsBack); h.toast('All of Aisha’s details accepted. She receives an email and a text.'); nav('/hr/onboarding/aisha') }}>Accept all</Btn>
      </div>
      {look && (
        <Sheet title={look} onClose={() => setLook(undefined)} footer={<Btn v="secondary" onClick={() => setLook(undefined)}>Close</Btn>}>
          <Details variant="stacked" rows={AISHA_SENT[look]} />
        </Sheet>
      )}
      {back && (
        <Sheet title="Return one item" onClose={() => setBack(false)}
          footer={<div className="row gsm"><Btn onClick={send}>Return</Btn><Btn v="secondary" onClick={() => setBack(false)}>Cancel</Btn></div>}>
          <div className="stack gmd">
            <Details variant="stacked" rows={[['Corrections required', 'Passport photo']]} />
            <Field label="Your note (Aisha sees this)" required multiline maxLength={200} count value={note} onChange={setNote} error={tried && !note.trim() ? 'Enter the corrections Aisha needs to make.' : undefined} />
            <p className="small c2">Everything else is accepted. Aisha receives an email and a text.</p>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

function AishaDetailsSent({ note }: { note: string }) {
  return (
    <Page title="Returned" back="/hr/onboarding/aisha" backLabel="Onboarding" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Returned to Aisha">Everything else is accepted. Her checklist waits for the new photo.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Corrections required', 'Passport photo'], ['Your note', note], ['Sent', <span className="num">27/04/2026, 10:15</span>]]} />
      <Btn block to="/hr/onboarding/aisha">Back to Aisha’s onboarding</Btn>
    </Page>
  )
}
