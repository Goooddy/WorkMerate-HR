// Portals built from their Figma frames. `data/<portal>.json` holds what each phone and computer frame shows (layout blocks,
// wording, figures); `defs/<portal>.ts` says which page a frame lives on, what every control does and how decisions change it.
import type { DocKey } from '../docs/catalog'
import type { PayTo, PayToId } from '../data/payTo'
import type { useApp } from '../store/app'

export interface RowData { t: string; s?: string; icon?: string; badge?: [string, string]; end?: string; chev?: 1; on?: 1 }
export interface BtnData { l: string; v: string; icon?: string }
export type Cell = string | [string, string] | { b: string }
export type Block =
  | { k: 'small' | 'label' | 'strong' | 'body' | 'body2' | 'h1' | 'h3' | 'link'; x: string }
  | { k: 'kpis'; items: { l: string; v: string; m: string; icon: string }[] }
  | { k: 'list'; rows: RowData[]; long?: 1 /* the second line shows in full: a phone has nowhere else to read it */ }
  | { k: 'details'; rows: [string, string][]; /** the row that holds an account someone pays by hand */ pay?: { row: string; id: PayToId | PayTo; note?: string } }
  | { k: 'amounts'; rows: ([string, string] | [string, string, 1])[] }
  | { k: 'table'; cols: { l: string; w: number; r?: 1 }[]; rows: Cell[][] }
  | { k: 'steps'; items: { t: string; s: string; st: 'done' | 'now' | 'todo'; n: string }[] }
  | { k: 'tabs'; items: string[]; on: string }
  | { k: 'field' | 'area' | 'select'; l: string; v: string; req?: 1; help?: string; count?: number; prefix?: string; err?: 1; /** an empty date or file field: the sample value no longer says which it is */ as?: 'date' | 'file' }
  | { k: 'tick'; l: string; s: string; on: boolean }
  | { k: 'radio'; items: string[]; on: string | null }
  | { k: 'checks'; items: { ok: boolean; t: string; s: string }[] }
  | { k: 'alert'; tone: 'info' | 'success' | 'warning' | 'error'; title?: string; x: string }
  | { k: 'badge'; tone: string; l: string; icon?: string }
  | { k: 'buttons'; items: BtnData[] }
  | { k: 'hero'; tone: string; icon: string; t: string; x: string }
  | { k: 'state'; type: string; icon: string; t: string; x: string; l?: string | null }
  | { k: 'cols'; cols: { w: number; body: Block[] }[] }
  | { k: 'frow'; items: Block[] }
  | { k: 'card' | 'sec' | 'jobhead' | 'heading' | 'main' | 'applycard' | 'col'; body: Block[] }
  | { k: 'tags'; items: Block[] }
  | { k: 'file'; t: string; s: string; icon: string; up: boolean }
  | { k: 'upload'; hint: string }
  | { k: 'verify'; x: string }
  | { k: 'qr' } | { k: 'skel' }
  | { k: 'icon'; icon: string }
  | { k: 'qrcard'; res: string; icon: string; t: string; x: string; rows: [string, string][]; foot: string }

export interface Overlay { kind: 'sheet' | 'dialog' | 'dropdown' | 'menu'; title?: string; opts?: RowData[]; body?: Block[] }
export interface Side {
  title?: string; who?: [string, string]; tab?: 1; back?: string; h1?: string; sub?: string; acts?: BtnData[]
  toast?: string; hdr?: 'careers' | 'verify'; ov?: Overlay; body: Block[]
}
export interface Frame { n: string; cap: string; m?: Side; d?: Side }
export interface PortalData { sections: [number, string, string[]][]; frames: Record<string, Frame> }

export interface Api {
  app: ReturnType<typeof useApp>
  mobile: boolean
  /** is this person signed in on another device? */
  /** Signed in elsewhere in the demo room, or not known yet. */
  here: (persona: string) => boolean
  frame: string
  /** the tab (or "Show" choice) picked on this page */
  view: string | null
  /** what has been typed or chosen on this page so far */
  vals: Record<string, string>
  get: <T = unknown>(k: string) => T | undefined
  put: (k: string, v: unknown) => void
  /** the frame a page has reached (after a decision, a save…) */
  at: (path: string) => string | undefined
  /** open the page a frame lives on, at that frame */
  show: (frame: string, sub?: Record<string, string>) => void
  reset: (path: string) => void
  open: (overlay: string) => void
  close: () => void
  nav: (to: string) => void
  toast: (t: string) => void
  /** make a file from the catalogue in src/docs and save it */
  download: (key: DocKey, arg?: string, note?: string) => void
  /** the same, but opened in the review window first */
  review: (key: DocKey, arg?: string, note?: string) => void
  /** save the table on this page as a spreadsheet, with what the filters show */
  sheet: (file: string, title?: string, note?: string) => void
  /** open the paper behind this details page */
  record: (note?: string) => void
}
/** '/path' opens a page, '@frame' moves its page on to a frame, '#frame' opens that frame's dialog, 'toast:…' shows a toast,
 *  'download:key:arg' and 'review:key:arg' make a file from src/docs (review shows it first). */
export type Act = string | ((api: Api, label: string) => void)
export interface PageDef {
  p: string
  /** the frames this page can be at; the first is where it starts */
  fs: string[]
  /** frames for the page's other tabs, matched on the tab that is active in them */
  tabs?: string[]
  /** The buttons beside the title are the same on every tab. */
  sameActs?: boolean
  /** The page above shows one person (?who=), so going back keeps them. */
  keepWho?: boolean
  /** shown when everything in the first list has been dealt with */
  empty?: string
  offline?: string
  back?: string
  top?: boolean
  /** where the page starts, when a decision made elsewhere changes it */
  start?: (api: Api) => string | undefined
  /** `start` decides every time, not only until the page has moved on */
  live?: boolean
  /** the request this page is showing: its own wording and figures in place of the sample ones. A new key starts the page again. */
  item?: (api: Pick<Api, 'app'>) => { key: string; sub: Record<string, string> } | undefined
}
export interface PortalDef {
  id: string
  base: string
  load: () => Promise<{ default: unknown }>
  pages: PageDef[]
  /** pages Figma links to but doesn't draw */
  extra?: Record<string, Frame>
  acts: Record<string, Act>
  opts?: Record<string, (string | [string, string])[]>
  /** what a row or button does when that depends on the story so far */
  go?: (label: string, api: Api) => Act | undefined
  /** runs when a page reaches a frame (records a decision where other portals look for it) */
  reach?: (frame: string, api: Api, sub: Record<string, string>) => void
  /** rows already dealt with */
  hide?: (row: string, api: Api) => boolean
  /** changes to what a frame shows, once the story has moved on */
  tweak?: (side: Side, api: Api) => Side
  /** Words to swap in the dialog that is open. */
  ovWords?: (ov: string, api: Api) => Record<string, string> | undefined
  /** selects that don't filter the list under them */
  noFilter?: string[]
  /** runs beside every page of the portal (stand-ins for people who aren't signed in) */
  onPage?: (api: Api) => void | (() => void)
}
