// HR manager · Employee relations (Figma "Role · HR manager · 6"): cases, grievances and circulars (H6 · 01, 06, 09),
// issue a query (H6 · 02, 12), Kunle's case from his reply to the outcome (H6 · 03 – 05, 13 – 17),
// his appeal to the MD (H6 · 18 – 20) and sending a circular (H6 · 07, 08, 10, 11).
import { useMemo, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ChatTextIcon, CheckCircleIcon, DownloadSimpleIcon, FileTextIcon, HourglassMediumIcon, MegaphoneIcon, PaperclipIcon,
  SignatureIcon, CalendarCheckIcon, BellIcon, XCircleIcon, QrCodeIcon, UsersThreeIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, Details, Field, Kpi, RadioCards, Select, Skeleton, Upload, useLoading, Check } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useMoreRows } from '../../components/useMoreRows'
import { ResultHead, nowTime } from '../common'
import { HR_APPEAL_ITEM } from '../../data/hr'
import {
  APPEAL, CASES, CIRCULARS, GRIEVANCES, HEARING, KUNLE_REPLY, NEW_CIRCULAR, NGOZI_MINUTE, NOT_CONFIRMED, PANEL_DECISIONS, QUERY, WARNING_LETTER,
} from '../../data/hrCases'
import { InfoCard, RouteTabs, TableFoot, Who, usePages } from './parts'
import { HEADS, headFor, personaOf, queriesOf, queryOf, replyOf, type StaffQuery } from '../../data/queries'
import { caseStep, queryRow, type StaffCaseState } from './Cases'
import { useDirectory } from './useDirectory'
import { mdState, useHr } from './state'
import { useCircQuestion } from './Questions'
import { readState, useDrafts } from './Memos'
import { HR_TODAY, audienceLabel, countOf, hrDocs, nextNumber, type HrDoc } from '../../data/memos'
import { review } from '../../docs'

