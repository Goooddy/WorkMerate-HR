// Head of department · Memos (D1 · 04 computer, D1 · 11 phone, filters D1 · 15 – 17) and
// Read and confirm an HR memo (D1 · 80, D1 · 81). Tabs Inbox, Sent, Archived (Goodness, 08/12): HR memos only, no New memo or Drafts.
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArchiveIcon, CheckCircleIcon, FileTextIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Avatar, Badge, Btn, Check, DateFilterChip, Empty, Field, FilterChip, Row, Sheet, Skeleton, Tabs, inDateFilter, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { HOD_MEMOS, OLD_HOD_MEMOS, POSITIONS } from '../../data/hod'
import { useHod } from './state'

const TODAY = new Date(2026, 11, 4)
const DATE_OPTS = [
  { value: 'any', label: 'Any time', sub: 'All memos' },
  { value: '7d', label: 'Last 7 days', sub: 'Since 27/11/2026' },
  { value: 'month', label: 'This month', sub: 'December 2026' },
  { value: '3m', label: 'Last 3 months', sub: 'Since 04/09/2026' },
]
const PRESETS: Record<string, (d: Date) => boolean> = {
  '7d': (d) => d >= new Date(2026, 10, 27) && d <= TODAY,
  month: (d) => d.getMonth() === 11 && d.getFullYear() === 2026,
  '3m': (d) => d >= new Date(2026, 8, 4),
}

function useHodMemos() {
  const h = useHod()
  const confirmed = h.get<string>('memoConfirmed')
  const archived = h.get<string[]>('memoArchived') ?? []
  // A requisition she sends becomes a memo under Sent (D3 · 04: "sent … as MCG/SAL/2026/032").
  const st = h.stateOf('requisition')
  const req = h.sent('requisition')?.data as { position?: string } | undefined
  const p = POSITIONS.find((x) => x.value === req?.position)
  const mine = st !== 'none' && p ? [{
    id: 'req-new', title: `Requisition: 1 ${p.label.split(' · ')[0].toLowerCase()}, ${p.branch}`, meta: 'MCG/SAL/2026/032 · you sent this',
    from: st === 'waiting' ? 'Funke Adeyemi' : 'Adebayo Okafor', role: st === 'waiting' ? 'HR manager' : 'Managing Director', initials: st === 'waiting' ? 'FA' : 'AO', date: '04/12/2026',
    status: st === 'waiting' ? 'With HR' : st === 'approved' ? 'Approved' : st === 'rejected' ? 'Rejected' : 'Sent back', tone: st === 'waiting' ? 'info' : st === 'approved' ? 'success' : st === 'rejected' ? 'error' : 'warning', kind: 'yours', act: false,
  }] : []
  return [...mine, ...HOD_MEMOS].map((m) => ({ ...(m.act && confirmed ? { ...m, act: false, status: 'Confirmed', tone: 'success' } : m), archived: archived.includes(m.id) }))
}

