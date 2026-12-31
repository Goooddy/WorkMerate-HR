// HR manager state. HR's decisions are story data shared with the employee and head of department screens
// (and with other devices in the demo room), so each lives in its own shared flag: `hr:dec:<item id>`.
import { useCallback, useMemo } from 'react'
import { useApp, type AppState } from '../../store/app'
import { ACCOUNTS } from '../../data/people'
import { concernReply, decideStep, hrDecided, hrFind, hrItem, hrLive, hrLiveNotes, mdPart, replaced, sentNotes, toldNotes } from '../../data/live'
import type { Req } from '../../data/requests'
import { carLoan, storyLoanReq } from '../../data/loans'
import { invitesOf } from '../../data/invites'
import { HR_APPROVALS, HR_MD_ITEMS, HR_NOTES, type HrItem } from '../../data/hr'
import { actingRules } from '../../data/acting'
import type { Note } from '../../data/notifications'
import { queriesOf, replyOf } from '../../data/queries'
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
  /** waiting for the MD: himself when he is signed in, or his stand-in once `mdDue` passes and he isn't */
  mdWait?: boolean
  mdDue?: number
  /** what the stand-in answers */
  mdOut?: 'approved' | 'rejected'
  /** the MD's minute or reason, and when he decided (story time), when he decided in the MD portal */
  mdText?: string
  mdStory?: string
  /** extra details captured with the decision (start date, link email) */
  data?: Record<string, unknown>
}

/** How long the faked MD takes, in milliseconds. */
export const MD_DECIDE_AFTER = 20000

export const hrDecision = (s: Pick<AppState, 'flags'> & Partial<Pick<AppState, 'requests'>>, id: string) => (s.flags['hr:dec:' + id] as HrDecision | undefined) ?? (id === 'ln-halima' && s.requests ? storyLoanDecision(s.requests) : undefined)
/** Halima's ₦600,000 loan can move on without HR's page (a stand-in answers when nobody is signed in), so HR's part is read from her request. */
function storyLoanDecision(requests: AppState['requests']): HrDecision | undefined {
  const r = storyLoanReq({ requests }), at = '07/12/2026, 09:30', stage = r?.data?.stage
  if (r?.status === 'approved') return { status: 'approved', at, md: 'approved', mdAt: 1 }
  if (r?.status === 'waiting' && stage === 'md') return { status: 'approved', at, mdWait: true }
  if (r?.status === 'rejected' && stage === 'md') return { status: 'approved', at, md: 'rejected', mdAt: 1, mdText: r.rejectReason }
  if (r?.status === 'rejected' && stage === 'hr') return { status: 'rejected', at, text: r.rejectReason }
  return undefined
}
/** A sample loan leaves the list once it is decided or cancelled somewhere else. */
export const loanGone = (s: AppState, id: string, step: 'manager' | 'hr') => {
  if (id === 'car-halima') return step === 'hr' ? carLoan(s).status !== 'waiting' : !carLoan(s).req && carLoan(s).status !== 'waiting'
  if (id !== 'ln-halima') return false
  const r = storyLoanReq(s)
  return r?.status !== 'waiting' || (step === 'manager' && (r.data?.stage ?? 'manager') !== 'manager')
}

/** The MD's part of anything HR decided, including requests people sent from their own login. */
export function mdPartOf(s: Pick<AppState, 'requests' | 'flags'>, id: string) {
  const r = HR_MD_ITEMS.some((x) => x.id === id) ? undefined : s.requests.find((x) => x.id === id)
  return r ? mdPart(r) : mdState(hrDecision(s, id))
}
/** What the MD's second approval writes, whether he gave it or his stand-in did. */
export function mdAnswer(s: AppState, it: HrItem, d: HrDecision, out: 'approved' | 'rejected', text?: string, story?: string): { dec: HrDecision; req?: { id: string; p: Partial<Req> } } {
  const t = Date.now()
  const dec: HrDecision = { ...d, status: 'approved', mdWait: false, mdDue: undefined, md: out, mdAt: t, mdText: text || undefined, mdStory: story }
  const r = linkedRequest(s, it)
  if (!r || !['waiting', 'returned'].includes(r.status)) return { dec }
  const data = { ...r.data, autoDecide: undefined, decideAt: undefined, stage: 'md', decidedBy: 'md', md: out, mdAt: t, mdMinute: text }
  return { dec, req: { id: r.id, p: { status: out, decidedAt: (story ?? it.at).slice(0, 10), ...(out === 'rejected' ? { rejectReason: text || r.rejectReason } : {}), data } } }
}

