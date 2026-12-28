// Works out one person's pay for a month, the way the designed payslips do (checked against Halima's November,
// December and January payslips and Kunle's December one): pension 8% of basic, housing and transport, National
// Housing Fund (NHF) 2.5% of basic by choice, tax reliefs, then PAYE on the year under the Nigeria Tax Act 2025. Also
// holds the salary rules payroll adds, and single payslips.
//   pay:rule:<id>   a salary rule. It counts once the MD approves it (flow "rule-<id>")
//   pay:slip:<id>   a single payslip. It is paid once Chidi, and the MD from ₦250,000, approve it (flow "slip-<id>")
import type { AppState } from '../store/app'
import { contractOf, grossOf, type Contract, type Pay } from './contracts'
import { LOAN_BOOK, STORY_LOAN, approvedLoans, bookEarly, earlyTotal, ledgerOf, loanFlag, recOf, replacedBy, schedule, type LoanId } from './loans'
import { naira, parseDate } from './dates'
import type { Req } from './requests'
import { actingDue } from './acting'
import { flowState, sentOf } from '../screens/pay/state'

type Flags = AppState['flags']
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
export const MONTH_DAYS = 22

/* ---------------- PAYE ---------------- */
const BANDS: [number, number][] = [[800000, 0], [2200000, 0.15], [9000000, 0.18], [13000000, 0.21], [25000000, 0.23], [Infinity, 0.25]]
export function yearTax(taxable: number): number {
  let left = Math.max(0, taxable), tax = 0
  for (const [w, r] of BANDS) { const x = Math.min(left, w); tax += x * r; left -= x; if (left <= 0) break }
  return tax
}

/** Before 2026: the Personal Income Tax Act (PITA), with the consolidated relief allowance (₦200,000 or 1% of gross income, whichever is higher, plus 20%). */
const PITA_BANDS: [number, number][] = [[300000, 0.07], [300000, 0.11], [500000, 0.15], [500000, 0.19], [1600000, 0.21], [Infinity, 0.24]]
export function pitaTax(gross: number, pension: number, nhf: number) {
  const relief = Math.max(200000, gross * 0.01) + (gross - pension - nhf) * 0.2
  const taxable = Math.max(0, gross - pension - nhf - relief)
  const bands: { amount: number; rate: number; tax: number }[] = []
  let left = taxable
  for (const [w, rate] of PITA_BANDS) { const amount = Math.min(left, w); if (amount <= 0) break; bands.push({ amount, rate, tax: amount * rate }); left -= amount }
  return { relief, taxable, bands, tax: bands.reduce((a, b) => a + b.tax, 0) }
}

