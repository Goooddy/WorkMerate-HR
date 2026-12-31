// The audit log's 3,412 entries, 01/11 – 03/12/2026: the ten Figma draws, then sample entries made the same way each time.
import type { StaffRow } from '../data/hrStaff'

/** When, who, their job, what they did, the record, and the reason. */
export type Entry = [string, string, string, string, string, string]
export const TOTAL = 3412

const HEAD: Record<string, string> = { Sales: 'Ngozi Eze', Operations: 'Bala Usman', Finance: 'Chidi Nwosu', 'Human resources': 'Funke Adeyemi', Administration: 'Olumide Bankole' }
const two = (n: number) => String(n).padStart(2, '0')
const day = (d: string) => d.slice(6, 10) + d.slice(3, 5) + d.slice(0, 2)
const sortKey = (w: string) => day(w) + w.slice(12)

let cache: Entry[] | undefined
export function auditLog(first: Entry[], staff: StaffRow[]): Entry[] {
  if (cache) return cache
  let seed = 20261203
  const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n) }
  const job = new Map(staff.map((x) => [x.name, x.title]))
  // More entries on working days than at weekends.
  const days: string[] = []
  for (let i = 0; i < 33; i++) { const d = new Date(2026, 10, 1 + i), n = d.getDay() % 6 === 0 ? 1 : 6, t = `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`; for (let k = 0; k < n; k++) days.push(t) }
  const out: Entry[] = [...first]
  for (let i = first.length; i < TOTAL; i++) {
    const date = days[rnd(days.length)], today = date === '03/12/2026', weekend = new Date(2026, Number(date.slice(3, 5)) - 1, Number(date.slice(0, 2))).getDay() % 6 === 0
    const at = `${date}, ${today ? `0${7 + rnd(2)}` : two(7 + rnd(weekend ? 14 : 11))}:${two(rnd(60))}`
    const here = (x: StaffRow) => day(x.joined) <= day(date) && !(x.status === 'Suspended' && day(date) >= '20261128')
    let who = staff[rnd(staff.length)]
    while (!here(who)) who = staff[rnd(staff.length)]
    const about = `${who.name} · ${who.staffId}`, k = rnd(100), self = (what: string, rec: string, why = ''): Entry => [at, who.name, who.title, what, rec, why]
    const by = (name: string, what: string, rec: string, why = ''): Entry => name === who.name ? self('Signed in', 'Computer · code confirmed') : [at, name, job.get(name) ?? '', what, rec, why]
    const head = HEAD[who.dept] ?? 'Adebayo Okafor', d = 1 + rnd(5), days2 = `${d} day${d === 1 ? '' : 's'}`
    out.push(
      weekend || k < 52 ? self('Signed in', ['Phone · McGeorge app', 'Computer · code confirmed', 'Phone · fingerprint'][rnd(3)])
      : k < 60 ? self('Submitted a leave request', `${['Annual leave', 'Casual leave', 'Sick leave'][rnd(3)]} · ${days2}`)
      : k < 67 ? by(head, 'Approved leave', `${about} · ${days2}`)
      : k < 72 ? by(head, 'Approved overtime', `${about} · ${1 + rnd(3)} hours`)
      : k < 77 ? self('Downloaded a payslip', `${day(date) >= '20261125' ? 'November' : 'October'} 2026`)
      : k < 82 ? self('Updated contact details', ['Phone number', 'Home address', 'Next of kin'][rnd(3)], 'Confirmed with phone code')
      : k < 86 ? by('Chidi Nwosu', 'Approved an expense claim', `${about} · ₦${(5 + rnd(60)).toLocaleString('en-NG')},500.00`)
      : k < 89 ? by('Funke Adeyemi', 'Approved a letter', `${about} · ${['Employment letter', 'Salary confirmation letter', 'Introduction letter'][rnd(3)]}`)
      : k < 92 ? by('Ibrahim Musa', 'Showed a hidden bank account for 60 seconds', about, 'To check the pay run')
      : k < 94 ? by('Funke Adeyemi', 'Showed a hidden National Identification Number (NIN) for 60 seconds', about, 'To check the staff record')
      : k < 96 ? by('Tolulope Ade', 'Updated a staff record', `${about} · emergency contact`)
      : k < 98 ? self('Requested a new password', 'Link sent by email')
      : by('Ibrahim Musa', 'Imported clock-ins', `${(180 + rnd(240))} punches · ${rnd(2) ? 'Kano front door' : 'Lagos HQ front door'}`),
    )
  }
  return (cache = out.map((x) => [sortKey(x[0]), x] as const).sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)).map((x) => x[1]))
}
