// Acting appointments: a team member fills a position whose holder has left, moved or is away without approved leave.
// This is not "Delegate approvals" (handing your own approvals to an acting officer) and not the leave form's
// "Who covers your work?". The head of department sends it as an ordinary request of type "acting", so HR and the MD
// get it live like any other; once the MD approves, the letter is issued and payroll pays the allowance.
import type { PersonaId } from './people'
import type { HodId } from './hod'
import type { Req } from './requests'
import { naira, parseDate } from './dates'

export interface Position { id: string; owner: HodId; title: string; where: string; holder: string; /** already empty: why, and since when */ gone?: { why: string; since: string }; /** the holder's approved leave, which the leave form already covers */ leave?: [string, string] }
/** Sample supervisor positions in each department. Two are empty, and in the rest the holder is in post. */
export const POSITIONS: Position[] = [
  { id: 'ops-kano', owner: 'bala', title: 'Operations supervisor', where: 'Operations · Kano', holder: 'Kabiru Sani', gone: { why: 'Transferred', since: '01/12/2026' } },
  { id: 'cs-kano', owner: 'bala', title: 'Customer service supervisor', where: 'Operations · Kano', holder: 'Zainab Ibrahim' },
  { id: 'sup-kano', owner: 'bala', title: 'Supervisor', where: 'Operations · Kano', holder: 'Grace Adamu', leave: ['07/12/2026', '11/12/2026'] },
  { id: 'sales-kano', owner: 'ngozi', title: 'Sales supervisor', where: 'Sales · Kano', holder: 'Hadiza Garba', gone: { why: 'Promoted', since: '01/12/2026' } },
  { id: 'sales-lagos', owner: 'ngozi', title: 'Sales supervisor', where: 'Sales · Lagos HQ', holder: 'Bisi Alade', leave: ['14/12/2026', '18/12/2026'] },
]
export const GONE_WHY = ['Resigned', 'Promoted', 'Transferred', 'Dismissed', 'Suspended', 'Absent without approved leave']

/** People each head of department can appoint. `id` is the person's contract, and their login if they have one. */
export const CANDIDATES: Record<HodId, { value: string; label: string; staffId: string; title: string; branch: string; no?: string }[]> = {
  bala: [
    { value: 'halima', label: 'Halima Bello', staffId: 'MCG-0187', title: 'Customer service officer', branch: 'Kano' },
    { value: 'zainab', label: 'Zainab Ibrahim', staffId: 'MCG-0158', title: 'Customer service supervisor', branch: 'Kano' },
    { value: 'fatima', label: 'Fatima Bako', staffId: 'MCG-0203', title: 'Customer service officer', branch: 'Kano' },
    { value: 'musa', label: 'Musa Danjuma', staffId: 'MCG-0207', title: 'Customer service officer', branch: 'Kano' },
  ],
  ngozi: [
    { value: 'chiamaka', label: 'Chiamaka Okeke', staffId: 'MCG-0211', title: 'Sales officer', branch: 'Lagos HQ' },
    { value: 'yusuf', label: 'Yusuf Garba', staffId: 'MCG-0119', title: 'Sales officer', branch: 'Kano' },
    { value: 'kunle', label: 'Kunle Adebisi', staffId: 'MCG-0149', title: 'Sales officer', branch: 'Lagos HQ', no: 'on an improvement plan' },
    { value: 'tunde', label: 'Tunde Bakare', staffId: 'MCG-0166', title: 'Sales officer', branch: 'Kano', no: 'leaving on 31/12/2026' },
  ],
}

/* ---------------- Rules: each company sets its own, for every role or for one role ---------------- */
export interface ActingRule { /** suggested allowance a month */ allowance: number; /** longest period, in months */ months: number }
export interface ActingRules extends ActingRule { roles: (ActingRule & { role: string })[]; at?: string; by?: string; t?: number }
/** What every company starts with (sample figures; the allowance is from Musa Danjuma's earlier appointment). */
const START: ActingRules = { allowance: 40000, months: 6, roles: [] }
export const MONTH_LIMITS = Array.from({ length: 24 }, (_, i) => i + 1)
export const actingRulesKey = (company: string) => 'grp:acting:' + company
export const actingRules = (f: Record<string, unknown>, company = 'mcg') => (f[actingRulesKey(company)] as ActingRules | undefined) ?? START
/** The rule for a role: its own if it has one, or the one for every role. */
export const ruleFor = (r: ActingRules, role?: string): ActingRule => r.roles.find((x) => x.role === role) ?? r
export const monthsText = (n: number) => `${n} month${n === 1 ? '' : 's'}`
export const ruleText = (r: ActingRule) => `${naira(r.allowance)} a month · up to ${monthsText(r.months)}`
export const ruleRows = (r: ActingRules): [string, string][] => [[r.roles.length ? 'All other roles' : 'All roles', ruleText(r)], ...r.roles.map((x): [string, string] => [x.role, ruleText(x)])]
/** Roles someone can be appointed to act in at McGeorge Consulting. */
export const ACTING_ROLES = [...new Set(POSITIONS.map((p) => p.title))]

