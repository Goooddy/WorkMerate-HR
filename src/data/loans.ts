// Repayment schedules for staff loans and salary advances, shared by payroll and the employee's own statement.
// What changes a schedule is a shared flag:
//   pay:loan:<id>       instalments payroll recorded as settled, a missed one moved to the next pay run, a refund received
//   <person>:loanEarly  early repayments the employee set up from their own statement
import type { AppState } from '../store/app'

type Flags = AppState['flags']
export type LoanId = 'halima' | 'emeka' | 'musa' | 'fatima' | 'yusuf' | 'ibrahim' | 'tunde' | 'sunday'
export interface LoanRec {
  id: LoanId; name: string; first: string; job: string; kind: 'Staff loan' | 'Salary advance'
  amount: number; monthly: number; months: number
  /** month of the first deduction */
  start: [year: number, month: number]
  /** deductions already taken by the November 2026 pay run */
  taken: number
  paidOn: string; bank: string; registry: string
  /** an instalment payroll couldn't take, and why */
  missed?: { i: number; why: string }
  /** instalments settled before the prototype's story starts */
  settled?: Record<number, Settled>
  /** a leaver: what is still owed goes into the final settlement */
  leaver?: { last: string; to: string }
  /** a leaver whose final pay didn't cover the loan */
  refund?: { finalPay: number; paidOn: string; by: string }
}
export interface Settled { on: string; ref: string; jv?: string }
export interface LoanFlag { settled?: Record<number, Settled>; carry?: boolean; refunded?: Settled }
export interface EarlyPay { amount: number; how: 'salary' | 'transfer'; ref?: string; ok?: boolean; jv?: string }