const P = '/hr/relations'
const KUNLE = 'MCG-0149'
type Outcome = 'none' | 'warning' | 'final' | 'suspension' | 'demotion' | 'dismissal'
/** Kunle's case: replied (H6 · 03) → hearing booked (H6 · 16) → closed with an outcome (H6 · 05, 14, 17). */
interface CaseState { stage: 'replied' | 'hearing' | 'closed'; outcome?: Outcome | 'accepted' | 'nohearing'; when?: string; where?: string }
const useCase = () => useHr().get<CaseState>('case:kunle') ?? { stage: 'replied' as const }
/** Half hours in the working day, and a date with its weekday, as the memos write it. */
export const TIMES = Array.from({ length: 19 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).map((x) => ({ value: x, label: x }))
export const dayDate = (d: string) => { const [a, b, c] = d.split('/').map(Number); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(c, b - 1, a).getDay()]} ${d}` }
const HEARING_AT = { when: 'Wed 09/12/2026, 10:00', where: 'Board room, Lagos HQ' }
interface Circ { reminded?: boolean }

/* ---------------- The list (H6 · 01, 06, 09) ---------------- */
type Tab = 'cases' | 'grievances' | 'circulars'
export function RelationsPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as Tab) || 'cases'
  const c = useCase()
  const circ = h.get<Circ>('circ:kano')
  // H18 · 04 – 06 (Figma 17/12): Aminat's grievance waits for a reply, then her meeting on 08/12.
  const griev = GRIEVANCES.map((x) => x.from !== 'Aminat Yusuf' ? x : h.get('griev:aminat') ? { ...x, status: 'Meeting 08/12', tone: 'info' as const } : { ...x, status: 'To reply', tone: 'warning' as const })
  // H18 · 01 – 03: Halima's question about the Kano circular.
  const cq = useCircQuestion()
  const kunle = c.stage === 'replied' ? { next: 'Decide by 07/12', status: 'Replied', tone: 'warning' }
    : c.stage === 'hearing' ? { next: 'Hearing 09/12, 10:00', status: 'Hearing booked', tone: 'info' }
    : { next: '—', status: 'Closed', tone: 'neutral' }
  const cases = [...queriesOf(h.s.flags).map((x) => queryRow(x, !!replyOf(h.s.flags, x.id))), ...CASES].map((x) => x.id === 'kunle' ? { ...x, ...kunle } : { ...x, ...caseStep(x, h.get<StaffCaseState>(`case:${x.id}`)) })
  const open = cases.filter((x) => x.status !== 'Closed').length
  const actions = (
    <div className="row gsm wrap-row">
      <Btn v="secondary" icon={<MegaphoneIcon />} onClick={() => nav(`${P}/circular/new`)}>Send a circular</Btn>
      <Btn icon={<ChatTextIcon />} onClick={() => nav(`${P}/query`)}>Issue a query</Btn>
    </div>
  )
  const openCase = (id: string) => {
    nav(`${P}/${id}`)
  }
  const lists = useMoreRows()
  const circulars: string[][] = [...hrDocs(h.s.flags).filter((d) => d.kind === 'circular').map((d) => { const [t, tone] = readState(h.s.flags, d); return [d.subject, d.ref, `${audienceLabel(d.to)} · ${countOf(d.to)}`, d.date, d.by ? t.replace(' confirmed', '') : '—', d.by ? `${countOf(d.to) - Number(t.split(' ')[0])} not yet` : 'Sent', tone, `/hr/memos/${d.n}`] }), ...(circ ? [[NEW_CIRCULAR.title.replace(' from 04/01/2027', ''), 'MCG/ADM/2026/208', 'Kano branch · 89', '01/12/2026', '76 of 89', '13 not yet', 'warning', `${P}/circular/kano`]] : []), ...[...CIRCULARS, ...(lists?.CIRCULARS_BEFORE ?? [])].map((r) => [...r, ''])]
  let body: ReactNode
  if (loading) body = <Skeleton lines={3} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'cases') {
    body = mobile ? (
      <div className="list">{cases.map((r) => <button key={r.id} className="lrow" onClick={() => openCase(r.id)}><span className="t"><span className="n">{r.who} · {r.kind}</span><span className="s">{r.about}</span><span className="s num">{r.next}</span></span><Badge tone={r.tone}>{r.status}</Badge></button>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '26%' }} /><col style={{ width: '32%' }} /><col style={{ width: '22%' }} /><col /></colgroup>
          <thead><tr><th>Staff</th><th>About</th><th>Next step</th><th>Status</th></tr></thead>
          <tbody>{cases.map((r) => (
            <tr key={r.id} className="click" tabIndex={0} onClick={() => openCase(r.id)} onKeyDown={(e) => { if (e.key === 'Enter') openCase(r.id) }}>
              <td><Who initials={r.initials} name={r.who} sub={r.where} /></td>
              <td><div className="stack"><span>{r.kind}</span><span className="small c2">{r.about}</span></div></td>
              <td className="num">{r.next}</td><td><Badge tone={r.tone}>{r.status}</Badge></td>
            </tr>
          ))}</tbody>
        </table>
        <TableFoot left={`${open} open case${open === 1 ? '' : 's'}`} />
      </div>
    )
  } else if (tab === 'grievances') {
    body = (
      <>
        {mobile ? (
          <div className="list">{griev.map((r) => r.from === 'Aminat Yusuf' ? <button key={r.what} className="lrow" onClick={() => nav(`${P}/grievance/aminat`)}><span className="t"><span className="n">{r.from} · {r.what}</span><span className="s">{r.whatSub}</span><span className="s num">{r.sent} · {r.by[1]}</span></span><Badge tone={r.tone}>{r.status}</Badge></button> : <div key={r.what} className="lrow"><span className="t"><span className="n">{r.from} · {r.what}</span><span className="s">{r.whatSub}</span><span className="s num">{r.sent} · {r.by[1]}</span></span><Badge tone={r.tone}>{r.status}</Badge></div>)}</div>
        ) : (
          <div className="table-card">
            <table className="table">
              <colgroup><col style={{ width: '22%' }} /><col style={{ width: '28%' }} /><col style={{ width: '12%' }} /><col style={{ width: '22%' }} /><col /></colgroup>
              <thead><tr><th>From</th><th>Description</th><th>Sent</th><th>Handled by</th><th>Status</th></tr></thead>
              <tbody>{griev.map((r) => (
                <tr key={r.what} className={r.from === 'Aminat Yusuf' ? 'click' : undefined} tabIndex={r.from === 'Aminat Yusuf' ? 0 : undefined}
                  onClick={() => r.from === 'Aminat Yusuf' && nav(`${P}/grievance/aminat`)} onKeyDown={(e) => { if (e.key === 'Enter' && r.from === 'Aminat Yusuf') nav(`${P}/grievance/aminat`) }}>
                  <td>{r.from === 'Anonymous' ? <div className="stack"><span>{r.from}</span><span className="small c2 num">{r.fromSub}</span></div> : <Who initials="AY" name={r.from} sub={r.fromSub} />}</td>
                  <td><div className="stack"><span>{r.what}</span><span className="small c2">{r.whatSub}</span></div></td>
                  <td className="num">{r.sent}</td><td><Who initials={r.by[0]} name={r.by[1]} sub={r.by[2]} /></td><td><Badge tone={r.tone}>{r.status}</Badge></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        <Alert tone="info" title="Anonymous reports stay anonymous">HR sees that a report exists and who is handling it, but not what it says or who sent it. Only the people named in the whistleblowing policy can open it and reply through the report code.</Alert>
      </>
    )
  } else {
    const go = (r: string[]) => r[7] && nav(r[7])
    const question = (
      <Alert tone={cq.replied ? 'success' : 'warning'} icon={<ChatTextIcon />} title={cq.replied ? 'You replied to Halima Bello’s question' : 'Halima Bello asked a question about MCG/ADM/2026/208'}
        action={<Btn v="secondary" size="sm" onClick={() => nav(`${P}/circular/question`)}>{cq.replied ? 'View' : 'Reply'}</Btn>}>
        <span className="num">{cq.replied ? 'Sent 04/12/2026, 16:05 · Bala Usman copied' : `Sent ${cq.sent} · she has not confirmed the circular yet`}</span>
      </Alert>
    )
    body = mobile ? (
      <div className="list">{circulars.map((r) => r[7]
        ? <button key={r[1] + r[0]} className="lrow" onClick={() => go(r)}><span className="t"><span className="n">{r[0]}</span><span className="s num">{r[2]} · sent {r[3]} · {r[4]}</span></span><Badge tone={r[6]}>{r[5]}</Badge></button>
        : <div key={r[1] + r[0]} className="lrow"><span className="t"><span className="n">{r[0]}</span><span className="s num">{r[2]} · sent {r[3]} · {r[4]}</span></span><Badge tone={r[6]}>{r[5]}</Badge></div>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '34%' }} /><col style={{ width: '18%' }} /><col style={{ width: '14%' }} /><col style={{ width: '16%' }} /><col /></colgroup>
          <thead><tr><th>Circular</th><th>Sent to</th><th>Sent</th><th>Confirmed</th><th>Status</th></tr></thead>
          <tbody>{circulars.map((r) => (
            <tr key={r[1] + r[0]} className={r[7] ? 'click' : undefined} tabIndex={r[7] ? 0 : undefined} onClick={() => go(r)} onKeyDown={(e) => { if (e.key === 'Enter') go(r) }}>
              <td><div className="stack"><span>{r[0]}</span><span className="small c2 num">{r[1]}</span></div></td>
              <td className="num">{r[2]}</td><td className="num">{r[3]}</td><td className="num">{r[4]}</td><td><Badge tone={r[6]}>{r[5]}</Badge></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    )
    body = <>{question}{body}</>
  }
  return (
    <Page title="Employee relations" sub="Queries, disciplinary cases, grievances and circulars. Every step is a memo in the staff file." actions={!mobile ? actions : undefined}>
      <RouteTabs value={tab} base={P} tabs={[{ value: 'cases', label: 'Cases', count: open }, { value: 'grievances', label: 'Grievances and reports', count: 2 }, { value: 'circulars', label: 'Circulars', count: 12 + (circ ? 1 : 0) + hrDocs(h.s.flags).filter((d) => d.kind === 'circular').length }]} />
      {body}
      {mobile && actions}
    </Page>
  )
}

/* ---------------- Issue a query (H6 · 02, 12) ---------------- */
export function IssueQuery() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const dir = useDirectory()
  const [q] = useSearchParams()
  const d = h.get<Partial<Record<'staff' | 'subject' | 'what' | 'by' | 'byTime' | 'copy' | 'file', string>>>('query:draft')
  const [staff, setStaff] = useState(q.get('staff') ?? d?.staff ?? KUNLE)
  const own = staff === KUNLE
  const kept = !q.get('staff') || q.get('staff') === d?.staff
  const [subject, setSubject] = useState((kept ? d?.subject : undefined) ?? (own ? QUERY.subject : ''))
  const [what, setWhat] = useState((kept ? d?.what : undefined) ?? (own ? QUERY.body : ''))
  const [by, setBy] = useState((kept ? d?.by : undefined) ?? (own ? '04/12/2026' : '09/12/2026'))
  const [byTime, setByTime] = useState(d?.byTime ?? '17:00')
  const [copy, setCopy] = useState(kept ? d?.copy ?? '' : '')
  const [file, setFile] = useState(kept ? d?.file : undefined)
  const [tried, setTried] = useState(false)
  // Everyone HR can write to: not Funke herself, and not the two super admins she reports to.
  const people = dir ? dir.directory(h.s.flags).filter((p) => /^MCG/.test(p.staffId) && !['Funke Adeyemi', 'Adebayo Okafor', 'Olumide Bankole'].includes(p.name)) : []
  const person = people.find((p) => p.staffId === staff)
  const first = own ? 'Kunle' : person?.name.split(' ')[0]
  const head = own ? HEADS[0] : copy || (person ? headFor(person.name, person.dept) : '')
  const soon = !own && !!by && by.split('/').reverse().join('') < '20261209'
  const pick = (id: string) => {
    setStaff(id); setCopy(''); setTried(false)
    // The sample text is about Kunle's two days; anyone else starts with an empty form.
    if (id === KUNLE) { if (!subject.trim() && !what.trim()) { setSubject(QUERY.subject); setWhat(QUERY.body); setBy('04/12/2026') } } else if (own) { if (subject === QUERY.subject) setSubject(''); if (what === QUERY.body) setWhat(''); setBy('09/12/2026') }
  }
  const send = () => {
    setTried(true)
    if (!subject.trim() || !what.trim() || !by || soon || (!own && !person)) return
    h.put('query:draft', undefined)
    if (own) { h.put('query:subject', subject.trim()); h.put('query:by', `${dayDate(by)}, ${byTime}`); return nav(`${P}/query/sent`, { replace: true }) }
    const p = person!, list = queriesOf(h.s.flags), t = Date.now(), time = nowTime(), persona = personaOf(p.staffId), n = persona && nextNumber(h.s.flags)
    const ref = `MCG/HRM/2026/${451 + list.length}`, id = `q-${t.toString(36)}`, until = `${dayDate(by)}, ${byTime}`
    h.put('queries', [{ id, staffId: p.staffId, who: p.name, initials: p.initials, role: p.title, dept: p.dept, branch: p.branch, persona, memo: n, subject: subject.trim(), what: what.trim(), by: until, copy: head, file, ref, sent: `${HR_TODAY}, ${time}`, t } satisfies StaffQuery, ...list])
    if (persona && n) h.setFlag(`hr:memo:${n}`, { n, ref, kind: 'memo', to: persona, subject: subject.trim(), body: `${what.trim()}\n\nPlease reply in writing by ${until}.`, by, file, at: t, date: HR_TODAY, time, query: id } satisfies HrDoc)
    nav(`${P}/query/sent?case=${id}`, { replace: true })
  }
  const btns = (
    <div className={mobile ? 'stack gsm' : 'row gsm'}>
      <Btn v="secondary" block={mobile} onClick={() => { h.put('query:draft', { staff, subject, what, by, byTime, copy, file }); h.toast('Draft saved. Only you can see it.') }}>Save draft</Btn>
      <Btn block={mobile} icon={<ChatTextIcon />} disabled={!h.s.online} onClick={send}>Issue query</Btn>
    </div>
  )
  return (
    <Page title="Issue a query" back={P} backLabel="Employee relations" sub="The staff member replies in the app. The query and the reply are filed in their staff file.">
      <div className="hr-profile-grid">
        <section className="card pad-xl stack gmd">
          <Select label="Staff member" required value={staff} onChange={pick} error={tried && dir && !own && !person ? 'Select a staff member.' : undefined}
            options={dir ? people.map((p) => ({ value: p.staffId, label: `${p.name} · ${p.title} · ${p.branch}`, sub: p.staffId })) : [{ value: KUNLE, label: 'Kunle Adebisi · Sales officer · Lagos HQ' }]} />
          <Field label="Subject" required value={subject} onChange={setSubject} maxLength={120} error={tried && !subject.trim() ? 'Enter a subject.' : undefined} />
          <Field label="Description of the incident" required multiline value={what} onChange={setWhat} maxLength={2000} count error={tried && !what.trim() ? 'Describe what happened.' : undefined} />
          {own ? (
            <div className="stack g2xs">
              <span className="label">Evidence</span>
              <div className="row gsm file-row"><PaperclipIcon aria-hidden /><span className="stack" style={{ minWidth: 0 }}><span className="body ellipsis">Attendance 24–25 Nov 2026.pdf</span><span className="small c2">From Attendance · no clock-in either day</span></span></div>
            </div>
          ) : <Upload label="Evidence (optional)" hint="PDF, JPG or PNG · up to 10 MB" file={file} onFile={(f) => setFile(f)} />}
          <div className="form-grid">
            <DateField label="Reply by" required value={by} onChange={setBy} help="At least 48 hours, as your policy sets" error={tried && soon ? 'Choose 09/12/2026 or later.' : undefined} />
            <Select label="Time" required value={byTime} onChange={setByTime} options={TIMES} />
            <Select className="full" label="Copy to" required value={head} onChange={setCopy} options={(own ? [HEADS[0]] : HEADS.filter((x) => !person || !x.startsWith(person.name + ' ·'))).map((x) => ({ value: x, label: x }))} />
          </div>
          {btns}
        </section>
        <div className="stack glg">
          <InfoCard title={first ? `What ${first} receives` : 'What the staff member receives'} rows={[['Sent as', own ? 'Memo MCG/HRM/2026/402 (on sending)' : `Memo MCG/HRM/2026/${451 + queriesOf(h.s.flags).length} (on sending)`], ['Notified by', 'App, email and SMS'], ['Reply', own ? 'In the app, with attachments' : 'In writing, in the app'], [own ? 'If he does not reply' : 'If there is no reply', own ? 'You can decide without his reply after the deadline' : 'You can decide without the reply after the deadline']]} />
          <Alert tone="info">Keep it to facts. Do not decide the outcome in the query — that comes after {own ? 'his' : 'the'} reply.</Alert>
        </div>
      </div>
    </Page>
  )
}

export function QuerySent() {
  const h = useHr()
  const [sp] = useSearchParams()
  const q = queryOf(h.s.flags, sp.get('case') ?? '')
  const by = q?.by ?? h.get<string>('query:by') ?? 'Fri 04/12/2026, 17:00', about = q?.subject ?? h.get<string>('query:subject') ?? QUERY.subject
  return (
    <Page title="Query" back={P} backLabel="Employee relations" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`Query sent to ${q?.who ?? 'Kunle Adebisi'}`}>{q ? `${q.who.split(' ')[0]} is notified by app, email and SMS (text message), and replies in the app. ${q.copy.split(' · ')[0]} receives a copy.` : 'He is notified by app, email and SMS (text message), and replies in the app. Ngozi Eze receives a copy.'}</ResultHead>
      <Details variant="stacked-boxed" rows={[['Memo', <span className="num">{q?.ref ?? 'MCG/HRM/2026/402'}</span>], ['About', about], ['Reply by', <span className="num">{by}</span>], ['Sent', <span className="num">{q?.sent ?? '02/12/2026, 09:30'}</span>]]} />
      <div className="stack gsm">{q && <Btn block to={`${P}/${q.id}`}>Open the case file</Btn>}<Btn block v={q ? 'secondary' : 'primary'} to={P}>Back to employee relations</Btn></div>
    </Page>
  )
}

/* ---------------- Kunle's case file (H6 · 03, 04, 05) ---------------- */
export function Event({ initials, who, at, children, file }: { initials: string; who: string; at: string; children: ReactNode; file?: [string, string] }) {
  return (
    <li className="row gsm case-event" style={{ alignItems: 'flex-start' }}>
      <Avatar initials={initials} size="sm" />
      <div className="stack g2xs grow" style={{ minWidth: 0 }}>
        <div className="row gsm wrap-row"><span className="label">{who}</span><span className="small c2 num">{at}</span></div>
        <p className="body num">{children}</p>
        {file && <div className="row gsm file-row"><PaperclipIcon aria-hidden /><span className="stack" style={{ minWidth: 0 }}><span className="body ellipsis">{file[0]}</span><span className="small c2">{file[1]}</span></span></div>}
      </div>
    </li>
  )
}
function History() {
  const { s, get } = useHr()
  const by = get<string>('query:by') ?? 'Fri 04/12/2026, 17:00'
  // Kunle's own reply, when he sent it in this demo room (E10 · 06).
  const reply = (s.flags['kunle:queryReplyText'] as string | undefined) ?? KUNLE_REPLY
  return (
  <section className="card pad-xl stack gmd">
    <h2 className="h3">Case history</h2>
    <ul className="stack glg" role="list">
      <Event initials="FA" who="Funke Adeyemi issued the query" at="02/12/2026, 09:30">{(get<string>('query:subject') ?? QUERY.subject).replace(/\.$/, '')}. Reply by {by}.</Event>
      <Event initials="KA" who="Kunle Adebisi replied" at="04/12/2026, 15:20" file={['Bus ticket Lagos–Ibadan.jpg', 'Photo · 1.1 MB']}>{reply}</Event>
      <Event initials="NE" who="Ngozi Eze added a minute" at="04/12/2026, 16:05">{NGOZI_MINUTE}</Event>
    </ul>
  </section>
  )
}

export function KunleCase() {
  const c = useCase()
  if (c.stage === 'hearing') return <HearingMinutes />
  if (c.stage === 'closed') {
    if (c.outcome === 'suspension' || c.outcome === 'demotion') return <Navigate to={`${P}/kunle/outcome`} replace />
    return <CaseClosed />
  }
  return <CaseReplied />
}

function CaseReplied() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [choice, setChoice] = useState('panel')
  const [date, setDate] = useState('09/12/2026')
  const [time, setTime] = useState('10:00')
  const [where, setWhere] = useState('Board room, Lagos HQ')
  const [tried, setTried] = useState(false)
  const label = choice === 'panel' ? 'Book the hearing and notify Kunle' : choice === 'warn' ? 'Issue the warning' : 'Close the case'
  const go = () => {
    if (choice === 'panel') {
      setTried(true)
      if (!date || !where.trim()) return
      h.put('case:kunle', { stage: 'hearing', when: `${dayDate(date)}, ${time}`, where: where.trim() } satisfies CaseState); nav(`${P}/kunle/booked`); return }
    h.put('case:kunle', { stage: 'closed', outcome: choice === 'warn' ? 'nohearing' : 'accepted' })
    h.toast(choice === 'warn' ? 'Warning issued to Kunle and filed. Case closed.' : 'Case closed. Nothing goes on Kunle’s record.')
    nav(P)
  }
  return (
    <Page title="Kunle Adebisi · absent without permission" back={P} backLabel="Employee relations" sub="Query issued 02/12/2026 · memo MCG/HRM/2026/402" actions={!mobile ? <Badge tone="warning">Replied</Badge> : undefined}>
      <div className="hr-profile-grid">
        <History />
        <section className="card pad-xl stack gmd">
          <h2 className="h3">Decide the next steps</h2>
          <RadioCards name="case" value={choice} onChange={setChoice} options={[
            { value: 'close', label: 'Accept the reply and close', sub: 'Nothing goes on his record' },
            { value: 'warn', label: 'Give a warning without a hearing', sub: 'For a first, minor case' },
            { value: 'panel', label: 'Refer to a disciplinary panel', sub: 'He can attend, bring a colleague and speak' },
          ]} />
          {choice === 'panel' && (
            <>
              <Select label="Panel" required value="p1" onChange={() => undefined} help="3 people; the line manager cannot chair" options={[{ value: 'p1', label: 'Chidi Nwosu (chair), Ngozi Eze, Funke Adeyemi' }]} />
              <div className="form-grid">
                <DateField label="Hearing date" required value={date} onChange={setDate} error={tried && !date ? 'Enter a date.' : undefined} />
                <Select label="Time" required value={time} onChange={setTime} options={TIMES} />
                <Field className="full" label="Where" required value={where} onChange={setWhere} error={tried && !where.trim() ? 'Enter where it takes place.' : undefined} />
              </div>
            </>
          )}
          <Btn block disabled={!h.s.online} icon={choice === 'panel' ? <CalendarCheckIcon /> : undefined} onClick={go}>{label}</Btn>
        </section>
      </div>
    </Page>
  )
}

export function HearingBooked() {
  const c = useCase()
  return (
    <Page title="Kunle Adebisi · absent without permission" back={`${P}/kunle`} backLabel="Kunle Adebisi · absent without permission" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CalendarCheckIcon />} title="Hearing booked">Kunle has been notified by app, email and SMS (text message). He can bring a colleague and speak at the hearing.</ResultHead>
      <Details variant="stacked-boxed" rows={[['When', <span className="num">{c.when ?? HEARING_AT.when}</span>], ['Where', c.where ?? HEARING_AT.where], ['Panel', 'Chidi Nwosu (chair), Ngozi Eze, Funke Adeyemi (secretary)'], ['Memo', <span className="num">MCG/HRM/2026/411</span>]]} />
      <Btn block to={`${P}/kunle`}>Back to the case</Btn>
    </Page>
  )
}

const OUT: Outcome[] = ['none', 'warning', 'final', 'suspension', 'demotion', 'dismissal']
function HearingMinutes() {
  const c = useCase()
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [said, setSaid] = useState(HEARING.said)
  const [found, setFound] = useState(HEARING.found)
  const [dec, setDec] = useState<Outcome>('warning')
  const [tried, setTried] = useState(false)
  const extra: Record<Outcome, [string, string] | null> = {
    none: null,
    warning: ['Stays on his file for', '12 months'],
    final: ['Stays on his file for', '12 months'],
    suspension: ['Suspension days', '5 working days · Mon 14/12 – Fri 18/12/2026'],
    demotion: ['New grade and step from 01/01/2027', 'Grade 4 · Step 2 · ₦220,000'],
    dismissal: ['Last working day', '11/12/2026'],
  }
  const sign = () => {
    setTried(true)
    if (!said.trim() || !found.trim()) return
    h.put('case:kunle', { stage: 'closed', outcome: dec })
    if (dec === 'suspension' || dec === 'demotion') nav(`${P}/kunle/outcome`, { replace: true })
    else h.toast(dec === 'warning' ? 'Outcome letter issued and filed. Case closed.' : 'Outcome letter issued and filed. Case closed.')
  }
  const x = extra[dec]
  return (
    <Page title="Disciplinary hearing" back={P} backLabel="Kunle Adebisi · absent without permission" sub={`${c.when ?? HEARING_AT.when} · ${c.where ?? HEARING_AT.where} · memo MCG/HRM/2026/411`} actions={!mobile ? <Badge tone="info">Hearing held</Badge> : undefined}>
      <div className="hr-profile-grid">
        <section className="card pad-xl stack gmd">
          <h2 className="h3">Minutes</h2>
          <Details className="hr-kv" rows={[['Present', 'Chidi Nwosu (chair) · Ngozi Eze · Funke Adeyemi (secretary) · Kunle Adebisi, with Peace Uche as his colleague']]} />
          <Field label="What Kunle said" required multiline value={said} onChange={setSaid} maxLength={3000} count error={tried && !said.trim() ? 'Enter what Kunle said.' : undefined} />
          <Field label="What the panel found" required multiline value={found} onChange={setFound} maxLength={3000} count error={tried && !found.trim() ? 'Enter what the panel found.' : undefined} />
          <div className="stack gsm">
            <span className="label">Panel decision</span>
            <RadioCards name="panel" value={dec} onChange={(v) => setDec(v as Outcome)} options={PANEL_DECISIONS.map((l, i) => ({ value: OUT[i], label: l }))} />
          </div>
          {x && <Select label={x[0]} required value={x[1]} onChange={() => undefined} options={[{ value: x[1], label: x[1] }]} />}
        </section>
        <section className="card pad-xl stack gmd">
          <h2 className="h3">Panel sign-off</h2>
          <ul className="stack gmd" role="list">
            {[['CN', 'Chidi Nwosu', 'Chair · signed 09/12, 11:20', true], ['NE', 'Ngozi Eze', 'Member · signed 09/12, 11:22', true], ['FA', 'Funke Adeyemi', 'Secretary · you', false]].map(([i, n, s, ok]) => (
              <li key={n as string} className="row gsm"><Who initials={i as string} name={n as string} sub={s as string} /><span className="grow" /><Badge tone={ok ? 'success' : 'warning'}>{ok ? 'Signed' : 'Awaiting your signature'}</Badge></li>
            ))}
          </ul>
          <Btn block icon={<SignatureIcon />} disabled={!h.s.online} onClick={sign}>Sign and issue the outcome letter</Btn>
        </section>
      </div>
    </Page>
  )
}

function CaseClosed() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const c = useCase()
  const appeal = mdState(h.dec(HR_APPEAL_ITEM.id))
  if (c.outcome !== 'warning') {
    const word = c.outcome === 'accepted' ? 'reply accepted' : c.outcome === 'nohearing' ? 'warning without a hearing' : c.outcome === 'none' ? 'no action' : c.outcome === 'final' ? 'final written warning' : 'dismissal'
    return (
      <Page title="Kunle Adebisi · absent without permission" back={P} backLabel="Employee relations" sub={`Closed 10/12/2026, 09:05 · ${word}`} actions={!mobile ? <Badge>Closed</Badge> : undefined}>
        <Alert tone="info" title="Only the written warning letter is drawn">This outcome is filed in Kunle’s file › Discipline. The letter for it follows the same layout as the written warning.</Alert>
        <History />
        <Btn to={P}>Back to employee relations</Btn>
      </Page>
    )
  }
  const dl = <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('case-file')}>Download case file (PDF)</Btn>
  return (
    <Page title="Kunle Adebisi · absent without permission" back={P} backLabel="Employee relations" sub="Closed 10/12/2026, 09:05 · written warning" actions={!mobile ? <div className="row gsm"><Badge>Closed</Badge>{dl}</div> : undefined}>
      {appeal === 'none' && !h.dec(HR_APPEAL_ITEM.id) && (
        <Alert tone="warning" title="Kunle has appealed">He sent his appeal to the MD on 11/12/2026, with a hospital note. Send the case file so the MD can decide.</Alert>
      )}
      {h.dec(HR_APPEAL_ITEM.id) && <Alert tone={appeal === 'approved' ? 'success' : appeal === 'rejected' ? 'error' : 'info'} title={appeal === 'approved' ? 'Appeal upheld · warning removed' : appeal === 'rejected' ? 'Appeal not upheld · warning stays' : 'Appeal with the MD'}>{appeal === 'waiting' ? 'Adebayo Okafor (MD) is reading the case file. The warning stays on Kunle’s file until he decides.' : 'Adebayo Okafor decided on 14/12/2026, 11:30.'}</Alert>}
      <div className="row gsm"><Btn block={mobile} to={`${P}/kunle/appeal`} v={h.dec(HR_APPEAL_ITEM.id) ? 'secondary' : 'primary'}>Open the appeal</Btn></div>
      <div className="hr-profile-grid">
        <div className="doc letter">
          <div className="row gsm"><span className="letter-logo">M</span><div className="stack"><span className="label">McGeorge Consulting Ltd</span><span className="small c2">Victoria Island, Lagos · RC 1184207</span></div></div>
          <div className="row gsm small c2 num"><span className="grow">Ref: MCG/HR/2026/0151</span><span>10/12/2026</span></div>
          <h3 className="h3">Written warning</h3>
          <p className="body">Dear Kunle,</p>
          {WARNING_LETTER.split('. This letter').map((p, i) => <p key={i} className="body num">{i ? 'This letter' + p.split(' You can')[0] : p + '.'}</p>)}
          <p className="body num">You can{WARNING_LETTER.split(' You can')[1]}</p>
          <div className="row gsm" style={{ alignItems: 'flex-end' }}>
            <div className="stack grow"><span className="sig">F. Adeyemi</span><span className="label">Funke Adeyemi</span><span className="small c2">HR manager, for the panel</span></div>
            <div className="stack g2xs" style={{ alignItems: 'center' }}><QrCodeIcon className="qr" aria-hidden /><span className="small c2">Scan, or enter R2M8TQ at verify.workmerate.com</span></div>
          </div>
        </div>
        <div className="stack glg">
          <InfoCard title="Filed and sent" rows={[['Filed in', 'Kunle Adebisi’s file › Discipline'], ['Kunle notified', 'App and email, 10/12/2026, 09:05'], ['Kunle read it', '10/12/2026, 09:40'], ['Appeal by', 'Thu 17/12/2026, to Adebayo Okafor'], ['Removed from his record', '10/12/2027, automatically']]} />
          <Alert tone="info">The query, his reply, the minutes and this letter are kept together as one case file. Only HR and the panel can open it.</Alert>
        </div>
      </div>
      {mobile && dl}
      {mobile && <Btn v="tertiary" onClick={() => nav(P)}>Back to employee relations</Btn>}
    </Page>
  )
}

/** H6 · 14 and 17 */
export function OutcomeIssued() {
  const c = useCase()
  if (c.stage !== 'closed' || (c.outcome !== 'suspension' && c.outcome !== 'demotion')) return <Navigate to={`${P}/kunle`} replace />
  const sus = c.outcome === 'suspension'
  return (
    <Page title="Kunle Adebisi · absent without permission" back={P} backLabel="Employee relations" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={sus ? 'Suspension letter issued' : 'Demotion letter issued'}>
        {sus ? 'Kunle has the letter in the app. Payroll has been notified about the pay effect.' : 'Kunle has the letter in the app. His job stays the same. Payroll has the new pay for January.'}
      </ResultHead>
      <Details variant="stacked-boxed" rows={sus
        ? [['Letter', <span className="num">MCG/HR/2026/0152</span>], ['Suspension days', <span className="num">Mon 14/12 – Fri 18/12/2026</span>], ['Pay effect', <span className="num">₦63,636.36 less in his December pay (5 of 22 working days) · sent to payroll</span>], ['Appeal by', <span className="num">Fri 11/12/2026, to Adebayo Okafor (MD)</span>]]
        : [['Letter', <span className="num">MCG/HR/2026/0153</span>], ['From', <span className="num">01/01/2027</span>], ['Pay effect', <span className="num">₦280,000 → ₦220,000 a month, from his January 2027 pay · sent to payroll</span>], ['Appeal by', <span className="num">Thu 17/12/2026, to Adebayo Okafor (MD)</span>]]} />
      <Btn block to={P}>Back to employee relations</Btn>
    </Page>
  )
}

/* ---------------- The appeal (H6 · 18 – 20) ---------------- */
export function KunleAppeal() {
  const h = useHr()
  const mobile = useIsMobile()
  const c = useCase()
  const d = h.dec(HR_APPEAL_ITEM.id)
  const m = mdState(d)
  if (c.stage !== 'closed' || c.outcome !== 'warning') return <Navigate to={`${P}/kunle`} replace />
  if (m === 'approved' || m === 'rejected') {
    const up = m === 'approved'
    return (
      <Page title="Kunle Adebisi · appeal" back={P} backLabel="Employee relations" width="narrow" noHeading>
        <ResultHead tone={up ? 'success' : 'error'} icon={up ? <CheckCircleIcon weight="fill" /> : <XCircleIcon weight="fill" />} title={up ? 'Warning removed' : 'Warning stays'}>
          {up ? 'Adebayo Okafor agreed with the appeal. The written warning has been removed from Kunle’s file. Kunle and Ngozi have been notified.' : 'Adebayo Okafor kept the panel’s decision. The written warning stays on Kunle’s file until 10/12/2027.'}
        </ResultHead>
        <Details variant="stacked-boxed" rows={[['His minute', up ? APPEAL.upheld : APPEAL.notUpheld], ['Decided', <span className="num">14/12/2026, 11:30</span>], up ? ['Case', 'Closed'] : ['Next steps', 'This decision is final inside McGeorge.']]} />
        <Btn block to={P}>Back to employee relations</Btn>
      </Page>
    )
  }
  const send = () => { h.decide(HR_APPEAL_ITEM, 'approved'); h.toast('Case file sent to Adebayo Okafor (MD). You will be notified when he decides.') }
  const btn = m === 'waiting'
    ? <Btn block={mobile} v="secondary" disabled icon={<HourglassMediumIcon />}>Waiting for the MD</Btn>
    : <Btn block={mobile} icon={<FileTextIcon />} disabled={!h.s.online} onClick={send}>Send the case file to the MD</Btn>
  return (
    <Page title="Kunle Adebisi · appeal" back={`${P}/kunle`} backLabel="Kunle Adebisi · absent without permission" width="form">
      {m === 'waiting' && <Alert tone="info" title="With the MD">Adebayo Okafor (MD) has the case file. The warning stays on Kunle’s file until he decides.</Alert>}
      <InfoCard title="Grounds for appeal (as stated by Kunle)">
        <p className="body num">{String(h.s.requests.find((r) => r.persona === 'kunle' && r.data?.kind === 'appeal' && r.data?.outcome === 'warning')?.data?.why ?? APPEAL.words)}</p>
        <div className="row gsm file-row"><PaperclipIcon aria-hidden /><span className="body ellipsis grow">Hospital note, Ibadan.pdf</span></div>
        <p className="small c2 num">Signed by Funke Adeyemi · MCG/HR/2026/0151</p>
      </InfoCard>
      <InfoCard title="Next steps" rows={[['Decided by', 'Adebayo Okafor (MD)'], ['Documents for review', 'The appeal, the panel’s minutes, the hearing letter and Kunle’s evidence'], ['Until he decides', 'The warning stays on Kunle’s file'], ['You', 'Send the case file; you do not decide the appeal']]} />
      <div className="row gsm">{btn}</div>
    </Page>
  )
}

/* ---------------- Circulars (H6 · 07, 08, 10, 11) ---------------- */
export function SendCircular() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const { draft, save, done } = useDrafts()
  // A new circular starts empty. The Kano closing time from Figma waits in Memos › Drafts.
  const [title, setTitle] = useState(draft?.subject ?? '')
  const [body, setBody] = useState(draft?.body ?? '')
  const [who, setWho] = useState(draft ? (draft.to === 'all' ? 'all' : 'some') : '')
  const [by, setBy] = useState(draft?.by ?? '')
  const [confirm, setConfirm] = useState(draft ? draft.type === 'confirm' : true)
  const [tried, setTried] = useState(false)
  // The MD approved this wording for Kano. Anything else is HR's own circular, with its own number.
  const approved = who === 'some' && title.trim() === NEW_CIRCULAR.title && body.trim() === NEW_CIRCULAR.body && !h.get<Circ>('circ:kano')
  const to = who === 'all' ? 'all' as const : 'kano' as const
  const n = who ? countOf(to) : 0
  const no = nextNumber(h.s.flags)
  const ref = approved ? 'MCG/ADM/2026/208' : `MCG/HR/2026/${no}`
  const send = () => {
    setTried(true)
    if (!title.trim() || !body.trim() || !who || (confirm && !by)) return
    if (approved) h.put('circ:kano', { reminded: false })
    else h.put(`memo:${no}`, { n: no, ref, kind: 'circular', to, subject: title.trim(), body: body.trim(), by: confirm ? by : '', at: Date.now(), date: HR_TODAY, time: nowTime() } satisfies HrDoc)
    done()
    h.toast(`Circular sent to ${n} staff. ${who === 'all' ? 23 : 9} without the app get an SMS link.`)
    nav(approved ? `${P}/circular/kano` : `/hr/memos/${no}`, { replace: true })
  }
  const btns = (
    <div className={mobile ? 'stack gsm' : 'row gsm'}>
      <Btn v="secondary" block={mobile} onClick={() => save({ kind: 'circular', to, subject: title.trim(), body: body.trim(), type: confirm ? 'confirm' : 'info', by })}>Save draft</Btn>
      <Btn block={mobile} icon={<MegaphoneIcon />} disabled={!h.s.online} onClick={send}>{who ? `Send to ${n} staff` : 'Send circular'}</Btn>
    </div>
  )
  return (
    <Page title="Send a circular" back={`${P}?tab=circulars`} backLabel="Employee relations" sub="Staff get it in the app and by email. You can ask them to confirm they have read it.">
      <div className="hr-profile-grid">
        <section className="card pad-xl stack gmd">
          <Field label="Title" required value={title} onChange={setTitle} error={tried && !title.trim() ? 'Enter a title.' : undefined} />
          <Field label="Message" required multiline value={body} onChange={setBody} maxLength={5000} count error={tried && !body.trim() ? 'Enter the message.' : undefined} />
          <div className="stack gsm">
            <span className="label">Recipients</span>
            <RadioCards name="who" value={who} onChange={setWho} options={[{ value: 'all', label: 'All staff · 205' }, { value: 'some', label: 'Some groups' }]} />
            {tried && !who && <span className="small ce" role="alert">Select the recipients.</span>}
          </div>
          {who === 'some' && <Select label="Groups" required value="kano" onChange={() => undefined} options={[{ value: 'kano', label: 'Kano branch · 89 staff' }]} />}
          <div className="form-grid">
            <Select label="From" required value={approved ? 'md' : 'hr'} onChange={() => undefined} help={approved ? 'He approved it on 01/12/2026' : 'The MD has not approved this wording, so it goes out from HR'}
              options={[approved ? { value: 'md', label: 'Adebayo Okafor · Managing Director' } : { value: 'hr', label: 'Funke Adeyemi · HR manager' }]} />
            {confirm && <DateField label="Confirm by" required value={by} onChange={setBy} error={tried && !by ? 'Choose a date.' : undefined} />}
          </div>
          <Check checked={confirm} onChange={setConfirm} sub="They confirm “I have read and understood it”. You can see who has not.">Ask staff to confirm they have read it</Check>
          {btns}
        </section>
        <InfoCard title="When you send" rows={[['Number', ref], ['Staff without the app', 'Get an SMS with a short link'], ['Filed in', 'Each person’s file › Circulars']]} />
      </div>
    </Page>
  )
}

export function CircularReads() {
  const h = useHr()
  const mobile = useIsMobile()
  const c = h.get<Circ>('circ:kano')
  if (!c) return <Navigate to={`${P}?tab=circulars`} replace />
  const remind = () => { h.put('circ:kano', { reminded: true }); h.toast('Reminder sent to the 13 who have not confirmed.') }
  const dir = useDirectory()
  const all = useMemo(() => dir?.notConfirmed(NOT_CONFIRMED) ?? NOT_CONFIRMED, [dir])
  const pg = usePages(all, 4)
  const foot = <TableFoot left={`Showing ${pg.range} of 13`} {...pg.foot} />
  const btn = <Btn v="secondary" icon={<BellIcon />} disabled={!h.s.online} onClick={remind}>Remind the 13</Btn>
  return (
    <Page title="New closing time for the Kano branch" back={`${P}?tab=circulars`} backLabel="Circulars" sub="Sent 01/12/2026 to 89 staff · confirm by 11/12/2026" actions={!mobile ? btn : undefined}>
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid'}>
        <Kpi label="Sent to" value={<span className="num">89</span>} icon={<UsersThreeIcon />} />
        <Kpi label="Confirmed" value={<span className="num">51 · 80%</span>} icon={<CheckCircleIcon />} />
        <Kpi label="Not yet" value={<span className="num">13</span>} icon={<HourglassMediumIcon />} />
      </div>
      {mobile ? (
        <>
          <h2 className="label c2">Not confirmed yet</h2>
          <div className="list">{pg.shown.map(([i, n, b, d, o]) => <div key={n} className="lrow"><Avatar initials={i} size="sm" /><span className="t"><span className="n">{n}</span><span className="s">{b} · {d}</span><span className="s num">{o}</span></span></div>)}{foot}</div>
        </>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '34%' }} /><col style={{ width: '24%' }} /><col /></colgroup>
            <thead><tr><th>Not confirmed yet</th><th>Department</th><th>Opened</th></tr></thead>
            <tbody>{pg.shown.map(([i, n, b, d, o]) => <tr key={n}><td><Who initials={i} name={n} sub={b} /></td><td>{d}</td><td className="num">{o}</td></tr>)}</tbody>
          </table>
          {foot}
        </div>
      )}
      {mobile && btn}
    </Page>
  )
}
