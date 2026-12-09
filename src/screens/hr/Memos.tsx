// HR manager · Memos (Figma "Role · HR manager · 7"): Inbox and Sent (H16 · 06, 07), write an HR memo (H16 · 08, 09),
// memo sent (H16 · 10) and who has read it (H16 · 11). HR keeps Inbox and Sent (unlike heads of department).
// Ngozi Eze confirms memo MCG/HR/2026/0170 from her own Memos; on her own, HR sees it confirmed ~20 s after sending.
import { useEffect, useReducer, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, FileTextIcon, MagnifyingGlassIcon, NotePencilIcon, PaperPlaneTiltIcon, UsersThreeIcon, HourglassMediumIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, DateFilterChip, Details, Empty, Field, FilterChip, Kpi, Select, Skeleton, inDateFilter, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { OLD_HOD_MEMOS } from '../../data/hod'
import { RouteTabs, Who } from './parts'
import { mdState, useHr, type HrDecision } from './state'

const P = '/hr/memos'
const NGOZI = 'hod:ngozi.eze@mcgeorgeconsulting.com:memoConfirmed'
const CONFIRM_AFTER = 20000
export const MEMO_0170 = {
  subject: 'Appraisal outcomes 2026: Sales',
  body: 'HR has balanced the 2026 ratings across departments. Your team’s results go to the MD for approval and are shared with each person on 12/01/2027. Please don’t discuss individual ratings with your team before then. You can see their ratings under Performance.',
}
const DATE_OPTS = [
  { value: 'any', label: 'Any time', sub: 'All memos' },
  { value: '7d', label: 'Last 7 days', sub: 'Since 27/11/2026' },
  { value: 'month', label: 'This month', sub: 'December 2026' },
]
const PRESETS: Record<string, (d: Date) => boolean> = {
  '7d': (d) => d >= new Date(2026, 10, 27),
  month: (d) => d.getMonth() === 11 && d.getFullYear() === 2026,
}

/** Ngozi's confirmation: from her own Memos (shared room), or ~20 s after HR sends it when nobody is signed in as Ngozi. */
function useNgozi() {
  const h = useHr()
  const [, tick] = useReducer((x: number) => x + 1, 0)
  const sent = h.get<{ at: number }>('memo:0170')
  const real = h.s.flags[NGOZI] as string | undefined
  const due = sent ? sent.at + CONFIRM_AFTER : 0
  useEffect(() => { if (!real && due > Date.now()) { const t = setTimeout(tick, due - Date.now() + 50); return () => clearTimeout(t) } }, [real, due])
  return real ? { confirmed: true, at: `${real}, 09:12` } : sent && Date.now() >= due ? { confirmed: true, at: '04/12/2026, 09:12' } : { confirmed: false, at: '' }
}

const inboxStatus = (d: HrDecision | undefined): [string, string] => {
  if (!d) return ['Waiting for you', 'warning']
  const m = mdState(d)
  if (d.status === 'rejected') return ['Rejected', 'error']
  if (d.status === 'returned') return ['Sent back', 'warning']
  if (m === 'waiting') return ['With the MD', 'info']
  if (m === 'rejected') return ['MD didn’t approve', 'error']
  return ['Approved', 'success']
}

type Tab = 'inbox' | 'sent' | 'archived'
export function HrMemos() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [sp] = useSearchParams()
  const tab = (sp.get('tab') as Tab) || 'inbox'
  const ngozi = useNgozi()
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('any')
  const [date, setDate] = useState('any')
  const [status, setStatus] = useState('all')
  const inbox = [
    { id: 'memo-087', title: 'Temporary staff for December', meta: 'MCG/OPS/2026/087 · through you', initials: 'ZI', from: 'Zainab Ibrahim', role: 'Customer service supervisor', date: '03/12/2026', to: '/hr/approvals/memo-087', st: inboxStatus(h.dec('memo-087')) },
    { id: 'req-029', title: 'Requisition: Sales officer, Kano', meta: 'MCG/SAL/2026/029 · requisition', initials: 'NE', from: 'Ngozi Eze', role: 'Head of Sales', date: '04/12/2026', to: '/hr/approvals/req-029', st: inboxStatus(h.dec('req-029')) },
    { id: 'christmas', title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'MCG/ADM/2026/044 · circular', initials: 'AO', from: 'Adebayo Okafor', role: 'Managing Director', date: '25/11/2026', to: `${P}/christmas`, st: ['Confirmed', 'success'] as [string, string] },
    { id: 'tf-fatima', title: 'Transfer: Fatima Bako to Lagos HQ', meta: 'MCG/HRM/2026/437 · transfer', initials: 'BU', from: 'Bala Usman', role: 'Head of Operations', date: '04/12/2026', to: '/hr/approvals/tf-fatima', st: inboxStatus(h.dec('tf-fatima')) },
  ]
  const sent = [
    { id: '0170', title: MEMO_0170.subject, meta: 'MCG/HR/2026/0170 · for information', initials: 'NE', from: 'Ngozi Eze', role: 'Head of Sales', date: '02/12/2026', to: `${P}/0170`, st: (ngozi.confirmed ? ['1 of 1 confirmed', 'success'] : ['0 of 1 confirmed', 'warning']) as [string, string] },
    { id: '0158', title: 'Overtime policy 2026', meta: 'MCG/HR/2026/0158 · circular', initials: 'AS', from: 'All staff', role: '205 people', date: '19/11/2026', to: '/hr/relations?tab=circulars', st: ['205 of 205 confirmed', 'success'] as [string, string] },
  ]
  const waitingN = inbox.filter((m) => m.st[0] === 'Waiting for you').length
  const list = tab === 'inbox' ? inbox : tab === 'sent' ? sent : []
  const rows = list
    .filter((m) => !q.trim() || `${m.title} ${m.meta} ${m.from}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => from === 'any' || m.from === from)
    .filter((m) => inDateFilter(m.date, date, PRESETS))
    .filter((m) => status === 'all' || (status === 'waiting' ? m.st[0] === 'Waiting for you' : m.st[1] === 'success'))
  const tabs = <RouteTabs value={tab} base={P} tabs={[{ value: 'inbox', label: 'Inbox', count: waitingN }, { value: 'sent', label: 'Sent' }, { value: 'archived', label: 'Archived' }]} />
  const filters = tab !== 'archived' && (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search memos" aria-label="Search memos" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="From" value={from} onChange={setFrom} options={[{ value: 'any', label: 'Anyone', sub: 'All senders' }, ...list.map((m) => ({ value: m.from, label: m.from, sub: m.role }))]} />
      <DateFilterChip label="Date" value={date} onChange={setDate} options={DATE_OPTS} />
      <FilterChip label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All' }, { value: 'waiting', label: 'Waiting for you' }, { value: 'done', label: 'Confirmed or approved' }]} />
    </div>
  )
  const action = <Btn icon={<NotePencilIcon />} onClick={() => nav(`${P}/new`)}>Write an HR memo</Btn>
  const empty = tab === 'archived'
    ? <Empty icon={<FileTextIcon />} title="Nothing archived">Memos you archive are kept here, and stay in each person’s file.</Empty>
    : <Empty icon={<FileTextIcon />} title="No memos match">Try another word or clear the filters.</Empty>
  let body
  if (loading) body = <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  else if (rows.length === 0) body = <div className="card">{empty}</div>
  else if (mobile) body = <div className="list">{rows.map((m) => <button key={m.id} className="lrow" onClick={() => nav(m.to)}><span className="t"><span className="n">{m.title}</span><span className="s num">{m.from} · {m.date.slice(0, 5)}</span></span><Badge tone={m.st[1]}>{m.st[0]}</Badge></button>)}</div>
  else body = (
    <div className="table-card">
      <table className="table">
        <colgroup><col style={{ width: '38%' }} /><col style={{ width: '26%' }} /><col style={{ width: '14%' }} /><col /></colgroup>
        <thead><tr><th>Subject</th><th>{tab === 'sent' ? 'To' : 'From'}</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>{rows.map((m) => (
          <tr key={m.id} className="click" tabIndex={0} onClick={() => nav(m.to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(m.to) }}>
            <td><div className="stack"><span>{m.title}</span><span className="small c2 num">{m.meta}</span></div></td>
            <td><Who initials={m.initials} name={m.from} sub={m.role} /></td>
            <td className="num">{m.date}</td><td><Badge tone={m.st[1]}>{m.st[0]}</Badge></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
  return (
    <Page title="Memos" tab noHeading={mobile} sub="Memos sent to you or through you, and the HR memos you send." actions={!mobile ? action : undefined}>
      {tabs}
      {filters}
      {body}
      {mobile && action}
    </Page>
  )
}

/** The MD's Christmas closure circular, already confirmed. */
export function HrMemoRead() {
  return (
    <Page title="Memo" back={P} backLabel="Memos" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="success">Confirmed on 26/11/2026</Badge>
        <h1 className="h2">Christmas closure: 24/12/2026 to 01/01/2027</h1>
        <p className="small c2 num">From Adebayo Okafor (Managing Director) · 25/11/2026 · memo MCG/ADM/2026/044 · circular</p>
      </div>
      <div className="doc"><p className="body num">{OLD_HOD_MEMOS['christmas-closure'].body}</p></div>
      <Btn block v="secondary" to={P}>Back to Memos</Btn>
    </Page>
  )
}

/* ---------------- Write an HR memo (H16 · 08, 09, 10) ---------------- */
export function WriteMemo() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [subject, setSubject] = useState(MEMO_0170.subject)
  const [body, setBody] = useState(MEMO_0170.body)
  const [type, setType] = useState('confirm')
  const [by, setBy] = useState('11/12/2026')
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!subject.trim() || !body.trim() || (type === 'confirm' && !by)) return
    h.put('memo:0170', { at: Date.now(), subject: subject.trim(), by: type === 'confirm' ? by : '' })
    nav(`${P}/new/sent`, { replace: true })
  }
  const btns = (
    <div className={mobile ? 'stack gsm' : 'row gsm'}>
      <Btn block={mobile} icon={<PaperPlaneTiltIcon />} disabled={!h.s.online} onClick={send}>Send memo</Btn>
      <Btn block={mobile} v="secondary" onClick={() => h.toast('Draft saved. Only you can see it.')}>Save draft</Btn>
    </div>
  )
  return (
    <Page title="Write an HR memo" back={P} backLabel="Memos" width="form">
      <div className="hr-profile-grid">
        <section className="card pad-xl stack gmd">
          <div className="form-grid">
            <Select label="To" required value="ngozi" onChange={() => undefined} options={[{ value: 'ngozi', label: 'Ngozi Eze · Head of Sales' }]} />
            <Select label="Type" required value={type} onChange={setType} options={[{ value: 'confirm', label: 'Ask them to confirm', sub: 'They tick that they’ve read it' }, { value: 'info', label: 'For information only', sub: 'No confirmation asked' }]} />
          </div>
          <Field label="Subject" required value={subject} onChange={setSubject} error={tried && !subject.trim() ? 'Enter a subject.' : undefined} />
          <Field label="Message" required multiline value={body} onChange={setBody} maxLength={500} count error={tried && !body.trim() ? 'Write the message.' : undefined} />
          {type === 'confirm' && <DateField label="Confirm by" required value={by} onChange={setBy} error={tried && !by ? 'Choose a date.' : undefined} />}
          {btns}
        </section>
        <section className="card pad-xl stack gmd">
          <h2 className="h3">When you send</h2>
          <Details className="hr-kv" rows={[['Number', 'MCG/HR/2026/0170 (on sending)'], ['Signed as', 'Funke Adeyemi, HR manager'], ['Ngozi is told', 'App and email'], ['Filed in', 'HR › Memos, and Ngozi’s file › Memos']]} />
        </section>
      </div>
    </Page>
  )
}

export function MemoSent() {
  const h = useHr()
  const m = h.get<{ at: number; subject: string; by: string }>('memo:0170')
  if (!m) return <Navigate to={`${P}/new`} replace />
  return (
    <Page title="HR memo" back={P} backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Memo sent to Ngozi Eze">
        {m.by ? `She has it in her Memos and by email, and is asked to confirm she’s read it by ${m.by}.` : 'She has it in her Memos and by email.'}
      </ResultHead>
      <Details variant="stacked-boxed" rows={[['Memo', <span className="num">MCG/HR/2026/0170 · {m.subject}</span>], ['Sent', <span className="num">02/12/2026, 10:15</span>], ...(m.by ? [['Confirm by', <span className="num">{m.by}</span>] as [string, ReactNode]] : [])]} />
      <div className="stack gsm">
        <Btn block to={P}>Back to Memos</Btn>
        <Btn block v="secondary" to={`${P}/0170`}>See who has read it</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Who has read it (H16 · 11) ---------------- */
export function MemoReads() {
  const { id = '' } = useParams()
  const mobile = useIsMobile()
  const ngozi = useNgozi()
  if (id !== '0170') return <Navigate to={`${P}?tab=sent`} replace />
  const n = ngozi.confirmed ? 1 : 0
  return (
    <Page title={MEMO_0170.subject} back={`${P}?tab=sent`} backLabel="Memos you sent">
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid'}>
        <Kpi label="Sent to" value={<span className="num">1</span>} icon={<UsersThreeIcon />} />
        <Kpi label="Confirmed" value={<span className="num">{n} · {n * 100}%</span>} icon={<CheckCircleIcon />} />
        <Kpi label="Not yet" value={<span className="num">{1 - n}</span>} icon={<HourglassMediumIcon />} />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">{ngozi.confirmed ? 'Read and confirmed' : 'Not confirmed yet'}</h2>
        <div className="list">
          <div className="lrow">
            <Avatar initials="NE" size="sm" />
            <span className="t"><span className="n">Ngozi Eze</span><span className="s num">{ngozi.confirmed ? `Head of Sales · opened 03/12, 08:40 · confirmed ${ngozi.at}` : 'Head of Sales · not confirmed yet'}</span></span>
            <Badge tone={ngozi.confirmed ? 'success' : 'warning'}>{ngozi.confirmed ? 'Confirmed' : 'Not yet'}</Badge>
          </div>
        </div>
      </section>
      <Alert tone="info">Confirming means she has read it, not that she agrees. She can ask HR a question from the memo.</Alert>
    </Page>
  )
}
