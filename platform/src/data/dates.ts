// Dates and money formats used everywhere: DD/MM/YYYY, 24-hour time, ₦ with 2 decimals.
export const TODAY = new Date(2026, 11, 4) // Friday 04/12/2026 in the story

export const HOLIDAYS: { date: Date; name: string }[] = [
  { date: new Date(2026, 11, 25), name: 'Christmas Day' },
  { date: new Date(2026, 11, 28), name: 'Boxing Day (holiday moved to Monday)' },
  { date: new Date(2027, 0, 1), name: 'New Year’s Day' },
  { date: new Date(2026, 9, 1), name: 'Independence Day' },
  { date: new Date(2027, 2, 10), name: 'Eid al-Fitr' },
]

export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
export const pad = (n: number) => String(n).padStart(2, '0')
export const fmtDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
export function parseDate(s?: string): Date | undefined {
  if (!s) return undefined
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!m) return undefined
  return new Date(+m[3], +m[2] - 1, +m[1])
}
export const isHoliday = (d: Date) => HOLIDAYS.some((h) => sameDay(h.date, d))
export const isWorkingDay = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6 && !isHoliday(d)
export function workingDays(a?: Date, b?: Date) {
  if (!a || !b || b < a) return 0
  let n = 0
  for (let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (isWorkingDay(d)) n++
  return n
}
export function holidaysBetween(a?: Date, b?: Date) {
  if (!a || !b) return []
  return HOLIDAYS.filter((h) => h.date >= a && h.date <= b)
}

/** "1 month", "12 months" */
export const monthsText = (n: unknown) => `${n} month${Number(n) === 1 ? '' : 's'}`

export const naira = (n: number, dp = 2) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: dp, maximumFractionDigits: dp })
export const parseNaira = (s: string) => Number(String(s).replace(/[^\d.]/g, '')) || 0
export const groupDigits = (s: string) => { const n = s.replace(/[^\d]/g, ''); return n ? Number(n).toLocaleString('en-NG') : '' }
/** "21/12/2026, 14:05": a story day with the real time, for things people do in the prototype. */
export const stampOn = (day = '21/12/2026') => { const d = new Date(); return `${day}, ${pad(d.getHours())}:${pad(d.getMinutes())}` }
/** Same day some months later (a contract or probation end date). */
export function addMonths(s: string, n: number): string {
  const d = parseDate(s)
  if (!d) return ''
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return fmtDate(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)))
}
/** What a typed amount such as "280,000" is worth. */
export const amountOf = (s: string) => Number(s.replace(/[^\d]/g, ''))
