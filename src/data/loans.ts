// Repayment schedules for staff loans and salary advances, shared by payroll and the employee's own statement.
// What changes a schedule is a shared flag:
//   pay:loan:<id>       instalments payroll recorded as settled, a missed one moved to the next pay run, a refund received
//   <person>:loanEarly  early repayments the employee set up from their own statement
import type { AppState } from '../store/app'
import { PEOPLE, type PersonaId } from './people'
import type { Req } from './requests'

type Flags = AppState['flags']
export type LoanId = 'halima' | 'emeka' | 'musa' | 'fatima' | 'yusuf' | 'ibrahim' | 'tunde' | 'sunday'
export interface LoanRec {
  /** the loan book's own id, or the request's for a loan asked for in the prototype */
  id: string; name: string; first: string; job: string; kind: 'Staff loan' | 'Salary advance'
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
  /** total interest, already inside `amount` */
  interest?: number
}
export interface Settled { on: string; ref: string; jv?: string }
export interface LoanFlag { settled?: Record<number, Settled>; carry?: boolean; refunded?: Settled }
export interface EarlyPay { /** the loan it repays */ loan?: string; amount: number; how: 'salary' | 'transfer'; ref?: string; ok?: boolean; jv?: string }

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
export type RowState = 'moved' | 'paid' | 'settled' | 'due' | 'pending' | 'overdue' | 'final'
export interface LoanRow { i: number; month: string; when: string; amount: number; state: RowState; note: string }
export interface Ledger { rows: LoanRow[]; total: number; left: number; made: number; status: 'Running' | 'Overdue' | 'Refund due' | 'Completed' | 'Replaced' | 'In final settlement'; ends: string; next?: LoanRow; overdue: LoanRow[]; early: number }

export const ROW_WORD: Record<RowState, [string, string]> = {
  moved: ['Moved to the new loan', ''],
  paid: ['Paid', 'success'], settled: ['Settled early', 'success'], due: ['Next deduction', 'info'], pending: ['Pending', ''], overdue: ['Overdue', 'error'], final: ['Final settlement', 'info'],
}
export const LOAN_TONE: Record<Ledger['status'], string> = { Running: 'info', Overdue: 'error', 'Refund due': 'warning', Completed: 'success', Replaced: '', 'In final settlement': 'info' }

export const loanFlag = (f: Flags, id: string) => (f[`pay:loan:${id}`] as LoanFlag | undefined) ?? {}
export const allEarlyPays = (f: Flags, persona: string) => (f[`${persona}:loanEarly`] as EarlyPay[] | undefined) ?? []
/** Early repayments of one loan. */
export const earlyPays = (f: Flags, persona: string, loan: string) => allEarlyPays(f, persona).filter((x) => { const l = x.loan ?? x.ref?.replace(/-EARLY$/, ''); return !l || l === loan })
/** Money from pay counts at once; a bank transfer counts when payroll has seen it arrive. */
export const earlyTotal = (list: EarlyPay[]) => list.filter((x) => x.how === 'salary' || x.ok).reduce((a, x) => a + x.amount, 0)

interface Extra { flag?: LoanFlag; early?: number; decemberPaid?: boolean; finalPaid?: boolean; /** closed and replaced by a top-up */ replaced?: boolean }
export function schedule(r: Pick<LoanRec, 'amount' | 'monthly' | 'months' | 'start' | 'taken' | 'missed' | 'settled' | 'leaver' | 'refund'>, { flag = {}, early = 0, decemberPaid, finalPaid, replaced }: Extra = {}): Ledger {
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
  // A top-up closes the loan: what was still owed is part of the new one.
  if (replaced) for (const x of rows) if (x.state !== 'paid' && x.state !== 'settled') { x.state = 'moved'; x.note = 'Included in the topped-up loan' }
  const moved = rows.filter((x) => x.state === 'moved')
  const open = rows.filter((x) => x.state !== 'paid' && x.state !== 'settled' && x.state !== 'moved')
  const left = Math.round(open.reduce((a, x) => a + x.amount, 0) * 100) / 100
  const overdue = rows.filter((x) => x.state === 'overdue')
  return {
    rows, total: r.amount, left, overdue, early, made: rows.length - open.length - moved.length,
    status: replaced ? 'Replaced' : !open.length ? 'Completed' : r.refund ? 'Refund due' : r.leaver ? 'In final settlement' : overdue.length ? 'Overdue' : 'Running',
    ends: open.length ? open[open.length - 1].when : '', next: open.find((x) => x.state === 'due' || x.state === 'pending'),
  }
}

