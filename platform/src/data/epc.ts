// Sample staff and pay for McGeorge EPC Ltd, the second company of the group login. Pay follows the same rules as
// payroll.ts (basic 50%, housing 15%, transport 10%, other 25%; pension 8% + 10%; PAYE under the Nigeria Tax Act 2025).
// Nobody here is a member of the National Housing Fund, and the company has no cooperative or staff loans.
import type { AppState } from '../store/app'
import { r2, yearTax } from './payroll'
import { companies, type Company } from './group'

export const EPC_PEOPLE = { hr: 'Boma Hart', hrRole: 'HR and payroll officer', finance: 'Ibiso Amachree', financeRole: 'Accountant' }
export const EPC_GRADES: { grade: string; who: string; gross: number }[] = [
  { grade: 'Grade 1', who: 'Site assistants', gross: 120000 },
  { grade: 'Grade 2', who: 'Artisans and drivers', gross: 165000 },
  { grade: 'Grade 3', who: 'Technicians and officers', gross: 240000 },
  { grade: 'Grade 4', who: 'Engineers and supervisors', gross: 360000 },
  { grade: 'Grade 5', who: 'Senior engineers and leads', gross: 520000 },
  { grade: 'Grade 6', who: 'Managers', gross: 780000 },
  { grade: 'Grade 7', who: 'Head of Projects', gross: 1150000 },
]
export interface EpcStaff { id: string; name: string; title: string; dept: string; site: string; grade: number; joined: string }
const OFFICE = 'Port Harcourt office', ELEME = 'Eleme site'
const L: [string, string, string, string, number, string][] = [
  ['Tamuno Briggs', 'Head of Projects', 'Projects', OFFICE, 7, '02/03/2026'],
  ['Ibiso Amachree', 'Accountant', 'Finance and Admin', OFFICE, 5, '02/03/2026'],
  ['Boma Hart', 'HR and payroll officer', 'Finance and Admin', OFFICE, 4, '02/03/2026'],
  ['Chukwuemeka Wali', 'Construction manager', 'Projects', ELEME, 6, '02/03/2026'],
  ['Sotonye Jumbo', 'Procurement manager', 'Procurement', OFFICE, 6, '16/03/2026'],
  ['Uche Nwankwo', 'Senior civil engineer', 'Engineering', ELEME, 5, '16/03/2026'],
  ['Data Pepple', 'Senior electrical engineer', 'Engineering', OFFICE, 5, '16/03/2026'],
  ['Blessing Nwuche', 'Civil engineer', 'Engineering', ELEME, 4, '01/04/2026'],
  ['Efe Omoregie', 'Mechanical engineer', 'Engineering', ELEME, 4, '01/04/2026'],
  ['Ngozi Woke', 'Quantity surveyor', 'Engineering', OFFICE, 4, '01/04/2026'],
  ['Dagogo Green', 'Site supervisor', 'Projects', ELEME, 4, '01/04/2026'],
  ['Amina Yusuf', 'Safety lead', 'Safety', ELEME, 5, '01/04/2026'],
  ['Kelechi Orji', 'Safety officer', 'Safety', ELEME, 3, '04/05/2026'],
  ['Ibinabo Dokubo', 'Procurement officer', 'Procurement', OFFICE, 3, '04/05/2026'],
  ['Victor Nnadi', 'Stores officer', 'Procurement', ELEME, 3, '04/05/2026'],
  ['Tonye Cookey', 'Administrative officer', 'Finance and Admin', OFFICE, 3, '04/05/2026'],
  ['Peter Akpan', 'Surveyor', 'Engineering', ELEME, 3, '04/05/2026'],
  ['Grace Osaro', 'Document controller', 'Projects', OFFICE, 3, '04/05/2026'],
  ['Chidinma Okoro', 'CAD technician', 'Engineering', OFFICE, 3, '01/06/2026'],
  ['Samuel Ekpo', 'Electrical technician', 'Engineering', ELEME, 3, '01/06/2026'],
  ['Livinus Deekor', 'Welder', 'Projects', ELEME, 2, '01/06/2026'],
  ['Friday Ntor', 'Welder', 'Projects', ELEME, 2, '01/06/2026'],
  ['Barinem Gbara', 'Pipe fitter', 'Projects', ELEME, 2, '01/06/2026'],
  ['Monday Nwile', 'Pipe fitter', 'Projects', ELEME, 2, '01/06/2026'],
  ['Joseph Bassey', 'Carpenter', 'Projects', ELEME, 2, '01/06/2026'],
  ['Lucky Obari', 'Mason', 'Projects', ELEME, 2, '01/06/2026'],
  ['Emmanuel Tor', 'Steel fixer', 'Projects', ELEME, 2, '01/07/2026'],
  ['Sunday Udoh', 'Crane operator', 'Projects', ELEME, 2, '01/07/2026'],
  ['Musa Garba', 'Driver', 'Finance and Admin', OFFICE, 2, '01/07/2026'],
  ['Godswill Amadi', 'Driver', 'Procurement', OFFICE, 2, '01/07/2026'],
  ['Precious Ledum', 'Receptionist', 'Finance and Admin', OFFICE, 2, '01/07/2026'],
  ['Innocent Kpobari', 'Site assistant', 'Projects', ELEME, 1, '03/08/2026'],
  ['Clement Nkpee', 'Site assistant', 'Projects', ELEME, 1, '03/08/2026'],
  ['Baridi Zorasi', 'Site assistant', 'Projects', ELEME, 1, '03/08/2026'],
  ['Anthony Eze', 'Site assistant', 'Projects', ELEME, 1, '03/08/2026'],
  ['Moses Igwe', 'Site assistant', 'Projects', ELEME, 1, '03/08/2026'],
  ['Hope Tamunoiyowuna', 'Office assistant', 'Finance and Admin', OFFICE, 1, '03/08/2026'],
  ['David Inyang', 'Site engineer', 'Engineering', ELEME, 4, '01/12/2026'],
]
export const EPC_STAFF: EpcStaff[] = L.map(([name, title, dept, site, grade, joined], i) => ({ id: `EPC-${String(i + 1).padStart(4, '0')}`, name, title, dept, site, grade, joined }))
export const EPC_DEPTS = [...new Set(EPC_STAFF.map((x) => x.dept))].sort()

