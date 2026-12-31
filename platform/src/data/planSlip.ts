// Essentials has no cooperative and no staff loans (they start on Growth), so its payslips never show those deductions.
import type { AppState } from '../store/app'
import type { Slip } from '../screens/pay/Payslips'
import { naira, parseNaira } from './dates'

const OFF = /^cooperative|loan repayment|advance repayment/i
export const slipOnPlan = (m: Slip, plan: AppState['plan']): Slip => {
  if (plan !== 'essentials') return m
  const gone = m.deductions.filter((x) => typeof x.k === 'string' && OFF.test(x.k))
  const foot = m.foot.replace(' Your staff loan repayments start with January’s pay.', '')
  if (!gone.length) return { ...m, foot }
  const less = gone.reduce((a, x) => a + parseNaira(x.v), 0)
  return { ...m, deductions: m.deductions.filter((x) => !gone.includes(x)), total: naira(parseNaira(m.total) - less), net: naira(parseNaira(m.net) + less), foot }
}