/** The MD's second approval: none until HR sends it on, waiting until he or his stand-in answers. */
export function mdState(d: HrDecision | undefined): 'none' | 'waiting' | 'approved' | 'rejected' {
  if (d?.status === 'approved' && d.mdWait) return 'waiting'
  if (!d || d.status !== 'approved' || !d.mdAt) return 'none'
  return Date.now() >= d.mdAt ? d.md ?? 'approved' : 'waiting'
}

export function useHr() {
  const app = useApp()
  const { s, setFlag, account } = app
  const dec = useCallback((id: string) => hrDecision(s, id), [s])
  const decided = useMemo(() => Object.fromEntries([...HR_APPROVALS.map((x) => x.id), ...hrDecided(s).map((r) => r.id)].map((id) => [id, hrDecision(s, id)]).filter(([, d]) => d)) as Record<string, HrDecision>, [s])
  // What people sent from their own login, newest first, before the sample ones.
  const live = useMemo(() => hrLive(s).map(hrItem), [s])
  // Zainab's memo only waits here while it is Funke's turn (it can be sent back, or be round with Bala again).
  const log = memoLog(s.flags)
  const memoHere = roundOf(log) === 1 ? ['bala', 'funke'].includes(stepOf(log)) : stepOf(log) === 'funke'
  const waiting = [...live, ...HR_APPROVALS.filter((x) => !decided[x.id] && !replaced(s, x.id) && !loanGone(s, x.id, 'hr') && (x.id !== 'memo-087' || memoHere))]
  const md = account?.md ?? 'approved'
  return {
    ...app, dec, decided, waiting, md,
    find: (id: string) => hrFind(s, id), mdOf: (id: string) => mdPartOf(s, id),
    /** side menu counts (H8 · 01): memos to act on, leave requests */
    memoCount: 12, leaveCount: 4,
    get: <T,>(k: string) => s.flags['hr:' + k] as T | undefined,
    put: (k: string, v: unknown) => setFlag('hr:' + k, v),
    /** A message on a grievance; it stays open. */
    reply: (id: string, text: string) => { const r = s.requests.find((x) => x.id === id); if (r) app.updateRequest(id, concernReply(r, 'funke', text)) },
    /** Record HR's decision; anything that needs the MD goes to him next. A linked employee request follows. */
    decide: (it: HrItem, status: HrDecision['status'], text?: string, data?: Record<string, unknown>) => {
      const d: HrDecision = { status, text, at: it.at, data }
      const own = HR_MD_ITEMS.some((x) => x.id === it.id) ? undefined : s.requests.find((x) => x.id === it.id)
      if (own) {
        // A request from someone's own login: it moves on, or HR notes that it is recorded, booked or started.
        setFlag('hr:dec:' + it.id, d)
        app.updateRequest(own.id, own.status === 'waiting' ? decideStep(own, status, 'funke', text, { hr: { status, text, at: it.at }, reply: text, ...data }) : { data: { ...own.data, recorded: true, hrMinute: text, ...data } })
        return
      }
      if (status === 'approved' && it.toMd) { d.mdWait = true; d.mdDue = Date.now() + MD_DECIDE_AFTER; d.mdOut = md }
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
      else if (it.toMd) app.updateRequest(r.id, { waitingOn: 'Adebayo Okafor (MD)', rejectReason: 'Adebayo Okafor (MD) did not give the second approval. HR will inform you of your options.', data: { ...base, stage: 'md', hrMinute: text } })
      else app.updateRequest(r.id, { status: 'approved', decidedAt: it.at.slice(0, 10), data: { ...base, hrMinute: text, recorded: true, ...data } })
    },
  }
}

