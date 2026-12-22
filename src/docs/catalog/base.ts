// Shared pieces for the document catalogue: who the app says is signed in, the letterhead letter, and samples of papers
// that other organisations issue.
import type { AppState } from '../../store/app'
import type { PEOPLE, PersonaId } from '../../data/people'
import { naira } from '../../data/dates'
import type { Block, Doc, Pair, PdfDoc } from '../types'

export interface DocCtx { s: AppState; person: (typeof PEOPLE)[PersonaId] }
export type Make = (app: DocCtx, arg: string) => Doc
export type { Block, Doc, Pair, PdfDoc }

export const n2 = (n: number) => naira(n)
export const minus = (n: number) => `−${naira(n)}`
/** "₦233,270.50" → 233270.5, "−₦63,636.36" → −63636.36, "—" → 0 */
export const num = (s: string) => (/[−-]\s*₦/.test(s) ? -1 : 1) * (Number(s.replace(/[^\d.]/g, '')) || 0)
export const mask = (pin: string) => `PEN••••••${pin.slice(-4)}`
export const slug = (s: string) => s.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '')
export const FUNKE = { name: 'Funke Adeyemi', role: 'HR manager' }
export const MD = { name: 'Adebayo Okafor', role: 'Managing Director' }
export const CHIDI = { name: 'Chidi Nwosu', role: 'Finance manager' }
export const IBRAHIM = { name: 'Ibrahim Musa', role: 'Payroll officer' }

/** The code under the QR on each letter. Halima's two are the ones the check page knows. */
export function letterCode(ref: string): string {
  const known: Record<string, string> = { '2026/0145': 'K7Q4PX', '2026/0151': 'R2M8TQ', '2026/0188': 'R8K2QM', '2026/0189': 'T4N7WB' }
  const own = known[ref.slice(-9)]
  if (own) return own
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let h = 7
  for (const c of ref) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return Array.from({ length: 6 }, () => { const c = abc[h % 32]; h = Math.floor(h / 32) + (h % 7) * 77777; return c }).join('')
}

export interface LetterIn { ref: string; date: string; title: string; to?: string[]; body: Block[]; by?: { name: string; role: string }; draft?: boolean; noQr?: boolean; mark?: string; file?: string; close?: string }
/** A letter on McGeorge's letterhead. A draft has no signature and no QR code yet. */
export const letter = (x: LetterIn): PdfDoc => ({
  kind: 'pdf', look: 'letter', file: x.file ?? `${x.ref.replace(/\//g, '-')}.pdf`, title: x.title, ref: x.ref, date: x.date, to: x.to, mark: x.mark, watermark: x.draft ? 'DRAFT' : undefined,
  blocks: [
    ...x.body,
    { k: 'p', t: x.close ?? 'Yours faithfully,' },
    { k: 'sign', who: [{ ...(x.by ?? FUNKE), when: x.draft ? 'Not signed yet' : `Signed on WorkMerate HR · ${x.date}`, blank: x.draft }] },
    ...(x.draft || x.noQr ? [] : [{ k: 'qr', code: letterCode(x.ref), ref: x.ref } as Block]),
  ],
})
export const p = (t: string): Block => ({ k: 'p', t })
export const h = (t: string): Block => ({ k: 'h', t })
export const facts = (rows: Pair[], cols?: 1 | 2): Block => ({ k: 'facts', rows, cols })

/** A paper from a bank, regulator, school or hospital: plain, and marked as a sample. */
export const outside = (file: string, title: string, issuer: string, line: string, blocks: Block[], more: Partial<PdfDoc> = {}): PdfDoc => ({ kind: 'pdf', look: 'outside', file, title, issuer: { name: issuer, line }, blocks, ...more })
