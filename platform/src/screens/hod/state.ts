// Head of department state: what this login has decided and sent. Kept per sign-in account, so two demo
// logins for the same person (e.g. ngozi.eze@ and hod.sentback@) don't share their story.
import { companyIn, epcRun } from '../../data/group'
import { useCallback, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp, type AppState } from '../../store/app'
import { ACCOUNTS } from '../../data/people'
import { APPROVALS, HOD_NOTES, TRANSFER_STAFF, TRANSFER_STAFF_SALES, type ApItem, type HodId } from '../../data/hod'
import { notesFor, type Note } from '../../data/notifications'
import { docNotes } from '../memos/HrDocs'
import { questionOf, recPath } from '../../data/memos'
import { hrDecision, hrNotes, mdState, type HrDecision, loanGone } from '../hr/state'
import { recNotes, recHodNotes } from '../rec/state'
import { payNotes } from '../pay/state'
import { mdNotes } from '../md/state'
import { portalAt, portalOf, type PortalRole } from '../../portal/registry'
import { decideStep, hodFind, hodItem, hodLive, hodLiveNotes, replaced, stageOf, toldNotes, transferItem } from '../../data/live'
import { actingData, actingPath, actingRules, isActing, ruleText } from '../../data/acting'
import { portalNotes } from '../../portal/notes'

export type Decision = { status: 'approved' | 'rejected' | 'returned' | 'forwarded'; text?: string; at: string }
/** Something the head of department sent on to HR or the MD. `done`: the stand-in answered, because nobody was signed in to. */
export interface Sent { at: number; decideAt: number; done?: boolean; data?: Record<string, unknown> }

export const HOD_DECIDE_AFTER = 20000

const k = (email: string | null, key: string) => `hod:${email ?? ''}:${key}`

export function hodGet<T>(s: AppState, key: string): T | undefined {
  return s.flags[k(s.accountEmail, key)] as T | undefined
}

/** HR's decision on an item a head of department sent on (same story item on both sides). */
const HR_ID: Record<string, string> = { 'tr-halima': 'trn-halima' }
export const hrOn = (s: Pick<AppState, 'flags' | 'requests'>, id: string) => hrDecision(s, HR_ID[id] ?? id)
/** Words for the Done tab once HR (and the MD) have acted. */
export function hrWord(d: HrDecision): [string, string] {
  if (d.status === 'rejected') return ['Not approved by HR', 'error']
  if (d.status === 'returned') return ['Returned by HR', 'warning']
  const m = mdState(d)
  if (m === 'waiting') return ['With the MD', 'info']
  if (m === 'rejected') return ['MD did not approve', 'error']
  return ['Approved', 'success']
}

/** The HR approval that decides something a head of department sent, if HR has a page for it. */
export const hrIdOf = (key: string, x?: Sent) => (/^op-/.test(String(x?.data?.position ?? '')) ? undefined : key === 'transfer' ? transferItem(x?.data?.staff as string | undefined) : ({ requisition: 'req-029', probation: 'prob-peace' } as Record<string, string>)[key])
/** Where something sent to HR is: HR's own decision (and the MD's after it) first, then the stand-in's. */
export function sentState(s: AppState, key: string, x: Sent | undefined, outcome: 'approved' | 'rejected' | 'returned'): 'none' | 'waiting' | 'approved' | 'rejected' | 'returned' {
  if (!x) return 'none'
  const id = hrIdOf(key, x), hr = id ? hrOn(s, id) : undefined
  if (hr) {
    if (hr.status !== 'approved') return hr.status
    const m = mdState(hr)
    return m === 'none' ? (key === 'probation' ? 'approved' : 'waiting') : m
  }
  return x.done ? outcome : 'waiting'
}

