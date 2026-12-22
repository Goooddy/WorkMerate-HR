// Employment contracts and the staff HR adds. A contract holds the grade, pay, dates and notice for one person; the
// employee's Job page and payroll's single payslips read it. Statuses follow the existing WorkMerate: New, Running,
// Expired, Cancelled. What people change is shared:
//   hr:staff:<id>     someone HR added, as typed
//   hr:contract:<id>  what changed on the contract, a new version waiting for a signature, and the history
import type { AppState } from '../store/app'
import { STAFF, STAFF_NEW, type StaffRow } from './hrStaff'
import { PEOPLE, type PersonaId } from './people'
import { addMonths, parseDate } from './dates'

type Flags = AppState['flags']
export const CONTRACT_TODAY = '21/12/2026'

export interface Pay { basic: number; housing: number; transport: number; other: number }
export const grossOf = (p: Pay) => p.basic + p.housing + p.transport + p.other
/** How gross pay is split on every designed payslip and pension schedule. Only Aisha's offer letter differs. */
export const splitPay = (gross: number): Pay => ({ basic: gross * 0.5, housing: gross * 0.15, transport: gross * 0.1, other: gross * 0.25 })
/** Monthly gross for each step of the salary structures. */
export const GRADE_STEPS: Record<string, number[]> = {
  'Grade 3': [120000, 130000, 140000, 150000], 'Grade 4': [180000, 200000, 220000, 230000], 'Grade 5': [295000, 310000, 325000, 340000],
  'Grade 6': [380000, 400000, 425000, 450000], 'Grade 9': [720000, 770000, 820000],
}
export function payFor(grade: string): Pay | undefined {
  const m = grade.match(/^(Grade \d+) · Step (\d)$/)
  const g = m && GRADE_STEPS[m[1]]?.[Number(m[2]) - 1]
  return m && g ? splitPay(g) : undefined
}

export type ContractType = 'Permanent' | 'Probation' | 'Fixed term'
export type ContractStatus = 'New' | 'Running' | 'Expired' | 'Cancelled'
export const CONTRACT_TONE: Record<ContractStatus, string> = { New: 'info', Running: 'success', Expired: '', Cancelled: 'error' }
export interface Terms { type: ContractType; start: string; end?: string; notice: string }
export interface Pending extends Terms { t: number; at: string; note?: string }
export interface Contract extends Terms {
  id: string; ref: string; staffId: string; name: string; initials: string; title: string; dept: string; branch: string; grade: string
  pay?: Pay; status: ContractStatus; signed?: string; leaving?: string
  /** pays into the National Housing Fund (by choice) */
  nhf?: boolean
  /** monthly cooperative saving taken from pay */
  coop?: number
  pending?: Pending
  why?: string
  log: [string, string, string][]
  /** added by HR in the prototype, so not part of the December pay run */
  added?: boolean
}
export type ContractFlag = Partial<Omit<Contract, 'pending'>> & { pending?: Pending | null }

export interface AddedStaff { id: string; staffId: string; first: string; last: string; phone: string; email: string; dob: string; state: string; position: string; dept: string; branch: string; manager: string; grade: string; start: string; probation: string; at: string; t: number }

