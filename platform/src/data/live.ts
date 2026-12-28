// Requests people send from their own login, and who has each one now. The story's sample approvals are fixed lists;
// this turns every new request into an item on the right approver's list (head of department, HR, finance, MD), moves
// it to the next approver when someone decides, and tells the stand-ins whose turn it is so they can stay out of it.
import { PEOPLE, type PersonaId } from './people'
import { monthsText } from './dates'
import { APPROVALS, type ApItem, type Block, type HodId } from './hod'
import { HR_APPROVALS, type HrBlock, type HrGroup, type HrItem } from './hr'
import type { MdItem } from './md'
import { actingData, actingTotal, aMonth, isActing, period } from './acting'
import { beneficiaryText, type Ben } from './beneficiaries'
import { changesOf } from './details'
import { DECIDE_AFTER, initialRequests, type Req, type ReqStatus } from './requests'

type State = { requests: Req[]; flags: Record<string, unknown> }
export type Step = 'guarantor' | 'manager' | 'hr' | 'finance' | 'payroll' | 'md' | 'coop'

/* ---------------- Who has it ---------------- */
export const fullName = (p: PersonaId) => `${PEOPLE[p].first} ${PEOPLE[p].last}`
const BY_NAME = Object.fromEntries((Object.keys(PEOPLE) as PersonaId[]).map((p) => [fullName(p), p])) as Record<string, PersonaId>
export const managerOf = (p: PersonaId): PersonaId | undefined => BY_NAME[PEOPLE[p].manager]
const SUPER: PersonaId[] = ['adebayo', 'olumide']
const HE: PersonaId[] = ['kunle', 'tunde', 'ibrahim', 'chidi', 'bala', 'adebayo', 'olumide', 'oluwaseun', 'emekan']
const his = (p: PersonaId) => (HE.includes(p) ? 'his' : 'her')
const His = (p: PersonaId) => (HE.includes(p) ? 'His' : 'Her')

const ZAINAB = 'Zainab Ibrahim'
/** Zainab is the only guarantor with a login; the others are answered for. */
export const asksZainab = (r: Req) => r.data?.guarantorAccepted !== ZAINAB && ((r.data?.guarantors as string[]) ?? [r.data?.g1, r.data?.g2]).includes(ZAINAB)

const ORDER = (r: Req): Step[] => {
  const d = r.data ?? {}
  switch (r.type) {
    case 'leave': return d.kind === 'maternity' ? ['manager', 'hr'] : ['manager']
    case 'overtime': case 'correction': case 'training': return ['manager']
    case 'loan': case 'advance': return d.guarantors ? ['guarantor', 'manager', 'hr', 'md'] : ['manager', 'hr', 'md']
    case 'expense': return d.big ? ['manager', 'finance'] : ['manager']
    case 'bank': return ['hr', 'md']
    case 'details': case 'letter': case 'question': return ['hr']
    case 'concern': return d.wrong || r.persona === 'funke' ? ['md'] : ['hr'] // HR never handles its own grievance
    case 'rent': case 'relief': return ['payroll']
    case 'cooperative': return d.kind === 'loan' ? ['guarantor', 'coop'] : ['coop']
    case 'withdrawal': return ['coop']
    case 'acting': return ['hr', 'md']
    case 'other': return d.kind === 'appeal' ? ['hr', 'md'] : d.kind === 'resign' || r.id === 'PIP-CHECKIN' ? ['manager'] : []
    default: return []
  }
}
const holdersOf = (r: Req, step: Step): PersonaId[] => {
  const m = managerOf(r.persona)
  // Ibrahim can't check his own claim, so Chidi does.
  if (step === 'payroll' && r.persona === 'ibrahim') return ['chidi']
  const all: PersonaId[] = step === 'manager' ? (m && SUPER.includes(m) ? SUPER : m ? [m] : []) : step === 'hr' ? ['funke'] : step === 'finance' ? ['chidi'] : step === 'payroll' ? ['ibrahim'] : step === 'md' ? SUPER : step === 'coop' ? ['yetunde'] : asksZainab(r) ? ['zainab'] : []
  return all.filter((p) => p !== r.persona)
}
/** The steps a request goes through. Nobody decides their own, and nobody decides the same request twice. */
export function chainOf(r: Req): Step[] {
  const out: Step[] = []
  for (const step of ORDER(r)) {
    if (step !== 'guarantor') {
      const h = holdersOf(r, step)
      if (!h.length || out.some((x) => x !== 'guarantor' && holdersOf(r, x).join() === h.join())) continue
    }
    out.push(step)
  }
  return out
}
export function stageOf(r: Req): Step | undefined {
  const chain = chainOf(r), st = r.data?.stage as Step | undefined
  if (st && chain.includes(st)) return st
  if (r.data?.managerApproved) return chain[chain.indexOf('manager') + 1] ?? chain[chain.length - 1]
  return chain[0]
}
/** Everyone who can decide a waiting request right now. */
export function holderOf(r: Req): PersonaId[] {
  const step = stageOf(r)
  if (r.status !== 'waiting' || !step) return []
  // The story's bank change: HR checked it once and the MD has it, and both logins can still act on it.
  if (r.id === 'BNK-0412' && !r.data?.stage) return ['funke', ...SUPER]
  return holdersOf(r, step)
}
export const laterHolders = (r: Req): { step: Step; who: PersonaId[] }[] => { const c = chainOf(r); return c.slice(c.indexOf(stageOf(r)!) + 1).map((step) => ({ step, who: holdersOf(r, step) })) }

const LABEL: Record<Step, (r: Req) => string> = {
  guarantor: () => 'Guarantor', manager: (r) => PEOPLE[r.persona].manager, hr: () => 'With HR', finance: () => 'Chidi Nwosu (Finance)', payroll: () => 'Payroll', md: () => 'Adebayo Okafor (MD)', coop: () => 'Yetunde Bakare',
}
const tail = (sub: string, end: string) => `${sub.replace(/ · (waiting for|with) .*$/i, '').replace(/^(Sent to|With) .*$/, '')} · ${end}`.replace(/^ · /, '')

