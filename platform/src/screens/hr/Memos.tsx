// HR manager · Memos (Figma "Role · HR manager · 7"): Inbox and Sent (H16 · 06, 07), write an HR memo (H16 · 08, 09),
// memo sent (H16 · 10) and who has read it (H16 · 11). HR keeps Inbox and Sent (unlike heads of department).
// Ngozi Eze confirms memo MCG/HR/2026/0170 from her own Memos; on her own, HR sees it confirmed ~20 s after sending.
import { useEffect, useReducer, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BellIcon, ChatTextIcon, CheckCircleIcon, FileTextIcon, MagnifyingGlassIcon, NotePencilIcon, PaperPlaneTiltIcon, TrashIcon, UsersThreeIcon, HourglassMediumIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, DateFilterChip, Details, Empty, Field, FilterChip, Kpi, Select, Sheet, Skeleton, TextLink, Upload, inDateFilter, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead, nowTime } from '../common'
import { OLD_HOD_MEMOS } from '../../data/hod'
import { PEOPLE, type PersonaId } from '../../data/people'
import { HR_TODAY, MEMO_TO, STEP_WORD, audienceLabel, countOf, draftsOf, hrDoc, hrDocs, nameOf, nextNumber, peopleOf, questionOf, readOn, type HrDoc, type HrDraft } from '../../data/memos'
import { useMemo087 } from '../memos/Memo087'
import { RouteTabs, Who } from './parts'
import { mdState, useHr, type HrDecision } from './state'
import { download } from '../../docs'

const P = '/hr/memos'
const NGOZI = 'hod:ngozi.eze@mcgeorgeconsulting.com:memoConfirmed'
const CONFIRM_AFTER = 20000
export const MEMO_0170 = {
  subject: 'Appraisal outcomes 2026: Sales',
  body: 'HR has balanced the 2026 ratings across departments. Your team’s results go to the MD for approval and are shared with each person on 12/01/2027. Please do not discuss individual ratings with your team before then. You can see their ratings under Performance.',
}
const DATE_OPTS = [
  { value: 'any', label: 'At any time', sub: 'All memos' },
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
  if (!d) return ['Awaiting your action', 'warning']
  const m = mdState(d)
  if (d.status === 'rejected') return ['Rejected', 'error']
  if (d.status === 'returned') return ['Returned', 'warning']
  if (m === 'waiting') return ['With the MD', 'info']
  if (m === 'rejected') return ['MD did not approve', 'error']
  return ['Approved', 'success']
}

/** "2 of 64 confirmed", or that no confirmation was asked. */
export function readState(f: Parameters<typeof hrDocs>[0], d: HrDoc): [string, string] {
  if (!d.by) return ['Sent', '']
  const n = peopleOf(d.to).filter((p) => readOn(f, d.n, p)).length
  const all = countOf(d.to)
  return [`${n} of ${all} confirmed`, n === all ? 'success' : 'warning']
}