export function useHod() {
  const app = useApp()
  const { s, setFlag, account } = app
  const me = (s.persona === 'bala' ? 'bala' : 'ngozi') as HodId
  const get = useCallback(<T,>(key: string) => s.flags[k(s.accountEmail, key)] as T | undefined, [s.flags, s.accountEmail])
  const put = useCallback((key: string, v: unknown) => setFlag(k(s.accountEmail, key), v), [setFlag, s.accountEmail])
  const decided = get<Record<string, Decision>>('decided') ?? {}
  const live = useMemo(() => hodLive(s, me).map(hodItem), [s, me])
  const items = useMemo(() => {
    const open = new Set(live.map((x) => x.id))
    const done = Object.keys(decided).filter((id) => !open.has(id) && !APPROVALS.some((a) => a.id === id)).map((id) => hodFind(s, id)).filter((x): x is ApItem => !!x)
    return [...live, ...APPROVALS.filter((a) => a.owner === me && (decided[a.id] || !replaced(s, a.id))), ...done]
  }, [live, me, s, decided])
  // Once Funke (HR) has decided something that passed through this head of department, it no longer waits here.
  const isLive = (id: string) => live.some((x) => x.id === id)
  const waiting = items.filter((a) => isLive(a.id) || (!decided[a.id] && !hrOn(s, a.id) && !loanGone(s, a.id, 'manager')))
  const outcome = account?.outcome ?? 'approved'
  return {
    ...app, me, get, put, decided, items, waiting, outcome, isLive,
    find: (id: string) => items.find((x) => x.id === id),
    plan: s.plan,
    /** Record decisions on one or several approvals; the employee's own request moves on with each. */
    decide: (it: ApItem | ApItem[], status: Decision['status'], text?: string) => {
      const list = Array.isArray(it) ? it : [it]
      put('decided', { ...decided, ...Object.fromEntries(list.map((x) => [x.id, { status, text, at: 'Just now' }])) })
      if (status === 'forwarded') return
      for (const x of list) {
        const r = x.reqId ? s.requests.find((y) => y.id === x.reqId) : undefined
        if (r && r.status === 'waiting' && stageOf(r) === 'manager') app.updateRequest(r.id, decideStep(r, status, me, text))
      }
    },
    /** Send something on to HR or the MD (probation review, requisition, appraisal, transfer). */
    send: (key: string, data?: Record<string, unknown>) => {
      const x = { at: Date.now(), decideAt: Date.now() + HOD_DECIDE_AFTER, data } satisfies Sent
      const id = hrIdOf(key, x)
      put('sent:' + key, x)
      // It is new to HR, whatever she decided about an earlier one.
      if (id && s.flags['hr:dec:' + id]) setFlag('hr:dec:' + id, undefined)
    },
    sent: (key: string) => get<Sent>('sent:' + key),
    /** 'waiting' until HR or the MD has decided, then this login's outcome */
    stateOf: (key: string) => sentState(s, key, get<Sent>('sent:' + key), outcome),
  }
}