export interface TrailEntry { step: Step; by: string; text?: string }
/** What one person's decision does to the request: on to the next approver, or finished. */
export function decideStep(r: Req, status: 'approved' | 'rejected' | 'returned', by: PersonaId, text?: string, more?: Record<string, unknown>): Partial<Req> {
  const step = stageOf(r)!
  const chain = chainOf(r), next = chain[chain.indexOf(step) + 1]
  const trail: TrailEntry[] = [...((r.data?.trail as TrailEntry[]) ?? []), { step, by: fullName(by), text: text || undefined }]
  const data: Record<string, unknown> = { ...r.data, decideOnView: false, autoDecide: undefined, decideAt: undefined, trail, decidedBy: step, ...(step === 'manager' ? { managerApproved: status === 'approved', minute: text || undefined } : {}), ...more }
  if (status !== 'approved') {
    return { status, decidedAt: 'Just now', sub: tail(r.sub, status === 'returned' ? 'returned to you' : 'not approved'), ...(status === 'returned' ? { returnReason: text || r.returnReason } : { rejectReason: text || r.rejectReason }), data: { ...data, stage: step } }
  }
  if (next) return { waitingOn: LABEL[next](r), sub: tail(r.sub, `with ${LABEL[next](r).replace('With HR', 'Funke Adeyemi (HR)')}`), data: { ...data, stage: next, autoDecide: 'approved', decideAt: Date.now() + DECIDE_AFTER } }
  const done: ReqStatus = r.type === 'letter' || r.type === 'question' || r.type === 'concern' ? 'done' : 'approved'
  return { status: done, decidedAt: 'Just now', sub: tail(r.sub, done === 'done' ? (r.type === 'letter' ? 'issued' : r.type === 'concern' ? 'closed' : 'answered') : 'approved'), data }
}
/** The stand-in's answer to the whole request, when nobody who decides it is signed in. */
export function standIn(r: Req, outcome: ReqStatus): Partial<Req> {
  if (r.type === 'concern') return concernStandIn(r)
  if ((outcome === 'approved' || outcome === 'done') && chainOf(r).length) {
    const p = passTo(r)
    if (p.status && p.status !== 'waiting') return p
  }
  return { status: outcome, decidedAt: 'Just now', data: { ...r.data, autoDecide: undefined, decideAt: undefined } }
}
/** Stands in for the people before `until`, so the request reaches someone who is really signed in. */
export function passTo(r: Req, until?: Step): Partial<Req> {
  let cur = r, p: Partial<Req> = {}
  for (let i = 0; i < 6 && cur.status === 'waiting' && (!until || stageOf(cur) !== until); i++) {
    const p2 = decideStep(cur, 'approved', holdersOf(cur, stageOf(cur)!)[0] ?? 'zainab')
    p = { ...p, ...p2 }; cur = { ...cur, ...p2 }
  }
  return p
}

/* ---------------- Named concerns ---------------- */
/** One message on a grievance or report sent with a name. `auto` is a stand-in's. Anonymous reports never use this (WbLine). */
export interface ConcernLine { by: 'sender' | 'handler'; who: string; text: string; t: number; auto?: boolean }
export const concernLines = (r: Req): ConcernLine[] => (r.data?.thread as ConcernLine[] | undefined) ?? []
/** Who handles a concern from this person: the MD for wrongdoing, HR for a grievance, and never the sender. */
export const concernTo = (p: PersonaId, wrong: boolean) => (!wrong && p !== 'funke' ? 'Funke Adeyemi (HR)' : p === 'adebayo' ? 'Olumide Bankole (Executive Director)' : 'Adebayo Okafor (MD)')
export const concernNoun = (r: Req) => (r.data?.wrong ? 'report' : 'grievance')
/** The latest message is from the person handling it, so it waits on the sender. */
export const concernReplied = (r: Req) => concernLines(r).slice(-1)[0]?.by === 'handler'
const fromSender = (r: Req) => concernLines(r).filter((x) => x.by === 'sender').length
/** A reply from HR or the MD. The concern stays open until they close it. */
export const concernReply = (r: Req, by: PersonaId, text: string, auto?: boolean): Partial<Req> => ({
  data: { ...r.data, autoDecide: undefined, decideAt: undefined, thread: [...concernLines(r), { by: 'handler', who: fullName(by), text, t: Date.now(), ...(auto ? { auto } : {}) }] satisfies ConcernLine[] },
})
/** More from the sender. The stand-in answers again only if no real person has replied so far. */
export const concernAdd = (r: Req, text: string): Partial<Req> => {
  const auto = concernLines(r).every((x) => x.by === 'sender' || x.auto)
  return { data: { ...r.data, autoDecide: auto ? 'done' : undefined, decideAt: auto ? Date.now() + DECIDE_AFTER : undefined, thread: [...concernLines(r), { by: 'sender', who: fullName(r.persona), text, t: Date.now() }] satisfies ConcernLine[] } }
}
/** The stand-in replies once, then closes the concern after the sender has answered. */
function concernStandIn(r: Req): Partial<Req> {
  const by = holderOf(r)[0]
  if (!by) return { data: { ...r.data, autoDecide: undefined, decideAt: undefined } }
  if (!concernLines(r).some((x) => x.by === 'handler')) return concernReply(r, by, r.data?.wrong ? 'An investigation has started. Please share the dates if you can.' : 'Thank you for raising this. Please share any dates or details that will help me review it.', true)
  const text = r.data?.wrong ? 'The investigation is complete and action has been taken. Thank you for your report.' : 'Your grievance has been reviewed and action has been taken. Thank you for raising it.'
  return decideStep(r, 'approved', by, text, { reply: text })
}
export function ago(t: number): string {
  const m = Math.floor((Date.now() - t) / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24)
  return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : h < 24 ? `${h} h ago` : `${d} day${d === 1 ? '' : 's'} ago`
}
const talk = (r: Req): [string, string][] => concernLines(r).map((x) => [`${x.who} · ${ago(x.t).toLowerCase()}`, x.text])

