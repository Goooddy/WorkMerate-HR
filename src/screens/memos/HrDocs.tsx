// Memos and circulars HR wrote in the prototype, as the person who gets them sees them: read, confirm, ask HR a question.
// The layout follows the HR memo and circular pages in Figma (D1 · 80, E10 · 05); only the content is what HR typed.
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CheckCircleIcon, FileTextIcon, MegaphoneIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Field, Sheet } from '../../components/ui'
import { useApp, type AppState } from '../../store/app'
import { useIsMobile } from '../../components/useIsMobile'
import { HR_TODAY, docPath, docsFor, hrDoc, peopleOf, questionOf, readOn, type HrDoc } from '../../data/memos'
import type { Note } from '../../data/notifications'
import type { PersonaId } from '../../data/people'
import { nowTime } from '../common'
import { download } from '../../docs'

const wants = (d: HrDoc) => !!d.by
/** One row per memo or circular for a person's Memos list. */
export function docRows(s: AppState, p: PersonaId) {
  return docsFor(s.flags, p).map((d) => {
    const read = readOn(s.flags, d.n, p)
    const q = questionOf(s.flags, d.n, p)
    const act = wants(d) && !read
    const status = read ? 'Confirmed' : act ? `Confirm by ${d.by.slice(0, 5)}` : 'For information'
    return {
      id: `hr-${d.n}`, title: d.subject, meta: `${d.ref} · ${d.kind === 'circular' ? 'circular' : act || read ? 'please confirm' : 'for your information'}`,
      from: 'Funke Adeyemi', role: 'HR manager', initials: 'FA', date: d.date, status, tone: read ? 'success' : act ? 'warning' : '', act, kind: 'hr',
      mobileSub: `${q?.reply ? 'HR replied' : status} · from HR`, to: docPath(p, d.n), circular: d.kind === 'circular',
    }
  })
}

/** Notifications for memos HR sent, reminders and replies. */
export function docNotes(s: AppState, p: PersonaId): (Note & { unread: boolean })[] {
  const out: (Note & { unread: boolean })[] = []
  const push = (n: Omit<Note, 'unread'>) => out.push({ ...n, unread: !s.readNotes.includes(n.id) })
  for (const d of docsFor(s.flags, p)) {
    const to = docPath(p, d.n)
    const read = readOn(s.flags, d.n, p)
    if (questionOf(s.flags, d.n, p)?.reply) push({ id: `doc-${d.n}-reply`, icon: 'ChatText', title: 'HR replied to your question', sub: d.subject, time: 'Just now', to })
    if (d.reminded && wants(d) && !read) push({ id: `doc-${d.n}-remind`, icon: 'Warning', title: `Reminder: please confirm by ${d.by}`, sub: d.subject, time: 'Today', to })
    push({ id: `doc-${d.n}`, icon: d.kind === 'circular' ? 'Megaphone' : 'FileText', title: `${d.kind === 'circular' ? 'Circular' : 'HR memo'}: ${d.subject}`, sub: wants(d) ? (read ? `Confirmed on ${read}` : `Please confirm by ${d.by}`) : 'For your information', time: d.date, to })
  }
  return out
}

/** "Ask HR a question" about a memo. The question reaches HR's page for that memo. */
export function AskHr({ n, title, onClose }: { n: string; title: string; onClose: () => void }) {
  const { s, setFlag, toast } = useApp()
  const [q, setQ] = useState('')
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!q.trim()) return
    setFlag(`memoq:${n}:${s.persona}`, { q: q.trim(), at: Date.now(), sent: `${HR_TODAY}, ${nowTime()}` })
    toast('Question sent to Funke Adeyemi (HR). Her reply comes to your notifications.')
    onClose()
  }
  return (
    <Sheet title="Ask HR a question" onClose={onClose}>
      <p className="body c2">Your question goes to Funke Adeyemi (HR) about “{title}”. You can still confirm the memo afterwards.</p>
      <Field label="Your question" multiline required value={q} onChange={setQ} maxLength={500} count error={tried && !q.trim() ? 'Enter your question.' : undefined} />
      <div className="stack gsm">
        <Btn block onClick={send}>Send question</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

export function QuestionCard({ n }: { n: string }) {
  const { s } = useApp()
  const q = questionOf(s.flags, n, s.persona)
  if (!q) return null
  return (
    <section className="stack gsm">
      <h2 className="label">Your question to HR</h2>
      <Details variant="stacked-boxed" rows={[['Your question', q.q], ['Sent', <span className="num">{q.sent}</span>], ['Reply', q.reply ? <span>{q.reply} <span className="small c2 num">Funke Adeyemi · {q.repliedAt}</span></span> : 'Waiting for Funke Adeyemi (HR)']]} />
    </section>
  )
}

export function HrDocPage({ n, back }: { n: string; back: string }) {
  const { s, setFlag, toast } = useApp()
  const mobile = useIsMobile()
  const [ok, setOk] = useState(false)
  const [ask, setAsk] = useState(false)
  const d = hrDoc(s.flags, n)
  if (!d || !peopleOf(d.to).includes(s.persona)) return <Navigate to={back} replace />
  const read = readOn(s.flags, n, s.persona)
  const open = wants(d) && !read
  const word = d.kind === 'circular' ? 'circular' : 'memo'
  return (
    <Page title={d.kind === 'circular' ? 'Circular' : 'Internal Memo'} back={back} backLabel="Memos" width="narrow" noHeading>
      <div className="stack gsm">
        {read ? <Badge tone="success" icon={<CheckCircleIcon weight="fill" />}>Confirmed on {read}</Badge> : open ? <Badge tone="warning">Please confirm by {d.by}</Badge> : <Badge icon={d.kind === 'circular' ? <MegaphoneIcon /> : <FileTextIcon />} dot={false}>For your information</Badge>}
        <h1 className="h2 wrap-any">{d.subject}</h1>
        <p className="small c2 num">From Funke Adeyemi (HR manager) · {d.date}, {d.time} · {word} {d.ref}</p>
      </div>
      <div className="doc"><p className="body wrap-any pre-line">{d.body}</p></div>
      {d.file && (
        <div className="file-row"><FileTextIcon /><span className="grow ellipsis body">{d.file}</span><button className="link" onClick={() => download('attachment', `${d.n}|${d.file}`)}>Download</button></div>
      )}
      <QuestionCard n={n} />
      {open ? (
        <>
          <Check checked={ok} onChange={setOk} sub="Confirming means you have read it, not that you agree. If you have a concern, contact HR first. You can confirm afterwards.">
            I confirm that I have read and understood this {word} from Funke Adeyemi (HR).
          </Check>
          <div className="stack gsm">
            <Btn block={mobile} disabled={!ok || !s.online} onClick={() => { setFlag(`read:${n}:${s.persona}`, HR_TODAY); toast('Confirmed. Funke Adeyemi (HR) can see you have read it.') }}>Confirm</Btn>
            <Btn block={mobile} v="secondary" onClick={() => setAsk(true)}>Ask HR a question</Btn>
          </div>
        </>
      ) : (
        <>
          {read && <Alert tone="success">HR can see that you have read this {word}. It stays in your file.</Alert>}
          <Btn block v="secondary" to={back}>Back to Memos</Btn>
          <Btn block v="tertiary" onClick={() => setAsk(true)}>Ask HR a question</Btn>
        </>
      )}
      {ask && <AskHr n={n} title={d.subject} onClose={() => setAsk(false)} />}
    </Page>
  )
}