/** Requests Halima makes in this demo that match a seeded HR approval (no fixed request id). */
const FIND: Record<string, (r: AppState['requests'][number]) => boolean> = {
  'car-halima': (r) => r.persona === 'halima' && r.type === 'loan' && r.data?.kind === 'car' && r.data?.stage !== 'guarantor' && r.status === 'waiting',
  'lv-tolulope': (r) => r.persona === 'tolulope' && r.type === 'leave' && r.status === 'waiting',
  'appeal-kunle': (r) => r.persona === 'kunle' && r.data?.kind === 'appeal' && r.data?.outcome === 'warning' && r.status === 'waiting',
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
        title: m === 'approved' ? `Adebayo Okafor approved ${it.who.split(' ')[0]}’s ${it.line.split(' · ')[0].toLowerCase()}` : `Adebayo Okafor did not approve ${it.who.split(' ')[0]}’s ${it.line.split(' · ')[0].toLowerCase()}`,
        sub: m === 'approved' ? 'Second approval given · MD' : 'Second approval refused · MD' })
    }
  }
  const rules = actingRules(s.flags)
  if (rules.t) { const id = 'hr-acting-rules-' + rules.t; out.push({ id, icon: 'Flag', title: 'Rules for acting appointments changed', sub: `Signed by ${rules.by}`, time: 'Just now', to: '/hr/settings/company-rules', unread: !s.readNotes.includes(id) }) }
  // Super admins' answers on admin accounts.
  for (const [w, who, to] of [['hauwa', 'Hauwa Sani', 'hauwa'], ['yetunde', 'Yetunde Bakare', 'yetunde'], ['oluwaseun', 'Oluwaseun Adebayo', 'auditor'], ...invitesOf(s.flags).map((i) => [i.key, i.name, i.role === 'staff' ? 'person?who=' + i.staffId : 'auditor?who=' + i.key])]) {
    const d = s.flags['md:dec:' + w] as { status: string; text?: string; t: number } | undefined
    if (!d) continue
    const ok = d.status === 'approved', id = `hr-acc-${w}-${d.t}`
    out.push({ id, icon: ok ? 'CheckCircle' : 'XCircle', title: `The MD ${ok ? 'approved' : 'declined'} ${who}’s admin account`, sub: d.text ? `“${d.text}”` : 'Second approval · MD', time: 'Just now', to: '/hr/settings/users/' + to, unread: !s.readNotes.includes(id) })
  }
  // Contracts signed in the prototype (paper copies HR recorded aren't news to HR).
  for (const c of contractsOf(s.flags)) if (s.flags['hr:contract:' + c.id] && c.status === 'Running' && !c.pending && c.log[0][2] === c.name) {
    const id = `hr-ct-${c.id}-${c.signed}`
    out.push({ id, icon: 'CheckCircle', title: `${c.name} signed their contract`, sub: termsText(c), time: 'Just now', to: `/hr/staff/contracts/${c.id}`, unread: !s.readNotes.includes(id) })
  }
  // Replies to queries HR issued.
  for (const q of queriesOf(s.flags)) if (replyOf(s.flags, q.id)) { const id = `hr-query-${q.id}`; out.push({ id, icon: 'ChatText', title: `${q.who} replied to the query`, sub: q.subject, time: 'Just now', to: `/hr/relations/${q.id}`, unread: !s.readNotes.includes(id) }) }
  // Questions people asked about a memo or circular HR sent.
  for (const [n, title, people] of [['0170', 'Appraisal outcomes 2026: Sales', ['ngozi']] as const, ...hrDocs(s.flags).map((d) => [d.n, d.subject, peopleOf(d.to)] as const)]) for (const p of people) {
    const q = questionOf(s.flags, n, p)
    if (q && !q.reply) out.push({ id: `hr-memoq-${n}-${p}`, icon: 'ChatText', title: `${nameOf(p)} asked about “${title}”`, sub: q.q, time: 'Just now', to: `/hr/memos/${n}`, unread: !s.readNotes.includes(`hr-memoq-${n}-${p}`) })
  }
  const base = HR_NOTES.filter((n) => !n.ap || (!hrDecision(s, n.ap) && !loanGone(s, n.ap, 'hr'))).map((n) => ({ ...(n as Note), unread: !!n.unread && !s.readNotes.includes(n.id) }))
  const live = [...hrLiveNotes(s), ...sentNotes(s), ...toldNotes(s, 'funke')].map((n) => ({ ...(n as Note), unread: !s.readNotes.includes(n.id) }))
  // The MD's answer on requests people sent themselves.
  for (const r of hrDecided(s)) {
    const m = mdPart(r), it = hrItem(r), id = `hr-md-${r.id}-${m}`
    if (it.toMd && (m === 'approved' || m === 'rejected')) out.unshift({ id, icon: m === 'approved' ? 'CheckCircle' : 'XCircle', unread: !s.readNotes.includes(id), time: 'Just now', to: `/hr/approvals/${r.id}/done`, title: `Adebayo Okafor ${m === 'approved' ? 'approved' : 'did not approve'} ${it.who}’s ${it.topTitle.toLowerCase()}`, sub: m === 'approved' ? 'Second approval given · MD' : 'Second approval refused · MD' })
  }
  return [...live, ...out, ...base]
}

/** The HR account signed in on this device (for the MD outcome). */
export const hrAccount = (s: AppState) => ACCOUNTS.find((a) => a.email === s.accountEmail && a.role === 'hr')
