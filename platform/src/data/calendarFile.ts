// "Add to calendar": saves an .ics file, which phones and computers open in their own calendar.
import { fmtDate } from './dates'

const stamp = (date: string, time: string) => { const [d, m, y] = date.split('/'); return `${y}${m}${d}T${time.replace(':', '')}00` }
const esc = (x: string) => x.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n')

export interface CalendarEvent { title: string; /** DD/MM/YYYY */ date: string; /** HH:MM */ from: string; to: string; where?: string; note?: string }
export function saveToCalendar(e: CalendarEvent) {
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WorkMerate HR//EN', 'BEGIN:VEVENT', `UID:${stamp(e.date, e.from)}-${e.title.replace(/\W+/g, '-')}@workmerate.com`, `DTSTAMP:${stamp(e.date, e.from)}Z`,
    `DTSTART;TZID=Africa/Lagos:${stamp(e.date, e.from)}`, `DTEND;TZID=Africa/Lagos:${stamp(e.date, e.to)}`, `SUMMARY:${esc(e.title)}`, ...(e.where ? [`LOCATION:${esc(e.where)}`] : []), ...(e.note ? [`DESCRIPTION:${esc(e.note)}`] : []), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url; a.download = `${e.title.replace(/[^\w]+/g, '_')}.ics`
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** "March 2027" or "January to March 2027": the first Monday of the first month named. */
export function firstMonday(when: string): string {
  const y = Number(when.match(/\d{4}/)?.[0] ?? 2027), quarter = when.match(/Q([1-4])/)
  const m = quarter ? (Number(quarter[1]) - 1) * 3 : Math.max(0, MONTHS.findIndex((x) => when.startsWith(x.slice(0, 3))))
  const d = new Date(y, m, 1)
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1)
  return fmtDate(d)
}