export function HodMemos() {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const all = useHodMemos()
  const actN = all.filter((m) => m.act).length
  const [tab, setTab] = useState<'inbox' | 'sent' | 'archived'>('inbox')
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('any')
  const [date, setDate] = useState('any')
  const [status, setStatus] = useState('all')
  const rows = all
    .filter((m) => (tab === 'archived' ? m.archived : !m.archived && (tab === 'sent' ? m.kind === 'yours' : m.kind !== 'yours')))
    .filter((m) => !q.trim() || `${m.title} ${m.meta} ${m.from}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => from === 'any' || (from === 'yours' ? m.kind === 'yours' : m.from === from && m.kind !== 'yours'))
    .filter((m) => inDateFilter(m.date, date, PRESETS))
    .filter((m) => status === 'all' || (status === 'waiting' ? m.act : status === 'confirm' ? m.status === 'Read and confirm' : status === 'approved' ? m.status === 'Approved' : status === 'rejected' ? /Rejected|Sent back/.test(m.status) : true))
  const n = (k: (m: (typeof all)[number]) => boolean) => { const c = all.filter(k).length; return c === 0 ? 'None' : `${c} memo${c === 1 ? '' : 's'}` }
  const tabs = (
    <Tabs value={tab} onChange={setTab} tabs={[
      { value: 'inbox', label: <span className="row gsm">Inbox{actN > 0 && <span className="count-pill num">{actN}</span>}</span> },
      { value: 'sent', label: 'Sent' },
      { value: 'archived', label: 'Archived' },
    ]} />
  )
  const filters = (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search memos" aria-label="Search memos" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="From" value={from} onChange={setFrom} options={[
        { value: 'any', label: 'Anyone', sub: 'All senders' }, { value: 'Funke Adeyemi', label: 'Funke Adeyemi', sub: 'HR manager' },
        { value: 'Adebayo Okafor', label: 'Adebayo Okafor', sub: 'Managing Director' }, { value: 'Chidi Nwosu', label: 'Chidi Nwosu', sub: 'Finance manager' },
        { value: 'yours', label: 'Your requests', sub: 'Memos your requisitions and transfers created' }]} />
      <DateFilterChip label="Date" value={date} onChange={setDate} options={DATE_OPTS} />
      <FilterChip label="Status" value={status} onChange={setStatus} options={[
        { value: 'all', label: 'All', sub: n(() => true) }, { value: 'waiting', label: 'Waiting on you', sub: n((m) => !!m.act) },
        { value: 'confirm', label: 'Read and confirm', sub: n((m) => m.status === 'Read and confirm') }, { value: 'approved', label: 'Approved', sub: n((m) => m.status === 'Approved') },
        { value: 'rejected', label: 'Rejected or sent back', sub: 'None' }]} />
    </div>
  )
  const clear = !q.trim() && from === 'any' && date === 'any' && status === 'all'
  const empty = clear && tab === 'archived'
    ? <Empty icon={<ArchiveIcon />} title="Nothing archived">Archive a memo you’ve dealt with to move it out of your Inbox. You can still find it here.</Empty>
    : clear && tab === 'sent'
    ? <Empty icon={<FileTextIcon />} title="No memos from your requests">Requisitions and transfers you send create a memo. They show here.</Empty>
    : clear
    ? <Empty icon={<CheckCircleIcon />} title="Your Inbox is empty">New HR memos show here.</Empty>
    : <Empty icon={<FileTextIcon />} title="No memos match">Try another word or clear the filters.</Empty>
  const to = (id: string) => `/hod/memos/${id}`
  if (mobile) {
    return (
      <Page title="Memos" tab noHeading>
        {tabs}
        {filters}
        {loading ? <Skeleton lines={4} /> : rows.length === 0 ? <div className="card">{empty}</div> : (
          <div className="list">{rows.map((m) => <Row key={m.id} title={m.title} sub={<span className="num">{m.from} · {m.date.slice(0, 5)}</span>} end={<Badge tone={m.tone}>{m.status}</Badge>} to={to(m.id)} />)}</div>
        )}
      </Page>
    )
  }
  return (
    <Page title="Memos" sub="HR memos sent to you or through you, and the memos your requests created.">
      {tabs}
      {filters}
      {loading ? <Skeleton lines={4} kind="table" /> : rows.length === 0 ? <div className="card">{empty}</div> : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '41%' }} /><col style={{ width: '25%' }} /><col style={{ width: '13.5%' }} /><col /></colgroup>
            <thead><tr><th>Subject</th><th>From</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="click" tabIndex={0} onClick={() => nav(to(m.id))} onKeyDown={(e) => { if (e.key === 'Enter') nav(to(m.id)) }}>
                  <td><div className="stack"><span className="body">{m.title}</span><span className="small c2 num">{m.meta}</span></div></td>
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

const APPRAISAL_BODY = 'HR has balanced the 2026 ratings across departments. Your team’s results go to the MD for approval and are shared with each person on 12/01/2027. Please don’t discuss individual ratings with your team before then. You can see their ratings under Performance.'

export function HodMemo() {
  const { id = '' } = useParams()
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const m = useHodMemos().find((x) => x.id === id)
  const [ok, setOk] = useState(false)
  const [ask, setAsk] = useState(false)
  const [question, setQuestion] = useState('')
  const [tried, setTried] = useState(false)
  if (!m) return <Navigate to="/hod/memos" replace />
  const confirmed = h.get<string>('memoConfirmed')
  const isHr = id === 'appraisal-outcomes'
  if (id === 'req-new') return <Navigate to="/hod/hiring/outcome" replace />
  const body = isHr ? APPRAISAL_BODY : OLD_HOD_MEMOS[id]?.body
  const confirm = () => {
    h.put('memoConfirmed', '04/12/2026')
    h.toast('Confirmed. Funke Adeyemi (HR) can see you’ve read it.')
    nav('/hod/memos', { replace: true })
  }
  const actions = isHr && !confirmed && (
    <div className="stack gsm">
      <Btn block={mobile} disabled={!ok} onClick={confirm}>Confirm</Btn>
      <Btn block={mobile} v="secondary" onClick={() => setAsk(true)}>Ask HR a question</Btn>
    </div>
  )
  return (
    <Page title={isHr ? 'HR memo' : 'Memo'} back="/hod/memos" backLabel="Memos" width="narrow" noHeading>
      <div className="stack gsm">
        {isHr ? <Badge tone={confirmed ? 'success' : 'warning'}>{confirmed ? `Confirmed on ${confirmed}` : 'Please confirm by 11/12/2026'}</Badge> : <Badge tone={m.tone}>{m.status}</Badge>}
        <h1 className="h2">{m.title}</h1>
        <p className="small c2 num">From {m.from} ({m.role}) · {m.date} · memo {m.meta}</p>
      </div>
      <div className="doc"><p className="body">{body}</p></div>
      {isHr && !confirmed && (
        <>
          <Check checked={ok} onChange={setOk} sub="Confirming means you’ve read it, not that you agree. If something worries you, ask HR first. You can confirm after.">
            I confirm that I have read and understood this memo from Funke Adeyemi (HR).
          </Check>
          {actions}
        </>
      )}
      {(!isHr || confirmed) && (
        <div className="stack gsm">
          <Btn block v="secondary" to="/hod/memos">Back to Memos</Btn>
          {!m.archived
            ? <Btn block v="tertiary" icon={<ArchiveIcon />} onClick={() => { const a = h.get<string[]>('memoArchived') ?? []; h.put('memoArchived', [...a, id]); h.toast({ text: 'Memo archived. Find it under Archived.', undo: () => h.put('memoArchived', a) }); nav('/hod/memos') }}>Archive</Btn>
            : <Btn block v="tertiary" icon={<ArchiveIcon />} onClick={() => { h.put('memoArchived', (h.get<string[]>('memoArchived') ?? []).filter((x) => x !== id)); h.toast('Memo moved back to your Inbox.'); nav('/hod/memos') }}>Move to Inbox</Btn>}
        </div>
      )}
      {ask && (
        <Sheet title="Ask HR a question" onClose={() => setAsk(false)}>
          <p className="body c2">Your question goes to Funke Adeyemi (HR) about “{m.title}”. You can still confirm the memo afterwards.</p>
          <Field label="Your question" multiline required value={question} onChange={setQuestion} maxLength={500} count error={tried && !question.trim() ? 'Enter your question.' : undefined} />
          <div className="stack gsm">
            <Btn block onClick={() => { setTried(true); if (!question.trim()) return; setAsk(false); setQuestion(''); setTried(false); h.toast('Question sent to Funke Adeyemi (HR). Her reply comes to your notifications.') }}>Send question</Btn>
            <Btn block v="tertiary" onClick={() => setAsk(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}