export const LOAN_BOOK: Record<LoanId, LoanRec> = {
  halima: { id: 'halima', name: 'Halima Bello', first: 'Halima', job: 'Customer service officer · Kano', kind: 'Staff loan', amount: 600000, monthly: 50000, months: 12, start: [2027, 1], taken: 0, paidOn: '09/12/2026', bank: 'Access Bank ••••7781', registry: 'MCG/FIN/2026/433' },
  emeka: { id: 'emeka', name: 'Emeka Obi', first: 'Emeka', job: 'Operations · Kano', kind: 'Salary advance', amount: 150000, monthly: 50000, months: 3, start: [2027, 1], taken: 0, paidOn: '21/12/2026', bank: 'First Bank ••••5521', registry: 'MCG/FIN/2026/479' },
  musa: { id: 'musa', name: 'Musa Danjuma', first: 'Musa', job: 'Operations · Kano', kind: 'Staff loan', amount: 500000, monthly: 50000, months: 10, start: [2026, 8], taken: 4, paidOn: '16/07/2026', bank: 'Access Bank ••••6630', registry: 'MCG/FIN/2026/241', settled: { 4: { on: '30/11/2026', ref: 'NIP 000013301126084410', jv: 'JV-2026-0323' } } },
  fatima: { id: 'fatima', name: 'Fatima Bako', first: 'Fatima', job: 'Customer service officer · Kano', kind: 'Staff loan', amount: 300000, monthly: 25000, months: 12, start: [2026, 10], taken: 2, paidOn: '18/09/2026', bank: 'UBA ••••1147', registry: 'MCG/FIN/2026/322' },
  yusuf: { id: 'yusuf', name: 'Yusuf Garba', first: 'Yusuf', job: 'Sales officer · Kano', kind: 'Salary advance', amount: 90000, monthly: 30000, months: 3, start: [2026, 10], taken: 2, paidOn: '22/09/2026', bank: 'First Bank ••••9052', registry: 'MCG/FIN/2026/329', missed: { i: 1, why: 'Unpaid leave in November left too little pay for the ₦30,000.00 deduction.' } },
  ibrahim: { id: 'ibrahim', name: 'Ibrahim Musa', first: 'Ibrahim', job: 'Payroll officer', kind: 'Salary advance', amount: 112500, monthly: 37500, months: 3, start: [2026, 11], taken: 1, paidOn: '20/10/2026', bank: 'GTBank ••••3307', registry: 'MCG/FIN/2026/366' },
  tunde: { id: 'tunde', name: 'Tunde Bakare', first: 'Tunde', job: 'Sales officer · leaving 31/12', kind: 'Staff loan', amount: 240000, monthly: 20000, months: 12, start: [2026, 3], taken: 9, paidOn: '20/02/2026', bank: 'Zenith Bank ••••6620', registry: 'MCG/FIN/2026/058', leaver: { last: '31/12/2026', to: '/payroll/runs/leavers/tunde' } },
  sunday: { id: 'sunday', name: 'Sunday Okon', first: 'Sunday', job: 'Driver · Lagos · left 30/11/2026', kind: 'Staff loan', amount: 200000, monthly: 20000, months: 10, start: [2026, 8], taken: 4, paidOn: '15/07/2026', bank: 'First Bank ••••7706', registry: 'MCG/FIN/2026/238', refund: { finalPay: 84500, paidOn: '04/12/2026', by: '31/12/2026' } },
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export type RowState = 'paid' | 'settled' | 'due' | 'pending' | 'overdue' | 'final'
export interface LoanRow { i: number; month: string; when: string; amount: number; state: RowState; note: string }
export interface Ledger { rows: LoanRow[]; total: number; left: number; made: number; status: 'Running' | 'Overdue' | 'Refund due' | 'Completed' | 'In final settlement'; ends: string; next?: LoanRow; overdue: LoanRow[]; early: number }

export const ROW_WORD: Record<RowState, [string, string]> = {
  paid: ['Paid', 'success'], settled: ['Settled early', 'success'], due: ['Next deduction', 'info'], pending: ['Pending', ''], overdue: ['Overdue', 'error'], final: ['Final settlement', 'info'],
}
export const LOAN_TONE: Record<Ledger['status'], string> = { Running: 'info', Overdue: 'error', 'Refund due': 'warning', Completed: 'success', 'In final settlement': 'info' }

export const loanFlag = (f: Flags, id: string) => (f[`pay:loan:${id}`] as LoanFlag | undefined) ?? {}
export const earlyPays = (f: Flags, persona: string) => (f[`${persona}:loanEarly`] as EarlyPay[] | undefined) ?? []
/** Money from pay counts at once; a bank transfer counts when payroll has seen it arrive. */
export const earlyTotal = (list: EarlyPay[]) => list.filter((x) => x.how === 'salary' || x.ok).reduce((a, x) => a + x.amount, 0)

interface Extra { flag?: LoanFlag; early?: number; decemberPaid?: boolean; finalPaid?: boolean }
export function schedule(r: Pick<LoanRec, 'amount' | 'monthly' | 'months' | 'start' | 'taken' | 'missed' | 'settled' | 'leaver' | 'refund'>, { flag = {}, early = 0, decemberPaid, finalPaid }: Extra = {}): Ledger {
  const settled = { ...r.settled, ...flag.settled }
  const rows: LoanRow[] = Array.from({ length: r.months }, (_, i) => {
    const k = r.start[1] - 1 + i
    const y = r.start[0] + Math.floor(k / 12)
    const m = k % 12
    const dec26 = y === 2026 && m === 11
    const when = `${dec26 ? '24' : '25'}/${String(m + 1).padStart(2, '0')}/${y}`
    const amount = i === r.months - 1 ? Math.round((r.amount - r.monthly * (r.months - 1)) * 100) / 100 : r.monthly
    const s = settled[i]
    let state: RowState = 'pending'
    let note = `From pay on ${when}`
    if (s) { state = 'settled'; note = `Bank transfer ${s.on} · ${s.ref}` }
    else if (r.missed?.i === i) {
      if (flag.carry && decemberPaid) { state = 'paid'; note = 'Taken with December’s pay on 24/12/2026' }
      else if (flag.carry) { state = 'due'; note = 'Moved to December’s pay on 24/12/2026' }
      else { state = 'overdue'; note = `Was due ${when}` }
    } else if (i < r.taken) { state = 'paid'; note = `Taken from pay on ${when}` }
    else if (r.leaver) { state = finalPaid ? 'paid' : 'final'; note = finalPaid ? 'Taken from the final settlement' : 'Moves into the final settlement' }
    else if (r.refund) { state = 'overdue'; note = 'Left before this was due' }
    else if (dec26) { state = decemberPaid ? 'paid' : 'due'; if (decemberPaid) note = `Taken from pay on ${when}` }
    return { i, month: `${MONTHS[m]} ${y}`, when, amount, state, note }
  })
  // Early repayments clear the last instalments first, so the loan ends sooner and the monthly amount stays the same.
  let rest = early
  for (let i = rows.length - 1; i >= 0 && rest > 0.004; i--) {
    const x = rows[i]
    if (x.state === 'paid' || x.state === 'settled') continue
    if (rest + 0.004 >= x.amount) { rest -= x.amount; x.state = 'settled'; x.note = 'Repaid early' } else { x.amount = Math.round((x.amount - rest) * 100) / 100; x.note += ' · less an early repayment'; rest = 0 }
  }
  // A leaver's final pay covers the first of what is left. The rest is theirs to refund.
  if (r.refund) {
    let cover = r.refund.finalPay
    for (const x of rows) {
      if (x.state !== 'overdue') continue
      if (flag.refunded) { x.state = 'paid'; x.note = cover > 0 ? 'Final pay and refund' : `Refunded ${flag.refunded.on}` }
      else if (cover >= x.amount) { x.state = 'paid'; x.note = `Taken from final pay on ${r.refund.paidOn}` }
      else if (cover > 0) { x.amount = Math.round((x.amount - cover) * 100) / 100; x.note = 'Left after final pay' }
      cover = Math.max(0, cover - r.monthly)
    }
  }
  const open = rows.filter((x) => x.state !== 'paid' && x.state !== 'settled')
  const left = Math.round(open.reduce((a, x) => a + x.amount, 0) * 100) / 100
  const overdue = rows.filter((x) => x.state === 'overdue')
  return {
    rows, total: r.amount, left, overdue, early, made: rows.length - open.length,
    status: !open.length ? 'Completed' : r.refund ? 'Refund due' : r.leaver ? 'In final settlement' : overdue.length ? 'Overdue' : 'Running',
    ends: open.length ? open[open.length - 1].when : '', next: open.find((x) => x.state === 'due' || x.state === 'pending'),
  }
}

/** Journal numbers for repayments payroll records, after the ones the story already uses. */
export function nextJournal(f: Flags): string {
  let n = 362
  const see = (x?: { jv?: string }) => { const v = Number(x?.jv?.slice(-4)); if (v > n) n = v }
  for (const k of Object.keys(f)) {
    if (k.startsWith('pay:loan:')) { const l = f[k] as LoanFlag | undefined; Object.values(l?.settled ?? {}).forEach(see); see(l?.refunded) }
    if (k.endsWith(':loanEarly')) (f[k] as EarlyPay[] | undefined)?.forEach(see)
  }
  return `JV-2026-${String(n + 1).padStart(4, '0')}`
}
/** Repayments recorded in the prototype, for the journal list. */
export function repaymentJournals(f: Flags): string[][] {
  const out: [string, string, number, string][] = []
  for (const id of Object.keys(LOAN_BOOK) as LoanId[]) {
    const r = LOAN_BOOK[id]
    const l = loanFlag(f, id)
    const by: Record<string, [string, number]> = {}
    const base = schedule(r, { flag: { carry: l.carry }, early: earlyTotal(earlyPays(f, id)) })
    for (const [i, x] of Object.entries(l.settled ?? {})) if (x.jv) by[x.jv] = [x.on, (by[x.jv]?.[1] ?? 0) + (base.rows[Number(i)]?.amount ?? 0)]
    for (const jv of Object.keys(by)) out.push([jv, by[jv][0], by[jv][1], `Loan repaid early · ${r.name}`])
    if (l.refunded?.jv && r.refund) out.push([l.refunded.jv, l.refunded.on, schedule(r).left, `Loan refund received · ${r.name}`])
    for (const e of earlyPays(f, id)) if (e.ok && e.jv) out.push([e.jv, '21/12/2026', e.amount, `Loan repaid early · ${r.name}`])
  }
  return out.sort((a, b) => b[0].localeCompare(a[0])).map(([jv, on, n, what]) => [jv, on, '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), what, ''])
}