/* ---------------- Loans people asked for in the prototype ---------------- */
type Loans = Pick<AppState, 'flags' | 'requests'>
/** Halima's story loan. Payroll carries it in the loan book under her name. */
export const STORY_LOAN = 'LN-0311'
export const storyLoanReq = (s: Pick<AppState, 'requests'>) => s.requests.find((r) => r.id === STORY_LOAN)
/** The MD's answer on Emeka Obi's advance. He approved it in the story, unless an MD login has it open or decided it. */
export const emekaMd = (f: Flags): 'waiting' | 'approved' | 'rejected' => {
  const d = f['md:dec:emeka'] as { status: string } | undefined
  return d ? (d.status === 'approved' ? 'approved' : 'rejected') : f['md:open:emeka'] ? 'waiting' : 'approved'
}
/** Payroll only sees a payout once every approval is in (or if it has already sent one). */
export const payReady = (s: Loans, flow: 'loan' | 'emeka') => !!s.flags['pay:sent:' + flow] || (flow === 'loan' ? storyLoanReq(s)?.status === 'approved' : emekaMd(s.flags) === 'approved')
/** Halima's car loan: her own request once she has sent one, otherwise the sample one her manager and HR both have. */
export function carLoan(s: Loans): { req?: Req; status: Req['status']; by?: string; reason?: string; at?: string } {
  const req = s.requests.find((r) => r.persona === 'halima' && r.data?.kind === 'car' && !['draft', 'cancelled'].includes(r.status))
  if (req) return { req, status: req.status }
  type D = { status: string; text?: string; at?: string; md?: string; mdText?: string }
  for (const k of Object.keys(s.flags)) if (/^hod:.*:decided$/.test(k)) {
    const d = (s.flags[k] as Record<string, D> | undefined)?.['car-halima']
    if (d && d.status !== 'approved' && d.status !== 'forwarded') return { status: d.status as Req['status'], by: 'Bala Usman', reason: d.text, at: d.at }
  }
  const h = s.flags['hr:dec:car-halima'] as D | undefined
  if (h?.md === 'rejected') return { status: 'rejected', by: 'Adebayo Okafor', reason: h.mdText, at: h.at }
  if (h && h.status !== 'approved') return { status: h.status as Req['status'], by: 'Funke Adeyemi', reason: h.text, at: h.at }
  return { status: h?.md === 'approved' ? 'approved' : 'waiting' }
}
/** The "her other loan is also waiting" check on a sample loan, as that other loan stands now. */
export function otherLoanCheck<T extends { ok: boolean; title: string; sub?: string }>(s: Loans, x: T, step: 'manager' | 'hr'): T {
  const m = x.title.match(/^Her (₦[\d,.]+ (staff|car) loan) is also awaiting your action$/)
  if (!m) return x
  const r = m[2] === 'staff' ? storyLoanReq(s) : undefined
  const st = m[2] === 'staff' ? r?.status : carLoan(s).status
  if (st === 'waiting') return r && (r.data?.stage ?? 'manager') !== step && !(step === 'hr' && r.data?.stage === 'manager') ? { ...x, title: `Her ${m[1]} is also waiting for approval` } : x
  if (st === 'approved') return { ...x, title: `Her ${m[1]} is approved`, sub: x.sub?.replace('Approving both would take', 'Approving this one too would take') }
  return { ...x, ok: true, title: `Her ${m[1]} is not running`, sub: st === 'rejected' ? 'It was not approved' : st === 'returned' ? 'It was returned to her' : 'She cancelled the request' }
}
export const isClosed = (l: Ledger) => l.status === 'Completed' || l.status === 'Replaced'
/** Approved staff loans and salary advances, newest first. */
export const approvedLoans = (reqs: Req[], persona?: string) => reqs.filter((r) => (r.type === 'loan' || r.type === 'advance') && r.status === 'approved' && (!persona || r.persona === persona))
/** The approved top-up that closed a loan. A top-up that is waiting or was rejected leaves the loan as it is. */
export const replacedBy = (reqs: Req[], id: string) => reqs.find((r) => r.data?.replaces === id && r.status === 'approved')
export const waitingTopUp = (reqs: Req[], id: string) => reqs.find((r) => r.data?.replaces === id && r.status === 'waiting')
const bookId = (r: Req) => (r.id === STORY_LOAN ? 'halima' : r.id)

