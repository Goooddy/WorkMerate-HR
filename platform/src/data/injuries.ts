// Work injuries Amaka reports from the empty form. Emeka Obi's case (MCG/CMP/2026/011) is the sample story and keeps its own page.
import { fmtDate, pad, parseDate } from './dates'
import { PACK_TODAY as TODAY } from './packs'

type Flags = Record<string, unknown>
export interface Injury {
  id: string; ref: string; name: string; unit: string; branch: string; place: string; witness: string; date: string; time: string
  what: string; care: string; hospital: string; from: string; to: string; note: string; photo: string
  /** the day the accident notice went to NSITF */
  notified?: string
}
export const INJURIES = 'compliance:injuries'
export const injuriesOf = (f: Flags) => (f[INJURIES] as Injury[] | undefined) ?? []
export const injuryOf = (f: Flags, id?: string | null) => injuriesOf(f).find((x) => x.id === id)
export const nextRef = (f: Flags) => `MCG/CMP/2026/${pad(12 + injuriesOf(f).length).padStart(3, '0')}`

const day = (s: string) => parseDate(s)!.getTime()
export const plusDays = (s: string, n: number) => { const x = parseDate(s)!; return fmtDate(new Date(x.getFullYear(), x.getMonth(), x.getDate() + n)) }
export const daysLeft = (s: string) => Math.round((day(s) - day(TODAY)) / 86400000)
/** The law gives 7 days to notify NSITF and 21 days to claim. */
export const notifyBy = (x: Pick<Injury, 'date'>) => plusDays(x.date, 7)
export const claimBy = (x: Pick<Injury, 'date'>) => plusDays(x.date, 21)
export const leftText = (s: string) => { const n = daysLeft(s); return n > 1 ? `${n} days left` : n === 1 ? '1 day left' : n === 0 ? 'due today' : 'overdue' }
export const injuryTitle = (x: Injury) => `${x.name} · injury on ${x.date}`
export const daysOff = (x: Injury) => (x.from && x.to ? Math.round((day(x.to) - day(x.from)) / 86400000) + 1 : 0)
export const offText = (x: Injury) => { const n = daysOff(x); return n ? `${n} ${n === 1 ? 'day' : 'days'} off` : 'No days off recorded' }
export const injuryBadge = (x: Injury) => (x.notified ? 'Claim due' : 'Notice to send')
