// Tender packs Amaka builds from an empty form. The FCT Water Board pack is the sample story and keeps its own flags
// (compliance:tender, md:tender, share:fct:*); every pack built here is its own record:
// compliance:pack:<id> what Amaka entered, md:pack:<id> the MD's decision, share:<id>:* visits to its link.
import { addMonths, fmtDate, parseDate } from './dates'
import { TENDER } from './md'

type Flags = Record<string, unknown>
export type PackLink = 'close' | 'three' | 'thirty'
export interface PackReq { id: string; /** what the tender asks for */ t: string; /** a document in the vault */ doc?: string; /** a file added to this pack only */ up?: { file: string; until?: string } }
export interface Pack {
  id: string; t: number; buyer: string; service: string; ref: string; closes: string; reqs: PackReq[]
  to: string; link: PackLink; mark: string; viewOnly?: boolean
  /** set when it goes to the MD; `round` grows each time it is resubmitted */
  sent?: { t: number; at: string; round: number }
}
export interface PackDecision { status: 'approved' | 'rejected'; round: number; at: string; text?: string; files?: { title: string; file: string; /** the requirement it answers, counted from 1 */ req?: number }[]; withdrawn?: { at: string; by: 'amaka' | 'md'; why?: string } }
export type PackState = 'draft' | 'waiting' | 'approved' | 'rejected' | 'withdrawn'

/** Amaka's day in the story. */
export const PACK_TODAY = '09/12/2026'
const PACK = 'compliance:pack:', DEC = 'md:pack:'
export const packKey = (id: string) => PACK + id
export const decKey = (id: string) => DEC + id
export const packOf = (f: Flags, id: string | undefined) => (id ? f[PACK + id] as Pack | undefined : undefined) ?? undefined
/** Newest first. */
export const packsOf = (f: Flags): Pack[] => Object.keys(f).filter((k) => k.startsWith(PACK) && f[k]).map((k) => f[k] as Pack).sort((a, b) => b.t - a.t)
/** The MD's answer to the version last sent; an answer to an earlier version no longer counts. */
export const packDec = (f: Flags, p: Pack) => { const d = f[DEC + p.id] as PackDecision | undefined; return d && p.sent && d.round === p.sent.round ? d : undefined }
export function packState(f: Flags, p: Pack): PackState {
  const d = packDec(f, p)
  return !p.sent ? 'draft' : !d ? 'waiting' : d.status === 'rejected' ? 'rejected' : d.withdrawn ? 'withdrawn' : 'approved'
}
export const PACK_WORD: Record<PackState, string> = { draft: 'Draft', waiting: 'With the MD', approved: 'Sent', rejected: 'Rejected', withdrawn: 'Withdrawn' }

const base = (p: Pack) => [p.buyer, p.service].filter(Boolean).join(' · ')
/** Its name in lists. Two packs for the same tender are told apart by their reference. */
export function packTitle(f: Flags, p: Pack): string {
  const t = base(p), taken = [TENDER.title, 'Lagos State Ministry of Health · staffing support', ...packsOf(f).filter((x) => x.id !== p.id).map(base)]
  return taken.includes(t) ? `${t} · ${p.ref || `started ${new Date(p.t).toTimeString().slice(0, 5)}`}` : t
}

/* ---------------- Documents ---------------- */
export interface VaultDoc { key: string; t: string; files: number; until?: string }
/** What the document vault holds now, with the dates of renewed certificates. */
export function vaultDocs(f: Flags): VaultDoc[] {
  const c = (f['compliance:certs'] as Record<string, { until: string }> | undefined) ?? {}
  const own = (f['compliance:docs'] as string[][] | undefined) ?? []
  return [
    { key: 'cac', t: 'Certificate of incorporation', files: 1 },
    { key: 'tcc', t: 'Tax clearance 2024–2026', files: 3, until: c['Tax clearance certificate 2026']?.until ?? '31/12/2026' },
    { key: 'pencom', t: 'Pension compliance certificate', files: 1, until: c['Pension compliance certificate']?.until ?? '31/12/2026' },
    { key: 'nsitf', t: 'NSITF compliance certificate', files: 1, until: c['NSITF compliance certificate']?.until ?? '07/12/2027' },
    { key: 'itf', t: 'ITF compliance certificate', files: 1, until: c['ITF compliance certificate']?.until ?? '31/03/2027' },
    { key: 'bpp', t: 'BPP registration (IRR)', files: 1, until: '01/02/2027' },
    { key: 'accounts', t: 'Audited accounts 2023–2025', files: 3 },
    ...own.map((r) => ({ key: 'own:' + r[0], t: r[0], files: 1, until: parseDate(r[3]) ? r[3] : undefined })),
  ]
}
/** The document behind a requirement: from the vault, or a file added to this pack. */
export function reqDoc(f: Flags, r: PackReq): { t: string; files: number; until?: string; vault: boolean } | undefined {
  if (r.up) return { t: r.up.file, files: 1, until: r.up.until, vault: false }
  const d = r.doc ? vaultDocs(f).find((x) => x.key === r.doc) : undefined
  return d && { t: d.t, files: d.files, until: d.until, vault: true }
}
const num = (d?: string) => (d ? Number(d.split('/').reverse().join('')) : 0)
/** The document is no longer valid on the day the tender closes. */
export const expiresEarly = (until: string | undefined, closes: string) => !!until && !!parseDate(closes) && num(until) < num(closes)
export const isPast = (d: string) => num(d) <= num(PACK_TODAY)
export const readyCount = (f: Flags, p: Pick<Pack, 'reqs'>) => p.reqs.filter((r) => reqDoc(f, r)).length
export const countText = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`
export const packDocs = (f: Flags, p: Pack) => `${countText(p.reqs.length, 'item')}, ${countText(p.reqs.reduce((n, r) => n + (reqDoc(f, r)?.files ?? 0), 0), 'file')} · watermarked · ${p.viewOnly ? 'view only' : 'downloads allowed'}`

/* ---------------- The link ---------------- */
const plus = (d: string, n: number) => { const x = parseDate(d)!; return fmtDate(new Date(x.getFullYear(), x.getMonth(), x.getDate() + n)) }
export const linkUntil = (link: PackLink, closes: string): string | undefined => link === 'thirty' ? plus(PACK_TODAY, 30) : parseDate(closes) ? (link === 'close' ? closes : plus(closes, 3)) : undefined
export const packUntil = (p: Pack) => linkUntil(p.link, p.closes) ?? p.closes
export const markFor = (buyer: string, ref: string) => (buyer.trim() || ref.trim() ? `For ${[buyer.trim(), ref.trim() && `tender ${ref.trim()}`].filter(Boolean).join(' ')} only` : '')
export const packPath = (id: string) => `/shared/${id}`
/** The furthest closing date the calendar offers. */
export const LAST_CLOSE = parseDate(addMonths(PACK_TODAY, 24))
