// Pieces several portals share: a document or record opened from a list, the reports page and the Me and Settings rows.
import type { Act, Api, Block, Frame, RowData } from '../types'

const both = (title: string, back: string | undefined, body: Block[], more: { h1?: string; sub?: string; top?: boolean } = {}): Frame => ({
  n: title, cap: '',
  m: { title, back, tab: undefined, body: more.sub ? [{ k: 'body2', x: more.sub }, ...body] : body },
  d: { title, h1: more.h1 ?? title, sub: more.sub, back, body },
})
export const pageFrame = both

/** One document or record, filled in when a row is opened. */
export const docFrame = (back: string): Frame => both('DOC-T', back, [{ k: 'details', rows: [['DOC-1', 'DOC-A'], ['DOC-2', 'DOC-B'], ['DOC-3', 'DOC-C'], ['DOC-4', 'DOC-D']] }, { k: 'buttons', items: [{ l: 'Download', v: 'secondary' }] }])
export type Doc = [title: string, rows: [string, string][], file?: string]
/** Four rows at most; spare ones are dropped by `docTweak`. */
export const docSub = ([t, rows, file]: Doc): Record<string, string> => Object.fromEntries([['DOC-T', t], ['Download', file ? 'Download' : 'DOC-NONE'], ...'ABCD'.split('').flatMap((c, i) => [[`DOC-${i + 1}`, rows[i]?.[0] ?? 'DOC-NONE'], [`DOC-${c}`, rows[i]?.[1] ?? 'DOC-NONE']])])
export const docTweak = (body: Block[]): Block[] => body.map((b): Block => b.k === 'details' ? { ...b, rows: b.rows.filter(([k]) => k !== 'DOC-NONE') } : b).filter((b) => !(b.k === 'buttons' && b.items.some((x) => x.l === 'DOC-NONE')))

export const reportsFrame = (sub: string, rows: RowData[]): Frame => both('Reports', undefined, [{ k: 'list', rows: rows.map((r) => ({ icon: 'ChartBar', chev: 1, ...r })) }], { sub })

export const mySpaceAct: Act = (api: Api) => { api.app.setFlag('space', 'me'); api.toast('You are now in My Space. Switch back at any time from your initials at the top.'); api.nav('/') }
export const signOutAct: Act = (api: Api) => { api.app.signOut(); api.nav('/sign-in') }
