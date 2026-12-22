// Head of department state: what this login has decided and sent. Kept per sign-in account, so two demo
// logins for the same person (e.g. ngozi.eze@ and hod.sentback@) don't share their story.
import { useCallback, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { DECIDE_AFTER } from '../../data/requests'
import { useApp, type AppState } from '../../store/app'
import { ACCOUNTS } from '../../data/people'
import { APPROVALS, HOD_NOTES, TRANSFER_STAFF, TRANSFER_STAFF_SALES, type ApItem, type HodId } from '../../data/hod'
import { notesFor, type Note } from '../../data/notifications'
import { docNotes } from '../memos/HrDocs'
import { questionOf } from '../../data/memos'
import { hrDecision, hrNotes, mdState, type HrDecision } from '../hr/state'
import { recNotes, recHodNotes } from '../rec/state'
import { payNotes } from '../pay/state'
import { mdNotes } from '../md/state'
import { portalAt, portalOf, type PortalRole } from '../../portal/registry'
import { portalNotes } from '../../portal/notes'

export type Decision = { status: 'approved' | 'rejected' | 'returned' | 'forwarded'; text?: string; at: string }
/** Something the head of department sent on to HR or the MD; it's decided about 20 seconds later. */
export interface Sent { at: number; decideAt: number; data?: Record<string, unknown> }

export const HOD_DECIDE_AFTER = 20000

const k = (email: string | null, key: string) => `hod:${email ?? ''}:${key}`

export function hodGet<T>(s: AppState, key: string): T | undefined {
  return s.flags[k(s.accountEmail, key)] as T | undefined
}

/** HR's decision on an item a head of department sent on (same story item on both sides). */
const HR_ID: Record<string, string> = { 'tr-halima': 'trn-halima' }
export const hrOn = (s: Pick<AppState, 'flags'>, id: string) => hrDecision(s, HR_ID[id] ?? id)
/** Words for the Done tab once HR (and the MD) have acted. */
export function hrWord(d: HrDecision): [string, string] {
  if (d.status === 'rejected') return ['Not approved by HR', 'error']
  if (d.status === 'returned') return ['Returned by HR', 'warning']
  const m = mdState(d)
  if (m === 'waiting') return ['With the MD', 'info']
  if (m === 'rejected') return ['MD didn’t approve', 'error']
  return ['Approved', 'success']
}

export function useHod() {
  const app = useApp()
  const { s, setFlag, account } = app
  const me = (s.persona === 'bala' ? 'bala' : 'ngozi') as HodId
  const get = useCallback(<T,>(key: string) => s.flags[k(s.accountEmail, key)] as T | undefined, [s.flags, s.accountEmail])
  const put = useCallback((key: string, v: unknown) => setFlag(k(s.accountEmail, key), v), [setFlag, s.accountEmail])
  const decided = get<Record<string, Decision>>('decided') ?? {}
  const items = useMemo(() => APPROVALS.filter((a) => a.owner === me), [me])
  // Once Funke (HR) has decided something that passed through this head of department, it no longer waits here.
  const waiting = items.filter((a) => !decided[a.id] && !hrOn(s, a.id))
  const outcome = account?.outcome ?? 'approved'
  return {
    ...app, me, get, put, decided, items, waiting, outcome,
    plan: s.plan,
    /** Record a decision on an approval; a linked employee request (Halima's loan, training) follows it. */
    decide: (it: ApItem, status: Decision['status'], text?: string) => {
      put('decided', { ...decided, [it.id]: { status, text, at: 'Just now' } })
      if (it.reqId) {
        const r = s.requests.find((x) => x.id === it.reqId)
        if (r && r.status === 'waiting') {
          if (status === 'rejected') app.updateRequest(r.id, { status: 'rejected', rejectReason: text || r.rejectReason, decidedAt: 'Just now', data: { ...r.data, decideOnView: false, autoDecide: undefined } })
          else if (status === 'approved' && it.id.startsWith('tr-')) app.updateRequest(r.id, { status: 'approved', decidedAt: 'Just now', data: { ...r.data, decideOnView: false, autoDecide: undefined } })
          else if (status === 'approved' && it.id.startsWith('ex-')) app.updateRequest(r.id, { waitingOn: 'Chidi Nwosu (Finance)', sub: `${String(r.sub).split(' · ')[0]} · with Finance`, data: { ...r.data, managerApproved: true, minute: text, autoDecide: undefined, decideAt: undefined } })
          // Aisha's maternity leave: HR records it next (H4 lv-aisha), or the stand-in does about 20 s later.
          else if (status === 'approved' && it.id === 'ml-aisha') app.updateRequest(r.id, { waitingOn: 'With HR', data: { ...r.data, managerApproved: true, stage: 'hr', minute: text, decideOnView: false, autoDecide: 'approved', decideAt: Date.now() + DECIDE_AFTER } })
          else if (status === 'approved') app.updateRequest(r.id, { waitingOn: 'With HR', data: { ...r.data, managerApproved: true, stage: 'hr', minute: text, autoDecide: undefined, decideAt: undefined } })
        }
      }
    },
    /** Send something on to HR or the MD (probation review, requisition, appraisal, transfer). */
    send: (key: string, data?: Record<string, unknown>) => put('sent:' + key, { at: Date.now(), decideAt: Date.now() + HOD_DECIDE_AFTER, data } satisfies Sent),
    sent: (key: string) => get<Sent>('sent:' + key),
    /** 'waiting' until HR or the MD has decided, then this login's outcome */
    stateOf: (key: string): 'none' | 'waiting' | 'approved' | 'rejected' | 'returned' => {
      const x = get<Sent>('sent:' + key)
      if (!x) return 'none'
      // Funke's decision (HR approvals req-029, prob-peace, tf-fatima), and the MD's after her, win over the stand-in.
      const hrId = ({ requisition: 'req-029', probation: 'prob-peace', transfer: 'tf-fatima' } as Record<string, string>)[key]
      const hr = hrId ? hrOn(s, hrId) : undefined
      if (hr) {
        if (hr.status !== 'approved') return hr.status
        const m = mdState(hr)
        return m === 'waiting' || m === 'none' ? 'waiting' : m
      }
      return Date.now() >= x.decideAt ? outcome : 'waiting'
    },
  }
}

/** Head of department notifications (D1 · 55), plus outcomes of what they sent. */
export function hodNotes(s: AppState): (Note & { unread: boolean })[] {
  const acc = ACCOUNTS.find((a) => a.email === s.accountEmail)
  const me = (s.persona === 'bala' ? 'bala' : 'ngozi') as HodId
  const decided = hodGet<Record<string, Decision>>(s, 'decided') ?? {}
  const outcome = acc?.outcome ?? 'approved'
  const out: (Note & { unread: boolean })[] = []
  const done = (key: string) => { const x = hodGet<Sent>(s, 'sent:' + key); return x && Date.now() >= x.decideAt ? x : undefined }
  const push = (id: string, n: Omit<Note, 'id'>) => out.push({ ...n, id, unread: !s.readNotes.includes(id) })
  if (done('probation')) push('hod-prob-' + outcome, outcome === 'approved'
    ? { icon: 'CheckCircle', title: 'Peace Uche is confirmed', sub: 'Funke Adeyemi (HR) agreed with your review', time: 'Just now', to: '/hod/probation/outcome' }
    : { icon: 'ArrowUUpLeft', title: 'Probation review sent back to you', sub: 'Funke Adeyemi (HR) needs one change', time: 'Just now', to: '/hod/probation/outcome' })
  if (done('requisition')) push('hod-req-' + outcome, {
    icon: outcome === 'approved' ? 'CheckCircle' : outcome === 'rejected' ? 'XCircle' : 'ArrowUUpLeft',
    title: outcome === 'approved' ? 'Job requisition approved' : outcome === 'rejected' ? 'Requisition not approved' : 'Requisition sent back to you',
    sub: outcome === 'approved' ? 'HR can now post the job' : outcome === 'rejected' ? 'Adebayo Okafor (MD) gave a reason' : 'Funke Adeyemi (HR) needs one change',
    time: 'Just now', to: '/hod/hiring/outcome' })
  if (done('appraisal')) push('hod-appr-' + outcome, outcome === 'rejected'
    ? { icon: 'ArrowUUpLeft', title: 'HR changed one rating', sub: 'Musa Danjuma · overall 4 → 3', time: 'Just now', to: '/hod/performance/outcome' }
    : { icon: 'CheckCircle', title: 'Appraisals are final', sub: 'Adebayo Okafor (MD) signed the 2026 outcomes', time: 'Just now', to: '/hod/performance/outcome' })
  const tr = done('transfer')
  if (tr) {
    const d = (tr.data ?? {}) as { staff?: string; from?: string }
    const who = [...TRANSFER_STAFF, ...TRANSFER_STAFF_SALES].find((x) => x.value === d.staff)?.label ?? 'Fatima Bako'
    push('hod-tr-' + outcome, outcome === 'rejected'
      ? { icon: 'XCircle', title: 'Transfer not approved', sub: `${who} · Adebayo Okafor (MD) gave a reason`, time: 'Just now', to: '/hod/performance/transfer/outcome' }
      : { icon: 'CheckCircle', title: 'Transfer approved', sub: `${who} moves on ${d.from ?? ''}`, time: 'Just now', to: '/hod/performance/transfer/outcome' })
  }
  const base = HOD_NOTES[me]
    .filter((n) => !('ap' in n) || !decided[(n as { ap: string }).ap])
    .map((n) => ({ ...(n as Note), unread: !!n.unread && !s.readNotes.includes(n.id) }))
  if (me === 'ngozi' && questionOf(s.flags, '0170', me)?.reply) push('hod-0170-reply', { icon: 'ChatText', title: 'HR replied to your question', sub: 'Appraisal outcomes 2026: Sales', time: 'Just now', to: '/hod/memos/appraisal-outcomes' })
  return [...docNotes(s, me), ...out, ...base]
}

/** Paths both workspaces use (settings, notifications, search). Everything else belongs to one workspace. */
const SHARED = ['/notifications', '/search', '/me/settings', '/me/notifications', '/me/security', '/me/privacy', '/me/sign-out', '/no-access']
export const isShared = (p: string) => SHARED.some((x) => p === x || p.startsWith(x + '/'))

/** Which workspace the page belongs to: Head of department, HR manager or My space (S6 · 01). */
export function useSpace(): 'hod' | 'hr' | 'rec' | 'payroll' | 'md' | 'me' | PortalRole {
  const { account, s } = useApp()
  const here = useLocation().pathname
  const role = account?.role
  const portal = portalOf(role)
  if (portal) return portalAt(here) === portal || !portal.mySpace || (isShared(here) && s.flags.space !== 'me') ? portal.id : 'me'
  if (role !== 'hod' && role !== 'hr' && role !== 'rec' && role !== 'payroll' && role !== 'md') return 'me'
  if (role === 'md' && here.startsWith('/md')) return 'md'
  if (role === 'payroll' && here.startsWith('/payroll')) return 'payroll'
  if (role === 'hod' && here.startsWith('/hod')) return 'hod'
  if (role === 'hr' && here.startsWith('/hr')) return 'hr'
  if (role === 'rec' && here.startsWith('/rec')) return 'rec'
  if (isShared(here)) return s.flags.space === 'me' ? 'me' : role
  return 'me'
}

/** Notifications for the current workspace. */
export function useNotes() {
  const { s } = useApp()
  const space = useSpace()
  return space === 'hod' ? [...recHodNotes(s), ...hodNotes(s)] : space === 'hr' ? hrNotes(s) : space === 'rec' ? recNotes(s) : space === 'payroll' ? payNotes(s) : space === 'md' ? mdNotes(s) : portalOf(space) ? portalNotes(s, space as PortalRole) : [...docNotes(s, s.persona), ...notesFor(s)]
}