/** Head of department notifications (D1 · 55), plus outcomes of what they sent. */
export function hodNotes(s: AppState): (Note & { unread: boolean })[] {
  const acc = ACCOUNTS.find((a) => a.email === s.accountEmail)
  const me = (s.persona === 'bala' ? 'bala' : 'ngozi') as HodId
  const decided = hodGet<Record<string, Decision>>(s, 'decided') ?? {}
  const account = acc?.outcome ?? 'approved'
  const out: (Note & { unread: boolean })[] = []
  let outcome = account
  // Sets `outcome` to what was decided, by HR and the MD or by their stand-in.
  const done = (key: string) => { const x = hodGet<Sent>(s, 'sent:' + key), st = sentState(s, key, x, account); if (st === 'none' || st === 'waiting') return undefined; outcome = st; return x }
  const push = (id: string, n: Omit<Note, 'id'>) => out.push({ ...n, id, unread: !s.readNotes.includes(id) })
  if (done('probation')) push('hod-prob-' + outcome, outcome === 'approved'
    ? { icon: 'CheckCircle', title: 'Peace Uche is confirmed', sub: 'Funke Adeyemi (HR) agreed with your review', time: 'Just now', to: '/hod/probation/outcome' }
    : { icon: 'ArrowUUpLeft', title: 'Probation review returned to you', sub: 'Funke Adeyemi (HR) needs one change', time: 'Just now', to: '/hod/probation/outcome' })
  if (done('requisition')) push('hod-req-' + outcome, {
    icon: outcome === 'approved' ? 'CheckCircle' : outcome === 'rejected' ? 'XCircle' : 'ArrowUUpLeft',
    title: outcome === 'approved' ? 'Job requisition approved' : outcome === 'rejected' ? 'Requisition not approved' : 'Requisition returned to you',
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
  for (const r of s.requests) if (isActing(r) && r.persona === me && ['approved', 'rejected'].includes(r.status)) {
    const d = actingData(r), ok = r.status === 'approved'
    push(`hod-act-${r.id}-${r.status}`, { icon: ok ? 'CheckCircle' : 'XCircle', title: ok ? 'Acting appointment approved' : 'Acting appointment not approved', sub: ok ? `${d.name} acts as ${d.title} from ${d.from}` : `${d.name} · ${r.data?.decidedBy === 'hr' ? 'Funke Adeyemi (HR)' : 'Adebayo Okafor (MD)'} gave a reason`, time: 'Just now', to: actingPath(r.id) })
  }
  const rules = actingRules(s.flags)
  if (rules.t) push('hod-acting-rules-' + rules.t, { icon: 'Flag', title: 'Rules for acting appointments changed', sub: `${rules.roles.length ? 'Other roles' : 'All roles'}: ${ruleText(rules)}`, time: 'Just now', to: '/hod/performance/acting' })
  const base = HOD_NOTES[me]
    .filter((n) => !('ap' in n) || !decided[(n as { ap: string }).ap])
    .map((n) => ({ ...(n as Note), unread: !!n.unread && !s.readNotes.includes(n.id) }))
  if (me === 'ngozi' && questionOf(s.flags, '0170', me)?.reply) push('hod-0170-reply', { icon: 'ChatText', title: 'HR replied to your question', sub: 'Appraisal outcomes 2026: Sales', time: 'Just now', to: '/hod/memos/appraisal-outcomes' })
  const live = [...hodLiveNotes(s, me), ...toldNotes(s, me)].map((n) => ({ ...(n as Note), unread: !s.readNotes.includes(n.id) }))
  return [...live, ...docNotes(s, me), ...out, ...base]
}

/** Paths both workspaces use (settings, notifications, search). Everything else belongs to one workspace. */
const SHARED = ['/notifications', '/search', '/me/settings', '/me/notifications', '/me/security', '/me/privacy', '/me/sign-out', '/no-access']
export const isShared = (p: string) => SHARED.some((x) => p === x || p.startsWith(x + '/'))

/** Which workspace the page belongs to: Head of department, HR manager or My space (S6 · 01). */
export function useSpace(): 'hod' | 'hr' | 'rec' | 'payroll' | 'md' | 'group' | 'company' | 'me' | PortalRole {
  const { account, s } = useApp()
  const here = useLocation().pathname
  const role = account?.role
  const portal = portalOf(role)
  if (portal) return portalAt(here) === portal || !portal.mySpace || (isShared(here) && s.flags.space !== 'me') ? portal.id : 'me'
  if (role !== 'hod' && role !== 'hr' && role !== 'rec' && role !== 'payroll' && role !== 'md') return 'me'
  if (role === 'md' && here.startsWith('/md')) return 'md'
  if (account?.group) {
    if (/^\/group(\/|$)/.test(here)) return 'group'
    if (/^\/company\//.test(here)) return 'company'
    if (isShared(here) && s.flags.space === 'group') return 'group'
    if (isShared(here) && String(s.flags.space).startsWith('co:')) return 'company'
  }
  if (role === 'payroll' && here.startsWith('/payroll')) return 'payroll'
  if (role === 'hod' && here.startsWith('/hod')) return 'hod'
  if (role === 'hr' && here.startsWith('/hr')) return 'hr'
  if (role === 'rec' && here.startsWith('/rec')) return 'rec'
  if (isShared(here)) return s.flags.space === 'me' ? 'me' : role
  return 'me'
}

/** McGeorge EPC's notifications for the MD. They stay in that company and in the group view. */
function epcNotes(s: AppState): (Note & { unread: boolean })[] {
  const base: Note[] = [
    ...(epcRun(s.flags) ? [] : [{ id: 'epc-run', icon: 'Stamp', title: 'McGeorge EPC Ltd: December pay run is awaiting your action', sub: 'From Boma Hart · reviewed by Ibiso Amachree', time: 'Today', unread: true, to: '/company/epc/payroll/dec' } as Note]),
    { id: 'epc-paye', icon: 'CheckCircle', title: 'McGeorge EPC Ltd: PAYE for November paid', sub: 'Rivers State IRS', time: '08/12/2026', to: '/company/epc/remittances' } as Note,
  ]
  return base.map((n) => ({ ...n, unread: !!n.unread && !s.readNotes.includes(n.id) }))
}

/** Everything new for this person at work, whichever workspace is open: their role's notifications and their own. */
export function useWorkNotes() {
  const { s, account } = useApp()
  const role = account?.role
  const own = useMemo(() => [...docNotes(s, s.persona), ...notesFor(s)], [s])
  const work = useMemo(() => (role && role !== 'employee' ? notesIn(s, role) : []), [s, role])
  return useMemo(() => [...work, ...own], [work, own])
}
/** Notifications for the current workspace. */
export function useNotes() {
  const { s } = useApp()
  const space = useSpace()
  const here = useLocation().pathname
  return notesIn(s, space, here)
}
function notesIn(s: AppState, space: string, here = ''): (Note & { unread: boolean })[] {
  return space === 'hod' ? [...recHodNotes(s), ...hodNotes(s)] : space === 'hr' ? hrNotes(s) : space === 'rec' ? [...docNotes(s, 'tolulope').map((n) => ({ ...n, to: recPath(n.to ?? '/memos') })), ...recNotes(s)] : space === 'payroll' ? payNotes(s) : space === 'md' ? mdNotes(s) : space === 'group' ? [...epcNotes(s), ...mdNotes(s)] : space === 'company' ? (companyIn(here, s.flags) === 'epc' ? epcNotes(s) : []) : portalOf(space) ? portalNotes(s, space as PortalRole) : [...docNotes(s, s.persona), ...notesFor(s)]
}
