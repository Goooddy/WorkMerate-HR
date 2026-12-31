// The 2027 training plan, shared by HR (H12 · 02, 04 – 06) and the employee's Request training (E12).
// Each course HR adds has its own shared flag, `hr:course:<id>`, so two people can add courses at the same time.
import type { AppState } from '../store/app'
import { PEOPLE, type PersonaId } from './people'
import { newStaff } from './contracts'
import { STAFF } from './hrStaff'
import { SKILLS } from './hrWork'

type Flags = AppState['flags']

/** Who a course is for. Every part that is set must match; `people` holds full names. */
export interface Audience { branch?: 'Lagos' | 'Kano'; dept?: string; title?: string; people?: string[] }
export interface PlanCourse {
  id: string; course: string; provider: string
  /** Participants, as the plan shows them */
  who: string; aud: Audience
  /** As the plan shows it, and the month a request starts with */
  when: string; month?: string
  cost: number; evidence: string
  /** What the employee reads under the course name, and the provider in one or two words */
  line: string; short: string
  /** The skill it builds: people who need to develop that skill can request the course too */
  skill?: string
  added?: boolean
}
export const PLAN_MONTHS = ['January 2027', 'February 2027', 'March 2027', 'April 2027', 'May 2027', 'June 2027']
/** A quarterly course is planned by quarter, every other course for one month. */
const QUARTERS = ['January to March 2027', 'April to June 2027', 'July to September 2027', 'October to December 2027']
export const timesOf = (c: PlanCourse) => (c.month ? [c.month] : QUARTERS)
const LATER_MONTHS = [...PLAN_MONTHS, 'July 2027']
/** What is offered when a manager declines: the next quarter, or March at the earliest, as designed, or else the month after. */
export const laterThan = (when: string) => {
  const q = QUARTERS.indexOf(when)
  return q >= 0 ? QUARTERS[Math.min(q + 1, QUARTERS.length - 1)] : LATER_MONTHS[Math.min(Math.max(LATER_MONTHS.indexOf(when) + 1, 2), LATER_MONTHS.length - 1)]
}
/** What HR's form saves. `aud` is missing on courses added before 27/12. */
export interface AddedCourse { course: string; provider: string; who: string; when: string; cost: string; evidence: string; aud?: Audience; t?: number }

export const PLAN_BUDGET = 4800000

const BASE: PlanCourse[] = [
  { id: 'crm', course: 'CRM admin', provider: 'Online on McTechy', who: 'Halima Bello and 5 more', aud: { people: ['Halima Bello'] }, when: 'Feb 2027', month: 'February 2027', cost: 180000, evidence: 'Saved automatically', line: 'Online on McTechy · February 2027', short: 'McTechy', skill: 'CRM admin' },
  { id: 'firstaid', course: 'First aid at work', provider: 'Red Cross, Kano', who: '3 staff, Kano', aud: { branch: 'Kano' }, when: 'Jan 2027', month: 'January 2027', cost: 135000, evidence: 'Upload attendance list after', line: 'Red Cross, Kano · January 2027', short: 'Red Cross' },
  { id: 'forklift', course: 'Forklift safety', provider: 'Accredited trainer', who: 'Emeka Obi', aud: { people: ['Emeka Obi'] }, when: 'Mar 2027', month: 'March 2027', cost: 95000, evidence: 'Upload certificate after', line: 'Accredited trainer · March 2027', short: 'Accredited trainer' },
  { id: 'sales', course: 'Sales negotiation', provider: 'In-house · Ngozi Eze', who: 'All sales officers', aud: { title: 'Sales officer' }, when: 'Quarterly', cost: 0, evidence: 'Attendance from the app', line: 'In-house · every quarter', short: 'In-house', skill: 'Sales negotiation' },
  { id: 'leadership', course: 'Leadership for new heads', provider: 'Lagos Business School', who: '2 heads of department', aud: { people: ['Ngozi Eze', 'Bala Usman'] }, when: 'May 2027', month: 'May 2027', cost: 855000, evidence: 'Upload certificate after', line: 'Lagos Business School · May 2027', short: 'Lagos Business School' },
]

export const LAGOS_ALL = 'All Lagos HQ staff · 118'
export const KANO_ALL = 'All Kano branch staff · 89'
export const ONE_DEPT = 'One department'
export const CHOSEN = 'Chosen people'
export const DEPTS = ['Administration', 'Finance', 'Human resources', 'Management', 'Operations', 'Sales']

const KEY = 'hr:course:'
/** The plan as it stands: the approved courses, then the ones HR added, oldest first. */
export function planOf(f: Flags): PlanCourse[] {
  const added = Object.entries(f).filter(([k, v]) => k.startsWith(KEY) && v).map(([k, v]) => ({ id: k.slice(KEY.length), ...(v as AddedCourse) })).sort((a, b) => (a.t ?? 0) - (b.t ?? 0))
  return [...BASE, ...added.map<PlanCourse>((c) => ({
    id: c.id, course: c.course, provider: c.provider, who: c.who.split(' · ')[0], aud: c.aud ?? (c.who === LAGOS_ALL ? { branch: 'Lagos' } : c.who === KANO_ALL ? { branch: 'Kano' } : { people: [] }),
    when: c.when, month: c.when, cost: Number(c.cost), evidence: c.evidence, line: `${c.provider} · ${c.when}`, short: c.provider, added: true,
  }))]
}
export const plannedTotal = (f: Flags) => planOf(f).reduce((a, c) => a + c.cost, 0)

const isFor = (c: PlanCourse, p: PersonaId) => {
  const x = PEOPLE[p], a = c.aud
  return (!a.branch || x.location.includes(a.branch)) && (!a.dept || (x.dept === 'HR' ? 'Human resources' : x.dept) === a.dept) && (!a.title || x.title === a.title) && (!a.people || a.people.includes(`${x.first} ${x.last}`))
}
/** The courses someone can request: those meant for them, and those that build a skill they need to develop. */
export const coursesFor = (f: Flags, p: PersonaId, need: string[]) => planOf(f).filter((c) => isFor(c, p) || (!!c.skill && need.includes(c.skill)))

/** Everyone HR can choose by name, A to Z. */
export function trainees(f: Flags): { name: string; sub: string }[] {
  const out = new Map<string, string>()
  for (const x of [...STAFF, ...newStaff(f)]) out.set(x.name, `${x.title} · ${x.branch}`)
  for (const x of Object.values(PEOPLE)) { const n = `${x.first} ${x.last}`; if (x.staffId.startsWith('MCG-') && !out.has(n)) out.set(n, `${x.title} · ${x.location.replace(/^Head office, Lagos$/, 'Lagos HQ').replace(' branch', '')}`) }
  for (const [n, title] of SKILLS) if (!out.has(n)) out.set(n, `${title} · Kano`)
  return [...out].map(([name, sub]) => ({ name, sub })).sort((a, b) => a.name.localeCompare(b.name))
}
export const namesText = (n: string[]) => (n.length < 3 ? n.join(' and ') : `${n[0]} and ${n.length - 1} more`)
