// HR manager · Staff (Figma "Role · HR manager · 4"): the directory and its tabs (H2 · 01, 05 – 07), Halima's
// profile tab by tab (H2 · 02, 08 – 12, 16 – 20) and change history (H2 · 04), change requests (H2 · 03, 15,
// 21 – 23), Add staff (H2 · 13 – 14), Org chart (H2 · 24), Import (H2 · 25 – 27) and Account requests (S2 · 10 – 13).
import { useApp, type AppState } from '../../store/app'
import { useMemo087 } from '../memos/Memo087'
import { docsFor, readOn } from '../../data/memos'
import { PEOPLE, type PersonaId } from '../../data/people'
import { CONTRACT_TODAY, GRADE_STEPS, contractOf, grossOf, addedStaff, addedRow, newStaff, nextStaffId, type AddedStaff } from '../../data/contracts'
import { addMonths, monthsText, naira, parseDate, stampOn } from '../../data/dates'
import { beneficiariesNow, beneficiaryText, isBeneficiaries } from '../../data/beneficiaries'
import { replaced, stageOf } from '../../data/live'
import { flowState } from '../pay/state'
import { STORY_LOAN, approvedLoans, carLoan, isClosed, ledgerOf, replacedBy } from '../../data/loans'
import { detailsNow, homeAddress, maskPhone, recordHistory, withApproved } from '../../data/details'
import { STATE_OPTIONS } from '../../data/places'
import { ContractCard } from './Contracts'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  MagnifyingGlassIcon, DownloadSimpleIcon, PlusIcon, UsersThreeIcon, CertificateIcon, DotsThreeIcon, CaretRightIcon, TreeStructureIcon,
  FileArrowUpIcon, FileTextIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, InfoIcon, UserCheckIcon, UploadSimpleIcon, WarningCircleIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, Details, Empty, Field, FilterChip, Select, Sheet, Skeleton, TextLink, Upload, cx, useLoading, Row } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { Checks } from '../hod/parts'
import {
  ACC_APPROVED, ACC_DECLINED, ACC_DECLINE_REASON, ACC_INVITED, ACC_WAITING, BANK_REJECT_REASON, BANK_WRONG_NAME, CHANGE_REQS, HALIMA_ATTENDANCE, HALIMA_DOCS,
  HALIMA_GUARANTORS, HALIMA_HISTORY, HALIMA_LEAVE, HALIMA_OVERVIEW, HALIMA_PAY_HISTORY, HALIMA_PROFILE, ORG, PROFILE_TABS, STAFF, STAFF_LEAVING,
  type ChangeReq, type ProfileTab, type StaffRow,
} from '../../data/hrStaff'
import { HR_BANK_ITEM, type HrItem } from '../../data/hr'
import { MORE_HR_SUBS } from './Home'
import { InfoCard, ReasonSheet, RouteTabs, ShowValue, TableFoot, TickList, Who, usePages } from './parts'
import { useDirectory } from './useDirectory'
import type { Line } from '../../docs/catalog/roster'
import { currentBank } from '../../data/bank'
import { COOP_MEMBERS } from '../../data/coop'
import { CASES } from '../../data/hrCases'
import { BALANCES, SALES_BALANCES } from '../../data/hrWork'
import { IDS, maskedTaxId } from '../../data/ids'
import { leaveFor } from '../../data/leave'
import { hospitalOf, lifeCover } from '../../data/mine'
import { PENSION } from '../me/Me'
import { hrDecision, mdState, useHr } from './state'
import type { Req } from '../../data/requests'
import { download } from '../../docs'

const BANK_ITEM = HR_BANK_ITEM
const BANK_PATH = '/hr/staff/changes/bank-halima'

type StaffTab = 'all' | 'changes' | 'new' | 'leaving'
function useChangeCount() {
  const h = useHr()
  return CHANGE_REQS.filter((c) => !(c.id === 'bank-halima' ? h.dec(c.id) : h.get(`chg:${c.id}`))).length
}

function StaffTabs({ tab }: { tab: StaffTab }) {
  const changes = useChangeCount()
  const h = useHr()
  return <RouteTabs value={tab} base="/hr/staff" tabs={[{ value: 'all', label: 'All staff' }, { value: 'changes', label: 'Change requests', count: changes }, { value: 'new', label: 'New this month', count: newStaff(h.s.flags).length }, { value: 'leaving', label: 'Leaving', count: 1 }]} />
}
const subLine = (more: number) => `${207 + more} people at McGeorge Consulting Ltd · 205 were paid in November, ${more ? `${2 + more} joined in December` : '2 joined on 01/12'}`

/* ---------------- Directory (H2 · 01, 05, 06, 07) ---------------- */
export function StaffPage() {
  const [q] = useSearchParams()
  const tab = (q.get('tab') as StaffTab) || 'all'
  if (tab === 'changes') return <ChangesPage />
  return <Directory tab={tab} />
}

function MoreHrList() {
  const nav = useNavigate()
  return (
    <section className="stack gsm">
      <h2 className="label c2">More HR work</h2>
      <div className="list">
        {MORE_HR_SUBS.map((m) => (
          <button key={m.to} className="lrow" onClick={() => nav(m.to)}>
            <span className="t"><span className="n">{m.title}</span><span className="s">{m.sub}</span></span>
            <CaretRightIcon className="chev" />
          </button>
        ))}
      </div>
    </section>
  )
}