/* ---------------- Words and figures ---------------- */
const naira = (x: unknown) => '₦' + Number(x ?? 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const LEAVE: Record<string, string> = { annual: 'Annual', sick: 'Sick', casual: 'Casual', maternity: 'Maternity', exam: 'Exam', compassionate: 'Compassionate' }
const short = (d: unknown) => String(d ?? '').slice(0, 5)
const days = (n: unknown) => `${n} working day${Number(n) === 1 ? '' : 's'}`
const roleOf = (p: PersonaId) => `${PEOPLE[p].title} · ${PEOPLE[p].dept}, ${PEOPLE[p].location.replace(/^Head office, | branch$/g, '')}`
const loanName = (r: Req) => (r.type === 'advance' ? 'Salary advance' : r.data?.topUp ? 'Loan top-up' : r.data?.kind === 'car' ? 'Car loan' : r.title.replace(/^Loan$/, 'Staff loan'))

interface Said { what: string; line: string; head: [string, string, string]; rows: [string, string][]; money?: boolean }
/** What was asked for, in the words every approver sees. */
function said(r: Req): Said {
  const d = r.data ?? {}, p = r.persona
  const sent = String(d.sentAt ?? r.created)
  const row = (...x: unknown[]) => (x as ([string, unknown] | false | undefined)[]).filter((y): y is [string, unknown] => !!y && y[1] !== undefined && y[1] !== '').map(([a, b]) => [a, String(b)] as [string, string])
  switch (r.type) {
    case 'leave': {
      const kind = LEAVE[String(d.kind)] ?? 'Leave'
      const n = d.weeks ? `${d.weeks} weeks` : days(d.days)
      return { what: `${kind} leave`, line: `${kind} · ${short(d.from)} – ${short(d.to)} · ${d.weeks ? n : `${d.days} day${Number(d.days) === 1 ? '' : 's'}`}`, head: [`${kind} leave`, `${d.from} – ${d.to}`, n], rows: row(['Covering', d.cover], ['Phone while away', d.phone], ['Requested', sent]) }
    }
    case 'loan': case 'advance':
      return { what: loanName(r), line: `${loanName(r)} · ${naira(d.amount).replace(/\.00$/, '')} · ${monthsText(d.months)}`, money: true, head: [`${loanName(r)}${d.purpose && r.type === 'loan' ? ` · ${String(d.purpose).toLowerCase()}` : ''}`, naira(d.amount), `${naira(d.monthly)} a month for ${monthsText(d.months)}, from January 2027.${d.interest ? ` ${naira(d.interest)} interest in total.` : ' No interest.'}`], rows: row(d.topUp && d.replaces && ['Current loan, outstanding', naira(d.owed)], d.topUp && ['Additional amount', naira(d.more)], d.topUp && d.replaces && ['New loan', `${naira(d.amount)} · replaces the current loan`], d.guarantors && ['Guarantor', `${(d.guarantors as string[]).join(' and ')} · accepted`], ['Requested', sent]) }
    case 'expense':
      return { what: 'Expense claim', line: `${d.type} · ${naira(d.amount)}`, money: true, head: [`Expense · ${String(d.type).toLowerCase()}`, naira(d.amount), String(d.purpose ?? '')], rows: row(['Date', d.date], ['Receipt', `${d.receipt ?? 'SS-0041287'} · photo attached`], ['Requested', sent]) }
    case 'training':
      return { what: 'Training request', line: `${r.title.replace('Training: ', '')} · ${d.when}`, head: ['Training', r.title.replace('Training: ', ''), String(d.when ?? '')], rows: row(['Reason', d.why], ['Requested', sent]) }
    case 'overtime':
      return { what: 'Overtime', line: 'Overtime · 2 h 10 min on Thu 03/12', head: ['Overtime', '2 h 10 min', 'Thu 03/12/2026 · shift 08:00 – 17:00 · out 19:10'], rows: row(['Reason', d.why]) }
    case 'correction':
      return { what: 'Time correction', line: r.title.replace('Time correction · ', 'Time correction · '), head: ['Time correction', r.title.replace('Time correction · ', ''), r.sub.split(' · ')[0]], rows: row([`${His(p)} note`, d.why], ['Photo of the register', d.photo ? 'Attached' : undefined]) }
    case 'bank':
      return { what: 'Bank account change', line: 'Bank account change', head: ['New bank account', String(d.to), `Now ${d.from}`], rows: row(['Name on the account', d.name], ['Confirmed with', 'A code sent to the phone on record'], ['Sent', sent]) }
    case 'letter':
      return { what: r.title, line: r.title, head: ['Letter', r.title, r.sub.replace(/ · with HR$/i, '')], rows: row(['For', d.purpose === 'Something else' ? d.other : d.purpose], ['Addressed to', d.addressedTo], ['Shows salary', d.salary === true ? 'Yes' : undefined], ['Requested', sent]) }
    case 'details':
      if (d.kind === 'personal') return { what: 'Change request', line: String(d.summary), head: ['Change request', String(d.summary), 'Personal details'], rows: row(...changesOf(r).map((x) => [x.label, `${x.before} → ${x.after}`] as [string, string]), ['Requested', sent]) }
      return { what: d.kind === 'hmo' ? 'HMO family request' : r.title, line: `${r.title} · ${r.sub.split(' · ')[0]}`, head: [r.title, d.kind === 'hmo' ? String(d.name) : r.sub.split(' · ')[0], d.kind === 'hmo' ? `${d.who} · Hygeia HMO Silver` : 'Staff record'],
        rows: row(['Date of birth', d.dob], ['Hospital', d.clinic], ['Current list', d.kind === 'beneficiaries' && d.before ? beneficiaryText(d.before as Ben[]) : undefined], ...((d.list as { name: string; rel: string; share: unknown }[] | undefined) ?? []).map((b) => [b.name, `${b.rel} · ${b.share}%`] as [string, string]), ['What changes', d.summary], ['New phone number', d.phone], ['Requested', sent]) }
    case 'acting': {
      const x = actingData(r)
      return { what: 'Acting appointment', line: `${x.name} · ${x.title} · ${short(x.from)} – ${x.to}`, head: ['Acting appointment', `${x.name} to act as ${x.title}`, `${x.where} · ${period(x)}`], rows: row(['Person to act', `${x.name} · ${x.staffId} · ${x.job}`], ['Position holder', x.since ? `${x.holder} · ${x.why.toLowerCase()} on ${x.since}` : `${x.holder} · ${x.why.toLowerCase()}`], ['Acting allowance', `${aMonth(x)} · ${naira(actingTotal(x))} in total, taxed`], ['Company rule', x.rule], ['Reason', x.reason], ['Memo', x.memo], ['Requested', sent]) }
    }
    case 'question':
      return { what: 'Question for HR', line: 'Question for HR', head: ['Question', `From ${fullName(p)}`, roleOf(p)], rows: row([`${His(p)} question`, d.q]) }
    case 'concern':
      return { what: d.wrong ? 'Report of wrongdoing' : 'Grievance', line: `${d.wrong ? 'Report' : 'Grievance'} · in confidence`, head: [d.wrong ? 'Report of wrongdoing' : 'Grievance', String(d.about), 'In confidence'], rows: row(['Description of the incident', d.what]) }
    default:
      if (d.kind === 'resign') return { what: 'Resignation', line: `Resignation · last day ${d.last}`, head: ['Last working day', `${d.lastDay} ${d.last}`, `Told McGeorge on ${d.date}`], rows: row(['Unused annual leave', d.leave !== undefined ? `${d.leave} days · paid in the final settlement` : undefined], [`Why ${HE.includes(p) ? 'he is' : 'she is'} leaving`, 'Only HR sees this']) }
      if (d.kind === 'appeal') return { what: r.title, line: r.title, head: ['Appeal', r.title.replace(/^Appeal: /, '').replace(/^./, (c) => c.toUpperCase()), `Sent ${sent}`], rows: row([`Why ${HE.includes(p) ? 'he' : 'she'} appeals`, d.why]) }
      if (r.id === 'PIP-CHECKIN') return { what: 'Improvement plan', line: 'Improvement plan · check-in', head: ['Improvement plan', 'Check-in', 'Decide whether the plan is finished'], rows: row([`${His(p)} comment`, d.text]) }
      return { what: r.title, line: r.title, head: [r.title, r.sub, ''], rows: [] }
  }
}
const trailRows = (r: Req): [string, string][] => ((r.data?.trail as TrailEntry[]) ?? []).filter((t) => t.step !== 'guarantor').map((t) => [`Approved by ${t.by}`, t.text ? `“${t.text}”` : 'No minute'])

/** The words on the buttons, by kind of request. `last` is false when it goes on to someone else. */
function words(r: Req, step: Step) {
  const p = r.persona, first = PEOPLE[p].first, s = said(r)
  const chain = chainOf(r), next = chain[chain.indexOf(step) + 1]
  const after = next === 'hr' ? 'Funke Adeyemi (HR)' : next === 'md' ? 'Adebayo Okafor (MD)' : next === 'finance' ? 'Chidi Nwosu (Finance)' : undefined
  const what = isActing(r) ? `${actingData(r).name}’s acting appointment` : `${first}’s ${s.what.replace(/^HMO/, 'HMO').replace(/^([A-Z])(?![A-Z])/, (c) => c.toLowerCase())}`
  const ask = r.type === 'question' || r.type === 'concern'
  const yes = r.type === 'question' ? 'Send reply' : r.type === 'concern' ? `Close the ${concernNoun(r)}` : r.type === 'letter' ? 'Issue letter' : r.data?.kind === 'resign' ? 'Accept' : r.id === 'PIP-CHECKIN' ? 'Finish the plan' : r.data?.kind === 'appeal' ? (step === 'hr' ? 'Send to the MD' : 'Uphold the appeal') : 'Approve'
  const no = r.type === 'letter' ? 'Return' : r.id === 'PIP-CHECKIN' ? 'Extend the plan' : r.data?.kind === 'appeal' ? 'Keep the decision' : 'Reject'
  return { p, first, what, s, after, ask, yes, no, noReject: ask || r.data?.kind === 'resign' || (r.data?.kind === 'appeal' && step === 'hr') }
}
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)