export interface EpcPay { who: EpcStaff; gross: number; paye: number; pension: number; employer: number; net: number }
function payOf(who: EpcStaff): EpcPay {
  const gross = EPC_GRADES[who.grade - 1].gross
  const pension = r2(gross * 0.75 * 0.08), employer = r2(gross * 0.75 * 0.1)
  const paye = r2(yearTax((gross - pension) * 12) / 12)
  return { who, gross, paye, pension, employer, net: r2(gross - paye - pension) }
}
export type Month = 'dec' | 'nov'
export const MONTH_NAME: Record<Month, string> = { dec: 'December 2026', nov: 'November 2026' }
export const epcRegister = (m: Month): EpcPay[] => EPC_STAFF.filter((x) => m === 'dec' || x.joined !== '01/12/2026').map(payOf)

/** One company's month, for the group view and reports. */
export interface Totals { staff: number; gross: number; employer: number; pension: number; paye: { irs: string; n: number }[]; nhf: number; nsitf: number; itf: number }
const sum = (r: EpcPay[], k: 'gross' | 'paye' | 'pension' | 'employer' | 'net') => r2(r.reduce((a, x) => a + x[k], 0))
export function epcTotals(m: Month) {
  const r = epcRegister(m)
  const gross = sum(r, 'gross'), employer = sum(r, 'employer'), employee = sum(r, 'pension'), paye = sum(r, 'paye')
  return { staff: r.length, gross, employer, employee, pension: r2(employer + employee), payeTotal: paye, paye: [{ irs: 'Rivers State IRS', n: paye }], nhf: 0, nsitf: r2(gross * 0.01), itf: r2(gross * 0.01), net: sum(r, 'net') }
}
/** McGeorge Consulting's own figures: the December journal (F1 · 32), November's remittances (M5) and pay run (F7 · 02). */
const MCG: Record<Month, Totals> = {
  dec: { staff: 207, gross: 74060224.07, employer: 5160602.27, pension: 9289084.09, paye: [{ irs: 'Lagos State IRS', n: 4384516.10 }, { irs: 'Kano State IRS', n: 2626561.76 }], nhf: 644187.50, nsitf: 740602.24, itf: 740602.24 },
  nov: { staff: 205, gross: 68450000, employer: 5133500, pension: 9240300, paye: [{ irs: 'Lagos State IRS', n: 3912400 }, { irs: 'Kano State IRS', n: 2148750 }], nhf: 640500, nsitf: 684500, itf: 684500 },
}
const NONE: Totals = { staff: 0, gross: 0, employer: 0, pension: 0, paye: [], nhf: 0, nsitf: 0, itf: 0 }
export const totalsOf = (id: string, m: Month): Totals => (id === 'mcg' ? MCG[m] : id === 'epc' ? epcTotals(m) : NONE)
export const payeOf = (t: Totals) => r2(t.paye.reduce((a, x) => a + x.n, 0))

