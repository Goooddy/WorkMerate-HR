// What a downloadable document is made of. The catalogue (src/docs/catalog) describes each one with these pieces,
// and the same description makes the file people download and the pages shown in the review window.

export type Pair = [string, string]
export interface Col { t: string; w?: number; r?: boolean }
export type Block =
  | { k: 'p'; t: string; bold?: boolean; muted?: boolean; center?: boolean }
  | { k: 'h'; t: string }
  /** Label and value pairs, in one or two columns */
  | { k: 'facts'; rows: Pair[]; cols?: 1 | 2 }
  | { k: 'table'; cols: Col[]; rows: string[][]; total?: string[]; title?: string; small?: boolean }
  | { k: 'two'; a: Block[]; b: Block[] }
  /** The one figure the reader is looking for */
  | { k: 'figure'; label: string; value: string; sub?: string }
  | { k: 'note'; t: string; title?: string }
  | { k: 'list'; items: string[]; num?: boolean }
  | { k: 'sign'; who: { name: string; role: string; when?: string; blank?: boolean }[] }
  /** Lines to fill in by hand */
  | { k: 'fill'; rows: string[][] }
  | { k: 'bars'; title: string; rows: { t: string; n: number; v: string }[] }
  | { k: 'qr'; code: string; ref: string }
  | { k: 'break' }

export interface PdfDoc {
  kind: 'pdf'
  /** File name, with .pdf */
  file: string
  title: string
  /** letter: company letterhead and date line. report: title band with the letterhead small. certificate: landscape, framed.
   *  outside: a document another organisation issued, drawn as a labelled sample. */
  look: 'letter' | 'report' | 'certificate' | 'outside'
  sub?: string
  ref?: string
  date?: string
  /** Who the letter is addressed to, line by line */
  to?: string[]
  /** Printed top right on every page, e.g. "Confidential" */
  mark?: string
  /** Repeated across every page */
  watermark?: string
  /** The organisation at the top. McGeorge when left out. */
  issuer?: { name: string; line: string; /** no letter tile */ plain?: boolean }
  landscape?: boolean
  blocks: Block[]
}

export type Val = string | number
export interface SheetCol { t: string; w?: number; /** money and count columns are real numbers in the file */ f?: 'money' | 'int' | 'text' }
export interface Sheet { name: string; heading?: string; lines?: string[]; cols: SheetCol[]; rows: Val[][]; total?: Val[] }
export interface SheetDoc { kind: 'sheet'; file: string; title: string; sheets: Sheet[] }
/** .csv and .txt: exactly the rows the other system reads, with no title rows. */
export interface TextDoc { kind: 'text'; file: string; title: string; cols?: string[]; rows: Val[][]; sep?: string }
export interface ZipDoc { kind: 'zip'; file: string; title: string; files: { path: string; doc: Exclude<Doc, ZipDoc> }[] }
/** A photo or scan somebody uploaded, drawn as a stand-in. */
export interface ImageDoc { kind: 'image'; file: string; title: string }
export type Doc = PdfDoc | SheetDoc | TextDoc | ZipDoc | ImageDoc