/* ---------------- Which sample items a real request replaces ---------------- */
const STORY = new Set(initialRequests().map((r) => r.id))
const TWIN: Record<string, (r: Req) => boolean> = {
  'lv-halima': (r) => r.persona === 'halima' && r.type === 'leave', 'lv-tolulope': (r) => r.persona === 'tolulope' && r.type === 'leave', 'lv-chiamaka': (r) => r.persona === 'chiamaka' && r.type === 'leave',
  'tc-halima': (r) => r.persona === 'halima' && r.type === 'correction', 'ot-halima': (r) => r.persona === 'halima' && r.type === 'overtime',
  'car-halima': (r) => r.persona === 'halima' && r.data?.kind === 'car', 'hmo-halima': (r) => r.persona === 'halima' && r.data?.kind === 'hmo', 'ben-halima': (r) => r.persona === 'halima' && r.data?.kind === 'beneficiaries',
  'ph-halima': (r) => r.persona === 'halima' && r.data?.kind === 'personal',
  'rs-tunde': (r) => r.persona === 'tunde' && r.data?.kind === 'resign',
}
/** A sample item steps aside once its person has really asked for the same kind of thing. */
export const replaced = (s: State, id: string) => !!TWIN[id] && s.requests.some((r) => !STORY.has(r.id) && !['draft', 'cancelled'].includes(r.status) && TWIN[id](r))
/** Same dates, person or amounts as the sample: keep the sample's fuller wording. */
function template<T extends { id: string }>(list: T[], r: Req, facts: string[]): T | undefined {
  const t = list.find((x) => TWIN[x.id]?.(r))
  const all = t && JSON.stringify(t)
  return t && facts.every((f) => f && all!.includes(f)) ? t : undefined
}

/** Requests whose decision the sample lists already carry by id. */
const HOD_FIXED = new Set(APPROVALS.map((a) => a.reqId).filter(Boolean) as string[])
const HR_FIXED = new Set([...HR_APPROVALS.map((a) => a.reqId).filter(Boolean) as string[], 'BNK-0412'])
const waitingAt = (r: Req, step: Step) => r.status === 'waiting' && stageOf(r) === step

