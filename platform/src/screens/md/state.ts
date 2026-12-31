// Managing Director (MD) state. The MD gives second approvals on what HR, payroll and recruitment send on, so his
// decisions are written to their shared flags too (hr:dec:<id>, pay:dec:<key>:md, rec:offer:khadija) and to the
// linked employee request. His own record of each decision is `md:dec:<key>`; items waiting in the base story
// are `md:open:<key>` (seeded by the MD logins). Olumide Bankole, the second super admin, sees and decides the same.
import { useCallback } from 'react'
import { useApp, type AppState } from '../../store/app'
import { emekaMd, storyLoanReq } from '../../data/loans'
import { MD_ITEMS, MD_NOTES_BASE, MD_DONE_ORDER, MD_DONE_EXTRA, type MdChoice, type MdItem } from '../../data/md'
import { inviteItem, inviteOf, invitesOf, sampleReplaced } from '../../data/invites'
import { HR_MD_ITEMS } from '../../data/hr'
import { hrDecision, mdAnswer, mdState, type HrDecision } from '../hr/state'
import { memoLog, stepOf } from '../../data/memos'
import { decOf, flowState, liveApproval, liveInfo, liveKeys, sentOf } from '../pay/state'
import { rget } from '../rec/state'
import type { Offer } from '../rec/story'
import { packDec, packState, packsOf } from '../../data/packs'
import type { Note } from '../../data/notifications'
import type { Req } from '../../data/requests'
import { concernNote, concernReplied, concernReply, decideStep, holderOf, mdItem, mdLive, toldNotes } from '../../data/live'

type Flags = AppState['flags']
export interface MdDec { status: MdChoice; text?: string; at: string; t: number; by: string }

export const mget = <T,>(f: Flags, k: string) => f['md:' + k] as T | undefined
/** An item by its key; with the flags, also someone HR invited (data/invites). */
export const itemOf = (key: string, f?: Flags): MdItem | undefined => { const i = f && inviteOf(f, key); return i ? inviteItem(i) : MD_ITEMS.find((x) => x.key === key) }
export const pathOf = (it: Pick<MdItem, 'key' | 'section'>) => it.section === 'Memos' ? `/md/memos/${it.key}` : it.section === 'Admin users' ? `/md/admin-users/${it.key}` : `/md/approvals/${it.key}`

/** Is this item waiting for a super admin now? */
export function isWaiting(s: AppState, it: MdItem): boolean {
  const f = s.flags
  if (mget(f, 'dec:' + it.key)) return false
  if (it.hr) {
    const d = hrDecision(s, it.hr)
    if (d?.status === 'approved' && d.mdWait) return true
    if (d && (d.md || d.status !== 'approved')) return false
  }
  if (it.key === 'offer' && rget<Offer>(f, 'offer:khadija')?.stage === 'md') return true
  return !!mget(f, 'open:' + it.key)
}

