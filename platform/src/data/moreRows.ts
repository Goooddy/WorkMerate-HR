// The rest of the long lists that Figma draws only a few rows of: staff loans, letters, circulars and the talent pool.
// Staff names, jobs and start dates come from the directory and payroll roster. Load it with useMoreRows (src/components/useMoreRows.ts).
import { roster } from '../docs/catalog/roster'
import { directory } from './directory'
import { TALENT } from './hrStaff'
import { POOL } from './rec'

const p2 = (n: number) => String(n).padStart(2, '0')
const naira = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const initials = (n: string) => n.split(' ').map((x) => x[0]).join('').slice(0, 2)
const day = (y: number, m: number, n: number) => `${p2((n % 27) + 1)}/${p2(m)}/${y}`
const stamp = (d: string) => Number(d.split('/').reverse().join(''))
const newest = (d: (r: string[]) => string) => (a: string[], b: string[]) => stamp(d(b)) - stamp(d(a))
const staff = () => directory({}).filter((x) => /^MCG/.test(x.staffId) && x.status === 'Active')

/* ---------------- Payroll: running and closed loans ---------------- */
export interface LoanLine { id: string; name: string; job: string; kind: string; left: number; monthly: number; ends: string }
/** The 29 running loans after the five with their own page. `known`: what those five still owe, so all 34 add up to ₦18,450,000.00. */
export function runningRest(known: number): LoanLine[] {
  const shown = ['Musa Danjuma', 'Fatima Bako', 'Yusuf Garba', 'Ibrahim Musa', 'Tunde Bakare', 'Sunday Okon', 'Halima Bello', 'Emeka Obi']
  const ls = roster('dec').filter((l) => l.loan > 0 && !shown.includes(l.name)).slice(0, 29)
  const target = 18450000 - known, w = ls.map((l, i) => l.loan * (6 + ((i * 5) % 12))), all = w.reduce((a, b) => a + b, 0)
  let rest = target
  return ls.map((l, i) => {
    const left = i === ls.length - 1 ? rest : Math.round((target * w[i]) / all / 500) * 500
    rest -= left
    const n = Math.ceil(left / l.loan), m = (n - 1) % 12
    return { id: l.staffId, name: l.name, job: `${l.title} · ${l.dept.includes('Kano') ? 'Kano' : 'Lagos'}`, kind: 'Staff loan', left, monthly: l.loan, ends: `${p2(m + 1)}/${2027 + Math.floor((n - 1) / 12)}` }
  }).sort((a, b) => a.name.localeCompare(b.name))
}
/** Name, job, kind, amount, closed on, method. */
export function closedRest(n: number): string[][] {
  const s = staff()
  return Array.from({ length: n }, (_, i) => {
    const x = s[(i * 31 + 7) % s.length], adv = i % 3 === 1, y = 2026 - Math.floor(i / 30), m = Math.max(1, (y === 2026 ? 11 : 12) - Math.floor((i % 30) / 3))
    return { x, y, r: [x.name, x.title, adv ? 'Salary advance' : 'Staff loan', naira(adv ? 60000 + ((i * 7) % 12) * 10000 : 200000 + ((i * 5) % 14) * 50000), `25/${p2(m)}/${y}`, i % 9 === 4 ? 'Repaid early' : 'Last payroll deduction'] }
  }).map(({ x, y, r }) => (Number(x.joined.slice(-4)) < y ? r : [...s.filter((z) => Number(z.joined.slice(-4)) < 2020).slice(stamp(r[4]) % 20, (stamp(r[4]) % 20) + 1).flatMap((z) => [z.name, z.title]), ...r.slice(2)])).sort(newest((r) => r[4]))
}