/* ---------------- Head of department ---------------- */
export function hodItem(r: Req): ApItem {
  const { p, first, what, s, after, yes, no, noReject } = words(r, 'manager')
  const role = `${PEOPLE[p].title} · ${PEOPLE[p].location.replace(/^Head office, | branch$/g, '')}`
  const base = { id: r.id, reqId: r.id, owner: managerOf(p) as HodId, who: fullName(p), initials: PEOPLE[p].initials, date: 'Today' }
  if (r.type === 'leave') {
    const t = template(APPROVALS, r, [String(r.data?.from), String(r.data?.to), String(r.data?.cover)])
    if (t) return { ...t, ...base }
  }
  const group = r.type === 'leave' ? 'Leave' : r.type === 'loan' || r.type === 'advance' ? 'Loans' : r.type === 'expense' ? 'Expenses' : r.type === 'training' ? 'Training' : r.type === 'overtime' || r.type === 'correction' ? 'Time and overtime' : r.data?.kind === 'resign' ? 'Resignations' : 'Improvement plans'
  const blocks: Block[] = [
    s.money ? { t: 'moneyHead', label: s.head[0], amount: s.head[1], sub: s.head[2] } : r.type === 'leave' ? { t: 'leaveHead', kind: s.head[0], dates: s.head[1], sub: s.head[2] } : { t: 'rows', rows: [[s.head[0], [s.head[1], s.head[2]].filter(Boolean).join(' · ')]] },
    ...(s.rows.length ? [{ t: 'rows', rows: s.rows } as Block] : []),
    ...(r.data?.kind === 'resign' ? [{ t: 'alert', tone: 'info', text: `You cannot refuse a resignation, but you can agree a different last day with ${HE.includes(p) ? 'him' : 'her'} and HR. Once you accept, ${HE.includes(p) ? 'he' : 'she'} can only withdraw it with your agreement.` } as Block] : []),
    ...(after ? [{ t: 'alert', tone: 'info', text: `After you, it goes to ${after}${after.includes('HR') && chainOf(r).includes('md') ? ' and then Adebayo Okafor (MD)' : ''}.` } as Block] : []),
  ]
  const nextLine = after ? `It goes to ${after} next.` : r.type === 'leave' ? 'HR records it, and the days go on the team calendar.' : r.type === 'training' ? 'HR books the place next.' : r.type === 'expense' ? 'It is paid with December pay.' : r.data?.kind === 'resign' ? 'HR starts the clearance.' : `${first} has been notified.`
  return {
    ...base, group, role, line: s.line, topTitle: s.what, blocks, approveLabel: yes === 'Approve' ? undefined : yes,
    home: { req: `${s.what}`, reqSub: s.line, mobileTitle: `${s.what} · ${fullName(p)}`, mobileSub: s.line, waiting: 'Today', waitingShort: 'New' },
    approve: { title: `${yes} ${yes === 'Finish the plan' ? `for ${first}` : what}`.replace(/^Finish the plan for/, 'Finish the plan for'), text: `${first} is notified. ${nextLine.replace(`${first} has been notified.`, '')}`.trim(), label: 'Minute', value: '', button: yes },
    reject: noReject ? undefined : { title: `${no} ${no === 'Extend the plan' ? `for ${first}` : what}`, text: `${first} will see your reason.`, label: 'Reason', value: r.rejectReason ?? '', required: true, button: no },
    approvedToast: r.id === 'PIP-CHECKIN' ? `Plan finished. ${first} has been notified.` : `${s.what} ${yes === 'Accept' ? 'accepted' : 'approved'}. ${nextLine}`,
    rejectedToast: r.id === 'PIP-CHECKIN' ? `Plan extended. ${first} can see your reason.` : `${s.what} not approved. ${fullName(p)} can see your reason.`,
  }
}
export const hodLive = (s: State, me: PersonaId): Req[] => s.requests.filter((r) => !HOD_FIXED.has(r.id) && waitingAt(r, 'manager') && managerOf(r.persona) === me && holderOf(r).includes(me))
export const hodFind = (s: State, id: string): ApItem | undefined => { const it = APPROVALS.find((x) => x.id === id); if (it) return it; const r = s.requests.find((x) => x.id === id); return r && ['ngozi', 'bala'].includes(managerOf(r.persona) ?? '') ? hodItem(r) : undefined }

