// Zainab's memo MCG/OPS/2026/087 as one shared record: the memo itself, the minute trail, who it is with, forwarding
// and minutes for each approver, and a read-only page that everyone on the memo can open and print.
// Each approver's own page (D1 · 22, H16 · 01, M9 · 10) keeps its Figma layout and uses these pieces.
import { useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import {
  ArrowCounterClockwiseIcon, ChatTextIcon, CheckCircleIcon, DownloadSimpleIcon, FilesIcon, FileTextIcon, HourglassMediumIcon, LockIcon,
  NotePencilIcon, PaperclipIcon, PaperPlaneTiltIcon, SignatureIcon, XCircleIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, Select } from '../../components/ui'
import { useApp, type AppState } from '../../store/app'
import { usePresence } from '../../store/sync'
import { FORWARD_TO, MEMO_087 } from '../../data/hod'
import { ACTORS, MINUTES, STEP_WORD, event, eventTime, fullLog, memoLog, signedInStory, stepOf, upTo, type Actor, type EvKind, type MemoEvent, type Step } from '../../data/memos'
import { hrDecision, mdState } from '../hr/state'
import { DecideDialog } from '../hod/parts'
import { Timeline, type TlItem } from '../common'
import { download, review } from '../../docs'

type Flags = AppState['flags']
export const MEMO_BACK_TEXT = 'Get a second agency quote, then resubmit it.'

/** The stored events, plus a decision the stand-in MD has made since (that one is only a time in HR's decision). */
export function memoEvents(f: Flags): MemoEvent[] {
  let log = memoLog(f)
  const d = hrDecision({ flags: f }, 'memo-087')
  if (d && stepOf(log) !== 'md' && !log.length) {
    log = upTo(log, 'funke')
    log = [...log, event(log, 'funke', d.status === 'approved' ? 'approved' : 'returned', { text: d.text, t: 0 })]
  }
  const m = mdState(d)
  if (stepOf(log) === 'md' && (m === 'approved' || m === 'rejected')) {
    log = [...log, event(log, 'md', m === 'approved' ? 'approved' : 'returned', { t: d?.mdAt ?? 0, text: d?.mdText ?? (m === 'rejected' ? MEMO_BACK_TEXT : undefined) })]
  }
  return log
}

export function useMemo087() {
  const { s, set } = useApp()
  const present = usePresence()
  const f = s.flags
  const own: Actor | undefined = s.persona === 'bala' || s.persona === 'funke' || s.persona === 'zainab' ? s.persona : s.persona === 'adebayo' || s.persona === 'olumide' ? 'md' : undefined
  let log = memoEvents(f)
  const untouched = !log.length
  const waitsOnMd = !!f['md:open:memo087'] && !f['md:dec:memo087']
  if (own === 'funke') log = upTo(log, 'funke')
  // The MD's day is after the memo was signed in the story, unless someone on the memo is using it now.
  else if (own === 'md' && waitsOnMd) log = upTo(log, 'md')
  else if (own === 'md' && untouched && !present.some((p) => p.persona === 'bala' || p.persona === 'funke')) log = signedInStory()
  const step = stepOf(log)
  const last = log[log.length - 1]
  const name = `${s.persona === 'olumide' ? 'Olumide Bankole' : own ? ACTORS[own].who : ''}`
  /** Someone asked this person for a minute and it hasn't come yet. */
  const asked = !!own && own !== 'zainab' && log.some((e, i) => e.k === 'forwarded' && e.to === ACTORS[own].who && !log.slice(i + 1).some((x) => x.k === 'minute' && x.who === e.to))
  const timeFor = (who: Actor, k: EvKind) => eventTime(log, who, k)
  const act = (who: Actor, k: EvKind, more: Partial<MemoEvent> = {}, flags: Flags = {}) =>
    set((p) => {
      let base = memoEvents(p.flags)
      if (who === 'funke' || who === 'md') base = upTo(base, who)
      return { flags: { ...p.flags, 'memo:087': [...base, event(base, who, k, { ...more, ...(s.persona === 'olumide' ? { who: 'Olumide Bankole', role: 'Executive Director' } : {}) })], ...flags } }
    })
  return { log, step, last, own, name, asked, act, timeFor }
}

/** Sending the memo again starts the approvals from the head of department, so earlier decisions on it are cleared. */
export function clearedDecisions(f: Flags): Flags {
  const out: Flags = { 'hr:dec:memo-087': undefined, 'md:dec:memo087': undefined, 'md:open:memo087': undefined }
  for (const k of Object.keys(f)) {
    if (!/^hod:.*:decided$/.test(k)) continue
    const d = f[k] as Record<string, unknown> | undefined
    if (d?.['memo-087']) { const rest = { ...d }; delete rest['memo-087']; out[k] = rest }
  }
  return out
}

/* ---------------- The memo ---------------- */
export function MemoDoc({ badge, log }: { badge: ReactNode; log?: MemoEvent[] }) {
  const { toast } = useApp()
  const lastResent = log ? log.map((e) => e.k).lastIndexOf('resent') : -1
  const signed = log?.slice(lastResent + 1).filter((e) => e.k === 'approved') ?? []
  return (
    <article className="card pad-xl stack glg memo-view">
      <div className="stack gsm">
        <div className="row gsm wrap-row">
          <span className="small c2 num">{MEMO_087.ref}</span>
          <Badge tone="" dot={false} icon={<LockIcon />}>Internal Memo</Badge>
          {badge}
        </div>
        <h1 className="h2">{MEMO_087.title}</h1>
      </div>
      <Details rows={MEMO_087.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      <div className="stack gmd">{MEMO_087.body.map((p, i) => <p key={i} className="body num">{p}</p>)}</div>
      <div className="stack gsm">
        <h2 className="label">Attachments (2)</h2>
        {MEMO_087.files.map((f, i) => (
          <div key={f.name} className="file-row">
            {i === 0 ? <FilesIcon /> : <FileTextIcon />}
            <span className="grow stack g2xs" style={{ minWidth: 0 }}><span className="label ellipsis">{f.name}</span><span className="small c2">{f.meta}</span></span>
            <button className="icon-btn no-print" aria-label={`Download ${f.name}`} onClick={() => download(i === 0 ? 'quote' : 'call-volumes')}><DownloadSimpleIcon /></button>
          </div>
        ))}
      </div>
      <hr className="divider" />
      <Signature by={MEMO_087.signed.by} when={MEMO_087.signed.when} />
      {signed.map((e, i) => <Signature key={i} by={`${e.who} (${e.role})`} when={`${e.at} · approved`} />)}
    </article>
  )
}
const Signature = ({ by, when }: { by: string; when: string }) => (
  <div className="row gmd"><span className="ring neutral sm"><SignatureIcon /></span><span className="stack g2xs" style={{ minWidth: 0 }}><span className="label">Signed by {by}</span><span className="small c2 num">{when}</span></span></div>
)

/* ---------------- Minute trail ---------------- */
const KIND: Record<EvKind, [string, string]> = {
  created: ['Created', ''], minute: ['Minute', ''], forwarded: ['Forwarded', 'info'], approved: ['Approved · signed', 'success'], returned: ['Returned', 'warning'], rejected: ['Rejected', 'error'], resent: ['Resubmitted', 'info'],
}
const KIND_ICON: Record<EvKind, ReactNode> = {
  created: <NotePencilIcon />, minute: <ChatTextIcon />, forwarded: <PaperPlaneTiltIcon />, approved: <CheckCircleIcon />, returned: <ArrowCounterClockwiseIcon />, rejected: <XCircleIcon />, resent: <PaperPlaneTiltIcon />,
}
export function MemoTrail({ log }: { log: MemoEvent[] }) {
  return (
    <section className="stack gmd" aria-label="Minute trail">
      <h2 className="h4">Minute trail</h2>
      <ol className="trail">
        {fullLog(log).map((e, i) => (
          <li key={i} className="trail-item">
            <span className="trail-dot">{KIND_ICON[e.k]}</span>
            <div className="stack gxs" style={{ minWidth: 0 }}>
              <div className="row gsm wrap-row"><span className="label">{e.who}</span><span className="small c2">{e.role}</span></div>
              <div><Badge tone={KIND[e.k][1]}>{KIND[e.k][0]}</Badge></div>
              <span className="small c3 num">{e.at}{e.to ? ` · to ${e.to}` : ''}</span>
              {e.text && <p className="trail-note small">{e.text}</p>}
              {e.file && <span className="small c2 row gxs"><PaperclipIcon />{e.file}</span>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ---------------- Where the memo is ---------------- */
export function MemoChain({ log }: { log: MemoEvent[] }) {
  const step = stepOf(log)
  const from = log.map((e) => e.k).lastIndexOf('resent')
  const round = log.slice(from + 1)
  const sent = from >= 0 ? log[from] : undefined
  const items: TlItem[] = [{ title: 'Zainab Ibrahim', sub: step === 'zainab' ? 'Corrections in progress; the memo will then be recirculated' : sent ? `Resubmitted ${sent.at}` : 'Sent 03/12/2026, 11:20', state: step === 'zainab' ? 'now' : 'done' }]
  const ORDER: { by: Actor; step: Step; what: string }[] = [{ by: 'bala', step: 'bala', what: 'Head of Operations' }, { by: 'funke', step: 'funke', what: 'HR manager' }, { by: 'md', step: 'md', what: 'Managing Director' }]
  for (const o of ORDER) {
    const d = round.find((e) => e.by === o.by && ['approved', 'returned', 'rejected'].includes(e.k))
    items.push({
      title: d?.who ?? ACTORS[o.by].who,
      sub: d ? `${d.k === 'approved' ? 'Approved' : d.k === 'returned' ? 'Returned it' : 'Rejected it'} ${d.at}` : step === o.step ? `${o.what} · waiting for a decision` : o.what,
      state: d ? (d.k === 'approved' ? 'done' : 'bad') : step === o.step ? 'now' : 'todo',
    })
    // People brought in along the way sit under whoever forwarded it. The memo stays with that approver.
    round.forEach((e, i) => {
      if (e.k !== 'forwarded' || e.by !== o.by) return
      const m = round.slice(i + 1).find((x) => x.k === 'minute' && x.who === e.to)
      items.push({ title: e.to, sub: m ? `Added a minute ${m.at}` : `Requested by ${e.who.split(' ')[0]} for a minute`, state: m ? 'done' : 'now' })
    })
  }
  return (
    <section className="stack gmd" aria-label="Where this memo is">
      <h2 className="h4">Where this memo is</h2>
      <Timeline items={items} />
    </section>
  )
}

/** The right-hand column beside the memo: who has it, then what each person wrote. */
export const MemoSide = ({ log }: { log: MemoEvent[] }) => <div className="stack glg"><MemoChain log={log} /><MemoTrail log={log} /></div>

/* ---------------- Forward and minute dialogs, the same for every approver ---------------- */
const person = (name: string) => ({ value: name, label: name, sub: MINUTES[name].role })
const TARGETS: Record<'bala' | 'funke' | 'md', { value: string; label: string; sub: string }[]> = {
  bala: FORWARD_TO,
  funke: ['Chidi Nwosu', 'Kemi Adebayo', 'Tayo Ogunleye'].map(person),
  md: ['Chidi Nwosu', 'Ngozi Eze', 'Tayo Ogunleye'].map(person),
}
export function ForwardDialog({ who, onClose }: { who: 'bala' | 'funke' | 'md'; onClose: () => void }) {
  const { act } = useMemo087()
  const { toast } = useApp()
  const [to, setTo] = useState(TARGETS[who][0].value)
  return (
    <DecideDialog d={{ title: 'Forward to someone', text: 'They can read the memo and add a minute. It stays with you to approve.', label: 'Minute', value: '', placeholder: 'Notify them what you need', button: 'Forward' }}
      onClose={onClose} onDone={(t) => { act(who, 'forwarded', { to, text: t || undefined }); onClose(); toast(`Forwarded to ${to}. The memo is still with you.`) }}>
      <Select label="Forward to" required value={to} onChange={setTo} options={TARGETS[who]} />
    </DecideDialog>
  )
}
export function MinuteDialog({ who, value = '', onClose }: { who: 'bala' | 'funke' | 'md'; value?: string; onClose: () => void }) {
  const { act } = useMemo087()
  const { toast } = useApp()
  const [file, setFile] = useState(false)
  const name = 'Overtime – Operations.xlsx'
  return (
    <DecideDialog d={{ title: 'Add a minute', text: 'Everyone on this memo will see your minute. It cannot be edited after you post it.', label: 'Minute', required: true, value, button: 'Post minute' }}
      onClose={onClose} onDone={(t) => { act(who, 'minute', { text: t, file: file ? name : undefined }); onClose(); toast('Minute added. Everyone on the memo can see it.') }}>
      {who === 'bala' && (file
        ? <div className="file-row"><PaperclipIcon /><span className="grow ellipsis body">{name}</span><button className="link" onClick={() => setFile(false)}>Remove</button></div>
        : <Btn v="tertiary" icon={<PaperclipIcon />} onClick={() => setFile(true)}>Attach a file</Btn>)}
    </DecideDialog>
  )
}

/* ---------------- Read-only page for everyone on the memo (stand-in, not in Figma) ---------------- */
const BACK: Record<'hr' | 'hod' | 'md' | 'me', [string, string]> = { hr: ['/hr/memos', 'Memos'], hod: ['/hod/memos', 'Memos'], md: ['/md/memos', 'Memos'], me: ['/memos', 'Memos'] }
export function Memo087Page({ from }: { from: 'hr' | 'hod' | 'md' | 'me' }) {
  const m = useMemo087()
  const { s, toast } = useApp()
  const [minute, setMinute] = useState(false)
  const [fix, setFix] = useState('')
  const [tried, setTried] = useState(false)
  if (!m.own || (from === 'me' && m.own !== 'zainab')) return <Navigate to={BACK[from][0]} replace />
  const [word, tone] = STEP_WORD[m.step]
  const mine = m.own === 'zainab' && m.step === 'zainab'
  const send = () => {
    setTried(true)
    if (!fix.trim()) return
    m.act('zainab', 'resent', { text: fix.trim() }, clearedDecisions(s.flags))
    toast('Resubmitted. It goes to Bala Usman first.')
  }
  return (
    <Page title="Internal Memo" dTitle={MEMO_087.title} noHeading back={BACK[from][0]} backLabel={BACK[from][1]} bare>
      {m.step === 'signed' && <Alert tone="success" title={`Approved and signed · ${MEMO_087.ref}`}>The signed memo is filed in HR › Memos and in Zainab Ibrahim’s staff file.</Alert>}
      {m.step === 'rejected' && m.last?.text && <Alert tone="error" title={`${m.last.who} did not approve this memo`}>{m.last.text}</Alert>}
      {mine && (
        <section className="card pad-xl stack gmd no-print">
          <Alert tone="warning" title={`${m.last?.who ?? 'Your approver'} returned this to you`}>{m.last?.text}</Alert>
          <Field label="What you changed" required multiline value={fix} onChange={setFix} maxLength={500} count error={tried && !fix.trim() ? 'Describe your changes.' : undefined} />
          <div><Btn icon={<PaperPlaneTiltIcon />} disabled={!s.online} onClick={send}>Resend</Btn></div>
        </section>
      )}
      {m.asked && (
        <Alert tone="info" title="Your minute was requested" action={<Btn v="secondary" size="sm" onClick={() => setMinute(true)}>Add a minute</Btn>}>The memo stays with the person who asked you.</Alert>
      )}
      <div className="memo-grid memo-print">
        <MemoDoc log={m.log} badge={<Badge tone={tone} dot={m.step === 'signed'} icon={m.step === 'signed' || m.step === 'rejected' ? undefined : <HourglassMediumIcon />}>{word}</Badge>} />
        <MemoSide log={m.log} />
      </div>
      <div className="no-print"><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('memo-087')}>Print or save as PDF</Btn></div>
      {minute && (m.own === 'bala' || m.own === 'funke') && <MinuteDialog who={m.own} onClose={() => setMinute(false)} />}
    </Page>
  )
}
