// Clock-in times. The last two weeks are drawn in Figma (E7 · 10); earlier weeks of 2026 are sample times that follow
// each person's start date, the leave in their history and the public holidays declared for 2026.
import type { AppState } from '../store/app'
import type { PersonaId } from './people'
import { contractOf } from './contracts'
import { HOLIDAYS, pad, parseDate, sameDay } from './dates'
import { leaveFor } from './leave'

export interface DayRow {
  key: string; day: string; in: string; out: string; worked: string; late?: boolean; lateBy?: string
  /** why there is no clock-in that day: the kind of leave, or a public holiday */
  off?: string; holiday?: boolean
  /** "2026-10", for days in the earlier weeks */
  month?: string
}
export const THIS_WEEK: DayRow[] = [
  { key: '30-11', day: 'Mon 30/11', in: '07:58', out: '17:05', worked: '8 h 07 min' },
  { key: '01-12', day: 'Tue 01/12', in: '08:03', out: '17:01', worked: '7 h 58 min' },
  { key: '02-12', day: 'Wed 02/12', in: '08:02', out: '17:04', worked: '8 h 02 min' },
]
export const LAST_WEEK: DayRow[] = [
  { key: '23-11', day: 'Mon 23/11', in: '07:55', out: '17:02', worked: '8 h 07 min' },
  { key: '24-11', day: 'Tue 24/11', in: '08:21', out: '17:30', worked: '8 h 09 min', late: true, lateBy: '21 minutes after the start' },
  { key: '25-11', day: 'Wed 25/11', in: '07:58', out: '17:04', worked: '8 h 06 min' },
  { key: '26-11', day: 'Thu 26/11', in: '08:00', out: '17:10', worked: '8 h 10 min' },
  { key: '27-11', day: 'Fri 27/11', in: '07:57', out: '17:00', worked: '8 h 03 min' },
]

/** Earlier public holidays of 2026, as the Federal Government declared them. The rest are in HOLIDAYS. */
const PAST_HOLIDAYS = ['01/01', '19/03', '20/03', '03/04', '06/04', '01/05', '27/05', '28/05', '12/06', '25/08']
const isHoliday = (d: Date) => PAST_HOLIDAYS.includes(`${pad(d.getDate())}/${pad(d.getMonth() + 1)}`) || HOLIDAYS.some((h) => sameDay(h.date, d))

/** Late days, in step with what the manager sees: Halima and Kunle were each late twice in November, counting 24/11. */
const LATE: Partial<Record<PersonaId, string[]>> = {
  halima: ['12-11', '08-09', '15-04'], kunle: ['17-11', '21-10', '06-10', '09-09', '07-07', '19-05'], tunde: ['22-09', '10-03'], zainab: ['09-07'], aisha: ['16-07'], peace: ['29-09'],
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const clock = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`

/** Leave dates are written "06/10 – 10/10/2026" or "14/07/2026". */
function leaveOn(s: AppState, d: Date): string | undefined {
  return leaveFor(s).taken.find((t) => {
    const [a, b = a] = t.dates.split(' – ')
    const to = parseDate(b), from = parseDate(a.length > 5 ? a : `${a}/${b.slice(6)}`)
    return !!from && !!to && d >= from && d <= to
  })?.kind
}

function makeDay(s: AppState, d: Date): DayRow {
  const dm = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`, key = dm.replace('/', '-')
  const base = { key, day: `${DAYS[d.getDay()]} ${dm}`, month: `2026-${pad(d.getMonth() + 1)}` }
  if (isHoliday(d)) return { ...base, in: '', out: '', worked: '', off: 'Public holiday', holiday: true }
  const leave = leaveOn(s, d)
  if (leave) return { ...base, in: '', out: '', worked: '', off: leave }
  // The same times every visit: they depend only on the person and the date.
  const seed = [...`${s.persona}${key}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) >>> 8
  const late = !!LATE[s.persona]?.includes(key)
  const inAt = 480 + (late ? 18 + (seed % 12) : (seed % 17) - 12), outAt = 1020 + (Math.floor(seed / 17) % 14)
  const worked = outAt - inAt - 60
  return { ...base, in: clock(inAt), out: clock(outAt), worked: `${Math.floor(worked / 60)} h ${pad(worked % 60)} min`, ...(late ? { late, lateBy: `${inAt - 480} minutes after the start` } : {}) }
}

export interface EarlierMonth { value: string; label: string; /** when only part of the month is listed */ part?: string; weeks: { label: string; rows: DayRow[] }[] }
/** Every week of 2026 before the last two, newest first, from the day the person joined. */
export function earlierMonths(s: AppState): EarlierMonth[] {
  const joined = parseDate(contractOf(s.flags, s.persona)?.start)
  const first = joined && joined > new Date(2026, 0, 1) ? joined : new Date(2026, 0, 1)
  const out: EarlierMonth[] = []
  for (let m = 10; m >= first.getMonth(); m--) {
    const weeks: DayRow[][] = []
    const end = m === 10 ? 20 : new Date(2026, m + 1, 0).getDate()
    const from = m === first.getMonth() ? first.getDate() : 1
    for (let n = from; n <= end; n++) {
      const d = new Date(2026, m, n)
      if (d.getDay() === 0 || d.getDay() === 6) continue
      if (d.getDay() === 1 || !weeks.length) weeks.push([])
      weeks[weeks.length - 1].push(makeDay(s, d))
    }
    if (!weeks.length) continue
    const dm = (r: DayRow) => r.day.slice(4)
    out.push({
      value: `2026-${pad(m + 1)}`, label: `${MONTH[m]} 2026`, part: m === 10 ? 'up to 20/11' : from > 1 ? `from ${pad(from)}/${pad(m + 1)}` : undefined,
      weeks: weeks.reverse().map((rows) => ({ label: rows.length > 1 ? `${dm(rows[0])} – ${dm(rows[rows.length - 1])}` : dm(rows[0]), rows })),
    })
  }
  return out
}
const earlierDays = (s: AppState) => earlierMonths(s).flatMap((m) => m.weeks.flatMap((w) => w.rows))
export const dayOf = (s: AppState, key: string): DayRow | undefined => [...THIS_WEEK, ...LAST_WEEK, ...earlierDays(s)].find((d) => d.key === key)
/** Late days recorded in a month (1 to 12), including the last two weeks. */
export const lateIn = (s: AppState, month: number) => [...THIS_WEEK, ...LAST_WEEK, ...earlierDays(s)].filter((d) => d.late && Number(d.key.slice(3)) === month).length