export function recOf(r: Req): LoanRec {
  const p = PEOPLE[r.persona as PersonaId], d = r.data ?? {}, interest = Number(d.interest ?? 0)
  return {
    id: bookId(r), name: `${p.first} ${p.last}`, first: p.first, job: `${p.title} · ${p.location.replace(/^Head office, | branch$/g, '')}`, kind: r.type === 'advance' ? 'Salary advance' : 'Staff loan',
    amount: Number(d.amount) + interest, monthly: Number(d.monthly), months: Number(d.months), start: [2027, 1], taken: 0, paidOn: '09/12/2026', bank: '', registry: '', interest: interest || undefined,
  }
}
/** A loan with everything that has happened to it, on the employee's side and on payroll's. */
export const ledgerOf = (s: Loans, r: Req): Ledger => schedule(recOf(r), { flag: loanFlag(s.flags, bookId(r)), early: earlyTotal(earlyPays(s.flags, r.persona, r.id)), replaced: !!replacedBy(s.requests, r.id) })
/** Payroll's records for them. The story loan already has its own. */
export const requestLoans = (s: Loans): LoanRec[] => approvedLoans(s.requests).filter((r) => r.id !== STORY_LOAN).map(recOf)
export const loanRequest = (s: Loans, id: string) => (id in LOAN_BOOK ? undefined : approvedLoans(s.requests).find((r) => r.id === id))
/** Early repayments of a loan in payroll's book, and whose they are. */
export const bookOwner = (s: Loans, id: string): string => loanRequest(s, id)?.persona ?? id
export const bookEarly = (s: Loans, id: string) => earlyPays(s.flags, bookOwner(s, id), id === 'halima' ? STORY_LOAN : id)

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
export function repaymentJournals(s: Loans): string[][] {
  const f = s.flags
  const out: [string, string, number, string][] = []
  for (const r of [...Object.values(LOAN_BOOK), ...requestLoans(s)]) {
    const id = r.id, early = bookEarly(s, id)
    const l = loanFlag(f, id)
    const by: Record<string, [string, number]> = {}
    const base = schedule(r, { flag: { carry: l.carry }, early: earlyTotal(early) })
    for (const [i, x] of Object.entries(l.settled ?? {})) if (x.jv) by[x.jv] = [x.on, (by[x.jv]?.[1] ?? 0) + (base.rows[Number(i)]?.amount ?? 0)]
    for (const jv of Object.keys(by)) out.push([jv, by[jv][0], by[jv][1], `Loan repaid early · ${r.name}`])
    if (l.refunded?.jv && r.refund) out.push([l.refunded.jv, l.refunded.on, schedule(r).left, `Loan refund received · ${r.name}`])
    for (const e of early) if (e.ok && e.jv) out.push([e.jv, '21/12/2026', e.amount, `Loan repaid early · ${r.name}`])
  }
  return out.sort((a, b) => b[0].localeCompare(a[0])).map(([jv, on, n, what]) => [jv, on, '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), what, ''])
}
