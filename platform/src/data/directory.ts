// Everyone HR can open in the staff directory, the timesheet for the month, and the HR reports made from them.
// The people in the story keep their designed rows; the others come from the payroll roster (src/docs/catalog/roster.ts).
// Load it with useDirectory (screens/hr/directory.ts): the roster is only needed on these pages.
import type { AppState } from '../store/app'
import { roster, type Line } from '../docs/catalog/roster'
import { contractsOf, newStaff } from './contracts'
import { STAFF, type StaffRow } from './hrStaff'
import { BALANCES, SALES_BALANCES, SALES_SICK_BALANCES, SICK_BALANCES, TIMESHEET } from './hrWork'

type Flags = AppState['flags']
const idNo = (x: string) => Number(x.slice(4))
const gradeOf = (g: number) => (g < 180000 ? 'Grade 3 · Step 4' : g < 210000 ? 'Grade 4 · Step 1' : g < 240000 ? 'Grade 4 · Step 2' : g < 270000 ? 'Grade 4 · Step 3' : g < 288000 ? 'Grade 4 · Step 4' : g < 303000 ? 'Grade 5 · Step 1' : g < 340000 ? 'Grade 5 · Step 2' : g < 460000 ? 'Grade 6 · Step 1' : 'Grade 7 · Step 1')
const initialsOf = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('')
export const lineOf = (staffId: string): Line | undefined => roster('dec').find((l) => l.staffId === staffId)

/** People who left in 2026. They stay in the directory under Status: Left. */
export const LEFT: (StaffRow & { last: string; how: string })[] = ([
  ['MCG-0083', 'Rasheed Olatunji', 'Sales officer', 'Sales', 'Lagos HQ', 'Grade 4 · Step 3', '11/03/2019', '30/01/2026', 'Resignation'], ['MCG-0117', 'Maimuna Yakubu', 'Merchandiser', 'Sales', 'Kano', 'Grade 4 · Step 1', '02/08/2021', '13/03/2026', 'Resignation'],
  ['MCG-0021', 'Patrick Essien', 'Driver', 'Operations', 'Lagos HQ', 'Grade 3 · Step 4', '06/06/2016', '31/03/2026', 'Retirement'], ['MCG-0195', 'Zubaida Lawan', 'Customer service officer', 'Operations', 'Kano', 'Grade 4 · Step 2', '15/05/2023', '29/05/2026', 'Resignation'],
  ['MCG-0154', 'Victor Ibe', 'Accountant', 'Finance', 'Lagos HQ', 'Grade 6 · Step 1', '10/10/2022', '31/07/2026', 'Resignation'], ['MCG-0201', 'Sikiru Balogun', 'Store assistant', 'Operations', 'Lagos HQ', 'Grade 4 · Step 1', '08/01/2024', '11/09/2026', 'Dismissal'],
  ['Contract staff', 'Chika Nnamdi', 'Contract driver', 'Operations', 'Lagos HQ', 'Grade 3 · Step 1', '01/12/2025', '30/11/2026', 'End of contract'],
] as const).map(([staffId, name, title, dept, branch, grade, joined, last, how]) => ({ id: staffId === 'Contract staff' ? 'chika' : staffId, initials: initialsOf(name), name, title, staffId, dept, branch, grade, joined, last, how, status: 'Left', tone: 'neutral' as const }))

/** Everyone who works at McGeorge: the designed first page, then all the others, A to Z. */
export function directory(f: Flags): StaffRow[] {
  const first = STAFF.filter((m) => m.id !== 'zainab'), zainab = STAFF.filter((m) => m.id === 'zainab')
  const recent = newStaff(f)
  const known = [...first, ...zainab, ...recent], ids = new Set(known.map((x) => x.staffId))
  const story: StaffRow[] = contractsOf(f).filter((c) => /^MCG/.test(c.staffId) && !ids.has(c.staffId) && c.status === 'Running')
    .map((c) => ({ id: c.id, initials: c.initials, name: c.name, title: c.title, staffId: c.staffId, dept: c.dept, branch: c.branch, grade: c.grade, joined: c.start, status: 'Active', tone: 'success' }))
  story.forEach((c) => ids.add(c.staffId))
  const gone = new Set(LEFT.map((x) => x.name))
  const rest: StaffRow[] = roster('dec').filter((l) => !ids.has(l.staffId) && !gone.has(l.name)).map((l) => ({
    id: l.staffId, initials: initialsOf(l.name), name: l.name, title: l.title, staffId: l.staffId, dept: l.dept.split(' · ')[0], branch: l.dept.includes('Kano') ? 'Kano' : 'Lagos HQ', grade: gradeOf(l.basic + l.housing + l.transport + l.other),
    joined: `${String((idNo(l.staffId) * 7) % 27 + 1).padStart(2, '0')}/0${(idNo(l.staffId) % 9) + 1}/${2015 + Math.floor(idNo(l.staffId) / 24)}`,
    ...(l.staffId === 'MCG-0172' ? { status: 'Suspended', tone: 'error' as const } : { status: 'Active', tone: 'success' as const }),
  }))
  return [...first, ...[...zainab, ...recent, ...story, ...rest].sort((a, b) => a.name.localeCompare(b.name))]
}

