// Payslips from earlier years (no Figma frame, RESERVATIONS #446). They start in March 2024, when McGeorge moved to
// WorkMerate HR, and follow each person's contract, cooperative savings and past staff loan. Tax follows the Personal
// Income Tax Act (PITA), which applied until 31/12/2025.
import type { AppState } from '../store/app'
import type { Slip } from '../screens/pay/Payslips'
import { START_BANK } from './bank'
import { contractOf, grossOf, payFor, type Contract, type Pay } from './contracts'
import { COOP_MEMBERS } from './coop'
import { fmtDate, naira } from './dates'
import { paidNhf } from './nhf'
import { pitaTax, r2 } from './payroll'

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const FIRST_MONTH = '2024-03'

/** Halima moved from Step 1 to Step 2 on 01/01/2026; the others have been on the same step throughout. */
const PAST_GRADE: Record<string, string> = { halima: 'Grade 5 · Step 1' }
/** Halima's staff loan of ₦240,000, repaid from July 2024 to June 2025 (E4 · 01). */
const PAST_LOAN: Record<string, { first: number; count: number; each: number }> = { halima: { first: 2024 * 12 + 6, count: 12, each: 20000 } }

export const pastGrade = (c: Contract) => PAST_GRADE[c.id] ?? c.grade
export const pastPay = (c: Contract): Pay | undefined => payFor(pastGrade(c)) ?? c.pay

/** One year's totals before 2026. The leave allowance (10% of annual basic) was paid in December to staff who worked the whole year. */
export function pastYear(c: Contract, months = 12) {
  const pay = pastPay(c)!
  const sum = grossOf(pay) * months
  const allowance = months === 12 ? pay.basic * 12 * 0.1 : 0
  const pension = (pay.basic + pay.housing + pay.transport) * 0.08 * months
  const nhf = paidNhf(c.id, '2025-12') ? pay.basic * 0.025 * months : 0
  return { pay: sum, allowance, pension, nhf, ...pitaTax(sum + allowance, pension, nhf) }
}

/** Pay day is the 25th, or the Friday before when that falls on a weekend. December is paid on 24/12. */
export function payDay(year: number, month: number) {
  const d = new Date(year, month, month === 11 ? 24 : 25)
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1)
  return fmtDate(d)
}

/** Whether someone worked the whole of a month ("2026-07"), given their start date. */
export function workedAll(start: string, month: string) {
  const joined = `${start.slice(6)}-${start.slice(3, 5)}`
  return month > joined || (month === joined && start.startsWith('01'))
}

/** Every payslip before 2026 for the signed-in person, newest first. Empty for anyone who joined in 2026. */
export function earlierSlips(s: AppState): Slip[] {
  const c = contractOf(s.flags, s.persona)
  if (!c || !pastPay(c) || c.start.slice(6) >= '2026') return []
  const pay = pastPay(c)!
  const less = s.plan === 'essentials', coop = less ? undefined : COOP_MEMBERS[s.persona], loan = less ? undefined : PAST_LOAN[c.id]
  const state = c.branch === 'Kano' ? 'Kano' : 'Lagos'
  const bht = pay.basic + pay.housing + pay.transport
  const pension = r2(bht * 0.08), nhf = paidNhf(c.id, '2025-12') ? r2(pay.basic * 0.025) : 0
  const total = pastYear(c), usual = pitaTax(total.pay, total.pension, total.nhf)
  const monthTax = r2(usual.tax / 12)
  const out: Slip[] = []
  for (let at = 2025 * 12 + 11; at >= 2024 * 12 + 2; at--) {
    const year = Math.floor(at / 12), m = at % 12
    const id = `${year}-${String(m + 1).padStart(2, '0')}`
    if (!workedAll(c.start, id)) break
    const dec = m === 11
    const allowance = dec ? total.allowance : 0
    // December takes the rest of the year's tax, so the 12 payslips add up to the annual tax summary.
    const paye = dec ? r2(r2(total.tax) - monthTax * 11) : monthTax
    const paid = payDay(year, m)
    const saving = coop && id >= `${coop.since.slice(3)}-${coop.since.slice(0, 2)}` ? coop.earlier : 0
    const n = loan ? at - loan.first + 1 : 0
    const repay = loan && n >= 1 && n <= loan.count ? loan.each : 0
    const gross = r2(grossOf(pay) + allowance)
    const off = r2(paye + pension + nhf + saving + repay)
    out.push({
      id, name: NAMES[m], year, earlier: true, grade: pastGrade(c), bank: START_BANK[s.persona], paid: `Paid ${paid.slice(0, 5)}`, paidFull: paid,
      earnings: [
        { k: 'Basic', v: naira(pay.basic) }, { k: 'Housing', v: naira(pay.housing) }, { k: 'Transport', v: naira(pay.transport) }, { k: 'Other allowances', v: naira(pay.other) },
        ...(allowance ? [{ k: 'Leave allowance', v: naira(allowance), note: '10% of your annual basic, paid in December.' }] : []),
      ],
      gross: naira(gross),
      deductions: [
        { k: 'PAYE (income tax)', v: naira(paye), note: `${dec ? 'Higher this month: it includes the tax on your leave allowance. ' : ''}Income tax under the Personal Income Tax Act (PITA), which applied until 31/12/2025. Paid to ${state} State, where you live.` },
        { k: 'Pension (8%)', v: naira(pension), note: '8% of your basic, housing and transport pay, sent to your Retirement Savings Account (RSA).' },
        ...(nhf ? [{ k: 'National Housing Fund (NHF), 2.5% of basic', v: naira(nhf), note: 'A savings fund for buying a home. You chose to join.' }] : []),
        ...(saving ? [{ k: 'Cooperative savings', v: naira(saving), note: 'Your monthly saving with McGeorge Staff Cooperative. The savings remain yours.' }] : []),
        ...(repay && loan ? [{ k: 'Staff loan repayment', v: naira(repay), note: n === loan.count ? `Payment ${n} of ${loan.count}. Loan fully repaid. No interest.` : `Payment ${n} of ${loan.count}. ${naira(loan.each * (loan.count - n))} outstanding after this month. No interest.` }] : []),
      ],
      total: naira(off), net: naira(r2(gross - off)), foot: `McGeorge also paid ${naira(r2(bht * 0.1))} into your pension (10%).`,
    })
  }
  return out
}