/* ---------------- Salary rules ---------------- */
export type RuleKind = 'Allowance' | 'Deduction'
export type RuleBase = 'fixed' | 'basic' | 'bht' | 'gross'
export interface Rule { id: string; name: string; kind: RuleKind; base: RuleBase; amount: number; who: string; taxed: boolean; debit: string; credit: string; from: string; why: string; at: string }
export const BASE_WORD: Record<RuleBase, string> = { fixed: 'Fixed amount', basic: '% of basic', bht: '% of basic, housing and transport', gross: '% of gross pay' }
export const ruleText = (r: Rule) => r.base === 'fixed' ? `${naira(r.amount)} a month` : `${r.amount}${BASE_WORD[r.base]}`
export const rulesOf = (f: Flags): Rule[] => Object.keys(f).filter((k) => k.startsWith('pay:rule:')).map((k) => f[k] as Rule).filter(Boolean).sort((a, b) => a.id.localeCompare(b.id))
export type RuleState = 'Waiting for the MD' | 'In use' | 'Not approved' | 'Stopped' | 'Stop waiting for the MD'
export function ruleState(f: Flags, id: string): RuleState {
  const st = flowState(f, 'rule-' + id)
  const stop = !!sentOf(f, 'rule-' + id)?.data?.stop
  if (stop) return st === 'approved' ? 'Stopped' : st === 'md' ? 'Stop waiting for the MD' : 'In use'
  return st === 'approved' ? 'In use' : st === 'md' ? 'Waiting for the MD' : 'Not approved'
}
export const RULE_TONE: Record<RuleState, string> = { 'Waiting for the MD': 'info', 'In use': 'success', 'Not approved': 'error', Stopped: '', 'Stop waiting for the MD': 'info' }
export const nextRuleId = (f: Flags) => String(Math.max(0, ...rulesOf(f).map((r) => Number(r.id))) + 1).padStart(3, '0')
export const inGroup = (r: Rule, c: Contract) => r.who === 'all' || (r.who.startsWith('grade:') ? c.grade.startsWith(r.who.slice(6) + ' ·') : r.who.startsWith('dept:') ? c.dept === r.who.slice(5) : false)
export const whoText = (w: string) => (w === 'all' ? 'Everyone' : w.startsWith('grade:') ? `${w.slice(6)} staff` : `${w.slice(5)} staff`)
const monthOf = (d: string) => { const x = parseDate(d); return x ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}` : '' }
const ruleAmount = (r: Rule, pay: Pay, gross: number) => r2(r.base === 'fixed' ? r.amount : (r.amount / 100) * (r.base === 'basic' ? pay.basic : r.base === 'bht' ? pay.basic + pay.housing + pay.transport : gross))

/* ---------------- Tax reliefs ---------------- */
export type ReliefKind = 'rent' | 'life' | 'mortgage'
export const RELIEF_NAME: Record<ReliefKind, string> = { rent: 'Rent relief', life: 'Life insurance relief', mortgage: 'Home loan interest relief' }
export const reliefKind = (r: Req): ReliefKind | undefined => (r.type === 'rent' ? 'rent' : r.type === 'relief' ? r.data?.kind as ReliefKind : undefined)
export const isRelief = (r: Req) => !!reliefKind(r)
/** Reliefs payroll accepted for someone, counted from January 2027 pay. */
export const acceptedReliefs = (reqs: Req[], persona: string) => {
  const seen = new Set<string>()
  return reqs.filter((r) => r.persona === persona && r.status === 'approved' && isRelief(r)).filter((r) => { const k = reliefKind(r)!; if (seen.has(k)) return false; seen.add(k); return true })
    .map((r) => ({ name: RELIEF_NAME[reliefKind(r)!], kind: reliefKind(r)!, yearly: Number(r.data?.relief) || 0 }))
}

/* ---------------- One month's pay ---------------- */
export interface PayLine { k: string; n: number; note?: string }
export interface PayCalc { earnings: PayLine[]; gross: number; deductions: PayLine[]; total: number; net: number; paye: number; pension: number; employerPension: number; taxableYear: number; reliefs: { name: string; yearly: number }[]; journal: [string, number, number][] }
export interface CalcIn { contract: Contract; month: string; days?: number; extra?: { name: string; amount: number; kind: 'earn' | 'refund' | 'deduct' }; reqs?: Req[]; rules?: Rule[]; /** the Essentials plan has no loans or cooperative */ essentials?: boolean }

export function workOut(f: Flags, { contract: c, month, days = MONTH_DAYS, extra, reqs = [], rules, essentials }: CalcIn): PayCalc {
  const pay = c.pay!
  const part = Math.min(1, Math.max(0, days / MONTH_DAYS))
  const jan = month >= '2027-01'
  const cut = (n: number) => r2(n * part)
  const pieces: Pay = { basic: cut(pay.basic), housing: cut(pay.housing), transport: cut(pay.transport), other: cut(pay.other) }
  const dayNote = part < 1 ? `${days} of ${MONTH_DAYS} working days` : undefined
  const earnings: PayLine[] = [{ k: 'Basic', n: pieces.basic, note: dayNote }, { k: 'Housing', n: pieces.housing }, { k: 'Transport', n: pieces.transport }, { k: 'Other allowances', n: pieces.other }]
  const full = grossOf(pay)
  const inUse = rules ?? rulesOf(f).filter((r) => ['In use', 'Stop waiting for the MD'].includes(ruleState(f, r.id)))
  const mine = inUse.filter((r) => inGroup(r, c) && monthOf(r.from) <= month)
  let untaxed = 0, taxedRules = 0
  const J: Record<string, [number, number]> = {}
  const post = (acc: string, d: number, cr: number) => { const x = J[acc] ?? [0, 0]; J[acc] = [r2(x[0] + d), r2(x[1] + cr)] }
  for (const r of mine.filter((x) => x.kind === 'Allowance')) {
    const whole = ruleAmount(r, pay, full), n = cut(whole)
    earnings.push({ k: r.name, n, note: r.taxed ? undefined : 'Not taxed: it refunds a cost.' })
    if (r.taxed) taxedRules += whole; else untaxed += n
    post(r.debit, n, 0)
  }
  if (extra?.amount && extra.kind !== 'deduct') { earnings.push({ k: extra.name, n: r2(extra.amount), note: extra.kind === 'refund' ? 'Not taxed: it refunds a cost.' : undefined }); if (extra.kind === 'refund') untaxed += r2(extra.amount) }
  const acting = actingDue(reqs, c.id, month)
  if (acting) earnings.push({ k: 'Acting allowance', n: acting })
  const gross = r2(earnings.reduce((a, x) => a + x.n, 0))
  const bht = pieces.basic + pieces.housing + pieces.transport
  const pension = r2(bht * 0.08), employerPension = r2(bht * 0.1)
  const choice = jan ? f[`${c.id}:nhf`] : undefined
  const nhfOn = choice === 'in' || (!!c.nhf && choice !== 'stopped')
  const nhf = nhfOn ? r2(pieces.basic * 0.025) : 0
  const more = jan ? r2(Number(f[`${c.id}:pensionExtra`]) || 0) : 0
  const reliefs = jan ? acceptedReliefs(reqs, c.id) : []
  const reliefMonth = reliefs.reduce((a, x) => a + x.yearly, 0) / 12
  // Tax on a normal month, plus the tax on what is different this month taken in full.
  const fullBht = pay.basic + pay.housing + pay.transport
  const normal = full + taxedRules - fullBht * 0.08 - (nhfOn ? pay.basic * 0.025 : 0) - more - reliefMonth
  const now = gross - untaxed - pension - nhf - more - reliefMonth
  const paye = r2(Math.max(0, yearTax(normal * 12) / 12 + yearTax(normal * 12 + now - normal) - yearTax(normal * 12)))
  const deductions: PayLine[] = [{ k: 'PAYE (income tax)', n: paye, note: reliefs.length ? `After ${reliefs.map((x) => x.name.toLowerCase()).join(', ')}.` : undefined }, { k: 'Pension (8%)', n: pension, note: '8% of basic, housing and transport.' }]
  if (more) deductions.push({ k: 'Additional pension', n: more, note: 'Your own choice. It is deducted before tax.' })
  if (nhf) deductions.push({ k: 'National Housing Fund (NHF), 2.5% of basic', n: nhf })
  const coop = essentials ? 0 : c.coop ?? 0
  if (coop) deductions.push({ k: 'Cooperative savings', n: coop })
  const loans = essentials ? [] : loansDue(f, reqs, c.id, month)
  for (const loan of loans) deductions.push({ k: `${loan.kind} repayment`, n: loan.amount, note: loan.note })
  let ruleOff = 0
  for (const r of mine.filter((x) => x.kind === 'Deduction')) { const n = cut(ruleAmount(r, pay, full)); deductions.push({ k: r.name, n }); ruleOff += n; post(r.credit, 0, n) }
  if (extra?.amount && extra.kind === 'deduct') { deductions.push({ k: extra.name, n: r2(extra.amount) }); post('1410 Staff debtors', 0, r2(extra.amount)) }
  const total = r2(deductions.reduce((a, x) => a + x.n, 0))
  const net = r2(gross - total)
  const allowanceRules = mine.filter((x) => x.kind === 'Allowance').reduce((a, r) => a + cut(ruleAmount(r, pay, full)), 0)
  post('6100 Salaries and wages', r2(gross - allowanceRules), 0)
  post('6110 Employer pension (10%)', employerPension, 0)
  post('2100 Net pay to staff', 0, net)
  post(c.branch === 'Kano' ? '2211 PAYE · Kano State IRS' : '2210 PAYE (income tax) · Lagos State IRS', 0, paye)
  post('2220 Pension', 0, r2(pension + employerPension + more))
  if (nhf) post('2230 National Housing Fund (NHF)', 0, nhf)
  if (coop) post('2260 McGeorge Staff Cooperative', 0, coop)
  for (const loan of loans) post('1310 Staff loans and advances repaid', 0, loan.amount)
  const journal = Object.entries(J).map(([a, [d, cr]]) => [a, d, cr] as [string, number, number]).filter((x) => x[1] || x[2]).sort((a, b) => (b[1] ? 1 : 0) - (a[1] ? 1 : 0))
  return { earnings, gross, deductions, total, net, paye, pension, employerPension, taxableYear: r2(normal * 12), reliefs, journal }
}

/** The loan and advance repayments due from pay in a month. A loan not paid out yet has none, and nor has one a top-up replaced. */
function loansDue(f: Flags, reqs: Req[], id: string, month: string) {
  const s = { flags: f, requests: reqs }
  const rec = LOAN_BOOK[id as LoanId]
  const notPaid = (id === 'halima' || id === 'emeka') && flowState(f, id === 'halima' ? 'loan' : 'emeka') !== 'approved'
  const book = rec && !notPaid ? [{ rec, led: schedule(rec, { flag: loanFlag(f, id), early: earlyTotal(bookEarly(s, id)), replaced: id === 'halima' && !!replacedBy(reqs, STORY_LOAN) }) }] : []
  const asked = approvedLoans(reqs, id).filter((r) => r.id !== STORY_LOAN).map((r) => ({ rec: recOf(r), led: ledgerOf(s, r) }))
  return [...book, ...asked].flatMap(({ rec, led }) => {
    const row = led.rows.find((x) => `${x.when.slice(6)}-${x.when.slice(3, 5)}` === month && (x.state === 'due' || x.state === 'pending'))
    return row ? [{ kind: rec.kind, amount: r2(row.amount), note: `Payment ${row.i + 1} of ${rec.months}.` }] : []
  })
}

/* ---------------- Single payslips ---------------- */
export interface SlipRec { id: string; who: string; month: string; days: number; why: string; extra?: CalcIn['extra']; payOn: string; at: string; calc: PayCalc; cancelled?: string }
export type SlipState = 'Draft' | 'Waiting' | 'Done' | 'Not approved' | 'Cancelled' | 'Reversal waiting' | 'Reversed'
export const SLIP_TONE: Record<SlipState, string> = { Draft: '', Waiting: 'info', Done: 'success', 'Not approved': 'error', Cancelled: '', 'Reversal waiting': 'info', Reversed: 'warning' }
export const MONTHS: Record<string, { name: string; year: number; payOn: string; label: string }> = {
  '2026-12': { name: 'December', year: 2026, payOn: '30/12/2026', label: 'December 2026' },
  '2027-01': { name: 'January', year: 2027, payOn: '25/01/2027', label: 'January 2027' },
}
export const slipsOf = (f: Flags): SlipRec[] => Object.keys(f).filter((k) => k.startsWith('pay:slip:')).map((k) => f[k] as SlipRec).filter(Boolean).sort((a, b) => b.id.localeCompare(a.id))
export const nextSlipId = (f: Flags) => String(Math.max(0, ...slipsOf(f).map((x) => Number(x.id))) + 1).padStart(3, '0')
export function slipState(f: Flags, s: SlipRec): SlipState {
  if (s.cancelled) return 'Cancelled'
  const rev = flowState(f, 'slipback-' + s.id)
  if (rev === 'approved') return 'Reversed'
  if (rev === 'chidi') return 'Reversal waiting'
  const st = flowState(f, 'slip-' + s.id)
  return st === 'none' ? 'Draft' : st === 'approved' ? 'Done' : st === 'chidi' || st === 'md' ? 'Waiting' : 'Not approved'
}
export const slipRef = (id: string) => `SLIP-2026-${id}`
export const slipJv = (id: string, back?: boolean) => `JV-2026-0${(back ? 700 : 500) + Number(id)}`
/** Payslips an employee can open: paid ones, and one being reversed until that is approved. */
export const paidSlips = (f: Flags, persona: string) => slipsOf(f).filter((x) => x.who === persona && ['Done', 'Reversal waiting', 'Reversed'].includes(slipState(f, x)))
export const slipName = (f: Flags, s: SlipRec) => contractOf(f, s.who)?.name ?? s.who
export function slipJournals(f: Flags): string[][] {
  const out: string[][] = []
  for (const s of slipsOf(f)) {
    const st = slipState(f, s)
    const amount = naira(r2(s.calc.gross + s.calc.employerPension))
    if (st === 'Reversed') out.push([slipJv(s.id, true), '21/12/2026', amount, `Single payslip reversed · ${slipName(f, s)}`, `/payroll/runs/payslips/${s.id}`])
    if (['Done', 'Reversal waiting', 'Reversed'].includes(st)) out.push([slipJv(s.id), '21/12/2026', amount, `Single payslip · ${slipName(f, s)}`, `/payroll/runs/payslips/${s.id}`])
  }
  return out
}
