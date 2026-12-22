// HR manager state. HR's decisions are story data shared with the employee and head of department screens
// (and with other devices in the demo room), so each lives in its own shared flag: `hr:dec:<item id>`.
import { useCallback, useMemo } from 'react'
import { useApp, type AppState } from '../../store/app'
import { ACCOUNTS } from '../../data/people'
import { usePresence } from '../../store/sync'
import { HR_APPROVALS, HR_MD_ITEMS, HR_NOTES, type HrItem } from '../../data/hr'
import type { Note } from '../../data/notifications'
import { memoLog, nameOf, roundOf, stepOf, hrDocs, peopleOf, questionOf } from '../../data/memos'
import { FUNKE_BACK } from '../../data/rec'
import { contractsOf, termsText } from '../../data/contracts'

export interface HrDecision {
  status: 'approved' | 'rejected' | 'returned'
  text?: string
  /** story time on the result screens */
  at: string
  /** when the MD's second approval lands (ms), and what he decides */
  mdAt?: number
  md?: 'approved' | 'rejected'
  /** the MD is signed in elsewhere: the second approval waits for his own decision (MD portal) */
  mdWait?: boolean
  /** the MD's minute or reason, and when he decided (story time), when he decided in the MD portal */
  mdText?: string
  mdStory?: string
  /** extra details captured with the decision (start date, link email) */
  data?: Record<string, unknown>
}

/** How long the faked MD takes, in milliseconds. */
export const MD_DECIDE_AFTER = 20000

export const hrDecision = (s: Pick<AppState, 'flags'>, id: string) => s.flags['hr:dec:' + id] as HrDecision | undefined

/** The MD's second approval: none until HR sends it on, waiting for ~20 s, then the account's outcome. */
export function mdState(d: HrDecision | undefined): 'none' | 'waiting' | 'approved' | 'rejected' {
  if (d?.status === 'approved' && d.mdWait) return 'waiting'
  if (!d || d.status !== 'approved' || !d.mdAt) return 'none'
  return Date.now() >= d.mdAt ? d.md ?? 'approved' : 'waiting'
}

export function useHr() {
  const app = useApp()
  const { s, setFlag, account } = app
  const dec = useCallback((id: string) => hrDecision(s, id), [s])
  const decided = useMemo(() => Object.fromEntries(HR_APPROVALS.map((x) => [x.id, hrDecision(s, x.id)]).filter(([, d]) => d)) as Record<string, HrDecision>, [s])
  // Zainab's memo only waits here while it is Funke's turn (it can be sent back, or be round with Bala again).
  const log = memoLog(s.flags)
  const memoHere = roundOf(log) === 1 ? ['bala', 'funke'].includes(stepOf(log)) : stepOf(log) === 'funke'
  const waiting = HR_APPROVALS.filter((x) => !decided[x.id] && (x.id !== 'memo-087' || memoHere))
  const md = account?.md ?? 'approved'
  const present = usePresence()
  // A super admin signed in on another device decides for himself (MD portal).
  const mdHere = present.some((p) => p.persona === 'adebayo' || p.persona === 'olumide')
  return {
    ...app, dec, decided, waiting, md,
    /** side menu counts (H8 · 01): memos to act on, leave requests */
    memoCount: 12, leaveCount: 4,
    get: <T,>(k: string) => s.flags['hr:' + k] as T | undefined,
    put: (k: string, v: unknown) => setFlag('hr:' + k, v),
    /** Record HR's decision; anything that needs the MD goes to him next. A linked employee request follows. */
    decide: (it: HrItem, status: HrDecision['status'], text?: string, data?: Record<string, unknown>) => {
      const d: HrDecision = { status, text, at: it.at, data }
      if (status === 'approved' && it.toMd) { if (mdHere) d.mdWait = true; else { d.mdAt = Date.now() + MD_DECIDE_AFTER; d.md = md } }
      setFlag('hr:dec:' + it.id, d)
      // Khadija's offer memo (H1 · 17–21): Funke's decision moves the recruiter's offer on.
      if (it.id === 'offer-khadija') {
        const o = s.flags['rec:offer:khadija'] as { stage?: string; t?: Record<string, string> } | undefined
        if (o && o.stage === 'funke') setFlag('rec:offer:khadija', status === 'approved'
          ? { ...o, stage: 'md', due: Date.now() + MD_DECIDE_AFTER, t: { ...o.t, funke: it.at } }
          : { ...o, stage: 'back-funke', due: undefined, backText: text || FUNKE_BACK, t: { ...o.t, back: it.at } })
      }
      const r = it.reqId ? s.requests.find((x) => x.id === it.reqId) : FIND[it.id] && s.requests.find(FIND[it.id])
      if (!r || !['waiting', 'returned'].includes(r.status)) return
      const base = { ...r.data, decideOnView: false, autoDecide: undefined, decideAt: undefined, managerApproved: true, hr: { status, text, at: it.at } }
      if (status === 'rejected') app.updateRequest(r.id, { status: 'rejected', rejectReason: text || r.rejectReason, decidedAt: it.at.slice(0, 10), data: base })
      else if (status === 'returned') app.updateRequest(r.id, { status: 'returned', returnReason: text || r.returnReason, decidedAt: it.at.slice(0, 10), data: base })
      // The MD's second approval lands on the employee's request too (decided on her device ~20 s later).
      else if (it.toMd) app.updateRequest(r.id, { waitingOn: 'Adebayo Okafor (MD)', rejectReason: 'Adebayo Okafor (MD) didn’t give the second approval. HR will tell you what you can do next.', data: { ...base, stage: 'md', hrMinute: text, mdAt: d.mdAt, md: d.md, autoDecide: d.mdWait ? undefined : d.md, decideAt: d.mdWait ? undefined : d.mdAt } })
      else app.updateRequest(r.id, { status: 'approved', decidedAt: it.at.slice(0, 10), data: { ...base, hrMinute: text, ...data } })
    },
  }
}