/* ---------------- HR ---------------- */
/** Approved by the manager; HR records the leave, books the course or starts the clearance. */
const followUp = (r: Req) => r.status === 'approved' && !STORY.has(r.id) && !!r.data?.trail && !HR_FIXED.has(r.id) && !['funke', 'tolulope'].includes(r.persona) && ((r.type === 'leave' && r.data?.kind !== 'maternity') || r.type === 'training' || r.data?.kind === 'resign')
export function hrItem(r: Req): HrItem {
  const { p, first, what, s, after, ask, yes, no, noReject } = words(r, chainOf(r).includes('hr') ? 'hr' : 'manager')
  const base = { id: r.id, reqId: r.id, who: fullName(p), initials: PEOPLE[p].initials, role: roleOf(p), date: 'Today', at: '07/12/2026, 10:30' }
  // Approved by someone else already: HR only records it, books it or starts the clearance.
  const rec = !chainOf(r).includes('hr') && managerOf(p) !== 'funke'
  if (r.type === 'leave' && r.data?.kind !== 'maternity') {
    const t = template(HR_APPROVALS, r, [short(r.data?.from), String(r.data?.to), String(r.data?.cover)])
    if (t) return { ...t, ...base }
  }
  const group: HrGroup = r.type === 'leave' ? 'Leave' : r.type === 'loan' || r.type === 'advance' ? 'Loans' : r.type === 'training' ? 'Training' : r.type === 'letter' ? 'Letters' : r.type === 'expense' ? 'Loans' : ask || r.data?.kind === 'appeal' ? 'Questions and concerns' : 'Staff changes'
  const trail = trailRows(r)
  const blocks: HrBlock[] = [
    { t: 'head', label: s.head[0], value: s.head[1], sub: s.head[2] },
    ...(trail.length ? [{ t: 'section', title: 'Already approved', rows: trail } as HrBlock] : []),
    ...(s.rows.length ? [{ t: 'section', title: `What ${HE.includes(p) ? 'he' : 'she'} sent`, rows: s.rows } as HrBlock] : []),
    ...(after ? [{ t: 'alert', text: `After you, it goes to ${after}${r.data?.kind === 'appeal' ? '.' : ' for the second approval.'}` } as HrBlock] : []),
  ]
  const act = rec ? (r.type === 'leave' ? 'Record leave' : r.type === 'training' ? 'Book the place' : 'Start clearance') : yes
  const doneWord = rec ? (r.type === 'leave' ? 'recorded' : r.type === 'training' ? 'booked' : 'clearance started') : r.type === 'letter' ? 'issued' : ask ? 'answered' : r.data?.kind === 'appeal' ? 'sent to the MD' : 'approved'
  const label = ask ? 'Your reply' : 'Minute'
  if (r.type === 'concern') {
    const noun = concernNoun(r), lines = talk(r)
    return {
      ...base, group, line: s.line, topTitle: s.what, status: concernReplied(r) ? 'Reply sent' : lines.length ? 'New reply' : 'Awaiting your action',
      blocks: [...blocks, ...(lines.length ? [{ t: 'section', title: 'Replies', rows: lines } as HrBlock] : []), { t: 'alert', text: `Only you and ${first} can see this ${noun}. It stays open, and you can both reply, until you close it.` }],
      reply: { title: `Reply to ${fullName(p)}`, text: `${first} is notified and can reply. The ${noun} stays open.`, label: 'Your reply', value: '', required: true, button: 'Send reply' },
      approveLabel: yes, approve: { title: yes, text: `${first} is notified and sees the outcome. No more replies can be sent.`, label: 'Outcome', value: '', required: true, button: yes },
      approved: { title: `${s.what} closed`, text: `${first} has been notified and sees the outcome.`, rows: [[s.head[0], s.head[1]], ...lines, ['Outcome', String(r.data?.reply ?? '')]] },
      approvedToast: `${s.what} closed. ${first} has been notified.`, done: { approved: `${s.line} · closed` },
    }
  }
  return {
    ...base, group, line: rec ? `${s.line} · ${r.type === 'leave' ? 'record it' : r.type === 'training' ? 'book it' : 'start clearance'}` : s.line, topTitle: rec && r.type === 'leave' ? 'Leave to record' : s.what, status: rec ? (r.type === 'leave' ? 'To record' : 'To do') : 'Awaiting your action', blocks,
    approveLabel: act, rejectLabel: noReject || rec ? undefined : no, rejectWord: r.type === 'letter' ? 'returned' : 'rejected',
    approve: { title: rec || ask ? `${act} · ${fullName(p)}` : `${act} · ${what}`, text: after ? `It goes to ${after}${r.data?.kind === 'appeal' ? '' : ' for the second approval'}. ${first} sees each step.` : `${first} is notified.`, label, value: '', required: ask, button: after && act === 'Approve' ? 'Approve and send to MD' : act },
    reject: noReject || rec ? undefined : { title: `${no} · ${what}`, text: `${first} sees your reason.`, label: 'Reason', required: true, value: r.type === 'letter' ? r.returnReason ?? '' : r.rejectReason ?? '', button: no },
    approved: { title: after ? 'Sent to the MD' : `${s.what}: ${doneWord}`, text: after ? `Adebayo Okafor (MD) decides next. ${first} has been notified.` : `${first} has been notified.`, rows: [[s.head[0], [s.head[1], s.head[2]].filter(Boolean).join(' · ')]] },
    rejected: noReject || rec ? undefined : { title: r.type === 'letter' ? 'Returned' : `${s.what} not approved`, text: `${first} has been notified and sees your reason.`, rows: [['Your reason', '']] },
    approvedToast: after ? `Sent to ${after}. ${first} has been notified.` : `${s.what} ${doneWord}. ${first} has been notified.`, rejectedToast: `${first} can see your reason.`,
    toMd: after?.includes('MD'), done: { approved: `${s.line} · ${doneWord}${after && r.data?.kind !== 'appeal' ? ' · with the MD' : ''}`, rejected: `${s.line} · ${r.type === 'letter' ? 'returned' : 'not approved'}`, md: { approved: `${s.line} · approved · MD approved`, rejected: `${s.line} · the MD did not approve` } },
  }
}
const dec = (s: State, id: string) => s.flags['hr:dec:' + id]
/** Halima's letter request opens the letter page the design drew; everyone else's comes as a plain request. */
const drawnLetter = (s: State, r: Req) => r.type === 'letter' && r.persona === 'halima' && !s.flags['hr:ltr:halima']
/** Kunle's appeal against his warning, and questions about a circular, have their own HR pages. */
const ownPage = (r: Req) => (r.data?.kind === 'appeal' && r.persona === 'kunle' && r.data?.outcome === 'warning') || r.id.startsWith('CQ-')
export const hrLive = (s: State): Req[] => s.requests.filter((r) => !HR_FIXED.has(r.id) && !drawnLetter(s, r) && !ownPage(r) && (holderOf(r).includes('funke') || (followUp(r) && !dec(s, r.id))))
export const hrDecided = (s: State): Req[] => { const open = hrLive(s); return s.requests.filter((r) => !!dec(s, r.id) && !open.includes(r)) }
/** Funke has sent Kunle's appeal to the MD from its own page, so the answer comes from there. */
export const appealSent = (s: State, r: Req) => r.data?.kind === 'appeal' && ownPage(r) && !!dec(s, 'appeal-kunle')
export const hrFind = (s: State, id: string): HrItem | undefined => { const it = HR_APPROVALS.find((x) => x.id === id); if (it) return it; const r = s.requests.find((x) => x.id === id); return r && !HR_FIXED.has(r.id) ? hrItem(r) : undefined }
/** The MD's part of a request HR sent on. */
export const mdPart = (r: Req): 'none' | 'waiting' | 'approved' | 'rejected' => {
  if (r.data?.stage !== 'md') return 'none'
  return r.status === 'waiting' ? 'waiting' : r.status === 'rejected' ? 'rejected' : r.status === 'approved' || r.status === 'done' ? 'approved' : 'none'
}