/* ---------------- People HR added ---------------- */
export const addedStaff = (f: Flags): AddedStaff[] => Object.keys(f).filter((k) => k.startsWith('hr:staff:')).map((k) => f[k] as AddedStaff).filter(Boolean).sort((a, b) => a.t - b.t)
export const addedRow = (a: AddedStaff): StaffRow => ({
  id: a.id, initials: (a.first[0] ?? '') + (a.last[0] ?? ''), name: `${a.first} ${a.last}`, title: a.position, staffId: a.staffId, dept: a.dept, branch: a.branch, grade: a.grade, joined: a.start,
  status: (parseDate(a.start) ?? 0) > parseDate(CONTRACT_TODAY)! ? 'Starting soon' : a.probation === 'none' ? 'Active' : 'On probation',
  tone: (parseDate(a.start) ?? 0) > parseDate(CONTRACT_TODAY)! ? 'neutral' : a.probation === 'none' ? 'success' : 'warning',
})
/** This month's new staff, with Bello Sule's details as HR saved them. */
export function newStaff(f: Flags): StaffRow[] {
  const added = addedStaff(f)
  return [...STAFF_NEW.map((r) => { const a = added.find((x) => x.id === r.id); return a ? addedRow(a) : r }), ...added.filter((a) => !STAFF_NEW.some((r) => r.id === a.id)).map(addedRow)]
}
/** MCG-0264 to MCG-0267 are already given in the story. */
export const nextStaffId = (f: Flags) => 'MCG-' + String(Math.max(267, ...addedStaff(f).map((a) => Number(a.staffId.slice(4)))) + 1).padStart(4, '0')

/* ---------------- Contracts in the story ---------------- */
interface Extra { pay?: Pay; type?: ContractType; end?: string; notice?: string; gross?: number; nhf?: boolean; coop?: number; leaving?: string; status?: ContractStatus; signed?: string }
const HEAD = '3 months'
const MORE: Record<string, Extra> = {
  halima: { nhf: true, coop: 20000 }, kunle: { gross: 280000 }, tunde: { gross: 260000, leaving: '31/12/2026' }, aisha: { type: 'Probation', end: '04/11/2026', notice: '2 weeks', pay: { basic: 110000, housing: 55000, transport: 33000, other: 22000 } },
  ngozi: { gross: 760000, notice: HEAD, nhf: true }, bala: { gross: 780000, notice: HEAD, nhf: true }, chidi: { notice: HEAD }, funke: { notice: HEAD }, adebayo: { notice: HEAD }, olumide: { notice: HEAD },
  fatima: { nhf: true }, musa: { nhf: true }, hauwa: { type: 'Probation', end: '01/06/2027', notice: '2 weeks', nhf: true, coop: 20000 }, bello: { type: 'Probation', end: '01/06/2027', notice: '2 weeks' },
  chika: { type: 'Fixed term', end: '30/11/2026', notice: '2 weeks', status: 'Expired' },
  ifeoma: { type: 'Probation', end: '04/07/2027', notice: '2 weeks', status: 'New', signed: '' },
}
const p = (id: PersonaId, branch: string, grade: string, joined: string): StaffRow => ({ id, initials: PEOPLE[id].initials, name: `${PEOPLE[id].first} ${PEOPLE[id].last}`, title: PEOPLE[id].title, staffId: PEOPLE[id].staffId, dept: branch.split(' · ')[0], branch: branch.split(' · ')[1], grade, joined, status: 'Active', tone: 'success' })
const others = (): StaffRow[] => [
  p('amaka', 'Human resources · Lagos HQ', 'Grade 6 · Step 3', '02/03/2020'), p('chiamaka', 'Sales · Lagos HQ', 'Grade 5 · Step 2', '07/07/2022'), p('olumide', 'Management · Lagos HQ', 'Grade 12 · Step 1', '01/03/2014'),
  p('peace', 'Sales · Lagos HQ', 'Grade 4 · Step 1', '18/06/2026'), p('tolulope', 'Human resources · Lagos HQ', 'Grade 6 · Step 1', '02/05/2022'), p('yetunde', 'Operations · Kano', 'Grade 5 · Step 1', '14/09/2020'),
  { id: 'musa', initials: 'MD', name: 'Musa Danjuma', title: 'Customer service officer', staffId: 'MCG-0207', dept: 'Operations', branch: 'Kano', grade: 'Grade 4 · Step 4', joined: '03/02/2025', status: 'Active', tone: 'success' },
  { id: 'ifeoma', initials: 'IC', name: 'Ifeoma Chukwu', title: 'Accountant', staffId: 'Given on the first day', dept: 'Finance', branch: 'Lagos HQ', grade: 'Grade 6 · Step 1', joined: '04/01/2027', status: 'Starting soon', tone: 'neutral' },
  { id: 'chika', initials: 'CN', name: 'Chika Nnamdi', title: 'Contract driver', staffId: 'Contract staff', dept: 'Operations', branch: 'Lagos HQ', grade: 'Grade 3 · Step 1', joined: '01/12/2025', status: 'Left', tone: 'neutral' },
]