/** Requests Halima makes in this demo that match a seeded HR approval (no fixed request id). */
const FIND: Record<string, (r: AppState['requests'][number]) => boolean> = {
  'car-halima': (r) => r.persona === 'halima' && r.type === 'loan' && r.data?.kind === 'car' && r.data?.stage !== 'guarantor' && r.status === 'waiting',
  'lv-tolulope': (r) => r.persona === 'tolulope' && r.type === 'leave' && r.status === 'waiting',
  'hmo-halima': (r) => r.persona === 'halima' && r.data?.kind === 'hmo' && r.status === 'waiting',
}

/** HR notifications (S3 · 20), plus the MD's decisions on what HR sent on. */
/** The linked employee request an HR item updates (fixed id or found by kind). */
export const linkedRequest = (s: AppState, it: HrItem) => (it.reqId ? s.requests.find((x) => x.id === it.reqId) : FIND[it.id] ? s.requests.find(FIND[it.id]) : undefined)

export function hrNotes(s: AppState): (Note & { unread: boolean })[] {
  const out: (Note & { unread: boolean })[] = []
  for (const it of HR_MD_ITEMS) {
    const d = hrDecision(s, it.id)
    const m = mdState(d)
    if (m === 'approved' || m === 'rejected') {
      const id = `hr-md-${it.id}-${m}`
      out.push({ id, icon: m === 'approved' ? 'CheckCircle' : 'XCircle', unread: !s.readNotes.includes(id), time: 'Just now', to: it.path ?? `/hr/approvals?tab=done`,
        title: m === 'approved' ? `Adebayo Okafor approved ${it.who.split(' ')[0]}’s ${it.line.split(' · ')[0].toLowerCase()}` : `Adebayo Okafor didn’t approve ${it.who.split(' ')[0]}’s ${it.line.split(' · ')[0].toLowerCase()}`,
        sub: m === 'approved' ? 'Second approval given · MD' : 'Second approval refused · MD' })
    }
  }
  // Contracts signed in the prototype (paper copies HR recorded aren't news to HR).
  for (const c of contractsOf(s.flags)) if (s.flags['hr:contract:' + c.id] && c.status === 'Running' && !c.pending && c.log[0][2] === c.name) {
    const id = `hr-ct-${c.id}-${c.signed}`
    out.push({ id, icon: 'CheckCircle', title: `${c.name} signed their contract`, sub: termsText(c), time: 'Just now', to: `/hr/staff/contracts/${c.id}`, unread: !s.readNotes.includes(id) })
  }
  // Questions people asked about a memo or circular HR sent.
  for (const [n, title, people] of [['0170', 'Appraisal outcomes 2026: Sales', ['ngozi']] as const, ...hrDocs(s.flags).map((d) => [d.n, d.subject, peopleOf(d.to)] as const)]) for (const p of people) {
    const q = questionOf(s.flags, n, p)
    if (q && !q.reply) out.push({ id: `hr-memoq-${n}-${p}`, icon: 'ChatText', title: `${nameOf(p)} asked about “${title}”`, sub: q.q, time: 'Just now', to: `/hr/memos/${n}`, unread: !s.readNotes.includes(`hr-memoq-${n}-${p}`) })
  }
  const base = HR_NOTES.filter((n) => !n.ap || !hrDecision(s, n.ap)).map((n) => ({ ...(n as Note), unread: !!n.unread && !s.readNotes.includes(n.id) }))
  return [...out, ...base]
}

/** The HR account signed in on this device (for the MD outcome). */
export const hrAccount = (s: AppState) => ACCOUNTS.find((a) => a.email === s.accountEmail && a.role === 'hr')