export interface ActingData { position: string; title: string; where: string; holder: string; why: string; since: string; staff: string; name: string; staffId: string; job: string; from: string; to: string; allowance: number; reason: string; /** the company rule when it was sent */ rule?: string; sentAt: string; memo: string; letter: string }
export const isActing = (r: Req) => r.type === 'acting'
export const actingData = (r: Req) => r.data as unknown as ActingData
export const actingPath = (id: string) => `/hod/performance/acting/${id}`

/** Approved by HR and the MD, for one person or for everyone. */
export const appointments = (reqs: Req[], staff?: string) => reqs.filter((r) => isActing(r) && r.status === 'approved' && (!staff || actingData(r).staff === staff))
/** What one head of department has sent, newest first. */
export const actingSentBy = (reqs: Req[], me: PersonaId) => reqs.filter((r) => isActing(r) && r.persona === me)
/** An open or approved appointment that already covers these dates for the same position, or for the same person. */
export function clash(reqs: Req[], position: string, staff: string, from: string, to: string, skip?: string) {
  const a = parseDate(from), b = parseDate(to)
  if (!a || !b) return undefined
  return reqs.find((r) => {
    if (!isActing(r) || r.id === skip || !['waiting', 'approved'].includes(r.status)) return false
    const d = actingData(r)
    return (d.position === position || d.staff === staff) && parseDate(d.from)! <= b && parseDate(d.to)! >= a
  })
}

/* ---------------- Pay ---------------- */
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export interface ActingMonth { id: string; label: string; days: number; amount: number; /** the pay month it is paid in */ pay: string }
/** The allowance month by month. A month counts as 30 days, as in Musa Danjuma's ₦61,333.33 for 05/10 to 20/11/2026.
 *  December 2026 days are paid with January 2027, because the December pay run is already prepared. */
export function actingMonths(d: Pick<ActingData, 'from' | 'to' | 'allowance'>): ActingMonth[] {
  const a = parseDate(d.from), b = parseDate(d.to)
  if (!a || !b || b < a) return []
  const out: ActingMonth[] = []
  for (let y = a.getFullYear(), m = a.getMonth(); y < b.getFullYear() || (y === b.getFullYear() && m <= b.getMonth()); m === 11 ? (y++, m = 0) : m++) {
    const first = a.getFullYear() === y && a.getMonth() === m, last = b.getFullYear() === y && b.getMonth() === m
    const len = new Date(y, m + 1, 0).getDate()
    const start = first ? a.getDate() : 1, end = last && b.getDate() < len ? b.getDate() : 30
    const days = Math.max(1, Math.min(30, end - Math.min(start, 30) + 1))
    const id = `${y}-${String(m + 1).padStart(2, '0')}`
    out.push({ id, label: `${MONTH[m]} ${y}`, days, amount: Math.round((d.allowance * days * 100) / 30) / 100, pay: id < '2027-01' ? '2027-01' : id })
  }
  return out
}
export const actingTotal = (d: Pick<ActingData, 'from' | 'to' | 'allowance'>) => Math.round(actingMonths(d).reduce((n, x) => n + x.amount, 0) * 100) / 100
/** Acting allowance due to one person in a pay month. */
export const actingDue = (reqs: Req[], staff: string, month: string) => Math.round(appointments(reqs, staff).flatMap((r) => actingMonths(actingData(r))).filter((x) => x.pay === month).reduce((n, x) => n + x.amount, 0) * 100) / 100
export const payMonth = (id: string) => `${MONTH[Number(id.slice(5)) - 1]} ${id.slice(0, 4)}`
export const period = (d: Pick<ActingData, 'from' | 'to'>) => `${d.from} – ${d.to}`
export const aMonth = (d: Pick<ActingData, 'allowance'>) => (d.allowance ? `${naira(d.allowance)} a month` : 'No allowance')
/** The letter is dated the day the MD approves in the story, or the start date if that is earlier. */
export const letterDate = (d: Pick<ActingData, 'from'>) => (parseDate(d.from)! < new Date(2026, 11, 22) ? d.from : '22/12/2026')