/* ---------------- MD ---------------- */
const MD_FIXED = new Set(['LN-0311', 'BNK-0412'])
export const mdLive = (s: State, me: PersonaId): Req[] => s.requests.filter((r) => {
  if (r.status !== 'waiting' || MD_FIXED.has(r.id) || !holderOf(r).includes(me)) return false
  // Funke sent Kunle's appeal on herself: it has its own page (M22).
  return !(ownPage(r) && dec(s, 'appeal-kunle'))
})
export function mdItem(r: Req, at?: Step): MdItem {
  const step = at ?? (chainOf(r).includes('md') ? 'md' : 'manager')
  const { p, first, what, s, after, yes, no, noReject, ask } = words(r, step)
  const appeal = r.data?.kind === 'appeal'
  if (r.type === 'concern') {
    const noun = concernNoun(r)
    const close = { button: yes, title: yes, text: `${first} is notified and sees the outcome. No more replies can be sent.`, label: 'Outcome (needed)', required: true, value: '', head: `${s.what} closed`, result: `${fullName(p)} has been notified and sees the outcome.`, rows: [[s.head[0], s.head[1]], ...talk(r), ['Outcome', '{text}'], ['Closed', '{at}']] as [string, string][] }
    return {
      key: 'lv-' + r.id, group: 'People', section: 'Approvals', title: `${s.what} · ${fullName(p)}`, line: s.line, since: concernReplied(r) ? 'Reply sent' : concernLines(r).length ? 'New reply' : 'New',
      sub: r.data?.wrong ? 'This comes straight to you, not to HR or the line manager' : 'This comes straight to you',
      head: { label: s.head[0], rows: [['From', `${fullName(p)} · ${roleOf(p)}`], ['About', s.head[1]]] }, rows: s.rows,
      minutes: concernLines(r).length ? concernLines(r).map((x) => ({ who: x.who, role: x.by === 'sender' ? 'Sender' : x.who === 'Olumide Bankole' ? 'Executive Director' : 'Managing Director', badge: 'Minuted', when: ago(x.t), text: x.text })) : undefined, minutesTitle: 'Replies',
      note: `It stays open, and you and ${first} can both reply, until you close it.`,
      reply: { button: 'Reply', title: `Reply to ${fullName(p)}`, text: `${first} is notified and can reply. The ${noun} stays open.`, label: 'Your reply', required: true, value: '', head: '', result: '', rows: [] },
      approve: close, reject: close, at: '22/12/2026, 10:40', done: `${s.line} · closed`, doneBadge: 'Closed',
    }
  }
  const doneHead = ask ? 'Reply sent' : appeal ? 'Appeal upheld' : `${s.what} approved`
  return {
    key: 'lv-' + r.id, group: s.money || r.type === 'bank' ? 'Finance' : 'People', section: 'Approvals', title: `${s.what} · ${isActing(r) ? actingData(r).name : fullName(p)}`, line: s.line, since: 'New',
    sub: step === 'manager' ? `${first} reports to you, so this comes to you first` : trailRows(r).length ? `Second approval · ${trailRows(r).map(([a]) => a.replace('Approved by ', '')).join(', then ')} approved it first` : 'This comes straight to you',
    head: { label: s.head[0], rows: [[isActing(r) ? 'From' : 'Name', `${fullName(p)} · ${roleOf(p)}`], [s.money ? 'Amount' : 'Request', s.head[1]], ...(s.head[2] ? [['Details', s.head[2]] as [string, string]] : [])] },
    rows: [...s.rows, ...trailRows(r)].length ? [...s.rows, ...trailRows(r)] : undefined,
    note: after ? `After you approve, it goes to ${after}.` : s.money ? 'After you approve, Ibrahim Musa (payroll) pays it.' : isActing(r) ? `After you approve, ${actingData(r).name} receives the letter and Ibrahim Musa (payroll) adds the allowance to pay.` : undefined,
    approve: { button: yes, title: ask ? `${yes} · ${fullName(p)}` : `${yes} · ${what}`, text: `${first} is notified.`, label: ask ? 'Your reply (needed)' : 'Your minute (optional)', required: ask, value: ask ? '' : 'Approved.', head: doneHead, result: `${fullName(p)} has been notified.${after ? ` It goes to ${after} next.` : ''}`, rows: [[s.head[0], s.head[1]], [ask ? 'Your reply' : 'Your minute', '{text}'], ['Decided', '{at}']] },
    reject: { button: noReject ? 'Close without action' : no, title: `${noReject ? 'Close without action' : no} · ${what}`, text: `${first} sees your reason.`, label: 'Reason (needed)', required: true, value: ask ? '' : r.rejectReason && !/second approval/.test(r.rejectReason) ? r.rejectReason : '', head: appeal ? 'Decision kept' : noReject ? 'Closed' : `${s.what} not approved`, result: `${fullName(p)} has been notified.`, rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '22/12/2026, 10:40', done: s.line,
  }
}

/* ---------------- Finance (Chidi Nwosu) and payroll ---------------- */
export const financeLive = (s: State): Req[] => s.requests.filter((r) => r.status === 'waiting' && holderOf(r).includes('chidi') && !(r.persona === 'ibrahim' && r.type === 'leave'))
/** The same plain wording, for Chidi's page. */
export const financeItem = (r: Req) => ({ ...mdItem(r, 'finance'), said: said(r), who: fullName(r.persona), role: roleOf(r.persona), trail: trailRows(r) })

/* ---------------- Bell notifications ---------------- */
export interface LiveNote { id: string; icon: string; title: string; sub: string; time: string; to: string }
const note = (r: Req, at: string, to: string): LiveNote => { const s = said(r); return { id: `live-${r.id}-${at}-${((r.data?.trail as unknown[]) ?? []).length}`, icon: 'Stamp', title: `${s.what} from ${fullName(r.persona)}`, sub: `${s.line} · awaiting your action`, time: 'Just now', to } }
/** A concern is news when it arrives and each time the sender replies; not while it waits on the sender. */
export const concernNote = (r: Req, at: string, to: string): LiveNote => {
  const n = fromSender(r), x = note(r, at, to)
  return n ? { ...x, id: `${x.id}-${n}`, icon: 'ChatText', title: `${fullName(r.persona)} replied on ${his(r.persona)} ${concernNoun(r)}`, sub: `${String(r.data?.about)} · in confidence` } : x
}
export const hodLiveNotes = (s: State, me: PersonaId) => hodLive(s, me).map((r) => note(r, 'hod', `/hod/approvals/${r.id}`))
export function hrLiveNotes(s: State): LiveNote[] {
  const out = hrLive(s).filter((r) => r.type !== 'concern' || !concernReplied(r)).map((r) => (r.type === 'concern' ? concernNote(r, 'hr', `/hr/approvals/${r.id}`) : r.status === 'waiting' ? note(r, 'hr', `/hr/approvals/${r.id}`) : { ...note(r, 'rec', `/hr/approvals/${r.id}`), title: `${said(r).what}: ${PEOPLE[r.persona].manager} approved ${fullName(r.persona)}’s`, sub: `${said(r).line} · ${lower(hrItem(r).approveLabel)}` }))
  // The story's own requests reach HR when the head of department approves them here.
  for (const it of HR_APPROVALS) {
    const r = it.reqId && s.requests.find((x) => x.id === it.reqId)
    if (r && r.data?.trail && !dec(s, it.id) && (r.status === 'waiting' || r.type === 'training') && r.data.managerApproved) out.push({ id: `live-${r.id}-hr`, icon: 'Stamp', title: `${said(r).what} from ${fullName(r.persona)}`, sub: `${PEOPLE[r.persona].manager} approved it · awaiting your action`, time: 'Just now', to: `/hr/approvals/${it.id}` })
  }
  if ((s.flags['rec:offer:khadija'] as { stage?: string } | undefined)?.stage === 'funke') out.push({ id: 'live-offer-khadija', icon: 'Stamp', title: 'Offer memo for Khadija Umar', sub: 'Ngozi Eze approved it · awaiting your action', time: 'Just now', to: '/hr/approvals/offer-khadija' })
  for (const r of s.requests) if (r.status === 'waiting' && drawnLetter(s, r)) out.push(note(r, 'hr', '/hr/letters/halima'))
  for (const r of s.requests) if (r.status === 'waiting' && ownPage(r)) out.push(note(r, 'hr', r.id.startsWith('CQ-') ? '/hr/relations/circular/question' : '/hr/relations/kunle/appeal'))
  return out
}

/** Messages on the anonymous report, both ways: the sender with their code, and the MD. */
export interface WbLine { by: 'sender' | 'md'; who?: string; text: string }

/** Things people do in their own space that someone else should know about, without a decision to make. */
export function toldNotes(s: State, me: PersonaId): LiveNote[] {
  const out: LiveNote[] = []
  const f = s.flags
  const push = (id: string, icon: string, title: string, sub: string, to: string) => out.push({ id: 'told-' + id, icon, title, sub, time: 'Just now', to })
  for (const p of Object.keys(PEOPLE) as PersonaId[]) {
    const n = fullName(p), v = <T,>(k: string) => f[`${p}:${k}`] as T | undefined
    if (me === managerOf(p) && v('selfReview')) push(`self-${p}`, 'Star', `${n} sent ${his(p)} self-review`, 'Your review comes next', p === 'halima' ? '/hod/performance/halima' : '/hod/performance')
    if (me === 'tolulope') for (const x of (v<{ name: string; job: string; stage: string }[]>('referrals') ?? [])) if (x.stage === 'Applied') push(`ref-${p}-${x.name}`, 'UserFocus', `${n} referred ${x.name}`, x.job, '/rec/candidates')
    if (me === 'ibrahim') {
      if (v('nhf') === 'stopped') push(`nhf-${p}`, 'Bank', `${n} stopped National Housing Fund (NHF)`, 'From the January 2027 pay run', p === 'halima' ? '/payroll/approvals/nhf-halima' : '/payroll/approvals')
      if (v('pensionExtra')) push(`pen-${p}-${v('pensionExtra')}`, 'Bank', `${n} adds ${naira(v('pensionExtra'))} a month to ${his(p)} pension`, 'From the January 2027 pay run', '/payroll/runs')
    }
    if (me === 'funke') {
      if (v('queryReplied')) push(`query-${p}`, 'ChatText', `${n} replied to the query`, String(v('queryReplyText') ?? 'Read the reply and decide the next steps'), '/hr/relations/kunle')
      if (v('medicalUploaded')) push(`med-${p}`, 'FileText', `${n} uploaded a new medical certificate`, 'Check it and file it in the staff record', '/hr/staff')
      for (const [item, what] of Object.entries(v<Record<string, string>>('assets') ?? {})) push(`asset-${p}-${item}`, 'Warning', `${n} reported a problem with ${his(p)} ${item.toLowerCase()}`, String(what), '/hr/staff')
    }
  }
  if (me === 'ibrahim') for (const r of s.requests) {
    if (isActing(r) && r.status === 'approved') { const x = actingData(r); push(`act-${r.id}`, 'CurrencyNgn', `Acting allowance for ${x.name}`, `${aMonth(x)} · ${period(x)}`, `/payroll/runs/acting/${r.id}`); continue }
    if (!r.data || (!r.data.trail && r.id !== 'LN-0311') || r.status !== 'approved') continue
    const x = said(r)
    if (r.type === 'loan' || r.type === 'advance') push(`pay-${r.id}`, 'HandCoins', `Adebayo Okafor approved ${fullName(r.persona)}’s ${lower(x.what)}`, r.data.topUp ? `Pay out ${naira(r.data.more)} · new loan ${naira(r.data.amount)} over ${monthsText(r.data.months)}` : `${x.line} · ready to pay out`, r.id === 'LN-0311' ? '/payroll/loans/halima' : `/payroll/loans/${r.id}`)
    if (r.type === 'expense') push(`pay-${r.id}`, 'Receipt', `${fullName(r.persona)}’s expense claim is approved`, `${x.line} · pay it with December pay`, '/payroll/expenses')
    if (r.type === 'bank') push(`pay-${r.id}`, 'Bank', `${fullName(r.persona)}’s bank change is approved`, `${r.data.to} from the December pay run`, '/payroll/runs')
    if (r.type === 'leave' && r.data?.kind === 'maternity') push(`pay-${r.id}`, 'CheckCircle', `${fullName(r.persona)}’s maternity leave is recorded`, 'Full pay for 16 weeks', '/payroll/runs')
  }
  if (SUPER.includes(me)) {
    const w = f.report as { about: string } | undefined, thread = ((f.wbThread as WbLine[]) ?? []).filter((x) => x.by === 'sender')
    if (w) push('report', 'Warning', 'New anonymous report', `${w.about} · only you can open it`, '/md/people/wb')
    if (thread.length) push('report-' + thread.length, 'ChatText', 'New reply on an anonymous report', thread[thread.length - 1].text, '/md/people/wb')
  }
  return out
}
/** What a head of department sent HR (probation, requisition, transfer), with the page HR decides it on. */
export const SENT_TO_HR: Record<string, { title: string; hr: string }> = {
  probation: { title: 'Ngozi Eze sent Peace Uche’s probation review', hr: 'prob-peace' }, requisition: { title: 'Ngozi Eze sent a job requisition', hr: 'req-029' }, transfer: { title: 'A transfer request came in', hr: 'tf-fatima' },
}
/** Loans Zainab is asked to guarantee. */
export const guaranteesFor = (s: State): Req[] => s.requests.filter((r) => r.status === 'waiting' && stageOf(r) === 'guarantor' && asksZainab(r) && r.persona !== 'zainab')
export function sentNotes(s: State): LiveNote[] {
  const out: LiveNote[] = []
  for (const [k, v] of Object.entries(s.flags)) {
    const key = /^hod:.*:sent:(\w+)$/.exec(k)?.[1], x = v as { at: number; data?: { staff?: string } } | undefined
    const t = key && SENT_TO_HR[key]
    if (!t || !x) continue
    const id = key === 'transfer' ? transferItem(x.data?.staff) : t.hr
    if (id && !dec(s, id)) out.push({ id: `sent-${key}-${x.at}`, icon: 'Stamp', title: t.title, sub: 'Awaiting your action', time: 'Just now', to: `/hr/approvals/${id}` })
  }
  return out
}
/** HR only has a page for these two transfers; any other is answered by the stand-in. */
export const transferItem = (staff?: string) => (!staff || staff === 'fatima' ? 'tf-fatima' : staff === 'halima' ? 'tf-halima' : undefined)
