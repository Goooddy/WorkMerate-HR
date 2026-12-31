// The society's 103 members and 24 active loans, for the cooperative officer's lists.
// Figma draws the first rows only; the others are staff from the directory, so names, jobs and IDs match HR and payroll.
// Totals follow the screens: ₦48,600,000.00 saved, ₦1,035,000.00 a month from December, ₦4,000,000.00 owed on loans repaid at ₦320,000.00 a month, 62 members in Kano and 41 in Lagos.
import type { AppState } from '../store/app'
import { directory } from '../data/directory'
import { roster } from '../docs/catalog/roster'

export interface Member { id: string; name: string; job: string; joined: string; monthly: number; saved: number; loan?: Loan; leaving?: boolean }
export interface Loan { lent: number; monthly: number; left: number; ends: string }

export const naira = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
export const naira0 = (n: number) => `₦${n.toLocaleString('en-NG')}`

/** Ends in the month of the last repayment, counting from January 2027. */
const loan = (lent: number, months: number, left: number): Loan => ({ lent, monthly: lent / months, left: (lent / months) * left, ends: `${String(((left - 1) % 12) + 1).padStart(2, '0')}/${2027 + Math.floor((left - 1) / 12)}` })
/** Name, job line, member since, monthly saving, savings, loan. */
const KNOWN: [string, string, string, number, number, Loan?, boolean?][] = [
  ['Halima Bello', 'Customer service · Kano', '03/2024', 20000, 260000], ['Bala Usman', 'Head of Operations · Kano', '01/2019', 50000, 3120000],
  ['Musa Lawal', 'Operations · Kano', '06/2021', 25000, 310000, loan(210000, 12, 6)], ['Grace Adamu', 'Operations · Kano', '04/2023', 15000, 210000, loan(150000, 12, 6)],
  ['Fatima Bako', 'Customer service · Kano', '02/2025', 10000, 220000, loan(105000, 12, 6)], ['Tunde Bakare', 'Sales officer · Kano', '01/2024', 10000, 145000, undefined, true],
  ['Musa Danjuma', 'Operations · Kano', '05/2022', 15000, 385000, loan(300000, 12, 6)], ['Hauwa Sani', 'HR · Kano', '12/2026', 20000, 0], ['Emeka Obi', 'Operations · Kano', '11/2026', 15000, 15000],
  ['Joy Eke', 'Customer service · Kano', '02/2023', 10000, 295000], ['Zainab Ibrahim', 'Customer service · Kano', '08/2023', 15000, 340000], ['Yetunde Bakare', 'Cooperative secretary · Kano', '01/2019', 15000, 1240000], ['Chiamaka Okeke', 'Cooperative treasurer · Kano', '01/2019', 15000, 1105000],
]
/** The other 20 loans: lent with interest, months, months left. */
const LOANS: [number, number, number][] = [[420000, 24, 22], [420000, 24, 18], [367500, 14, 7], [315000, 21, 19], [315000, 20, 13], [315000, 18, 15], [262500, 10, 8], [210000, 21, 19], [210000, 21, 17], [210000, 21, 14], [210000, 20, 18], [210000, 20, 18], [210000, 20, 15], [210000, 15, 12], [157500, 21, 19], [157500, 15, 8], [105000, 21, 20], [105000, 15, 12], [105000, 14, 13], [105000, 14, 8]]
const MONTHLY = 1035000, SAVED = 48600000, KANO = 62, ALL = 103
/** Staff who are not members: they join, ask or are named as non-members in the story. */
const NOT = ['Aminat Yusuf', 'Kunle Adebisi', 'Aisha Lawal', 'Bello Sule', 'Peter Okon', 'Sani Abdullahi']

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
/** Shares a total by weight in steps, with a smallest amount each and the rounding on the last ones. */
function share(total: number, w: number[], unit: number, least: number[]): number[] {
  const free = total - sum(least), all = sum(w)
  const out = w.map((x, i) => least[i] + Math.floor((free * x) / all / unit) * unit)
  let rest = total - sum(out)
  for (let i = 0; rest > 0; i = (i + 1) % out.length) { const add = Math.min(unit, rest); out[i] += add; rest -= add }
  return out
}

let cache: Member[] | undefined
export function members(): Member[] {
  if (cache) return cache
  const staff = directory({} as AppState['flags']), idOf = new Map(staff.map((x) => [x.name, x.staffId]))
  const first = KNOWN.map(([name, job, joined, monthly, saved, l, leaving]): Member => ({ id: idOf.get(name) ?? '', name, job, joined, monthly, saved, loan: l, leaving }))
  const taken = new Set([...KNOWN.map((x) => x[0]), ...NOT]), pays = new Map(roster('dec').map((l) => [l.staffId, l]))
  // Staff whose December pay has a cooperative deduction come first.
  const pool = staff.filter((x) => /^MCG/.test(x.staffId) && !taken.has(x.name) && x.status === 'Active' && Number(x.joined.slice(-4)) < 2026 && pays.has(x.staffId)).sort((a, b) => Number(!pays.get(a.staffId)!.coop) - Number(!pays.get(b.staffId)!.coop) || a.name.localeCompare(b.name))
  const kano = KANO - KNOWN.length
  const rest = [...pool.filter((x) => x.branch === 'Kano').slice(0, kano), ...pool.filter((x) => x.branch !== 'Kano').slice(0, ALL - KANO)].sort((a, b) => a.name.localeCompare(b.name))
  const since = rest.map((x) => { const n = Number(x.staffId.slice(4)), y = Math.max(2019, Number(x.joined.slice(-4))); return y > 2025 ? { y: 2026, m: 1 + (n % 6) } : { y: Math.min(2025, y + (n % 3)), m: 1 + (n % 12) } })
  const months = since.map((x) => (2026 - x.y) * 12 + 12 - x.m)
  const grosses = rest.map((x) => pays.get(x.staffId)!.gross)
  const monthly = share(MONTHLY - sum(first.map((x) => x.monthly)), grosses.map((g, i) => g * (1 + ((i * 7) % 5) / 6)), 500, rest.map(() => 5000))
  // The longest-standing members with the most saved hold the other loans; a member may borrow up to twice their savings.
  const w = months.map((m, i) => m * monthly[i]), rank = w.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, LOANS.length).map((x) => x[1])
  const loans = new Map(rank.map((i, k) => [i, loan(...LOANS[k])]))
  const saved = share(SAVED - sum(first.map((x) => x.saved)), w, 500, rest.map((_, i) => (loans.has(i) ? Math.ceil(loans.get(i)!.lent / 1.05 / 2 / 500) * 500 : 0)))
  return (cache = [...first, ...rest.map((x, i): Member => ({ id: x.staffId, name: x.name, job: `${x.title} · ${x.branch === 'Kano' ? 'Kano' : 'Lagos'}`, joined: `${String(since[i].m).padStart(2, '0')}/${since[i].y}`, monthly: monthly[i], saved: saved[i], loan: loans.get(i) }))])
}
/** The designed four first, then the largest amounts left. */
export const activeLoans = () => { const l = members().filter((x) => x.loan); return [...['Musa Lawal', 'Grace Adamu', 'Fatima Bako', 'Musa Danjuma'].map((n) => l.find((x) => x.name === n)!), ...l.filter((x) => !KNOWN.some((k) => k[0] === x.name)).sort((a, b) => a.name.localeCompare(b.name))] }