/* ---------------- Live leave: heads of department and the HR manager send their own leave to the MD ---------------- */
const LEAVE_WHO: Record<string, { name: string; role: string; covering?: string }> = {
  ngozi: { name: 'Ngozi Eze', role: 'Head of Sales · Lagos HQ' },
  bala: { name: 'Bala Usman', role: 'Head of Operations · Kano' },
  funke: { name: 'Funke Adeyemi', role: 'HR manager · Lagos HQ' },
  adebayo: { name: 'Adebayo Okafor', role: 'Managing Director · Lagos HQ' },
}
const KIND: Record<string, string> = { annual: 'Annual', sick: 'Sick', casual: 'Casual', maternity: 'Maternity', exam: 'Exam', compassionate: 'Compassionate' }
/** Is a request from someone's own login waiting for this super admin (the MD's own only go to Olumide)? */
export const isMine = (s: AppState, r: Req) => r.status === 'waiting' && holderOf(r).includes(s.persona)
/** A request as an MD item: leave has its own Figma page, the rest share one. */
export const reqItem = (r: Req): MdItem => (r.type === 'leave' && r.data?.kind !== 'maternity' && LEAVE_WHO[r.persona] ? leaveItem(r) : mdItem(r))
/** A live leave request as an MD item, built from the Figma leave pages (M18, M19). */
export function leaveItem(r: Req): MdItem {
  const w = LEAVE_WHO[r.persona] ?? { name: r.persona, role: '' }
  const first = w.name.split(' ')[0]
  const d = r.data ?? {}
  const dates = `${String(d.from)} – ${String(d.to)}`
  const days = `${d.days} working day${Number(d.days) === 1 ? '' : 's'}`
  const hr = r.persona === 'funke'
  const records = hr ? 'Hauwa Sani (HR officer)' : 'Funke Adeyemi (HR)'
  return {
    key: 'lv-' + r.id, group: 'People', section: 'Approvals', title: `Leave · ${w.name}`, line: `${KIND[String(d.kind)] ?? 'Leave'} · ${dates} · ${days}`, since: `Since ${String(d.sentAt ?? '22/12/2026').slice(0, 5)}`,
    sub: `${r.persona === 'adebayo' ? 'The MD sends his own leave to you' : hr ? 'The HR manager sends her own leave to you' : 'Heads of department send their own leave to you'} · sent ${String(d.sentAt ?? '')}`,
    rows: [['Name', `${w.name} · ${w.role}`], ['Leave', `${KIND[String(d.kind)] ?? 'Leave'} · ${dates} · ${days}`], ['Covering', String(d.cover ?? '')], ['Phone while away', String(d.phone ?? '')]],
    note: `After you approve, ${records} records it.`,
    approve: { button: 'Approve', title: `Approve ${first}’s leave`, text: `${first} and ${records.split(' (')[0]} are notified.`, label: 'Your minute (optional)', value: 'Approved.',
      head: 'Leave approved', result: `${w.name} has been notified. ${records} records it next.`, rows: [['Leave', `${dates} · ${days}`], ['Approved', '{at}']] },
    reject: { button: 'Reject', title: `Reject ${first}’s leave`, text: `${first} sees your reason. ${r.persona === 'funke' ? 'Her' : r.persona === 'ngozi' ? 'Her' : 'His'} balance does not change.`, label: 'Reason (needed)', required: true, value: r.rejectReason ?? '',
      head: 'Leave not approved', result: `${w.name} has been notified.`, rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '22/12/2026, 10:40', done: `${KIND[String(d.kind)] ?? 'Leave'} · ${dates}`,
  }
}

/* ---------------- What waits on the MD ---------------- */
export interface Wait { key: string; group: 'Finance' | 'People'; title: string; line: string; badge: string; tone: string; to: string; icon: string }
const PAY_WAIT: Record<string, Omit<Wait, 'key'>> = {
  run: { group: 'Finance', title: 'Pay run · December 2026', line: 'Second approval · ₦59,062,476.89 net pay · reviewed by Chidi Nwosu 21/12', badge: 'Pay day 24/12', tone: 'warning', to: '/md/approvals/md-run', icon: 'run' },
  settle: { group: 'Finance', title: 'Final settlement · Tunde Bakare', line: '₦212,290.91 · from Ibrahim Musa (payroll) · 21/12', badge: 'Since 21/12', tone: '', to: '/md/approvals/md-settle', icon: 'settle' },
  grade: { group: 'Finance', title: 'Grade change · Grade 5', line: '+₦942,400.00 a month from 01/04/2027 · from Ibrahim Musa (payroll) · 28/12', badge: 'Since 28/12', tone: '', to: '/md/approvals/md-grade', icon: 'grade' },
}
export function waitingList(s: AppState): Wait[] {
  const f = s.flags
  const out: Wait[] = []
  for (const k of Object.keys(PAY_WAIT)) if (flowState(f, k) === 'md') out.push({ key: k, ...PAY_WAIT[k] })
  for (const k of liveKeys(f)) if (flowState(f, k) === 'md') { const i = liveInfo(f, k)!; out.push({ key: k, group: 'Finance', title: i.what, line: `${i.amount} · ${i.sub} · from Ibrahim Musa (payroll)`, badge: `Since ${sentOf(f, k)!.at.slice(0, 5)}`, tone: '', to: liveApproval(k, 'md'), icon: k.startsWith('rule-') ? 'grade' : 'run' }) }
  for (const it of MD_ITEMS) {
    if (it.section === 'Admin users' || !isWaiting(s, it)) continue
    out.push({ key: it.key, group: it.group, title: it.section === 'Memos' ? `Memo · ${it.title}` : it.title, line: it.line, badge: it.section === 'Memos' ? 'Sign' : it.since, tone: it.sinceTone ?? '', to: pathOf(it), icon: it.key })
  }
  for (const r of mdLive(s, s.persona)) { const it = reqItem(r); out.push({ key: it.key, group: it.group, title: it.title, line: it.line, badge: it.since, tone: '', to: `/md/approvals/${it.key}`, icon: r.type === 'leave' ? 'leave' : r.type === 'bank' ? 'bank' : it.group === 'Finance' ? 'loan' : r.data?.kind === 'appeal' ? 'appeal' : 'item' }) }
  return out
}
/** Admin accounts waiting for a super admin (M3 · 02). */
export const accountsWaiting = (s: AppState) => [...MD_ITEMS.filter((it) => it.section === 'Admin users' && !(it.key === 'oluwaseun' && sampleReplaced(s.flags))), ...invitesOf(s.flags).filter((i) => i.role !== 'employee').map(inviteItem)].filter((it) => isWaiting(s, it))

/** In the story the MD signed memo 087 on 08/12. That only holds until someone acts on the memo in this demo room:
 *  then it is signed when he (or his stand-in) really signs it. */
export function memo087Signed(s: AppState): boolean {
  const d = hrDecision(s, 'memo-087')
  const log = memoLog(s.flags)
  if (!d && !log.length) return true
  return mdState(d) === 'approved' || stepOf(log) === 'signed'
}

/* ---------------- Done (M1 · 09) ---------------- */
export interface DoneRow { key: string; title: string; line: string; badge: string; tone: string; to?: string }
const WORD: Record<MdChoice, string> = { approved: 'Approved', rejected: 'Not approved', returned: 'Returned' }
export function doneList(s: AppState): DoneRow[] {
  const f = s.flags
  const live: DoneRow[] = []
  const PAY_NAMES: Record<string, [string, string]> = { run: ['Pay run · December 2026', '₦59,062,476.89 · 207 staff'], settle: ['Final settlement · Tunde Bakare', '₦212,290.91'], grade: ['Grade change · Grade 5', '+₦942,400.00 a month'] }
  for (const k of Object.keys(PAY_NAMES)) {
    const d = decOf(f, k, 'md')
    if (d) live.push({ key: k, title: PAY_NAMES[k][0], line: `${PAY_NAMES[k][1]} · ${d.status === 'approved' ? 'approved' : 'rejected'} ${d.at}`, badge: d.status === 'approved' ? 'Approved' : 'Rejected', tone: d.status === 'approved' ? 'success' : 'error', to: `/md/approvals/md-${k}/done` })
  }
  for (const k of liveKeys(f)) {
    const d = decOf(f, k, 'md')
    const i = liveInfo(f, k)
    if (d && i) live.push({ key: k, title: i.what, line: `${i.amount} · ${d.status === 'approved' ? 'approved' : 'rejected'} ${d.at}`, badge: d.status === 'approved' ? 'Approved' : 'Rejected', tone: d.status === 'approved' ? 'success' : 'error', to: `${liveApproval(k, 'md')}/done` })
  }
  const decs = Object.keys(f).filter((k) => k.startsWith('md:dec:')).map((k) => [k.slice(7), f[k] as MdDec] as const).sort((a, b) => b[1].t - a[1].t)
  for (const [key, d] of decs) {
    const it = itemOf(key, f) ?? (key.startsWith('lv-') ? { title: String((f['md:lvname:' + key] as string) ?? 'Leave'), done: '', section: 'Approvals' } : undefined)
    if (!it) continue
    const memo = 'section' in it && it.section === 'Memos'
    const appeal = key === 'appeal'
    const concern = key.startsWith('lv-CN-')
    const badge = concern ? 'Closed' : appeal ? (d.status === 'approved' ? 'Upheld' : 'Decided') : memo && d.status === 'approved' ? 'Signed' : memo && d.status === 'returned' ? 'Returned' : WORD[d.status]
    live.push({ key, title: memo ? `Memo · ${it.title}` : it.title, line: `${it.done ? it.done.split(' · ').filter((x) => !/approved|decided|signed/.test(x)).join(' · ') + ' · ' : ''}${d.status === 'approved' ? (memo ? 'signed' : concern ? 'closed' : 'approved') : 'decided'} ${d.at}`, badge, tone: d.status === 'approved' || appeal ? 'success' : d.status === 'returned' ? 'warning' : 'error', to: `/md/done/${key}` })
  }
  const base: DoneRow[] = []
  for (const key of MD_DONE_ORDER) {
    const it = itemOf(key)
    if (key === 'memo087' && !memo087Signed(s)) continue
    if (!it) { const x = MD_DONE_EXTRA.find((e) => e.key === key); if (x) base.push({ key, title: x.title, line: x.line, badge: x.badge, tone: 'success' }); continue }
    if (!it.base || mget(f, 'dec:' + key) || isWaiting(s, it) || (key === 'loan' && storyLoanReq(s)?.status !== 'approved')) continue
    base.push({ key, title: it.section === 'Memos' ? `Memo · ${it.title}` : it.title, line: it.done, badge: it.doneBadge ?? 'Approved', tone: 'success', to: `/md/done/${key}` })
  }
  return [...live, ...base]
}

/* ---------------- Notifications (M1 · 12) ---------------- */
export function mdNotes(s: AppState): (Note & { unread: boolean; group?: string })[] {
  const f = s.flags
  const waiting = new Set(waitingList(s).map((w) => w.key))
  const out: (Note & { unread: boolean; group?: string })[] = []
  for (const w of waitingList(s)) {
    const c = w.key.startsWith('lv-CN-') ? s.requests.find((r) => r.id === w.key.slice(3)) : undefined
    if (c) {
      if (!concernReplied(c)) { const n = concernNote(c, 'md', w.to); out.push({ ...(n as Note), unread: !s.readNotes.includes(n.id), group: 'Today' }) }
      continue
    }
    if (MD_NOTES_BASE.some((n) => n.key === w.key) || f['md:open:' + w.key]) continue
    const id = `md-n-live-${w.key}`
    out.push({ id, icon: 'Stamp', title: `${w.title} is awaiting your action`, sub: w.line, time: 'Today', to: w.to, unread: !s.readNotes.includes(id), group: 'Today' })
  }
  // Requests that wait on their own pages, not in Approvals. Sample ones aren't news, so only those sent in the demo.
  const ask = (key: string, sentAt: number | undefined, n: Pick<Note, 'icon' | 'title' | 'sub' | 'to'>) => {
    if (!sentAt || !f['md:open:' + key]) return
    const id = `md-n-${key}-${sentAt}`
    out.push({ ...n, id, time: 'Today', unread: !s.readNotes.includes(id), group: 'Today' })
  }
  const pack = f['compliance:tender'] as { t: number; fixed?: boolean } | undefined
  if (!f['md:tender'] && !pack?.fixed) ask('tender', pack?.t, { icon: 'Stamp', title: 'Tender pack · FCT Water Board is awaiting your action', sub: 'From Amaka Obi · tender closes 15/12/2026', to: '/md/tender-packs/fct' })
  // Packs Amaka built from an empty form.
  const tell = (id: string, n: Pick<Note, 'icon' | 'title' | 'sub' | 'to'>) => out.push({ ...n, id, time: 'Today', unread: !s.readNotes.includes(id), group: 'Today' })
  for (const p of packsOf(f)) {
    const st = packState(f, p)
    if (st === 'waiting') tell(`md-n-pack-${p.id}-${p.sent!.round}`, { icon: 'Stamp', title: `Tender pack · ${p.buyer} is awaiting your action`, sub: `From Amaka Obi · tender closes ${p.closes}`, to: `/md/tender-packs/${p.id}` })
    if (st === 'withdrawn' && packDec(f, p)?.withdrawn?.by === 'amaka') tell(`md-n-pack-${p.id}-off`, { icon: 'XCircle', title: `Amaka Obi withdrew the ${p.buyer} link`, sub: 'No one can open the pack now', to: `/md/tender-packs/${p.id}/activity` })
  }
  if (!f['md:support']) ask('support', (f['platform:support'] as { t: number } | undefined)?.t, { icon: 'Stamp', title: 'WorkMerate support is requesting access', sub: 'Tolu Adewale · ticket WM-SUP-20418', to: '/md/support' })
  for (const it of accountsWaiting(s)) ask(it.key, f['admin:sent:' + it.key] as number | undefined, { icon: 'Stamp', title: `${it.title} is awaiting your action`, sub: it.line, to: pathOf(it) })
  const wd = f['md:tender'] as { withdrawn?: boolean; by?: string } | undefined
  if (wd?.withdrawn && wd.by === 'amaka') ask('tender', (pack?.t ?? 0) + 1, { icon: 'XCircle', title: 'Amaka Obi withdrew the FCT Water Board link', sub: 'No one can open the pack now', to: '/md/tender-packs/fct/activity' })
  for (const n of toldNotes(s, s.persona)) out.push({ ...(n as Note), unread: !s.readNotes.includes(n.id), group: 'Today' })
  for (const n of MD_NOTES_BASE) {
    if ((n.key && !waiting.has(n.key)) || (n.id === 'md-n-emeka' && emekaMd(f) !== 'approved')) continue
    // Reviewed or sent in the demo rather than in the sample story: news again, even if he saw the sample note.
    const t = n.key === 'run' ? decOf(f, 'run', 'chidi')?.t : n.key === 'settle' ? sentOf(f, 'settle')?.t : 0
    const id = t ? `${n.id}-${t}` : n.id
    out.push({ ...(n as unknown as Note), id, unread: (n.unread || !!t) && !s.readNotes.includes(id), group: t ? 'Today' : n.group, ...(t ? { time: 'Today' } : {}) })
  }
  if (mget(f, 'day') === '26/12' || (s.flags.space === 'md' && mdDay(s) === '26/12')) out.unshift({ id: 'md-n-overdue', icon: 'Warning', title: 'NHF for November is overdue', sub: 'Due 25/12/2026 · no payment recorded · 08:00', time: '26/12/2026', to: '/md/compliance/nhf', unread: !s.readNotes.includes('md-n-overdue'), group: 'Today' })
  return out
}

/** The story day for this login: Tuesday 22/12 or Saturday 26/12 (NHF overdue). */
export const mdDay = (s: AppState) => (s.accountEmail === 'md.overdue@mcgeorgeconsulting.com' ? '26/12' : '22/12')

/* ---------------- The hook ---------------- */
export function useMd() {
  const app = useApp()
  const { s, set, person, toast } = app
  const f = s.flags
  const get = useCallback(<T,>(k: string) => mget<T>(s.flags, k), [s.flags])
  const put = useCallback((k: string, v: unknown) => app.setFlag('md:' + k, v), [app])
  const waiting = waitingList(s)
  const olumide = person.id === 'olumide'
  const name = `${person.first} ${person.last}`

  /** Record a decision, and carry it to HR, recruitment and the employee's request. */
  const decide = (it: MdItem, status: MdChoice, text: string | undefined, req?: Req) => {
    const t = Date.now()
    const w: Record<string, unknown> = { ['md:dec:' + it.key]: { status, text: text || undefined, at: it.at, t, by: person.id } satisfies MdDec }
    if (req) w['md:lvname:' + it.key] = it.title
    if (it.hr) {
      const hi = HR_MD_ITEMS.find((x) => x.id === it.hr)
      const cur = hrDecision(s, it.hr) ?? { status: 'approved' as const, text: it.hrMinute?.[0] || undefined, at: it.hrMinute?.[1] ?? it.at }
      const a = mdAnswer(s, hi ?? ({ id: it.hr, at: it.at } as unknown as Parameters<typeof mdAnswer>[1]), cur, status === 'approved' ? 'approved' : 'rejected', text, it.at)
      w['hr:dec:' + it.hr] = a.dec satisfies HrDecision
      if (a.req) w.__req = a.req
    }
    if (it.key === 'offer') {
      const o = rget<Offer>(f, 'offer:khadija')
      if (o?.stage === 'md') w['rec:offer:khadija'] = status === 'approved'
        ? { ...o, stage: 'sent', due: undefined, t: { ...o.t, md: '10/12/2026, 15:20', sent: '10/12/2026, 15:21' } }
        : { ...o, stage: 'notapproved', due: undefined, backText: text, t: { ...o.t, md: '10/12/2026, 15:20' } }
    }
    if (req) w.__req = { id: req.id, p: decideStep(req, status, person.id as Req['persona'], text, { mdMinute: text }) }
    const rq = w.__req as { id: string; p: Partial<Req> } | undefined
    delete w.__req
    set((p) => ({ flags: { ...p.flags, ...w }, requests: rq ? p.requests.map((x) => (x.id === rq.id ? { ...x, ...rq.p } as Req : x)) : p.requests }))
  }
  /** A message on a named concern; it stays open. */
  const reply = (req: Req, text: string) => app.updateRequest(req.id, concernReply(req, person.id as Req['persona'], text))
  const dec = (key: string) => mget<MdDec>(f, 'dec:' + key)
  return {
    ...app, f, get, put, waiting, olumide, name, decide, reply, dec, day: mdDay(s),
    toastMsg: toast,
    /** delegation (M28): undefined = Funke acts 15/12/2026 – 02/01/2027 (the base story) */
    deleg: (mget<{ stopped?: boolean; who?: string; from?: string; to?: string; at?: string }>(f, 'deleg') ?? { who: 'Funke Adeyemi', from: '15/12/2026', to: '02/01/2027', at: '14/12/2026, 17:30' }),
    memoCount: waitingList(s).filter((w) => w.key === 'run' || itemOf(w.key)?.section === 'Memos').length,
    complianceCount: 1,
  }
}