/** The timesheet from 21/11 so far, for the 205 people paid in November. The designed first page, then the others A to Z.
 *  Its totals are the ones on the page: 1,742 days worked, 31 late and 6 absent. */
export function timesheetRows(): string[][] {
  const own = new Set(TIMESHEET.map((r) => r[2]))
  const rest = roster('nov').filter((l) => !own.has(l.name))
  let late = 26
  const LEAVE = 33
  return [...TIMESHEET.map((r) => [...r]), ...rest.map((l, i) => {
    const n = Math.floor(i / 6), off = i % 6 === 0 && n < LEAVE ? (n === LEAVE - 1 ? 2 : 3) : 0
    const absent = i % 47 === 9 && i < 180 ? 1 : 0
    const isLate = i % 7 === 3 && late > 0 ? Math.min(late, i % 3 === 0 ? 2 : 1) : 0
    late -= isLate
    return [l.staffId, initialsOf(l.name), l.name, `${l.dept.split(' · ')[0]} · ${l.dept.includes('Kano') ? 'Kano' : 'Lagos HQ'}`, `${9 - off - absent} of 9`, String(isLate), String(absent), '—', '—', 'Ready']
  })]
}

/** The 13 staff who have not confirmed the Kano circular: the designed four, then nine others in Kano. */
export function notConfirmed(first: string[][]): string[][] {
  const names = new Set([...first.map((r) => r[1]), 'Halima Bello', 'Zainab Ibrahim', 'Bala Usman', 'Aisha Lawal', 'Tunde Bakare', 'Yetunde Bakare'])
  const kano = roster('nov').filter((l) => l.dept.includes('Kano') && !names.has(l.name)).filter((_, i) => i % 9 === 4).slice(0, 9)
  return [...first, ...kano.map((l, i) => [initialsOf(l.name), l.name, 'Kano branch', l.dept.split(' · ')[0], i % 3 === 0 ? 'Opened 03/12, not confirmed' : i % 3 === 1 ? 'Not opened' : 'Not opened · no app, SMS sent'])]
}

