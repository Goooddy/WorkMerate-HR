// The signed-in person's pay for each month of 2026 that has been paid. The payslips, tax summary, contribution passport,
// pension page, statements and Home all read it, so their figures agree with each other and with payroll's register.
import type { AppState } from '../store/app'
import type { Slip } from '../screens/pay/Payslips'
import { START_BANK } from './bank'
import { contractOf, type Contract } from './contracts'
import { COOP_MEMBERS } from './coop'
import { fmtDate, isWorkingDay, naira, parseDate } from './dates'
import { payDay } from './earlierPay'
import { LOAN_BOOK, type LoanId } from './loans'
import { NHF_LAST, paidNhf } from './nhf'
import { MONTH_DAYS, r2, workOut, yearTax } from './payroll'

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November']

export interface MonthPay {
  id: string; name: string; paid: string
  /** working days paid, when someone joined during the month */
  days?: number
  basic: number; housing: number; transport: number; other: number; gross: number
  paye: number; pension: number; employer: number; nhf: number; coop: number
  loan?: { kind: string; amount: number; n: number; of: number; left: number }
  net: number
}

/** Working days left in someone's first month, counting the day they started. */
function firstDays(start: string) {
  const d = parseDate(start)!, month = d.getMonth()
  let n = 0
  for (; d.getMonth() === month; d.setDate(d.getDate() + 1)) if (isWorkingDay(d)) n++
  return n
}

/** January to November 2026, newest first. Empty for a new starter with no pay yet, and for anyone whose pay is not in the story. */
export function months2026(s: Pick<AppState, 'flags' | 'persona' | 'plan'>): MonthPay[] {
  const c = contractOf(s.flags, s.persona)
  if (!c?.pay || s.persona === 'aisha') return []
  const joined = `${c.start.slice(6)}-${c.start.slice(3, 5)}`
  const less = s.plan === 'essentials' // no cooperative or loans on this plan
  const loan = less ? undefined : LOAN_BOOK[c.id as LoanId]
  const out: MonthPay[] = []
  for (let m = NAMES.length; m >= 1; m--) {
    const id = `2026-${String(m).padStart(2, '0')}`
    if (id < joined) break
    const days = id === joined && !c.start.startsWith('01') ? firstDays(c.start) : undefined
    const w = workOut({}, { contract: { ...c, nhf: paidNhf(c.id, id), coop: 0 }, month: id, days, rules: [], essentials: true })
    const [basic, housing, transport, other] = w.earnings.map((x) => x.n)
    const nhf = w.deductions.find((x) => x.k.startsWith('National'))?.n ?? 0
    const coop = less ? 0 : COOP_MEMBERS[s.persona]?.monthly ?? 0
    const n = loan?.start[0] === 2026 ? m - loan.start[1] + 1 : 0
    const repay = loan && n >= 1 && n <= loan.taken ? { kind: loan.kind, amount: loan.monthly, n, of: loan.months, left: loan.amount - loan.monthly * n } : undefined
    out.push({
      id, name: NAMES[m - 1], paid: payDay(2026, m - 1), days, basic, housing, transport, other, gross: w.gross,
      paye: w.paye, pension: w.pension, employer: w.employerPension, nhf, coop, loan: repay, net: r2(w.net - coop - (repay?.amount ?? 0)),
    })
  }
  return out
}

/** The total of one figure over several months. */
export const sumOf = (ms: MonthPay[], k: 'gross' | 'paye' | 'pension' | 'employer' | 'nhf' | 'net') => r2(ms.reduce((a, m) => a + m[k], 0))

/** The tax saved each month when `amount` is deducted before tax, from January 2027. */
export function taxSaved(c: Contract, amount: number, nhf: boolean) {
  const pay = c.pay!
  const taxable = pay.basic + pay.housing + pay.transport + pay.other - (pay.basic + pay.housing + pay.transport) * 0.08 - (nhf ? pay.basic * 0.025 : 0)
  return r2((yearTax(taxable * 12) - yearTax((taxable - amount) * 12)) / 12)
}

/** The 2026 payslips of everyone except Halima, whose payslips are designed (Figma E2). */
export function slips2026(s: Pick<AppState, 'flags' | 'persona' | 'plan'>): Slip[] {
  const c = contractOf(s.flags, s.persona)
  const state = c?.branch === 'Kano' ? 'Kano' : 'Lagos'
  return months2026(s).map((m) => {
    const part = m.days ? `${m.days} of ${MONTH_DAYS} working days, because you joined on ${c!.start}.` : undefined
    const off = r2(m.gross - m.net)
    const stopped = NHF_LAST[s.persona] && !m.nhf
    return {
      id: m.id, name: m.name, year: 2026, bank: START_BANK[s.persona], paid: `Paid ${m.paid.slice(0, 5)}`, paidFull: m.paid,
      earnings: [{ k: 'Basic', v: naira(m.basic), note: part }, { k: 'Housing', v: naira(m.housing) }, { k: 'Transport', v: naira(m.transport) }, { k: 'Other allowances', v: naira(m.other) }],
      gross: naira(m.gross),
      deductions: [
        { k: 'PAYE (income tax)', v: naira(m.paye), note: `Income tax under the Nigeria Tax Act 2025, paid to ${state} State, where you live.` },
        { k: 'Pension (8%)', v: naira(m.pension), note: '8% of your basic, housing and transport pay, sent to your Retirement Savings Account (RSA).' },
        ...(m.nhf ? [{ k: 'National Housing Fund (NHF), 2.5% of basic', v: naira(m.nhf), note: 'A savings fund for buying a home. You chose to join.' }] : []),
        ...(m.coop ? [{ k: 'Cooperative savings', v: naira(m.coop), note: 'Your monthly saving with McGeorge Staff Cooperative. The savings remain yours.' }] : []),
        ...(m.loan ? [{ k: `${m.loan.kind} repayment`, v: naira(m.loan.amount), note: `Payment ${m.loan.n} of ${m.loan.of}. ${naira(m.loan.left)} outstanding after this month. No interest.` }] : []),
      ],
      total: naira(off), net: naira(m.net),
      foot: `McGeorge also paid ${naira(m.employer)} into your pension (10%).${stopped ? ' No National Housing Fund (NHF) this month: you stopped it from September.' : ''}`,
    }
  })
}

/** The latest payslip, for the "Last net pay" card on each My Space home. */
export function lastPay(s: Pick<AppState, 'flags' | 'persona' | 'plan'>) {
  const m = months2026(s)[0]
  return { net: m ? naira(m.net) : '—', paid: m ? `Paid ${m.paid}` : 'No payslip yet' }
}