/** The staff report: where each company's people are. */
export const placesOf = (id: string): [string, number][] => {
  if (id === 'mcg') return [['Lagos HQ', 118], ['Kano branch', 89]]
  if (id !== 'epc') return []
  return [OFFICE, ELEME].map((s) => [s, EPC_STAFF.filter((x) => x.site === s).length])
}

/* ---------------- Group reports: the same rows on the page and in the files ---------------- */
export type ReportKind = 'cost' | 'staff' | 'remittances'
export const GROUP_REPORTS: Record<ReportKind, { title: string; sub: string }> = {
  cost: { title: 'Payroll cost by company', sub: 'Staff, gross pay and employer pension for each company, with the group total' },
  staff: { title: 'Staff by company and location', sub: 'Where each company’s staff work' },
  remittances: { title: 'Remittances by company', sub: 'PAYE (income tax) by state, pension and other statutory payments' },
}
type Cell = string | number
export interface Report { cols: { t: string; f: 'text' | 'int' | 'money' }[]; rows: Cell[][]; total: Cell[] }
export function groupReport(f: AppState['flags'], kind: ReportKind, m: Month, only = 'all'): Report {
  const list: Company[] = companies(f).filter((c) => only === 'all' || c.id === only)
  if (kind === 'staff') {
    const rows = list.flatMap((c) => { const p = placesOf(c.id); return p.length ? p.map(([a, n]) => [c.name, a, n] as Cell[]) : [[c.name, 'No staff added yet', 0] as Cell[]] })
    return { cols: [{ t: 'Company', f: 'text' }, { t: 'Location', f: 'text' }, { t: 'Staff', f: 'int' }], rows, total: ['Total', '', rows.reduce((a, r) => a + Number(r[2]), 0)] }
  }
  if (kind === 'cost') {
    const rows: Cell[][] = list.map((c) => { const t = totalsOf(c.id, m); return [c.name, t.staff, t.gross, t.employer] })
    const add = (i: number) => r2(rows.reduce((a, r) => a + Number(r[i]), 0))
    return { cols: [{ t: 'Company', f: 'text' }, { t: 'Staff', f: 'int' }, { t: 'Gross pay', f: 'money' }, { t: 'Employer pension', f: 'money' }], rows, total: ['Total', add(1), add(2), add(3)] }
  }
  const rows: Cell[][] = list.flatMap((c) => {
    const t = totalsOf(c.id, m)
    if (!t.staff) return []
    return [...t.paye.map((p): Cell[] => [c.name, 'PAYE (income tax)', p.irs, p.n]), [c.name, 'Pension', 'Pension fund administrators', t.pension],
      ...(t.nhf ? [[c.name, 'National Housing Fund (NHF)', 'Federal Mortgage Bank of Nigeria', t.nhf] as Cell[]] : []),
      [c.name, 'Employee compensation (NSITF)', 'Nigeria Social Insurance Trust Fund', t.nsitf]]
  })
  return { cols: [{ t: 'Company', f: 'text' }, { t: 'Payment', f: 'text' }, { t: 'Paid to', f: 'text' }, { t: 'Amount', f: 'money' }], rows, total: ['Total', '', '', r2(rows.reduce((a, r) => a + Number(r[3]), 0))] }
}