type Tab = 'inbox' | 'sent' | 'drafts' | 'archived'
export function HrMemos() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [sp] = useSearchParams()
  const tab = (sp.get('tab') as Tab) || 'inbox'
  const ngozi = useNgozi()
  const m087 = useMemo087()
  const drafts = draftsOf(h.s.flags)
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('any')
  const [date, setDate] = useState('any')
  const [status, setStatus] = useState('all')
  const inbox = [
    { id: 'memo-087', title: 'Temporary staff for December', meta: 'MCG/OPS/2026/087 · through you', initials: 'ZI', from: 'Zainab Ibrahim', role: 'Customer service supervisor', date: '03/12/2026', ...(m087.step === 'funke' ? { to: '/hr/approvals/memo-087', st: ['Awaiting your action', 'warning'] as [string, string] } : { to: `${P}/087`, st: m087.asked ? ['Add your minute', 'warning'] as [string, string] : STEP_WORD[m087.step] }) },
    { id: 'req-029', title: 'Requisition: Sales officer, Kano', meta: 'MCG/SAL/2026/029 · requisition', initials: 'NE', from: 'Ngozi Eze', role: 'Head of Sales', date: '04/12/2026', to: '/hr/approvals/req-029', st: inboxStatus(h.dec('req-029')) },
    { id: 'christmas', title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'MCG/ADM/2026/044 · circular', initials: 'AO', from: 'Adebayo Okafor', role: 'Managing Director', date: '25/11/2026', to: `${P}/christmas`, st: ['Confirmed', 'success'] as [string, string] },
    { id: 'tf-fatima', title: 'Transfer: Fatima Bako to Lagos HQ', meta: 'MCG/HRM/2026/437 · transfer', initials: 'BU', from: 'Bala Usman', role: 'Head of Operations', date: '04/12/2026', to: '/hr/approvals/tf-fatima', st: inboxStatus(h.dec('tf-fatima')) },
  ]
  const sent = [
    ...hrDocs(h.s.flags).map((d) => ({ id: d.n, title: d.subject, meta: `${d.ref} · ${d.kind === 'circular' ? 'circular' : d.by ? 'please confirm' : 'for information'}`, initials: d.to === 'all' ? 'AS' : d.to === 'kano' ? 'KB' : PEOPLE[d.to].initials, from: audienceLabel(d.to), role: d.to === 'all' || d.to === 'kano' ? `${countOf(d.to)} people` : PEOPLE[d.to].title, date: d.date, to: `${P}/${d.n}`, st: readState(h.s.flags, d) })),
    { id: '0170', title: MEMO_0170.subject, meta: 'MCG/HR/2026/0170 · for information', initials: 'NE', from: 'Ngozi Eze', role: 'Head of Sales', date: '02/12/2026', to: `${P}/0170`, st: (ngozi.confirmed ? ['1 of 1 confirmed', 'success'] : ['0 of 1 confirmed', 'warning']) as [string, string] },
    { id: '0158', title: 'Overtime policy 2026', meta: 'MCG/HR/2026/0158 · circular', initials: 'AS', from: 'All staff', role: '205 people', date: '19/11/2026', to: '/hr/relations?tab=circulars', st: ['205 of 205 confirmed', 'success'] as [string, string] },
  ]
  const waitingN = inbox.filter((m) => m.st[0] === 'Awaiting your action').length
  const list = tab === 'inbox' ? inbox : tab === 'sent' ? sent : []
  const rows = list
    .filter((m) => !q.trim() || `${m.title} ${m.meta} ${m.from}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => from === 'any' || m.from === from)
    .filter((m) => inDateFilter(m.date, date, PRESETS))
    .filter((m) => status === 'all' || (status === 'waiting' ? m.st[0] === 'Awaiting your action' : m.st[1] === 'success'))
  const tabs = <RouteTabs value={tab} base={P} tabs={[{ value: 'inbox', label: 'Inbox', count: waitingN }, { value: 'sent', label: 'Sent' }, { value: 'drafts', label: 'Drafts', count: drafts.length || undefined }, { value: 'archived', label: 'Archived' }]} />
  const filters = (tab === 'inbox' || tab === 'sent') && (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search memos" aria-label="Search memos" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="From" value={from} onChange={setFrom} options={[{ value: 'any', label: 'Anyone', sub: 'All senders' }, ...list.map((m) => ({ value: m.from, label: m.from, sub: m.role }))]} />
      <DateFilterChip label="Date" value={date} onChange={setDate} options={DATE_OPTS} />
      <FilterChip label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All' }, { value: 'waiting', label: 'Awaiting your action' }, { value: 'done', label: 'Confirmed or approved' }]} />
    </div>
  )
  const action = <Btn icon={<NotePencilIcon />} onClick={() => nav(`${P}/new`)}>New internal memo</Btn>
  const empty = tab === 'archived'
    ? <Empty icon={<FileTextIcon />} title="Nothing archived">Memos you archive are kept here, and stay in each person’s file.</Empty>
    : <Empty icon={<FileTextIcon />} title="No memos match">Try another search term or clear the filters.</Empty>
  let body
  if (loading) body = <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'drafts') body = <Drafts />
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
    <Page title="Internal Memos" tab noHeading={mobile} sub="Memos sent to you or through you, and the HR memos you send." actions={!mobile ? action : undefined}>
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
    <Page title="Internal Memo" back={P} backLabel="Memos" width="narrow" noHeading>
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

/** Memos and circulars HR started and hasn't sent (stand-in: Figma has "Save draft" but no page for drafts). */
function Drafts() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [del, setDel] = useState<HrDraft | null>(null)
  const list = draftsOf(h.s.flags)
  if (!list.length) return <div className="card"><Empty icon={<FileTextIcon />} title="No drafts">Memos and circulars you save before sending are kept here.</Empty></div>
  const open = (d: HrDraft) => nav(d.kind === 'memo' ? `${P}/new?draft=${d.id}` : `/hr/relations/circular/new?draft=${d.id}`)
  return (
    <>
      <div className="list">
        {list.map((d) => (
          <div key={d.id} className="lrow">
            <span className="t"><span className="n ellipsis">{d.subject || 'No subject yet'}</span><span className="s num">{d.kind === 'memo' ? 'HR memo' : 'Circular'} · to {audienceLabel(d.to)} · saved {d.saved}</span></span>
            <button className="icon-btn" aria-label={`Delete the draft ${d.subject}`} onClick={() => setDel(d)}><TrashIcon /></button>
            <Btn v="secondary" size={mobile ? 'md' : 'sm'} onClick={() => open(d)}>Continue</Btn>
          </div>
        ))}
      </div>
      {del && (
        <Sheet title="Delete this draft?" onClose={() => setDel(null)}>
          <p className="body c2 wrap-any">“{del.subject || 'No subject yet'}” has not been sent to anyone.</p>
          <div className="stack gsm">
            <Btn block v="danger" onClick={() => { h.put('drafts', list.filter((x) => x.id !== del.id)); setDel(null); h.toast('Draft deleted.') }}>Delete draft</Btn>
            <Btn block v="tertiary" onClick={() => setDel(null)}>Keep it</Btn>
          </div>
        </Sheet>
      )}
    </>
  )
}

/** Saves a draft (or updates the one that is open) and says so. */
export function useDrafts() {
  const h = useHr()
  const [sp, setSp] = useSearchParams()
  const id = sp.get('draft')
  const list = draftsOf(h.s.flags)
  return {
    draft: list.find((d) => d.id === id),
    save: (d: Omit<HrDraft, 'id' | 'saved'>) => {
      const key = id && list.some((x) => x.id === id) ? id : `d${Date.now()}`
      h.put('drafts', [{ ...d, id: key, saved: `${HR_TODAY}, ${nowTime()}` }, ...list.filter((x) => x.id !== key)])
      if (key !== id) setSp({ draft: key }, { replace: true })
      h.toast('Draft saved. It is in Memos › Drafts.')
    },
    done: () => { if (id) h.put('drafts', list.filter((x) => x.id !== id)) },
  }
}

/* ---------------- Write an HR memo (H16 · 08, 09, 10) ---------------- */
export function WriteMemo() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const { draft, save, done } = useDrafts()
  // The first memo opens filled in as in Figma. Once it has been sent, a new memo starts empty.
  const story = !draft && !h.get('memo:0170')
  const [to, setTo] = useState<PersonaId>((draft?.to as PersonaId) ?? 'ngozi')
  const [subject, setSubject] = useState(draft?.subject ?? (story ? MEMO_0170.subject : ''))
  const [body, setBody] = useState(draft?.body ?? (story ? MEMO_0170.body : ''))
  const [type, setType] = useState<string>(draft?.type ?? 'confirm')
  const [by, setBy] = useState(draft?.by ?? '11/12/2026')
  const [file, setFile] = useState<string | undefined>(draft?.file)
  const [tried, setTried] = useState(false)
  const unchanged = to === 'ngozi' && subject.trim() === MEMO_0170.subject && body.trim() === MEMO_0170.body && !file && !h.get('memo:0170')
  const n = unchanged ? '0170' : nextNumber(h.s.flags)
  const first = PEOPLE[to].first
  const send = () => {
    setTried(true)
    if (!subject.trim() || !body.trim() || (type === 'confirm' && !by)) return
    const due = type === 'confirm' ? by : ''
    if (unchanged) h.put('memo:0170', { at: Date.now(), subject: subject.trim(), by: due })
    else h.put(`memo:${n}`, { n, ref: `MCG/HR/2026/${n}`, kind: 'memo', to, subject: subject.trim(), body: body.trim(), by: due, file, at: Date.now(), date: HR_TODAY, time: nowTime() } satisfies HrDoc)
    done()
    nav(`${P}/new/sent?n=${n}`, { replace: true })
  }
  const btns = (
    <div className={mobile ? 'stack gsm' : 'row gsm'}>
      <Btn block={mobile} icon={<PaperPlaneTiltIcon />} disabled={!h.s.online} onClick={send}>Send memo</Btn>
      <Btn block={mobile} v="secondary" onClick={() => save({ kind: 'memo', to, subject: subject.trim(), body: body.trim(), type: type as 'confirm' | 'info', by, file })}>Save draft</Btn>
    </div>
  )
  return (
    <Page title="New internal memo" back={P} backLabel="Memos">
      <div className="hr-profile-grid">
        <section className="card pad-xl stack gmd">
          <div className="form-grid">
            <Select label="To" required value={to} onChange={(v) => setTo(v as PersonaId)} options={MEMO_TO.map((p) => ({ value: p, label: `${nameOf(p)} · ${PEOPLE[p].title}` }))} />
            <Select label="Type" required value={type} onChange={setType} options={[{ value: 'confirm', label: 'Ask them to confirm', sub: 'They confirm that they have read it' }, { value: 'info', label: 'For information only', sub: 'No confirmation requested' }]} />
          </div>
          <Field label="Subject" required value={subject} onChange={setSubject} maxLength={120} error={tried && !subject.trim() ? 'Enter a subject.' : undefined} />
          <Field label="Message" required multiline value={body} onChange={setBody} maxLength={500} count error={tried && !body.trim() ? 'Enter the message.' : undefined} />
          {type === 'confirm' && <DateField label="Confirm by" required value={by} onChange={setBy} error={tried && !by ? 'Choose a date.' : undefined} />}
          <Upload label="Attachment (optional)" hint="PDF, Word, Excel or a photo" file={file} onFile={(name) => setFile(name)} />
          {btns}
        </section>
        <section className="card pad-xl stack gmd">
          <h2 className="h3">When you send</h2>
          <Details className="hr-kv" rows={[['Number', `MCG/HR/2026/${n} (on sending)`], ['Signed as', 'Funke Adeyemi, HR manager'], [`${first} is notified`, 'App and email'], ['Filed in', `HR › Memos, and ${first}’s file › Memos`]]} />
        </section>
      </div>
    </Page>
  )
}

export function MemoSent() {
  const h = useHr()
  const [sp] = useSearchParams()
  const n = sp.get('n') ?? '0170'
  const story = h.get<{ at: number; subject: string; by: string }>('memo:0170')
  const d = hrDoc(h.s.flags, n)
  const m = d ?? (n === '0170' && story ? { ...story, ref: 'MCG/HR/2026/0170', to: 'ngozi' as const, date: '02/12/2026', time: '10:15' } : undefined)
  if (!m) return <Navigate to={`${P}/new`} replace />
  const who = audienceLabel(m.to)
  return (
    <Page title="Internal Memo" back={P} backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`Memo sent to ${who}`}>
        {n === '0170' ? (m.by ? `She has it in her Memos and by email, and is asked to confirm she has read it by ${m.by}.` : 'She has it in her Memos and by email.')
          : m.by ? `${who} has it in Memos and by email, and is asked to confirm it has been read by ${m.by}.` : `${who} has it in Memos and by email.`}
      </ResultHead>
      <Details variant="stacked-boxed" rows={[['Memo', <span className="num wrap-any">{m.ref} · {m.subject}</span>], ['Sent', <span className="num">{m.date}, {m.time}</span>], m.by ? ['Confirm by', <span className="num">{m.by}</span>] : false, d?.file ? ['Attachment', <span className="wrap-any">{d.file}</span>] : false]} />
      <div className="stack gsm">
        <Btn block to={P}>Back to Memos</Btn>
        <Btn block v="secondary" to={`${P}/${n}`}>View who has read it</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Questions people ask about a memo ---------------- */
function Questions({ n, people }: { n: string; people: PersonaId[] }) {
  const h = useHr()
  const [open, setOpen] = useState<PersonaId | null>(null)
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const list = people.map((p) => [p, questionOf(h.s.flags, n, p)] as const).filter(([, q]) => q)
  if (!list.length) return null
  const q = open ? questionOf(h.s.flags, n, open) : undefined
  const reply = () => {
    setTried(true)
    if (!text.trim() || !open || !q) return
    h.setFlag(`memoq:${n}:${open}`, { ...q, reply: text.trim(), repliedAt: `${HR_TODAY}, ${nowTime()}` })
    h.toast(`Reply sent to ${nameOf(open)}.`)
    setOpen(null); setText(''); setTried(false)
  }
  return (
    <section className="stack gsm">
      <h2 className="label c2">Questions · {list.length}</h2>
      {list.map(([p, x]) => (
        <Alert key={p} tone={x!.reply ? 'success' : 'warning'} icon={<ChatTextIcon />} title={x!.reply ? `You replied to ${nameOf(p)}` : `${nameOf(p)} asked a question`}
          action={x!.reply ? undefined : <Btn v="secondary" size="sm" onClick={() => setOpen(p)}>Reply</Btn>}>
          <span className="stack g2xs wrap-any"><span>“{x!.q}”</span>{x!.reply && <span>Your reply: {x!.reply}</span>}<span className="small num">{x!.reply ? `Replied ${x!.repliedAt}` : `Sent ${x!.sent}`}</span></span>
        </Alert>
      ))}
      {open && q && (
        <Sheet title={`Reply to ${PEOPLE[open].first}`} onClose={() => setOpen(null)}>
          <p className="body c2 wrap-any">“{q.q}”</p>
          <Field label="Your reply" multiline required value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter your reply.' : undefined} />
          <div className="stack gsm"><Btn block onClick={reply}>Send reply</Btn><Btn block v="tertiary" onClick={() => setOpen(null)}>Cancel</Btn></div>
        </Sheet>
      )}
    </section>
  )
}

/* ---------------- Who has read it (H16 · 11) ---------------- */
export function MemoReads() {
  const { id = '' } = useParams()
  const h = useHr()
  const mobile = useIsMobile()
  const ngozi = useNgozi()
  const d = hrDoc(h.s.flags, id)
  if (d) return <DocReads d={d} />
  if (id !== '0170') return <Navigate to={`${P}?tab=sent`} replace />
  const n = ngozi.confirmed ? 1 : 0
  return (
    <Page title={MEMO_0170.subject} back={`${P}?tab=sent`} backLabel="Memos you sent">
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid'}>
        <Kpi label="Sent to" value={<span className="num">1</span>} icon={<UsersThreeIcon />} />
        <Kpi label="Confirmed" value={<span className="num">{n} · {n * 100}%</span>} icon={<CheckCircleIcon />} />
        <Kpi label="Not yet" value={<span className="num">{1 - n}</span>} icon={<HourglassMediumIcon />} />
      </div>
      <Questions n="0170" people={['ngozi']} />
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

/** The same page for a memo or circular written in the prototype, with the real confirmations. */
function DocReads({ d }: { d: HrDoc }) {
  const h = useHr()
  const mobile = useIsMobile()
  const f = h.s.flags
  const people = peopleOf(d.to)
  const all = countOf(d.to)
  const n = people.filter((p) => readOn(f, d.n, p)).length
  const circular = d.kind === 'circular'
  const back = circular ? '/hr/relations?tab=circulars' : `${P}?tab=sent`
  const left = all - n
  const remind = () => { h.put(`memo:${d.n}`, { ...d, reminded: `${HR_TODAY}, ${nowTime()}` }); h.toast(left === 1 ? `Reminder sent to ${nameOf(people.find((p) => !readOn(f, d.n, p)) ?? people[0])}.` : `Reminder sent to the ${left} who have not confirmed.`) }
  const btn = d.by && left > 0 ? <Btn v="secondary" icon={<BellIcon />} disabled={!h.s.online} onClick={remind}>{left === 1 ? 'Send a reminder' : `Remind the ${left}`}</Btn> : undefined
  return (
    <Page title={d.subject} back={back} backLabel={circular ? 'Circulars' : 'Memos you sent'} sub={`${d.ref} · sent ${d.date}, ${d.time} to ${circular ? `${all} staff` : audienceLabel(d.to)}${d.by ? ` · confirm by ${d.by}` : ' · for information'}`} actions={!mobile ? btn : undefined}>
      {d.by && (
        <div className={mobile ? 'kpi-grid two' : 'kpi-grid'}>
          <Kpi label="Sent to" value={<span className="num">{all}</span>} icon={<UsersThreeIcon />} />
          <Kpi label="Confirmed" value={<span className="num">{n} · {Math.round((n / all) * 100)}%</span>} icon={<CheckCircleIcon />} />
          <Kpi label="Not yet" value={<span className="num">{left}</span>} icon={<HourglassMediumIcon />} />
        </div>
      )}
      <Questions n={d.n} people={people} />
      <section className="card pad-xl stack gmd">
        <h2 className="h3">{circular ? 'The circular' : 'The memo'}</h2>
        <p className="body wrap-any pre-line">{d.body}</p>
        {d.file && <div className="file-row"><FileTextIcon /><span className="grow ellipsis body">{d.file}</span><TextLink onClick={() => download('attachment', `${d.n}|${d.file}`)}>Download</TextLink></div>}
      </section>
      <section className="stack gsm">
        <h2 className="label c2">{d.by ? 'Who has confirmed' : 'Sent to'}</h2>
        <div className="list">
          {people.map((p) => {
            const on = readOn(f, d.n, p)
            return (
              <div key={p} className="lrow">
                <Avatar initials={PEOPLE[p].initials} size="sm" />
                <span className="t"><span className="n">{nameOf(p)}</span><span className="s num">{PEOPLE[p].title}{on ? ` · confirmed ${on}` : d.by ? ' · not confirmed yet' : ''}</span></span>
                {d.by && <Badge tone={on ? 'success' : 'warning'}>{on ? 'Confirmed' : 'Not yet'}</Badge>}
              </div>
            )
          })}
          {all > people.length && <div className="lrow"><Avatar initials="+" size="sm" /><span className="t"><span className="n num">{all - people.length} more staff</span><span className="s">{d.by ? 'Not confirmed yet' : 'In the app and by email'}</span></span>{d.by && <Badge tone="warning">Not yet</Badge>}</div>}
        </div>
      </section>
      {d.by && <Alert tone="info">Confirming means the person has read it, not that they agree. They can ask HR a question from the {circular ? 'circular' : 'memo'}.</Alert>}
      {mobile && btn}
    </Page>
  )
}
