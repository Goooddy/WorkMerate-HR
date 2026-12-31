// The full lists behind the payroll tables: every row of the December register, the November NHF schedule and the PAYE schedule for Kano State.
// Figma draws the first few rows; the others come from the payroll roster and add up to the totals on the page.
// Load it with usePayLists (screens/pay/usePayLists.ts): the roster is only needed on these pages.
import { roster, type Line } from '../docs/catalog/roster'
import { REGISTER } from './pay'

const n2 = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const num = (x: string) => Number(x.replace(/[^\d.]/g, '')) || 0
const NOV_NET = 54427550
/** One person came back from unpaid leave, so their pay also moved by more than 20%. */
const BACK = 'Adaeze Idowu'

export type RegisterRow = (typeof REGISTER)[number] & { id: string }
let reg: RegisterRow[] | undefined
export function registerRows(): RegisterRow[] {
  if (reg) return reg
  const lines = roster('dec'), has = new Set(REGISTER.map((r) => r.name)), rest = lines.filter((l) => !has.has(l.name))
  const extra = (l: Line) => l.leaveAllowance + l.overtime
  const back = (l: Line) => Math.round(l.net * 0.24 * 100) / 100
  const rise = rest.reduce((a, l) => a + l.net, 0) + REGISTER.reduce((a, r) => a + num(r.nov), 0) - NOV_NET - back(rest.find((l) => l.name === BACK)!)
  const keep = rise / rest.reduce((a, l) => a + extra(l), 0)
  let left = rise
  const last = rest.filter(extra).pop()
  const others = rest.map((l): RegisterRow => {
    const up = l.name === BACK ? back(l) : !extra(l) ? 0 : l === last ? Math.round(left * 100) / 100 : Math.round(extra(l) * keep * 100) / 100
    if (l.name !== BACK) left -= up
    const nov = l.net - up, p = (up / nov) * 100
    const why = l.name === BACK ? 'Back from 5 days of unpaid leave in November' : [l.leaveAllowance ? `Leave allowance ${n2(l.leaveAllowance)}` : '', l.overtime ? `${l.leaveAllowance ? 'overtime' : 'Overtime'} ${n2(l.overtime)}` : ''].filter(Boolean).join(', ') || '—'
    return { id: l.staffId, name: l.name, dept: l.dept, nov: n2(nov), dec: n2(l.net), change: up ? `+${p.toFixed(1)}%` : 'No change', why, tone: up ? 'info' : '', groups: p > 20 ? ['more20'] : [] }
  })
  return (reg = [...REGISTER.map((r) => ({ ...r, id: lines.find((l) => l.name === r.name)?.staffId ?? r.name })), ...others])
}

const first = (names: string[], ls: Line[]) => [...names.map((n) => ls.find((l) => l.name === n)!), ...ls.filter((l) => !names.includes(l.name))].filter(Boolean)
const branch = (l: Line) => (l.dept.includes('Kano') ? 'Kano' : 'Lagos')
/** Name, staff ID and branch, NHF number, basic pay, NHF. */
export const nhfRows = (names: string[]) => first(names, roster('nov').filter((l) => l.nhf)).map((l) => [l.name, `${l.staffId} · ${branch(l)}`, l.nhfNo, n2(l.basic), n2(l.nhf)])
/** Name, staff ID, tax ID, gross, reliefs, taxable, PAYE. */
export const kanoRows = (names: string[]) => first(names, roster('nov').filter((l) => l.group === 'ok')).map((l) => [l.name, l.staffId, l.taxId, n2(l.gross), n2(l.pension + l.nhf), n2(l.gross - l.pension - l.nhf), n2(l.paye)])
