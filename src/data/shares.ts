// Who tried the shared tender pack link in this demo room. The verifier's page writes these; Amaka and the MD read them live.
import type { AppState } from '../store/app'

export interface ShareVisit { t: number; kind: 'open' | 'download' | 'blocked'; email: string }
const KEY = 'share:fct:'
const KEEP = 20

/** Testers may type their own address and everyone in the room sees it, so most of it is hidden before it is stored. */
export const maskEmail = (e: string) => e.replace(/^(.)[^@]*/, '$1•••')

/** Newest first. Each visit has its own flag, so two devices trying at once don't overwrite each other. */
export const shareVisits = (f: AppState['flags']): ShareVisit[] =>
  Object.keys(f).filter((k) => k.startsWith(KEY) && f[k]).map((k) => f[k] as ShareVisit).sort((a, b) => b.t - a.t)

export function withVisit(f: AppState['flags'], v: ShareVisit): AppState['flags'] {
  const next = { ...f, [`${KEY}${v.t}-${Math.random().toString(36).slice(2, 6)}`]: v }
  const old = Object.keys(next).filter((k) => k.startsWith(KEY) && next[k]).sort().slice(0, -KEEP)
  for (const k of old) delete next[k]
  return next
}

const two = (n: number) => String(n).padStart(2, '0')
export function visitTime(t: number): string {
  const d = new Date(t), time = `${two(d.getHours())}:${two(d.getMinutes())}`
  return d.toDateString() === new Date().toDateString() ? `Today, ${time}` : `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}, ${time}`
}
/** One line of the link's activity list. */
export const visitRow = (v: ShareVisit): { t: string; s: string; badge: [string, string] } =>
  v.kind === 'blocked' ? { t: 'Someone else tried the forwarded link', s: `${visitTime(v.t)} · typed ${v.email}`, badge: ['error', 'Blocked'] }
    : { t: v.kind === 'open' ? `Opened by ${v.email}` : 'Downloaded all files (ZIP)', s: visitTime(v.t), badge: ['success', 'Allowed'] }