/* ---------------- HR: letters and circulars ---------------- */
const KINDS = ['Employment letter', 'Employment letter', 'Employment letter (no salary)', 'Reference letter', 'Introduction letter', 'Confirmation letter']
/** Initials, name, job, letter, date, number, times checked. Newest first, back to 2019. */
export function issuedRest(n: number): string[][] {
  const s = staff(), out: string[][] = []
  for (let y = 2026; out.length < n; y--) {
    const here = s.filter((x) => Number(x.joined.slice(-4)) < y), many = y === 2026 ? 128 : y === 2019 ? n - out.length : Math.min(n - out.length, 172), from = y === 2026 ? stamp('29/10/2026') : 0
    for (let k = many; k > 0 && out.length < n; k--) {
      const x = here[(k * 37 + y) % here.length], at = (many - k) / many, last = y === 2026 ? 10 : 12, m = last - Math.floor(at * last), inMonth = at * last - Math.floor(at * last)
      const d = Math.max(1, Math.round((from && m === 10 ? 29 : 28) * (1 - inMonth))), c = (k * 7) % 5
      out.push([initials(x.name), x.name, x.title, KINDS[(k * 5 + y) % KINDS.length], `${p2(d)}/${p2(m)}/${y}`, `MCG/HR/${y}/${String(k).padStart(4, '0')}`, c === 0 ? 'Not yet' : c === 1 ? '1 time' : `${c} times`])
    }
  }
  return out
}
/** Initials, name, job, letter, withdrawn on, reason, replaced by. */
export function withdrawnRest(): string[][] {
  const s = staff(), why = ['Job title changed after a promotion', 'Salary changed after a step increase', 'Issued with the wrong start date', 'Addressed to the wrong organisation', 'Branch changed after a transfer']
  return Array.from({ length: 10 }, (_, i) => { const x = s[(i * 19 + 3) % s.length], m = 8 - (i % 8), y = i < 8 ? 2026 : 2025; return [initials(x.name), x.name, x.title, i % 4 === 2 ? 'Reference letter' : 'Employment letter', day(y, y === 2026 ? m : 11 - (i % 2), i * 5 + 3), why[i % 5], 'A corrected letter'] })
}
/** Title, number, sent to, sent on, confirmed, status, tone. */
export const CIRCULARS_BEFORE: string[][] = [
  ['Salary payment date for October', 'MCG/FIN/2026/312', 'All staff · 205', '19/10/2026', '—', 'Sent', 'neutral'],
  ['Independence Day holiday: 01/10', 'MCG/ADM/2026/039', 'All staff · 204', '24/09/2026', '—', 'Sent', 'neutral'],
  ['Fire drill at Lagos HQ', 'MCG/ADM/2026/036', 'Lagos HQ · 142', '08/09/2026', '142 of 142', 'All confirmed', 'success'],
  ['Data protection policy, 2026 edition', 'MCG/HR/2026/0121', 'All staff · 204', '17/08/2026', '204 of 204', 'All confirmed', 'success'],
  ['New visitor sign-in at both branches', 'MCG/ADM/2026/031', 'All staff · 203', '13/07/2026', '203 of 203', 'All confirmed', 'success'],
  ['Mid-year appraisal dates', 'MCG/HR/2026/0096', 'All staff · 203', '08/06/2026', '—', 'Sent', 'neutral'],
  ['Workers’ Day holiday: 01/05', 'MCG/ADM/2026/022', 'All staff · 202', '23/04/2026', '—', 'Sent', 'neutral'],
  ['Code of conduct, 2026 edition', 'MCG/HR/2026/0041', 'All staff · 202', '16/02/2026', '202 of 202', 'All confirmed', 'success'],
]

/* ---------------- Talent pool ---------------- */
const FIRST = 'Hauwa,Sadiq,Chioma,Umar,Blessing,Ismail,Ngozi,Kabir,Maryam,Tochukwu,Aisha,Dayo,Halima,Uche,Fatima,Gideon,Rukayya,Emeka,Hadiza,Bola'.split(',')
const LAST = 'Garba,Okoro,Sule,Adeyemi,Danjuma,Nwankwo,Lawan,Bello,Ibe,Shehu,Afolabi,Idris'.split(',')
const HER = new Set('Hauwa,Chioma,Blessing,Ngozi,Maryam,Aisha,Halima,Fatima,Rukayya,Hadiza'.split(','))
const JOBS = ['Sales officer, Kano', 'Store assistant, Kano', 'Merchandiser, Kano', 'Driver, Lagos HQ', 'Customer service officer, Kano', 'Accountant, Lagos HQ']
export interface PoolExtra { id: string; name: string; job: string; stage: 'Interview' | 'Screened'; phone: string; from: string; to: string; she: string }
/** The 78 people after the eight with a designed row. Consent lasts 6 months from the date they applied. */
export const poolRest = (): PoolExtra[] => Array.from({ length: 86 - POOL.length }, (_, i) => {
  const m = 7 + (i % 6), d = ((i * 11) % 27) + 1, name = `${FIRST[i % FIRST.length]} ${LAST[(i * 5 + Math.floor(i / 20) * 3) % LAST.length]}`
  return { id: `pool-${i + 1}`, name, job: JOBS[(i * 5) % JOBS.length], stage: i % 3 ? 'Screened' : 'Interview', phone: `+234 ${['803', '806', '809', '703', '816'][i % 5]} ••• ${1200 + ((i * 739) % 8700)}`, from: `${p2(m === 12 ? Math.min(d, 9) : d)}/${p2(m)}/2026`, to: `${p2(m === 12 ? Math.min(d, 9) : d)}/${p2(m === 6 ? 12 : m - 6)}/2027`, she: HER.has(FIRST[i % FIRST.length]) ? 'her' : 'his' }
})
const PHONES: Record<string, string> = { 'Ibrahim Yakubu': '+234 806 ••• 5108', 'Hafsat Idris': '+234 809 ••• 3057', 'Rakiya Usman': '+234 807 ••• 6640', 'Suleiman Audu': '+234 802 ••• 1183' }
/** HR's rows: initials, name, phone, job, stage, kept until, consent. */
export function talentRest(): string[][] {
  const has = new Set(TALENT.map((t) => t[1]))
  const eight = POOL.filter((p) => !has.has(p.name)).map((p): string[] => { const [job, stage] = p.sub.split(' · '); return [initials(p.name), p.name, PHONES[p.name] ?? '—', job, /interview/.test(stage) ? 'Interview' : 'Screened', p.until.slice(-10), 'Agreed'] })
  return [...eight, ...poolRest().map((p) => [initials(p.name), p.name, p.phone, p.job, p.stage, p.to, 'Agreed'])]
}
