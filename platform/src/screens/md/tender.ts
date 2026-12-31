// One tender pack as the MD sees it: the FCT Water Board sample (flags md:open:tender, md:tender) or one Amaka built
// from an empty form (data/packs). The MD's pages read and decide both through this.
import { TENDER } from '../../data/md'
import { PACK_TODAY, countText, decKey, expiresEarly, packDec, packDocs, packOf, packState, packTitle, packUntil, packsOf, reqDoc, type Pack, type PackDecision } from '../../data/packs'
import { stampOn } from '../../data/dates'
import { shareVisits } from '../../data/shares'
import type { AppState } from '../../store/app'

/** `req`: the requirement the file answers, counted from 1. */
export interface MarkedFile { title: string; file: string; req?: number }
/** `files`: the ones the MD marked as wrong while reading the preview. */
export interface Tender { status: 'approved' | 'rejected'; text?: string; at: string; withdrawn?: boolean; by?: string; files?: MarkedFile[] }
type Flags = AppState['flags']
export interface MdPack {
  id: string; buyer: string; title: string; to: string; until: string; closes: string; from: string; documents: string
  checks: { ok: boolean; t: string }[]
  t?: Tender; waiting: boolean; reason: string
  /** the flag that holds the decision, and what to write there */
  decide: (t: Omit<Tender, 'at'>) => [string, unknown]
  withdraw: () => [string, unknown]
}

const fct = (f: Flags): MdPack => {
  const t = f['md:tender'] as Tender | undefined
  return {
    id: 'fct', buyer: 'FCT Water Board', title: TENDER.title, to: TENDER.to, until: TENDER.until, closes: '15/12/2026', from: '09/12/2026', documents: '7 items, 11 files · watermarked · downloads allowed',
    checks: ['All 7 requirements met', 'Nothing expires before the tender closes', 'NSITF renewed 08/12/2026'].map((x) => ({ ok: true, t: x })),
    t, waiting: !!f['md:open:tender'] && !t, reason: TENDER.reason,
    decide: (d) => ['md:tender', { ...d, at: TENDER.at } satisfies Tender], withdraw: () => ['md:tender', { ...t, withdrawn: true, by: 'md' }],
  }
}
function own(f: Flags, p: Pack): MdPack {
  const d = packDec(f, p), early = p.reqs.map((r) => reqDoc(f, r)).filter((x) => expiresEarly(x?.until, p.closes))
  return {
    id: p.id, buyer: p.buyer, title: packTitle(f, p), to: p.to, until: packUntil(p), closes: p.closes, from: p.sent!.at.slice(0, 10), documents: packDocs(f, p),
    checks: [{ ok: true, t: p.reqs.length === 1 ? 'The 1 requirement has a document' : `All ${p.reqs.length} requirements have a document` }, ...(early.length ? early.map((x) => ({ ok: false, t: `${x!.t} expires ${x!.until}, before the tender closes` })) : [{ ok: true, t: 'Nothing expires before the tender closes' }])],
    t: d && { status: d.status, text: d.text, at: d.at, files: d.files, withdrawn: !!d.withdrawn, by: d.withdrawn?.by }, waiting: packState(f, p) === 'waiting', reason: '',
    decide: (x) => [decKey(p.id), { status: x.status, text: x.text, files: x.files, at: stampOn(PACK_TODAY), round: p.sent!.round } satisfies PackDecision],
    withdraw: () => [decKey(p.id), { ...d, withdrawn: { at: stampOn(PACK_TODAY), by: 'md' } }],
  }
}
/** The packs that have reached the MD: those built from an empty form first, then the sample one. */
export const mdPacks = (f: Flags): MdPack[] => [...packsOf(f).filter((p) => p.sent).map((p) => own(f, p)), fct(f)]
export const mdPack = (f: Flags, id?: string): MdPack | undefined => {
  if (id === 'fct') return fct(f)
  const p = packOf(f, id)
  return p?.sent ? own(f, p) : undefined
}
export const packVisits = (f: Flags, id: string) => shareVisits(f, id)
export const packsWaiting = (f: Flags) => { const n = mdPacks(f).filter((p) => p.waiting).length; return n ? `${countText(n, 'pack')} waiting` : '' }