function Directory({ tab }: { tab: Exclude<StaffTab, 'changes'> }) {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('all')
  const [branch, setBranch] = useState('all')
  const [status, setStatus] = useState('Active')
  const [grade, setGrade] = useState('all')
  const [params] = useSearchParams()
  const added = params.get('added')
  const more = addedStaff(h.s.flags).filter((a) => a.id !== 'bello').map(addedRow)
  const dir = useDirectory()
  const SUB = subLine(more.length)
  const term = q.trim().toLowerCase()
  const anyFilter = dept !== 'all' || branch !== 'all' || status !== 'Active' || grade !== 'all' || !!term
  // The designed first page comes first, then everyone else A to Z. People who left show only under their status.
  const base: StaffRow[] = tab === 'new' ? newStaff(h.s.flags) : dir ? [...dir.directory(h.s.flags), ...(status === 'all' || status === 'Left' ? dir.LEFT : [])] : STAFF.filter((m) => m.id !== 'zainab')
  const rows = base
    .filter((m) => !term || `${m.name} ${m.staffId} ${m.title}`.toLowerCase().includes(term))
    .filter((m) => dept === 'all' || m.dept === dept)
    .filter((m) => branch === 'all' || m.branch === branch)
    .filter((m) => status === 'all' || (status === 'Active' ? tab === 'new' || (m.status !== 'Left' && m.status !== 'Starting soon') : status === 'Leaving' ? m.status.startsWith('Leaving') : m.status === status))
    .filter((m) => grade === 'all' || m.grade.startsWith(grade + ' ·'))
  const pg = usePages(rows, 11, `${tab}|${term}|${dept}|${branch}|${status}|${grade}`)
  const foot = <TableFoot left={`Showing ${pg.range} of ${rows.length}`} {...pg.foot} />
  const clear = () => { setQ(''); setDept('all'); setBranch('all'); setStatus('Active'); setGrade('all') }
  const go = (id: string) => nav(`/hr/staff/${id}`)
  const filters = tab !== 'leaving' && (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search by name or staff ID" aria-label="Search staff" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="Department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, ...['Sales', 'Operations', 'Administration', 'Finance', 'Human resources', 'Management'].map((d) => ({ value: d, label: d }))]} />
      <FilterChip label="Branch" value={branch} onChange={setBranch} options={[{ value: 'all', label: 'All branches' }, { value: 'Lagos HQ', label: 'Lagos HQ' }, { value: 'Kano', label: 'Kano' }]} />
      <FilterChip label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All' }, { value: 'Active', label: 'Active' }, { value: 'On probation', label: 'On probation' }, { value: 'Starting soon', label: 'Starting soon' }, { value: 'Suspended', label: 'Suspended' }, { value: 'Leaving', label: 'Leaving' }, { value: 'Left', label: 'Left' }]} />
      <FilterChip label="Grade" value={grade} onChange={setGrade} options={[{ value: 'all', label: 'All grades' }, ...['Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 9', 'Grade 12'].map((g) => ({ value: g, label: g }))]} />
      {anyFilter && <button className="link" onClick={clear}>Clear all</button>}
    </div>
  )
  const actions = (
    <div className="row gsm">
      <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('staff-list', undefined, 'Hidden values stay hidden.')}>Export</Btn>
      <Btn icon={<PlusIcon />} onClick={() => nav('/hr/staff/add')}>Add staff</Btn>
    </div>
  )
  const empty = (
    <div className="card"><Empty icon={<UsersThreeIcon />} title={`No results for “${q.trim() || 'that'}”${branch !== 'all' ? ` in ${branch}` : ''}`}
      action={<Btn v="secondary" onClick={clear}>Clear filters</Btn>}>Try the {branch === 'Kano' ? 'Lagos HQ' : 'other'} branch, check the spelling, or search by staff ID. People who have left are under Status: Left.</Empty></div>
  )
  const links = (
    <div className="row gsm wrap-row">
      <Btn v="secondary" size="sm" icon={<TreeStructureIcon />} onClick={() => nav('/hr/staff/org')}>Org chart</Btn>
      <Btn v="secondary" size="sm" icon={<FileArrowUpIcon />} onClick={() => nav('/hr/staff/import')}>Import from a spreadsheet</Btn>
      <Btn v="secondary" size="sm" icon={<UserCheckIcon />} onClick={() => nav('/hr/staff/accounts')}>Account requests</Btn>
      <Btn v="secondary" size="sm" icon={<FileTextIcon />} onClick={() => nav('/hr/staff/contracts')}>Contracts</Btn>
    </div>
  )

  let body: ReactNode
  if (loading || (tab === 'all' && !dir)) body = <Skeleton lines={8} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'leaving') {
    body = mobile ? (
      <div className="list">{STAFF_LEAVING.map((m) => <button key={m.id} className="lrow" onClick={() => nav(m.to)}><Avatar initials={m.initials} size="sm" /><span className="t"><span className="n">{m.name} · {m.title}</span><span className="s num">{m.staffId} · {m.dept} · {m.how} · {m.last}</span></span><Badge tone={m.tone}>{m.status}</Badge></button>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <thead><tr><th>Name</th><th>Staff ID</th><th>Department</th><th>Type of exit</th><th>Last day</th><th>Status</th></tr></thead>
          <tbody>{STAFF_LEAVING.map((m) => (
            <tr key={m.id} className="click" tabIndex={0} onClick={() => nav(m.to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(m.to) }}>
              <td><Who initials={m.initials} name={m.name} sub={m.title} /></td><td className="num nowrap">{m.staffId}</td><td>{m.dept}</td><td>{m.how}</td><td className="num">{m.last}</td><td><Badge tone={m.tone}>{m.status}</Badge></td>
            </tr>))}
          </tbody>
        </table>
      </div>
    )
  } else if (rows.length === 0) body = empty
  else if (mobile) {
    body = (
      <div className="list">
        {pg.shown.map((m) => (
          <button key={m.id} className="lrow" onClick={() => go(m.id)}>
            <span className="t"><span className="n">{m.name} · {m.title}</span><span className="s num">{m.staffId} · {m.dept} · {m.branch} · {m.grade} · {m.joined}</span></span>
            <Badge tone={m.tone}>{m.status}</Badge>
          </button>
        ))}
        {tab === 'new' ? <div className="lrow"><span className="small c2 num">{rows.length} joined this month</span></div> : foot}
      </div>
    )
  } else {
    body = (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: "22%" }} /><col style={{ width: "10%" }} /><col style={{ width: "14%" }} /><col style={{ width: "9%" }} /><col style={{ width: "13%" }} /><col style={{ width: "10%" }} /><col /></colgroup>
          <thead><tr><th>Name</th><th>Staff ID</th><th>Department</th><th>Branch</th><th>Grade</th><th>Joined</th><th>Status</th></tr></thead>
          <tbody>
            {pg.shown.map((m) => (
              <tr key={m.id} className={cx('click', tab === 'new' && m.id === added && 'sel')} tabIndex={0} onClick={() => go(m.id)} onKeyDown={(e) => { if (e.key === 'Enter') go(m.id) }}>
                <td><Who initials={m.initials} name={m.name} sub={m.title} /></td>
                <td className="num nowrap">{m.staffId}</td><td>{m.dept}</td><td>{m.branch}</td><td className="num nowrap">{m.grade}</td><td className="num">{m.joined}</td>
                <td><Badge tone={m.tone}>{m.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {tab === 'all' && foot}
      </div>
    )
  }

  if (mobile) {
    return (
      <Page title="Staff" tab noHeading>
        <MoreHrList />
        <section className="stack gsm">
          <h2 className="label c2">Staff</h2>
          <p className="small c2">{SUB}</p>
          <StaffTabs tab={tab} />
          {filters}
          {links}
          {body}
          <Btn block icon={<PlusIcon />} onClick={() => nav('/hr/staff/add')}>Add staff</Btn>
        </section>
      </Page>
    )
  }
  return (
    <Page title="Staff" sub={SUB}>
      <StaffTabs tab={tab} />
      {tab !== 'leaving' && <div className="row gsm hr-toolbar"><div className="grow">{filters}</div>{actions}</div>}
      {body}
      {tab === 'all' && links}
    </Page>
  )
}

/* ---------------- Change requests (H2 · 03, 15, 21 – 23) ---------------- */
interface ChgDecision { status: 'approved' | 'rejected' | 'returned'; text?: string }
function useChg(c: ChangeReq | undefined) {
  const h = useHr()
  if (!c) return undefined
  if (c.id === 'bank-halima') return h.dec(c.id) as ChgDecision | undefined
  return h.get<ChgDecision>(`chg:${c.id}`)
}

function ChangesPage({ selected }: { selected?: string }) {
  const h0 = useHr()
  const more = addedStaff(h0.s.flags).filter((x) => x.id !== 'bello').length
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const sel = CHANGE_REQS.find((c) => c.id === selected)
  const list = (
    <div className="list card flush ap-list">
      {CHANGE_REQS.map((c) => (
        <button key={c.id} type="button" className={cx('lrow ap-row', selected === c.id && 'sel')} aria-current={selected === c.id ? 'true' : undefined} onClick={() => nav(`/hr/staff/changes/${c.id}`)}>
          <Avatar initials={c.initials} size="sm" />
          <span className="t"><span className="n">{c.who}</span><span className="s">{c.line}</span></span>
          <ChgState c={c} />
          {mobile && <CaretRightIcon className="chev" />}
        </button>
      ))}
    </div>
  )
  if (mobile) {
    return (
      <Page title="Change requests" back="/hr/staff" backLabel="Staff">
        <StaffTabs tab="changes" />
        {loading ? <Skeleton lines={3} kind="list" /> : list}
      </Page>
    )
  }
  return (
    <Page title="Staff" sub={subLine(more)}>
      <StaffTabs tab="changes" />
      <div className="ap-grid">
        {loading ? <Skeleton lines={3} kind="list" /> : list}
        <div className="ap-side">
          {sel ? <ChangeDetail c={sel} /> : !loading ? <div className="card ap-empty"><p className="body c2">Select a change request on the left to see it here.</p></div> : null}
        </div>
      </div>
    </Page>
  )
}

function ChgState({ c }: { c: ChangeReq }) {
  const d = useChg(c)
  if (!d) return <span className="end small c2 num">{c.date}</span>
  return <span className="end"><Badge tone={d.status === 'approved' ? 'success' : d.status === 'rejected' ? 'error' : 'warning'}>{d.status === 'approved' ? 'Approved' : d.status === 'rejected' ? 'Not approved' : 'Returned'}</Badge></span>
}

function ChangeDetail({ c }: { c: ChangeReq }) {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const d = useChg(c)
  const [minute, setMinute] = useState(c.id === 'bank-halima' ? 'Called Halima on 03/12 to confirm. She opened a new account for her salary.' : '')
  const [dlg, setDlg] = useState<'reject' | 'return' | null>(null)
  const bank = c.id === 'bank-halima'
  const wrongName = bank && h.md === 'rejected' // the "things go wrong" login: the bank's name check fails (H2 · 21)
  const checks = wrongName ? [{ ok: false, ...BANK_WRONG_NAME }, ...c.checks.slice(1)] : c.checks
  const first = c.who.split(' ')[0]
  const decide = (status: ChgDecision['status'], text?: string) => {
    if (bank) h.decide(BANK_ITEM, status, text)
    else h.put(`chg:${c.id}`, { status, text })
    setDlg(null)
    if (status === 'approved') h.toast(bank ? `Approved and sent to Adebayo Okafor for second approval. ${first} has been notified.` : `${first}’s change is approved and on the record. ${first} has been notified.`)
    else nav(`/hr/staff/changes/${c.id}/done`)
  }
  const m = bank ? mdState(h.dec(c.id)) : 'none'
  const status = !d ? 'Awaiting your action' : d.status === 'approved' ? (m === 'waiting' ? 'With the MD' : m === 'rejected' ? 'Not approved by the MD' : 'Approved') : d.status === 'rejected' ? 'Not approved' : 'Returned'
  const tone = !d ? 'warning' : d.status === 'approved' ? (m === 'waiting' ? 'info' : m === 'rejected' ? 'error' : 'success') : d.status === 'rejected' ? 'error' : 'warning'
  const offline = !h.s.online
  return (
    <div className={cx(!mobile && 'card pad-xl', 'stack glg ap-detail')}>
      <div className="row gmd person-head">
        <Avatar initials={c.initials} />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{c.title}</span><span className="small c2 num">{c.sent}</span>{mobile && <span><Badge tone={tone}>{status}</Badge></span>}</div>
        {!mobile && <Badge tone={tone}>{status}</Badge>}
      </div>
      {d?.status === 'approved' && m === 'waiting' && <Alert tone="info" title="With the MD">Adebayo Okafor (MD) gives the second approval. You will be notified when he decides.</Alert>}
      {d?.status === 'approved' && m === 'approved' && <Alert tone="success" title="The MD approved it">Salary will be paid to {c.table[0][2]} from the December pay run (24/12). {first} has been notified by SMS.</Alert>}
      {d?.status === 'approved' && m === 'rejected' && <Alert tone="error" title="The MD did not approve it">Adebayo Okafor declined the second approval. Salary will continue to be paid to GTBank ••••4412. {first} has been notified.</Alert>}
      {d?.status === 'approved' && !bank && <Alert tone="success">Approved and on {first}’s record.</Alert>}
      {d && d.status !== 'approved' && <Alert tone={d.status === 'rejected' ? 'error' : 'warning'} title={d.status === 'rejected' ? 'You did not approve it' : 'You returned it'}>{d.text}</Alert>}
      <div className="table-card">
        <table className="table">
          <thead><tr><th>Detail</th><th>Now</th><th>Change to</th></tr></thead>
          <tbody>{c.table.map(([k, a, b]) => <tr key={k}><td>{k}</td><td className="num">{a}</td><td className="num">{b}</td></tr>)}</tbody>
        </table>
      </div>
      <Checks items={checks} />
      {c.note && !d && <Alert tone="info">{c.note}</Alert>}
      {!d && (
        <>
          <Field label="Minute" optional multiline value={minute} onChange={setMinute} maxLength={500} count />
          {offline && <Alert tone="info">You are offline. You can approve and reject again when you are back online.</Alert>}
          <div className={mobile ? 'stack gsm' : 'row gsm'} style={{ justifyContent: 'flex-end' }}>
            <Btn block={mobile} disabled={offline || wrongName} onClick={() => decide('approved', minute.trim() || undefined)} style={{ order: mobile ? 0 : 3 }}>{bank ? 'Approve and send to MD' : 'Approve'}</Btn>
            <Btn block={mobile} v="danger" disabled={offline} onClick={() => setDlg('reject')} style={{ order: 2 }}>Reject</Btn>
            <Btn block={mobile} v="secondary" disabled={offline} onClick={() => setDlg('return')} style={{ order: 1 }}>Return</Btn>
          </div>
          {wrongName && <p className="small c2" style={{ textAlign: 'right' }}>You cannot approve a bank account whose name does not match her record.</p>}
        </>
      )}
      {dlg === 'reject' && (
        <ReasonSheet title={`Reject ${first}’s ${bank ? 'bank change' : 'change'}`} danger button="Reject change" value={wrongName ? BANK_REJECT_REASON : ''}
          text={bank ? `${first} sees your reason. Her salary will continue to be paid to GTBank ••••4412.` : `${first} sees your reason. The record stays as it is.`}
          onClose={() => setDlg(null)} onDone={(t) => decide('rejected', t)} />
      )}
      {dlg === 'return' && (
        <ReasonSheet title={`Return ${first}’s request`} button="Return request" value={bank ? 'Please upload a bank letter or statement dated in the last 3 months.' : ''}
          text={`${first} sees your reason and may resubmit it.`} onClose={() => setDlg(null)} onDone={(t) => decide('returned', t)} />
      )}
    </div>
  )
}

export function ChangeRequestPage() {
  const { id = '' } = useParams()
  const mobile = useIsMobile()
  const c = CHANGE_REQS.find((x) => x.id === id)
  if (!c) return <Navigate to="/hr/staff?tab=changes" replace />
  if (!mobile) return <ChangesPage selected={id} />
  return (
    <Page title="Change request" back="/hr/staff?tab=changes" backLabel="Change requests" noHeading>
      <ChangeDetail c={c} />
    </Page>
  )
}

/** H2 · 23 (and the returned version). */
export function ChangeDone() {
  const { id = '' } = useParams()
  const c = CHANGE_REQS.find((x) => x.id === id)
  const d = useChg(c)
  if (!c || !d) return <Navigate to="/hr/staff?tab=changes" replace />
  const first = c.who.split(' ')[0]
  const bank = c.id === 'bank-halima'
  const rejected = d.status === 'rejected'
  const title = bank ? (rejected ? 'Bank change not approved' : 'Bank change returned') : rejected ? 'Change not approved' : 'Change returned'
  const what = bank ? (rejected ? 'Bring her ID to HR to update her name, or use an account in her record name.' : 'Resubmit it with the document you requested.') : rejected ? 'Contact HR if anything is unclear.' : 'Resubmit it with the change you requested.'
  return (
    <Page title="Change request" back="/hr/staff?tab=changes" backLabel="Change requests" width="narrow" noHeading>
      <ResultHead tone={rejected ? 'error' : 'warning'} icon={rejected ? <XCircleIcon weight="fill" /> : <ArrowUUpLeftIcon />} title={title}>
        {first} has been notified and sees your reason.{bank ? ' Her salary will continue to be paid to GTBank ••••4412.' : ''}
      </ResultHead>
      <Details variant="stacked-boxed" rows={[['Your reason', d.text ?? ''], ['Options available', what]]} />
      <Btn block to="/hr/staff?tab=changes">Back to change requests</Btn>
    </Page>
  )
}

/* ---------------- Profile (H2 · 02, 08 – 12, 16 – 20) and change history (H2 · 04) ---------------- */
const SHOW: Record<string, [string, string]> = {
  '₦•••,••• · Show': ['₦310,000.00', 'her monthly gross pay'],
  'Hidden · Show': ['₦155,000.00 · ₦46,500.00 · ₦31,000.00', 'her basic, housing and transport'],
  '••/••/1994 · Show': ['14/06/1994', 'her date of birth'],
  '•••••••3321 · Show': ['22187543321', 'her Bank Verification Number (BVN)'],
  '•••••••0457 · Show': ['63318940457', 'her National Identification Number (NIN)'],
  '••••••8830 · Kano State IRS · Show': ['2290018830 · Kano State IRS', 'her tax ID'],
}
const val = (v: string) => (SHOW[v] ? <ShowValue masked={v.replace(/ · Show$/, '')} value={SHOW[v][0]} what={SHOW[v][1]} /> : v)
const rowsOf = (rows: [string, string][]) => rows.map(([k, v]) => [k, val(v)] as [ReactNode, ReactNode])

export function StaffProfile() {
  const { id = '' } = useParams()
  const [q] = useSearchParams()
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [menu, setMenu] = useState(false)
  const dir = useDirectory()
  const row = [...STAFF, ...newStaff(h.s.flags)].find((x) => x.id === id) ?? (dir && [...dir.directory(h.s.flags), ...dir.LEFT].find((x) => x.id === id))
  if (!row && !dir) return <Page title="Staff" back="/hr/staff" backLabel="Staff"><Skeleton lines={6} /></Page>
  if (!row) return <Navigate to="/hr/staff" replace />
  const rec = h.get<AddedStaff>(`staff:${id}`)
  const halima = id === 'halima'
  const tab = (halima ? (q.get('tab') as ProfileTab) : 'overview') || 'overview'
  const bankDec = h.dec('bank-halima')
  const bankWaiting = halima && !bankDec
  const head = (
    <div className="row gmd profile-head">
      <Avatar initials={row.initials} size="lg" />
      <div className="stack g2xs grow" style={{ minWidth: 0 }}>
        <div className="row gsm wrap-row"><h1 className="h2">{row.name}</h1><Badge tone={row.tone}>{row.status}</Badge></div>
        <span className="body c2 num">{row.title} · {row.dept} · {row.branch} · {row.staffId}</span>
      </div>
      {!mobile && (
        <div className="row gsm pop-anchor">
          <Btn v="secondary" icon={<CertificateIcon />} onClick={() => nav(`/hr/letters/new?staff=${id}`)}>Issue a letter</Btn>
          <Btn v="secondary" icon={<DotsThreeIcon />} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>More</Btn>
          {menu && (
            <div className="popover pop-menu" role="menu" style={{ right: 0, top: '100%' }}>
              {halima && <button className="menu-item" role="menuitem" onClick={() => { setMenu(false); nav('/hr/staff/halima?tab=history') }}>Change history</button>}
              <button className="menu-item" role="menuitem" onClick={() => { setMenu(false); download('staff-record', row.id, 'Hidden values stay hidden.') }}>Download record</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
  const alert = bankWaiting && tab !== 'history' && (
    <Alert tone="info" title="Bank change awaiting your action" action={<TextLink to={BANK_PATH}>Review request</TextLink>}>Halima asked to move her salary to Access Bank on 02/12/2026. Payroll will continue to pay the GTBank account until the change is approved.</Alert>
  )
  const tabs = halima && <RouteTabs value={tab} base="/hr/staff/halima" tabs={PROFILE_TABS.map(([v, l]) => ({ value: v, label: l }))} />
  const change = <button className="link small" onClick={() => h.toast('Changes to a record go through a change request, so they are approved and kept in History.')}>Change</button>
  let body: ReactNode
  if (!halima) {
    body = (
      <div className="hr-profile-grid">
        <div className="stack glg">
          <InfoCard title="Job" rows={[['Position', row.title], ['Department · branch', `${row.dept} · ${row.branch}`], ['Grade', row.grade], ...(rec ? [['Line manager', rec.manager] as [ReactNode, ReactNode]] : []), [row.status === 'Starting soon' ? 'Starts' : 'Joined', row.joined]]} />
          {rec && <InfoCard title="Personal" rows={[['Phone', rec.phone.replace(/^(\+234\s?\d{3})\s?\d{3}\s?(\d{4})$/, '$1 ••• $2')], ...(rec.email ? [['Personal email', rec.email.replace(/^(.).*@/, '$1•••••@')] as [ReactNode, ReactNode]] : []), ['Date of birth', <ShowValue key="dob" masked={`••/••/${rec.dob.slice(6)}`} value={rec.dob} what={`${rec.first}’s date of birth`} />], ['State of origin', rec.state]]} />}
          {!rec && id in PEOPLE && <ContactOnFile p={id as PersonaId} />}
          {!rec && row.status !== 'Left' && dir && <PayOnFile row={row} line={dir.lineOf(row.staffId)} />}
          <ContractCard id={row.id} />
          <MemosOnFile id={row.id} />
        </div>
        {rec ? <InfoCard title="Record complete?"><TickList items={[[true, `Record added ${rec.at}`], [false, 'Account not activated yet'], [false, 'BVN and NIN'], [false, 'Bank account'], [false, 'Pension and tax ID'], [false, '2 guarantor forms']]} /></InfoCard>
          : <StatusOnFile row={row} left={dir?.LEFT.find((x) => x.id === row.id)} />}
      </div>
    )
  } else if (tab === 'overview') {
    const o = HALIMA_OVERVIEW
    body = (
      <div className="hr-profile-grid">
        <div className="stack glg">
          <InfoCard title="Job" end={change} rows={rowsOf(o.job)} />
          <InfoCard title="Pay and pension" rows={rowsOf(bankDec && mdState(bankDec) === 'approved' ? o.pay.map(([k, v]) => [k, k === 'Bank' ? 'Access Bank · ••••7781' : v]) : o.pay)} />
          <InfoCard title="Contact and next of kin" rows={rowsOf(withApproved(h.s, 'halima', o.contact))} />
        </div>
        <div className="stack glg">
          <InfoCard title="Current status" rows={rowsOf(o.now.flatMap(([k, v]): [string, string][] => { if (k !== 'Staff loan') return [[k, v]]; const x = storyLoan(h.s); return x ? [[k, x.now]] : [] }))} />
          <InfoCard title="Record complete?"><TickList items={o.complete} /></InfoCard>
          <ContractCard id="halima" />
          <MemosOnFile id="halima" />
        </div>
      </div>
    )
  } else if (tab === 'history') {
    body = <History />
  } else {
    body = <div className="stack glg hr-tab-body">{tabBody(tab, change, h.s)}</div>
  }
  return (
    <Page title={mobile ? row.name : 'Staff'} back="/hr/staff" backLabel="Staff" noHeading noH1>
      {head}
      {alert}
      {tabs}
      {body}
      {mobile && <div className="stack gsm"><Btn block v="secondary" icon={<CertificateIcon />} onClick={() => nav(`/hr/letters/new?staff=${id}`)}>Issue a letter</Btn>{halima && <Btn block v="secondary" onClick={() => nav('/hr/staff/halima?tab=history')}>Change history</Btn>}</div>}
    </Page>
  )
}

/** The person's own leave when they have a login, or their row on HR's balances page. */
const leaveOf = (s: AppState, row: StaffRow) => {
  if (row.id in PEOPLE) { const b = leaveFor({ ...s, persona: row.id as PersonaId }); return `${b.annualFree} of ${b.annualTotal} annual days` }
  const b = [...BALANCES, ...SALES_BALANCES].find((x) => x[1] === row.name)
  return b ? `${b[5]} of ${b[2]} annual days` : undefined
}
/** Pay, bank and statutory numbers, hidden in the same way as on the designed record (H2 · 02). */
function PayOnFile({ row, line }: { row: StaffRow; line?: Line }) {
  const { s } = useApp()
  const p = row.id in PEOPLE ? (row.id as PersonaId) : undefined
  const c = contractOf(s.flags, row.id), gross = c?.pay ? grossOf(c.pay) : line ? line.basic + line.housing + line.transport + line.other : undefined
  const who = row.name.split(' ')[0]
  const bank = p ? currentBank({ ...s, persona: p }) : line ? `${line.bank} ••••${line.last4}` : undefined
  const office = row.branch === 'Kano' ? 'Kano State IRS' : 'Lagos State IRS'
  const tax = p ? maskedTaxId(p) : line?.taxId.replace('••••', '••••••')
  const rows: [ReactNode, ReactNode][] = [
    ...(gross ? [['Monthly gross', <ShowValue masked="₦•••,•••" value={naira(gross)} what={`${who}’s monthly gross pay`} />] as [ReactNode, ReactNode]] : []),
    ...(bank ? [['Bank', bank.replace(' ••••', ' · ••••')] as [ReactNode, ReactNode]] : []),
    ...(p || line ? [['Pension', p ? `${PENSION[p].pfa} · PEN••••••${PENSION[p].pin.slice(-4)}` : line!.pfa] as [ReactNode, ReactNode], ['Tax ID', `${tax} · ${office}`] as [ReactNode, ReactNode]] : []),
    ...(p ? [['Bank Verification Number (BVN)', <ShowValue masked={`•••••••${IDS[p].bvn.slice(-4)}`} value={IDS[p].bvn} what={`${who}’s Bank Verification Number (BVN)`} />], ['National Identification Number (NIN)', <ShowValue masked={`•••••••${IDS[p].nin.slice(-4)}`} value={IDS[p].nin} what={`${who}’s National Identification Number (NIN)`} />]] as [ReactNode, ReactNode][] : []),
  ]
  return rows.length ? <InfoCard title="Pay and pension" rows={rows} /> : null
}
function StatusOnFile({ row, left }: { row: StaffRow; left?: { last: string; how: string } }) {
  const { s } = useApp()
  const p = row.id in PEOPLE ? (row.id as PersonaId) : undefined
  const pay = contractOf(s.flags, row.id), coop = p && COOP_MEMBERS[p], leave = leaveOf(s, row)
  const loan = approvedLoans(s.requests, row.id as PersonaId).filter((r) => !isClosed(ledgerOf(s, r)))
  const openCase = CASES.find((x) => x.who === row.name && (s.flags[`hr:case:${x.id}`] as { stage?: string } | undefined)?.stage !== 'closed')
  if (left) return <InfoCard title="Left McGeorge" rows={[['Last working day', left.last], ['Type of exit', left.how], ['Record', 'Closed · kept for the period set in the data retention policy']]} />
  return (
    <div className="stack glg">
      <InfoCard title="Current status" rows={[
        ...(leave ? [['Leave left', leave] as [ReactNode, ReactNode]] : []),
        ...(p ? [['Loans', loan.length ? `${loan.length} running` : 'None'], ['Cooperative', coop ? `Member · saves ${naira(coop.monthly, 0)} a month` : 'Not a member']] as [ReactNode, ReactNode][] : []),
        ['Discipline', openCase ? <TextLink to={`/hr/relations/${openCase.id}`}>{openCase.kind}</TextLink> : 'Nothing on file'],
      ]} />
      <InfoCard title="Benefits" rows={[['Health insurance (HMO)', `Hygeia HMO · Silver${p ? ` · ${hospitalOf(p)}` : ''}`], ['Group life', `Leadway Assurance · ${lifeCover(pay) ? '3 × annual pay' : 'policy MCG-GL-2026'}`]]} />
      <InfoCard title="Record complete?"><TickList items={[[true, 'BVN and NIN checked'], [true, 'Bank name matches'], [true, 'Pension PIN and PFA'], [true, 'Tax ID'], [true, '2 guarantor forms']]} /></InfoCard>
    </div>
  )
}

/** Contact details of anyone with their own login, as last approved, and the changes HR approved. */
function ContactOnFile({ p }: { p: PersonaId }) {
  const { s } = useApp()
  const now = detailsNow(s, p), past = recordHistory(s, p)
  return (
    <>
      <InfoCard title="Contact and next of kin" rows={[['Phone', <span className="num">{maskPhone(now.phone)}</span>], ['Home address', homeAddress(now)], ['Next of kin', <span className="num">{now.kin} · {maskPhone(now.kinPhone)}</span>], ['Beneficiaries', <span className="num">{beneficiaryText(beneficiariesNow(s, p))}</span>]]} />
      {past.length > 0 && <InfoCard title="Change history" rows={past.map((r) => [`${r.what} · ${r.when}`, <span className="num">{r.change} · approved by {r.approved}</span>])} />}
    </>
  )
}

/** Memos filed on a person's record: the ones HR sent them, and their own once every approver has signed. */
function MemosOnFile({ id }: { id: string }) {
  const { s } = useApp()
  const m087 = useMemo087()
  if (!(id in PEOPLE)) return null
  const p = id as PersonaId
  const rows = [
    ...docsFor(s.flags, p).map((d) => ({ key: d.n, title: d.subject, sub: `${d.ref} · ${d.date}${d.by ? (readOn(s.flags, d.n, p) ? ` · confirmed ${readOn(s.flags, d.n, p)}` : ' · not confirmed yet') : ''}`, to: `/hr/memos/${d.n}` })),
    ...(id === 'zainab' && m087.step === 'signed' ? [{ key: '087', title: 'Temporary staff for December', sub: `MCG/OPS/2026/087 · signed ${m087.last?.at.slice(0, 10)}`, to: '/hr/memos/087' }] : []),
    ...(id === 'ngozi' && s.flags['hr:memo:0170'] ? [{ key: '0170', title: 'Appraisal outcomes 2026: Sales', sub: 'MCG/HR/2026/0170 · 02/12/2026', to: '/hr/memos/0170' }] : []),
  ]
  return (
    <InfoCard title="Memos on file">
      {rows.length ? <div className="list">{rows.map((r) => <Row key={r.key} title={r.title} sub={<span className="num">{r.sub}</span>} to={r.to} />)}</div> : <p className="body c2">No memos on file yet.</p>}
    </InfoCard>
  )
}

/** Halima's ₦600,000 loan as it stands on her own request, so her file never runs ahead of the approvals.
 *  Undefined once she has cancelled it. */
function storyLoan(s: AppState): { sub: string; now: string; badge: string; tone: string; to?: string; running?: boolean } | undefined {
  const r = s.requests.find((x) => x.id === STORY_LOAN)
  if (!r || r.status === 'cancelled' || r.status === 'draft') return undefined
  const terms = '₦50,000 a month for 12 months, from January 2027'
  if (replacedBy(s.requests, STORY_LOAN)) return { sub: 'Replaced by a top-up', now: '₦600,000 · replaced by a top-up', badge: 'Closed', tone: '' }
  if (r.status === 'rejected' || r.status === 'returned') {
    const word = r.status === 'rejected' ? 'Not approved' : 'Returned'
    return { sub: r.decidedAt ? `${word} on ${r.decidedAt} · no deductions` : 'No deductions', now: `₦600,000 · ${word.toLowerCase()}`, badge: word, tone: r.status === 'rejected' ? 'error' : 'warning' }
  }
  if (r.status === 'waiting') return r.data?.stage === 'md'
    ? { sub: terms, now: '₦600,000 · with the MD', badge: 'With the MD', tone: 'warning', to: '/hr/approvals/ln-halima' }
    : { sub: terms, now: '₦600,000 · awaiting your action', badge: 'Awaiting your action', tone: 'warning', to: '/hr/approvals/ln-halima' }
  // Approved: payroll pays it out in its own steps, and the deductions count from the approval.
  const pay = flowState(s.flags, 'loan')
  if (pay !== 'approved') return { sub: terms, now: '₦600,000 · approved, waiting for payout', badge: 'Waiting for payout', tone: 'warning', running: true }
  const l = ledgerOf(s, r)
  if (isClosed(l)) return { sub: 'Fully repaid', now: '₦600,000 · fully repaid', badge: 'Closed', tone: '' }
  return { sub: `Paid 09/12/2026 · ₦50,000 a month from 25/01/2027 · ${l.made} of ${l.rows.length} paid`, now: '₦600,000 · first deduction 25/01/2027', badge: l.status, tone: l.status === 'Running' ? 'success' : '', running: true }
}
function StoryLoanRow({ s }: { s: AppState }) {
  const x = storyLoan(s)
  if (!x) return null
  const body = <><span className="t"><span className="n">Staff loan · ₦600,000</span><span className="s num">{x.sub}</span></span><Badge tone={x.tone}>{x.badge}</Badge></>
  return x.to ? <Link className="lrow" to={x.to}>{body}</Link> : <div className="lrow">{body}</div>
}

/** Loans and advances she has asked for that are not approved yet, and the sample car loan until she sends her own. */
function LoanRequests({ s }: { s: AppState }) {
  const word = (r: Req): [string, string] => r.status === 'rejected' ? ['Not approved', 'error'] : r.status === 'returned' ? ['Returned', 'warning']
    : ({ guarantor: ['With the guarantor', 'warning'], hr: ['Awaiting your action', 'warning'], md: ['With the MD', 'warning'] } as Record<string, [string, string]>)[stageOf(r) ?? ''] ?? ['With Bala Usman', 'warning']
  const asked = s.requests.filter((r) => r.persona === 'halima' && (r.type === 'loan' || r.type === 'advance') && r.id !== STORY_LOAN && ['waiting', 'rejected', 'returned'].includes(r.status))
  const car = carLoan(s)
  const [badge, tone] = car.status === 'rejected' ? ['Not approved', 'error'] : car.status === 'returned' ? ['Returned', 'warning'] : car.status === 'approved' ? ['Approved', 'success'] : mdState(hrDecision(s, 'car-halima')) === 'waiting' ? ['With the MD', 'warning'] : ['Awaiting your action', 'warning']
  const row = (key: string, name: string, sub: string, b: string, t: string, to?: string) => {
    const body = <><span className="t"><span className="n">{name}</span><span className="s num">{sub}</span></span><Badge tone={t}>{b}</Badge></>
    return to ? <Link className="lrow" key={key} to={to}>{body}</Link> : <div className="lrow" key={key}>{body}</div>
  }
  return (
    <>
      {asked.map((r) => {
        const d = r.data ?? {}, g = (d.guarantors as string[] | undefined)?.join(' and '), [b, t] = word(r)
        return row(r.id, d.topUp ? `Loan top-up · ${naira(Number(d.more), 0)}` : `${r.title} · ${naira(Number(d.amount), 0)}`, `${d.topUp ? `New loan ${naira(Number(d.amount), 0)} · ` : ''}${naira(Math.round(Number(d.monthly) * 100) / 100, Number.isInteger(Number(d.monthly)) ? 0 : 2)} a month for ${monthsText(d.months)}${g ? ` · guarantor ${g}` : ''}`, b, t, r.status === 'waiting' && stageOf(r) === 'hr' ? `/hr/approvals/${r.id}` : undefined)
      })}
      {!car.req && row('car', 'Car loan · ₦2,400,000', car.status === 'rejected' ? `Not approved by ${car.by} · no deductions` : '₦66,666.67 a month for 36 months · guarantor Zainab Ibrahim', badge, tone, car.status === 'waiting' && badge !== 'With the MD' ? '/hr/approvals/car-halima' : undefined)}
    </>
  )
}

/** Halima's deductions against the one-third limit, with every loan she is repaying. */
function loanRoom(s: AppState): [string, string][] {
  const pay = 310000, coop = 20000
  const story = storyLoan(s)?.running ? 50000 : 0
  const loans = story + approvedLoans(s.requests, 'halima').filter((r) => r.id !== STORY_LOAN && !isClosed(ledgerOf(s, r))).reduce((a, r) => a + Number(r.data?.monthly), 0)
  return [['Monthly pay', `${naira(pay, 0)} · one-third is ${naira(pay / 3, 0)}`], ['Now', loans ? `${naira(loans + coop, 0)} · staff loan${loans > story && story ? 's' : ''} ${naira(loans, 0)} and cooperative ${naira(coop, 0)}` : `${naira(coop, 0)} · cooperative`], ['Remaining capacity', `${naira(Math.max(0, Math.floor(pay / 3 - loans - coop)), 0)} a month`]]
}

function tabBody(tab: ProfileTab, change: ReactNode, s: AppState): ReactNode {
  const cards = HALIMA_PROFILE[tab]
  const plain = cards?.map((c) => <InfoCard key={c.title} title={c.title} end={c.change ? change : undefined} rows={rowsOf(withApproved(s, 'halima', /one-third/.test(c.title) ? loanRoom(s) : c.rows ?? []))} />)
  const now = detailsNow(s, 'halima')
  const benReq = s.requests.find((r) => r.persona === 'halima' && isBeneficiaries(r) && r.status === 'waiting')
  const benWaiting = benReq || (!s.flags['hr:dec:ben-halima'] && !replaced(s, 'ben-halima'))
  switch (tab) {
    case 'job':
      return (
        <>
          {plain?.[0]}
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Pay history</h2>
            <div className="table-card"><table className="table"><thead><tr><th>Date</th><th>Change</th><th>Approved by</th></tr></thead>
              <tbody>{HALIMA_PAY_HISTORY.map((r) => <tr key={r[0]}><td className="num">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
          </section>
          {plain?.[1]}
        </>
      )
    case 'personal':
      return <><Alert tone="info">Medical details are shown only to HR staff McGeorge names (you and Hauwa Sani). Heads of department and payroll cannot see them.</Alert>{plain}</>
    case 'bank':
      return <>{plain?.[0]}<Alert tone="info">Every Show is logged with your reason, and the value hides again after 60 seconds.</Alert>{plain?.[1]}</>
    case 'people':
      return (
        <>
          <InfoCard title="Next of kin" rows={[['Name', now.kin], ['Phone', <span className="num">{maskPhone(now.kinPhone)}</span>]]} />
          <InfoCard title="Guarantors">
            <div className="list flush">{HALIMA_GUARANTORS.map((g) => <div key={g} className="lrow"><span className="t"><span className="n">{g}</span><span className="s">Form signed · checked by HR</span></span><Badge tone="success">Checked</Badge></div>)}</div>
          </InfoCard>
          <InfoCard title="Beneficiaries · group life" rows={[['Cover', '₦11,160,000 · Leadway Assurance · policy MCG-GL-2026'], ['Who receives it', beneficiaryText(beneficiariesNow(s, 'halima'))]]}>
            {benWaiting && <Alert tone="info" action={<TextLink to={`/hr/approvals/${benReq?.id ?? 'ben-halima'}`}>Open in Approvals</TextLink>}>Halima asked to change this list{benReq ? '' : ' on 04/12/2026'}. It is awaiting your action in Approvals.</Alert>}
          </InfoCard>
        </>
      )
    case 'benefits':
      return plain
    case 'leave':
      return (
        <>
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Leave in 2026</h2>
            <div className="table-card"><table className="table"><thead><tr><th>Leave type</th><th>Entitled</th><th>Taken</th><th>Booked</th><th>Left</th></tr></thead>
              <tbody>{HALIMA_LEAVE.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i ? 'num' : undefined}>{c}</td>)}</tr>)}</tbody></table></div>
          </section>
          <InfoCard title="Attendance" rows={HALIMA_ATTENDANCE} />
        </>
      )
    case 'loans':
      return (
        <>
          <InfoCard title="Loans">
            <div className="list flush hr-loans">
              {approvedLoans(s.requests, 'halima').filter((r) => r.id !== STORY_LOAN).map((r) => {
                const l = ledgerOf(s, r)
                return <div className="lrow" key={r.id}><span className="t"><span className="n">{r.data?.topUp ? 'Topped-up staff loan' : r.title.replace(/ request$/, '')} · {naira(Number(r.data?.amount), 0)}</span><span className="s num">{l.status === 'Replaced' ? 'Replaced by a top-up' : `${naira(Number(r.data?.monthly), 0)} a month from 25/01/2027 · ${l.made} of ${l.rows.length} paid`}</span></span><Badge tone={l.status === 'Running' ? 'success' : ''}>{isClosed(l) ? 'Closed' : l.status}</Badge></div>
              })}
              <StoryLoanRow s={s} />
              <LoanRequests s={s} />
            </div>
          </InfoCard>
          {plain}
        </>
      )
    case 'performance':
      return (
        <>
          {plain}
          <InfoCard title="Training"><div className="list flush"><div className="lrow"><span className="t"><span className="n">CRM admin · online on McTechy</span><span className="s num">Starts 01/02/2027 · booked</span></span><Badge tone="success">Booked</Badge></div></div></InfoCard>
          <InfoCard title="Skills" rows={[['CRM', 'Can do it'], ['Complaint handling', 'Can teach it']]} />
        </>
      )
    case 'discipline':
      return <InfoCard title="Queries, warnings and cases" rows={[['On file', 'Nothing on file']]}><p className="small c2">Warnings are removed from her record automatically when they expire. Only HR and the panel can open a case file.</p></InfoCard>
    case 'documents':
      return <Documents />
    default:
      return null
  }
}

function Documents() {
  const h = useHr()
  const mobile = useIsMobile()
  const [add, setAdd] = useState(false)
  const docs = [...(h.get<string[][]>('docs:halima') ?? []), ...HALIMA_DOCS]
  return (
    <section className="card pad-xl stack gmd">
      <div className="row gsm"><h2 className="h3 grow num">Documents · {docs.length}</h2><Btn v="secondary" size="sm" icon={<UploadSimpleIcon />} onClick={() => setAdd(true)}>Upload</Btn></div>
      {mobile ? (
        <div className="list flush">{docs.map((d) => <div key={d[0]} className="lrow"><span className="t"><span className="n ellipsis">{d[0]}</span><span className="s num">{d[1]} · added {d[2]}{d[3] !== '—' ? ` · expires ${d[3]}` : ''}</span></span><Badge tone={d[4].startsWith('Expires') ? 'warning' : 'success'}>{d[4]}</Badge></div>)}</div>
      ) : (
        <div className="table-card"><table className="table"><colgroup><col style={{ width: '40%' }} /><col /><col /><col /></colgroup><thead><tr><th>Document</th><th>Added</th><th>Expires</th><th>Status</th></tr></thead>
          <tbody>{docs.map((d) => (
            <tr key={d[0]}><td><div className="stack" style={{ minWidth: 0 }}><span className="label ellipsis">{d[0]}</span><span className="small c2 num">{d[1]}</span></div></td><td className="num">{d[2]}</td><td className="num">{d[3]}</td><td><Badge tone={d[4].startsWith('Expires') ? 'warning' : 'success'}>{d[4]}</Badge></td></tr>
          ))}</tbody></table></div>
      )}
      {add && <AddDocument onClose={() => setAdd(false)} onDone={(row) => { h.put('docs:halima', [row, ...(h.get<string[][]>('docs:halima') ?? [])]); setAdd(false); h.toast(`${row[0]} added to Halima’s file. It is logged under your name.`) }} />}
    </section>
  )
}

function AddDocument({ onClose, onDone }: { onClose: () => void; onDone: (row: string[]) => void }) {
  const [name, setName] = useState('')
  const [file, setFile] = useState<string>()
  const [size, setSize] = useState(0)
  const [expires, setExpires] = useState('')
  const [tried, setTried] = useState(false)
  const kb = Math.max(1, Math.round(size / 1024)), kind = (file?.split('.').pop() ?? '').toUpperCase()
  return (
    <Sheet title="Upload a document" onClose={onClose}>
      <Field label="Document name" required value={name} onChange={setName} maxLength={60} placeholder="Professional certificate" error={tried && !name.trim() ? 'Enter the document name.' : undefined} />
      <DateField label="Expiry date" value={expires} onChange={setExpires} help="Leave empty if it does not expire" />
      <Upload label="File" required hint="PDF, JPG or PNG" file={file} onFile={(n, s) => { setFile(n); setSize(s ?? 0) }} />
      {tried && !file && <p className="small field-error" role="alert">Choose a file.</p>}
      <div className="stack gsm">
        <Btn block onClick={() => { setTried(true); if (name.trim() && file) onDone([name.trim(), `${kind} · ${kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`}`, '07/12/2026', expires || '—', 'On file']) }}>Add to file</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

function History() {
  const h = useHr()
  const mobile = useIsMobile()
  const [kind, setKind] = useState('all')
  const d = h.dec('bank-halima')
  const m = mdState(d)
  const bankApproved = !d ? 'Waiting for HR, then MD' : d.status !== 'approved' ? (d.status === 'rejected' ? 'Not approved by Funke Adeyemi' : 'Returned by Funke Adeyemi') : m === 'waiting' ? 'Funke Adeyemi · waiting for MD' : m === 'rejected' ? 'Not approved by Adebayo Okafor' : 'Funke Adeyemi, Adebayo Okafor'
  const rows = [...recordHistory(h.s, 'halima'), ...HALIMA_HISTORY].map((r) => (r.kind === 'bank' ? { ...r, approved: bankApproved } : r)).filter((r) => kind === 'all' || r.kind === kind)
  return (
    <div className="stack glg">
      <div className="row gsm wrap-row">
        <div className="grow"><FilterChip label="All changes" value={kind} onChange={setKind} options={[{ value: 'all', label: 'All changes' }, { value: 'job', label: 'Job' }, { value: 'pay', label: 'Pay' }, { value: 'bank', label: 'Bank and IDs' }, { value: 'personal', label: 'Personal' }]} /></div>
        <Btn v="secondary" size="sm" icon={<DownloadSimpleIcon />} onClick={() => download('staff-history')}>Export</Btn>
      </div>
      {mobile ? (
        <div className="list long">{rows.map((r, n) => <div key={n} className="lrow"><span className="t"><span className="n">{r.what} · <span className="num">{r.when}</span></span><span className="s num">{r.change === 'Hidden · Show' ? 'Hidden' : r.change}</span><span className="s">By {r.by}{r.how ? ` (${r.how})` : ''} · approved by {r.approved}</span></span></div>)}</div>
      ) : (
        <div className="table-card"><table className="table"><colgroup><col style={{ width: '11%' }} /><col style={{ width: '13%' }} /><col style={{ width: '32%' }} /><col style={{ width: '17%' }} /><col /></colgroup>
          <thead><tr><th>When</th><th>Description</th><th>Change</th><th>Done by</th><th>Approved by</th></tr></thead>
          <tbody>{rows.map((r, n) => (
            <tr key={n}><td className="num">{r.when}</td><td>{r.what}</td><td className="num">{r.change === 'Hidden · Show' ? <ShowValue masked="Hidden" value="₦300,000.00 → ₦310,000.00" what="her monthly gross change" /> : r.change}</td>
              <td><div className="stack"><span>{r.by}</span>{r.how && <span className="small c2">{r.how}</span>}</div></td><td>{r.approved}</td></tr>
          ))}</tbody></table></div>
      )}
      <p className="small c2">Every change is kept with the old and new value and cannot be edited or deleted. Hidden values (pay, bank, IDs) follow the same “Show with a reason” rule as everywhere else.</p>
    </div>
  )
}

/* ---------------- Add staff (H2 · 13 – 14) ---------------- */
const BELLO = { first: 'Bello', last: 'Sule', phone: '+234 809 552 3318', email: 'bellosule@yahoo.com', dob: '12/05/1990', state: 'Oyo', position: 'Driver', dept: 'Operations', branch: 'Kano', manager: 'Bala Usman', grade: 'Grade 3 · Step 2', start: '01/12/2026', probation: '6' }
const BLANK = { first: '', last: '', phone: '+234 ', email: '', dob: '', state: '', position: '', dept: '', branch: '', manager: '', grade: '', start: '', probation: '6' }
const DEPTS = ['Operations', 'Sales', 'Finance', 'Human resources', 'Administration', 'Management']
export function AddStaff() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const bello = !h.get('staff:bello')
  // The designed example (Bello Sule) fills the form the first time. After that it opens empty.
  const [f, setF] = useState(bello ? BELLO : BLANK)
  const [tried, setTried] = useState(false)
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const phoneOk = /^\+234\d{10}$/.test(f.phone.replace(/\s/g, ''))
  const mailOk = !f.email.trim() || /^\S+@\S+\.\S+$/.test(f.email.trim())
  const born = parseDate(f.dob)
  const old = !!born && born <= new Date(2008, 11, 21)
  const err = (k: keyof typeof f, msg: string) => (tried && !f[k].trim() ? msg : undefined)
  const isBello = bello && `${f.first} ${f.last}`.trim().toLowerCase() === 'bello sule'
  const staffId = isBello ? 'MCG-0265' : nextStaffId(h.s.flags)
  const first = f.first.trim() || 'They'
  const save = () => {
    setTried(true)
    if (Object.entries(f).some(([k, v]) => k !== 'email' && !v.trim()) || !phoneOk || !mailOk || !old) return
    const id = isBello ? 'bello' : `n${staffId.slice(4)}`
    const rec: AddedStaff = { id, staffId, first: f.first.trim(), last: f.last.trim(), phone: f.phone.trim(), email: f.email.trim(), dob: f.dob, state: f.state, position: f.position.trim(), dept: f.dept, branch: f.branch, manager: f.manager, grade: f.grade, start: f.start, probation: f.probation, at: stampOn(CONTRACT_TODAY), t: Date.now() }
    h.put(`staff:${id}`, rec)
    h.toast({ text: `${rec.first} ${rec.last} added as ${staffId}. The invite has gone out by SMS.`, action: { label: 'Open profile', onClick: () => nav(`/hr/staff/${id}`) } })
    nav(`/hr/staff?tab=new&added=${id}`)
  }
  const end = (n: number) => (f.start ? ` · ends ${addMonths(f.start, n)}` : '')
  const buttons = <><Btn v="secondary" onClick={() => nav('/hr/staff')}>Cancel</Btn><Btn onClick={save}>Save and send invite</Btn></>
  return (
    <Page title="Add staff" back="/hr/staff" backLabel="Staff" width="form" sub="For someone joining without going through Recruitment. Onboarding and payroll checks start as soon as you save."
      bar={<div className={mobile ? 'row gsm ap-bar' : 'row gsm'}>{buttons}</div>}>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">About them</h2>
        <div className="form-grid">
          <Field label="First name" required value={f.first} onChange={set('first')} error={err('first', 'Enter their first name.')} />
          <Field label="Last name" required value={f.last} onChange={set('last')} error={err('last', 'Enter their last name.')} />
          <Field label="Phone" required value={f.phone} onChange={set('phone')} inputMode="tel" help="They get their invite here" error={tried && !phoneOk ? 'Enter +234 and the 10 digits after it.' : undefined} />
          <Field label="Personal email" optional value={f.email} onChange={set('email')} type="email" error={tried && !mailOk ? 'Enter an email like name@example.com.' : undefined} />
          <DateField label="Date of birth" required dob value={f.dob} onChange={set('dob')} error={err('dob', 'Select their date of birth.') ?? (tried && !old ? 'They must be 18 or older.' : undefined)} />
          <Select label="State of origin" required value={f.state} onChange={set('state')} options={STATE_OPTIONS} error={err('state', 'Select a state.')} />
        </div>
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Job</h2>
        <div className="form-grid">
          <Field label="Position" required value={f.position} onChange={set('position')} error={err('position', 'Enter their position.')} />
          <Select label="Line manager" required value={f.manager} onChange={set('manager')} options={['Bala Usman', 'Ngozi Eze', 'Chidi Nwosu', 'Funke Adeyemi', 'Adebayo Okafor'].map((x) => ({ value: x, label: x }))} error={err('manager', 'Select a line manager.')} />
          <Select label="Department" required value={f.dept} onChange={set('dept')} options={DEPTS.map((x) => ({ value: x, label: x }))} error={err('dept', 'Select a department.')} />
          <Select label="Branch" required value={f.branch} onChange={set('branch')} options={['Lagos HQ', 'Kano'].map((x) => ({ value: x, label: x }))} error={err('branch', 'Select a branch.')} />
          <Select label="Grade" required value={f.grade} onChange={set('grade')} help="Pay comes from the grade" options={Object.entries(GRADE_STEPS).flatMap(([g, st]) => st.map((_, i) => ({ value: `${g} · Step ${i + 1}`, label: `${g} · Step ${i + 1}` })))} error={err('grade', 'Select a grade.')} />
          <DateField label="Start date" required value={f.start} onChange={set('start')} error={err('start', 'Select their start date.')} />
          <Select label="Probation" required value={f.probation} onChange={set('probation')} options={[{ value: '6', label: `6 months${end(6)}` }, { value: '3', label: `3 months${end(3)}` }, { value: 'none', label: 'No probation' }]} />
        </div>
      </section>
      <Alert tone="info" title="When you save">
        <ul className="bullets">
          <li>Staff ID {staffId} is given</li><li>{first} {f.first.trim() ? 'gets' : 'get'} an invite by SMS to activate their account</li>
          <li>Onboarding checklist starts: BVN, NIN, bank, pension, tax ID, guarantors</li><li>A contract is made for you to send or record as signed</li><li>They cannot be paid until the contract is signed and the payroll checks pass</li>
        </ul>
      </Alert>
    </Page>
  )
}

/* ---------------- Org chart (H2 · 24) ---------------- */
export function OrgChart() {
  const nav = useNavigate()
  const node = (name: string, role: string, id: string, top?: boolean) => {
    const initials = name.replace(' (you)', '').split(' ').map((x) => x[0]).join('')
    const inner = <><Avatar initials={initials} size="sm" /><span className="stack" style={{ minWidth: 0 }}><span className="label ellipsis">{name}</span><span className="small c2 ellipsis">{role}</span></span></>
    return id ? <button key={name} className={cx('org-node', top && 'top')} onClick={() => nav(`/hr/staff/${id}`)}>{inner}</button> : <div key={name} className="org-node">{inner}</div>
  }
  return (
    <Page title="Org chart" back="/hr/staff" backLabel="Staff" sub="207 staff · Lagos HQ and Kano (Bompai Road)">
      <div className="org">
        <div className="org-top">{node(ORG.md[0], ORG.md[1], ORG.md[2], true)}</div>
        <div className="org-depts">
          {ORG.depts.map((d) => (
            <section key={d.name} className="org-dept stack gsm">
              <h2 className="label c2 num">{d.name}</h2>
              {d.people.map(([n, r, id]) => node(n, r, id))}
            </section>
          ))}
        </div>
      </div>
      <p className="small c2">Plus 28 in administration and drivers, who report to the MD’s office. Open anyone to see their profile.</p>
    </Page>
  )
}

/* ---------------- Import from a spreadsheet (H2 · 25 – 27) ---------------- */
export function ImportStaff() {
  const h = useHr()
  const nav = useNavigate()
  const [file, setFile] = useState<string | undefined>('Contract drivers December 2026.xlsx')
  const steps: [string, string][] = [['1. Download the template', 'Excel · one row per person · required columns marked'], ['2. Fill it in', 'Staff ID, names, job, grade, bank, pension and tax IDs, opening leave'], ['3. Upload it', 'We check every row before anything is saved']]
  return (
    <Page title="Import from a spreadsheet" back="/hr/staff" backLabel="Staff" width="form" sub="Add many staff at once: records, pay and opening leave balances.">
      <div className="list card flush">{steps.map(([t, s]) => <div key={t} className="lrow"><span className="t"><span className="n">{t}</span><span className="s">{s}</span></span></div>)}</div>
      <Upload label="Spreadsheet" required hint="Excel (.xlsx) · up to 500 rows" file={file} onFile={setFile} />
      <div className="row gsm">
        <Btn disabled={!file} onClick={() => nav('/hr/staff/import/check')}>Check the file</Btn>
        <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('import-template')}>Download the template</Btn>
      </div>
    </Page>
  )
}

export function ImportCheck() {
  const h = useHr()
  const nav = useNavigate()
  const go = () => { h.put('import:drivers', true); nav('/hr/staff/import/done', { replace: true }) }
  return (
    <Page title="Check before importing" back="/hr/staff/import" backLabel="Import" width="form" sub="Contract drivers December 2026.xlsx · 12 rows">
      <ul className="check-list" role="list">
        <li className="check-result ok"><CheckCircleIcon weight="fill" aria-label="Ready" /><span className="stack g2xs"><span className="label">10 rows are ready</span><span className="small c2">Names, IDs, bank name checks and pension details match</span></span></li>
        <li className="check-result warn"><WarningCircleIcon aria-label="Requires review" /><span className="stack g2xs"><span className="label">1 row has no tax ID</span><span className="small c2">Musa Garba · he can be added and payroll is notified to follow up</span></span></li>
        <li className="check-result bad"><XCircleIcon weight="fill" aria-label="Left out" /><span className="stack g2xs"><span className="label">1 bank account is already used by another staff member</span><span className="small c2 num">Sani Abdullahi · ••••3318 · this row is left out until it is corrected</span></span></li>
      </ul>
      <div className="row gsm">
        <Btn onClick={go}>Import 11 people</Btn>
        <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('import-fix')}>Download rows to correct</Btn>
      </div>
    </Page>
  )
}

export function ImportDone() {
  const h = useHr()
  return (
    <Page title="Import" back="/hr/staff" backLabel="Staff" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="11 people added">They are in the staff list and get an invite to WorkMerate HR. 1 row was left out.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Added', '11 contract drivers · Operations, Lagos HQ'], ['Left out', 'Sani Abdullahi · bank account already used'], ['Follow up', 'Musa Garba’s tax ID · payroll notified'], ['Imported by', <span className="num">Funke Adeyemi (HR) · 07/12/2026, 14:20</span>]]} />
      <div className="stack gsm">
        <Btn block to="/hr/staff">Back to Staff</Btn>
        <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('import-fix')}>Download rows to correct</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Account requests (S2 · 10 – 13) ---------------- */
type AccTab = 'waiting' | 'approved' | 'declined' | 'invited'
interface AccDecision { status: 'approved' | 'declined'; text?: string; at: string }
export function AccountRequests() {
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as AccTab) || 'waiting'
  const [decline, setDecline] = useState<(typeof ACC_WAITING)[number] | null>(null)
  const decOf = (id: string) => h.get<AccDecision>(`acc:${id}`)
  const waiting = ACC_WAITING.filter((a) => !decOf(a.id))
  const invited = [...addedStaff(h.s.flags).filter((a) => a.id !== 'bello').reverse().map((a) => { const r = addedRow(a); return [r.initials, r.name, `${r.title} · ${r.branch}`, `Invited ${a.at.slice(0, 10)}`] }), ...ACC_INVITED]
  const newlyApproved = ACC_WAITING.filter((a) => decOf(a.id)?.status === 'approved')
  const newlyDeclined = ACC_WAITING.filter((a) => decOf(a.id)?.status === 'declined')
  const approve = (a: (typeof ACC_WAITING)[number]) => {
    h.put(`acc:${a.id}`, { status: 'approved', at: '03/12/2026' })
    if (a.id === 'hauwa') h.decide(HAUWA_ITEM, 'approved')
    h.toast(`${a.name} can now sign in. She has been notified by email and SMS.`.replace('She has', a.id === 'emeka' ? 'He has' : 'She has'))
  }
  const doDecline = (t: string) => {
    if (!decline) return
    h.put(`acc:${decline.id}`, { status: 'declined', text: t, at: '03/12/2026' })
    if (decline.id === 'hauwa') h.decide(HAUWA_ITEM, 'rejected', t)
    h.toast(`${decline.name}’s account was declined. ${decline.name.split(' ')[0]} receives an email with your reason.`)
    setDecline(null)
  }
  const tabs = <RouteTabs value={tab} base="/hr/staff/accounts" tabs={[{ value: 'waiting', label: 'Waiting', count: waiting.length }, { value: 'approved', label: 'Approved' }, { value: 'declined', label: 'Declined' }, { value: 'invited', label: 'Invited, not started', count: invited.length }]} />
  const sub = 'People who activated their invite and are awaiting your action. Check the details match before you approve.'
  let body: ReactNode
  if (loading) body = <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'waiting') {
    body = waiting.length === 0 ? <div className="card"><Empty icon={<UserCheckIcon />} title="No pending requests">New account requests show here when someone activates their invite.</Empty></div> : mobile ? (
      <div className="list">{waiting.map((a) => (
        <div key={a.id} className="lrow stack gsm acc-row">
          <Who initials={a.initials} name={a.name} sub={a.email} /><span><Badge tone={a.ok ? 'success' : 'warning'}>{a.check}</Badge></span>
          <span className="small c2 num">{a.job} · {a.where} · {a.at}</span>
          <div className="row gsm"><Btn v="secondary" size="sm" disabled={!h.s.online} onClick={() => setDecline(a)}>Decline</Btn><Btn size="sm" disabled={!h.s.online} onClick={() => approve(a)}>Approve</Btn></div>
        </div>
      ))}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '26%' }} /><col style={{ width: '20%' }} /><col style={{ width: '20%' }} /><col style={{ width: '16%' }} /><col /></colgroup>
          <thead><tr><th>Person</th><th>Job</th><th>Identity checks</th><th>Submitted</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{waiting.map((a) => (
            <tr key={a.id}>
              <td><Who initials={a.initials} name={a.name} sub={a.email} /></td>
              <td><div className="stack"><span>{a.job}</span><span className="small c2">{a.where}</span></div></td>
              <td><Badge tone={a.ok ? 'success' : 'warning'}>{a.check}</Badge></td>
              <td className="num">{a.at}</td>
              <td><div className="row gsm" style={{ justifyContent: 'flex-end' }}><Btn v="secondary" size="sm" disabled={!h.s.online} onClick={() => setDecline(a)}>Decline</Btn><Btn size="sm" disabled={!h.s.online} onClick={() => approve(a)}>Approve</Btn></div></td>
            </tr>
          ))}</tbody>
        </table>
        <TableFoot left={`${waiting.length} waiting`} />
      </div>
    )
  } else if (tab === 'approved' || tab === 'declined') {
    const approved = tab === 'approved'
    const rows: string[][] = approved
      ? [...newlyApproved.map((a) => [a.initials, a.name, `${a.job} · ${a.where.split(' · ')[1]}`, a.staffId, 'Phone code, date of birth', 'Approved 03/12/2026']), ...ACC_APPROVED.map((r) => [...r.slice(0, 4), 'Phone code, date of birth', r[4]])]
      : [...newlyDeclined.map((a) => [a.initials, a.name, `${a.job} · ${a.where.split(' · ')[1]}`, a.staffId, decOf(a.id)?.text ?? '', 'Declined 03/12/2026']), ...ACC_DECLINED]
    body = mobile ? (
      <div className="list">{rows.map((r) => <div key={r[1]} className="lrow"><Avatar initials={r[0]} size="sm" /><span className="t"><span className="n">{r[1]}</span><span className="s num">{r[2]} · {r[3]} · {r[5]}</span><span className="s">{r[4]}</span></span><Badge tone={approved ? 'success' : 'error'}>{approved ? 'Active' : 'Declined'}</Badge></div>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '28%' }} /><col style={{ width: '12%' }} /><col style={{ width: '26%' }} /><col style={{ width: '20%' }} /><col /></colgroup>
          <thead><tr><th>Person</th><th>Staff ID</th><th>Identity checks</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r[1]}><td><Who initials={r[0]} name={r[1]} sub={r[2]} /></td><td className="num">{r[3]}</td><td>{r[4]}</td>
              <td><div className="stack"><span className="num">{r[5]}</span>{!approved && <span className="small c2">Reason on file</span>}</div></td>
              <td><Badge tone={approved ? 'success' : 'error'}>{approved ? 'Active' : 'Declined'}</Badge></td></tr>
          ))}</tbody>
        </table>
      </div>
    )
  } else {
    body = (
      <div className="list card flush">{invited.map((r) => (
        <div key={r[1]} className="lrow"><Avatar initials={r[0]} size="sm" /><span className="t"><span className="n">{r[1]}</span><span className="s num">{r[2]} · {r[3]}</span></span>
          <Btn v="secondary" size="sm" onClick={() => h.toast(`Invite sent to ${r[1]} again by SMS and email.`)}>Resend</Btn></div>
      ))}</div>
    )
  }
  return (
    <Page title="Account requests" back="/hr/staff" backLabel="Staff" sub={sub}>
      {tabs}
      {body}
      <Alert tone="info" icon={<InfoIcon />}>Approving gives the person access based on their job. Payroll, HR and admin roles also need a client super admin’s approval.</Alert>
      {decline && (
        <ReasonSheet title={`Decline ${decline.name}’s account?`} label={`Reason (${decline.name.split(' ')[0]} will see this)`} button="Decline account" danger
          value={decline.id === 'kemi' ? ACC_DECLINE_REASON : ''}
          text={`${decline.name.split(' ')[0]} will not be able to sign in. ${decline.id === 'emeka' ? 'He' : 'She'} will get an email with your reason and can be invited again later.`}
          onClose={() => setDecline(null)} onDone={doDecline} />
      )}
    </Page>
  )
}
const HAUWA_ITEM = { id: 'acc-hauwa', at: '03/12/2026, 10:30' } as unknown as HrItem