/* ---------------- HR reports ---------------- */
export const HR_REPORTS = {
  headcount: { title: 'Headcount', sub: 'Staff by department and branch' },
  turnover: { title: 'Starters and Leavers', sub: 'Who joined and left in 2026, and staff turnover' },
  leave: { title: 'Leave', sub: 'Days taken, booked and left for the teams in Kano' },
  attendance: { title: 'Attendance', sub: 'Days worked, late arrivals and absence by department' },
} as const
export type HrReportKind = keyof typeof HR_REPORTS
export interface HrReport { title: string; when: string; figures: [string, string][]; cols: string[]; /** columns that hold numbers */ right: number[]; rows: string[][]; total?: string[]; note?: string }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function hrReport(f: Flags, kind: HrReportKind, dept = 'all', branch = 'all'): HrReport {
  const fits = (d: string, b: string) => (dept === 'all' || d === dept) && (branch === 'all' || b === branch)
  const staff = directory(f).filter((m) => m.status !== 'Starting soon')
  const base = { title: HR_REPORTS[kind].title }
  if (kind === 'headcount') {
    const mine = staff.filter((m) => fits(m.dept, m.branch)), g = new Map<string, StaffRow[]>()
    mine.forEach((m) => { const k = `${m.dept}|${m.branch}`; g.set(k, [...(g.get(k) ?? []), m]) })
    const n = (l: StaffRow[], x: (m: StaffRow) => boolean) => l.filter(x).length
    const cells = (l: StaffRow[]) => [String(l.length), String(n(l, (m) => m.status === 'On probation')), String(n(l, (m) => m.status.startsWith('Leaving'))), `${mine.length ? ((l.length / mine.length) * 100).toFixed(1) : '0.0'}%`]
    return {
      ...base, when: 'December 2026', figures: [['Staff', String(mine.length)], ['Lagos HQ', String(n(mine, (m) => m.branch !== 'Kano'))], ['Kano', String(n(mine, (m) => m.branch === 'Kano'))]],
      cols: ['Department', 'Branch', 'Staff', 'On probation', 'Leaving', 'Share'], right: [2, 3, 4, 5],
      rows: [...g].sort((a, b) => a[0].localeCompare(b[0])).map(([k, l]) => [...k.split('|'), ...cells(l)]), total: ['Total', '', ...cells(mine)],
    }
  }
  if (kind === 'turnover') {
    const all = staff.filter((m) => fits(m.dept, m.branch)), left = LEFT.filter((m) => fits(m.dept, m.branch))
    const joined = all.filter((m) => m.joined.endsWith('2026'))
    const on = (d: string, m: number) => Number(d.slice(3, 5)) === m + 1
    // Chika Nnamdi was on a contract and is not in the payroll count.
    let end = all.length
    const rows = MONTHS.map((name, i) => [name, i] as const).reverse().map(([name, i]) => {
      const a = joined.filter((m) => on(m.joined, i)), b = left.filter((m) => on(m.last, i)), close = end
      end = close - a.length + b.filter((m) => m.staffId !== 'Contract staff').length
      return [name, String(a.length), String(b.length), String(close), [...a.map((m) => `${m.name} joined`), ...b.map((m) => `${m.name} left (${m.how.toLowerCase()})`)].join(' · ') || '—']
    }).reverse()
    const avg = rows.reduce((t, r) => t + Number(r[3]), 0) / 12
    return {
      ...base, when: 'January to December 2026', figures: [['Joined', String(joined.length)], ['Left', String(left.length)], ['Turnover', `${avg ? ((left.length / avg) * 100).toFixed(1) : '0.0'}%`]],
      cols: ['Month', 'Joined', 'Left', 'Staff at month end', 'Who'], right: [1, 2, 3], rows, total: ['2026', String(joined.length), String(left.length), String(all.length), ''],
      note: 'Turnover is the number of people who left, divided by the average number of staff at each month end.',
    }
  }
  if (kind === 'leave') {
    const lists = [['Operations', 'Annual', BALANCES], ['Operations', 'Sick', SICK_BALANCES], ['Sales', 'Annual', SALES_BALANCES], ['Sales', 'Sick', SALES_SICK_BALANCES]] as const
    const rows = lists.flatMap(([d, t, l]) => (fits(d, 'Kano') ? l.map((b) => [b[1], `${d} · Kano`, t, String(b[2]), String(b[3]), String(b[4]), String(b[5])]) : []))
    const sum = (t: string, i: number) => rows.filter((r) => r[2] === t).reduce((a, r) => a + Number(r[i]), 0)
    return {
      ...base, when: '2026, as of 07/12/2026', figures: [['Annual days taken', String(sum('Annual', 4))], ['Annual days left', String(sum('Annual', 6))], ['Sick days taken', String(sum('Sick', 4))]],
      cols: ['Name', 'Team', 'Leave', 'Days a year', 'Taken', 'Booked', 'Left'], right: [3, 4, 5, 6], rows,
      note: 'Only the Kano teams have their balances in WorkMerate HR so far. Up to 5 annual days carry over to 31/03/2027.',
    }
  }
  const g = new Map<string, string[][]>()
  timesheetRows().forEach((r) => { const [d, b] = r[3].split(' · '); if (fits(d, b)) g.set(r[3], [...(g.get(r[3]) ?? []), r]) })
  const add = (l: string[][], i: number) => l.reduce((a, r) => a + parseInt(r[i], 10), 0)
  const cells = (l: string[][]) => [String(l.length), add(l, 4).toLocaleString('en-NG'), String(add(l, 5)), String(add(l, 6))]
  const every = [...g.values()].flat()
  return {
    ...base, when: '21/11/2026 to 03/12/2026', figures: [['Days worked', add(every, 4).toLocaleString('en-NG')], ['Late arrivals', String(add(every, 5))], ['Days absent', String(add(every, 6))]],
    cols: ['Department', 'Branch', 'Staff', 'Days worked', 'Late', 'Absent'], right: [2, 3, 4, 5],
    rows: [...g].sort((a, b) => a[0].localeCompare(b[0])).map(([k, l]) => [...k.split(' · '), ...cells(l)]), total: ['Total', '', ...cells(every)],
    note: 'From the open timesheet for December pay. The period closes on 20/12/2026.',
  }
}