function fromRow(r: StaffRow): Contract {
  const x = MORE[r.id] ?? {}
  const num = r.staffId.match(/\d+/)?.[0]
  return {
    id: r.id, ref: `CT-${num ?? r.initials + '26'}`, staffId: r.staffId, name: r.name, initials: r.initials, title: r.title, dept: r.dept, branch: r.branch, grade: r.grade,
    pay: x.pay ?? (x.gross ? splitPay(x.gross) : payFor(r.grade)), type: x.type ?? 'Permanent', start: r.joined, end: x.end, notice: x.notice ?? '1 month', status: x.status ?? 'Running',
    signed: x.signed ?? r.joined, leaving: x.leaving, nhf: x.nhf, coop: x.coop,
    log: x.status === 'New' ? [['07/12/2026', 'Contract made', 'Funke Adeyemi']] : [...(x.status === 'Expired' ? [[x.end!, 'Contract ended', 'WorkMerate HR'] as [string, string, string]] : []), [r.joined, 'Signed, contract running', r.name]],
  }
}
function fromAdded(a: AddedStaff): Contract {
  const none = a.probation === 'none'
  return { ...fromRow(addedRow(a)), type: none ? 'Permanent' : 'Probation', end: none ? undefined : addMonths(a.start, Number(a.probation)), notice: none ? '1 month' : '2 weeks', status: 'New', signed: undefined, nhf: false, coop: undefined, added: a.id !== 'bello', log: [[a.at, 'Contract made when the staff record was added', 'Funke Adeyemi']] }
}

/** Every contract, A to Z, with the changes people made in this demo room. */
export function contractsOf(f: Flags): Contract[] {
  const added = addedStaff(f)
  const base = [...STAFF, ...STAFF_NEW, ...others()].filter((r) => !added.some((a) => a.id === r.id)).map(fromRow)
  return [...base, ...added.map(fromAdded)].map((c) => {
    const x = f['hr:contract:' + c.id] as ContractFlag | undefined
    return x ? { ...c, ...x, pending: x.pending ?? undefined } as Contract : c
  }).sort((a, b) => a.name.localeCompare(b.name))
}
export const contractOf = (f: Flags, id: string) => contractsOf(f).find((c) => c.id === id)

export const noticeText = (n: string) => `${n}${n.endsWith('s') ? '’' : '’s'} notice`
/** "Probation until 04/11/2026 · 2 weeks’ notice" */
export const termsText = (c: Terms & { leaving?: string }) => `${c.type}${c.type === 'Probation' && c.end ? ` until ${c.end}` : c.type === 'Fixed term' && c.end ? ` to ${c.end}` : ''} · ${c.leaving ? `leaving on ${c.leaving}` : noticeText(c.notice)}`
/** Does this person have a login that can sign in the app? */
export const canSignIn = (id: string) => id in PEOPLE

/** The flag to save when a waiting version is signed. */
export function signedFlag(c: Contract, by: string, at: string, old?: ContractFlag): ContractFlag {
  const n = c.pending!
  return { ...old, type: n.type, start: c.status === 'New' ? n.start : c.start, end: n.end, notice: n.notice, status: 'Running', signed: at, pending: null, log: [[at, c.status === 'New' ? 'Signed, contract running' : `New terms signed: ${termsText(n)}, from ${n.start}`, by], ...c.log] }
}
