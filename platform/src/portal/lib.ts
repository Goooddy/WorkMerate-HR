import type { Block, Cell, Frame, PortalData, PortalDef, PageDef, RowData, Side } from './types'

/** "Waiting for you · 3" and "Waiting for you" are the same tab. */
export const norm = (x: string) => x.replace(/ · \d+$/, '').trim()
export const cellText = (c: Cell): string => (typeof c === 'string' ? c : Array.isArray(c) ? c[0] : c.b)
export const allText = (c: Cell): string => (typeof c === 'string' ? c : Array.isArray(c) ? c.join(' ') : c.b)
/** The names a table row answers to: "Society loan", "Society loan · Halima Bello", "Halima Bello". */
export const rowKeys = (r: Cell[]) => {
  const a = cellText(r[0]), b = r[1] === undefined ? '' : cellText(r[1])
  return b ? [`${a} · ${b}`, a, b] : [a]
}

const ERR = /^(not |rejected|declined|suspended|deactivated|expired|overdue|failed|withdrawn|blocked|unpaid|did not|late|no reply|closed for good|error)/i
const OK = /(approved|active|paid|closed|sent|confirmed|complete|done|valid|live|published|genuine|yes|on time|hired|resolved|passed|ready|accepted|saved|current|included|allowed|uploaded|up to date|matched|posted|covered|on file)/i
const WARN = /(waiting|to confirm|due|expir|renew|invited|soon|draft|with the|to do|missing|review|pending|open|needs|ends|not started|partly|to send|check|requires|returned|to correct)/i
export function toneOf(l: string): string | undefined {
  if (ERR.test(l)) return 'error'
  if (WARN.test(l)) return 'warning'
  if (OK.test(l)) return 'success'
  return undefined
}

/** A field that takes one email address, by its label. */
export const isEmail = (label: string) => /\bemail$/i.test(label)
export const isSearch = (l: string) => /^search/i.test(l)
export const isLeaf = (b: Block): b is Extract<Block, { k: 'field' | 'area' | 'select' }> => b.k === 'field' || b.k === 'area' || b.k === 'select'

export function* walk(bs: Block[]): Generator<Block> {
  for (const b of bs) {
    yield b
    if (b.k === 'cols') for (const c of b.cols) yield* walk(c.body)
    else if (b.k === 'frow' || b.k === 'tags') yield* walk(b.items)
    else if ('body' in b) yield* walk(b.body)
  }
}
/** Change blocks anywhere in a page; return null to drop one, an array to put several in its place. */
export function mapBlocks(bs: Block[], fn: (b: Block) => Block | Block[] | null): Block[] {
  return bs.flatMap((b0) => {
    let b = b0
    if (b.k === 'cols') b = { ...b, cols: b.cols.map((c) => ({ ...c, body: mapBlocks(c.body, fn) })) }
    else if (b.k === 'frow') b = { ...b, items: mapBlocks(b.items, fn) }
    else if ('body' in b) b = { ...b, body: mapBlocks(b.body, fn) } as Block
    const r = fn(b)
    return r === null ? [] : r
  })
}
/** Swap words anywhere in a page (what she typed in place of the sample text). */
export function swap<T>(v: T, sub: Record<string, string>): T {
  const ks = Object.keys(sub).sort((a, b) => b.length - a.length)
  if (!ks.length) return v
  // One pass, so a figure put in is never swapped again.
  const re = new RegExp(ks.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g')
  const go = (x: unknown): unknown => {
    if (typeof x === 'string') return x.replace(re, (m) => sub[m])
    if (Array.isArray(x)) return x.map(go)
    if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, k === 'k' || k === 'icon' || k === 'tone' ? y : go(y)]))
    return x
  }
  return go(v) as T
}

const DAY = /^\d{2}\/\d{2}\/\d{4}$/, FILES = /\.(pdf|jpg|jpeg|png|xlsx|csv)\b/i
/** A form drawn with sample answers, opened to add something new: every field empty. `need` marks more fields as required. */
export const blankForm = (side: Side, need: string[] = []): Side => ({ ...side, body: mapBlocks(side.body, (b) => (!isLeaf(b) || isSearch(b.l) ? b : { ...b, v: '', req: b.req ?? (need.includes(b.l) ? 1 : undefined), as: b.k !== 'field' ? undefined : DAY.test(b.v) ? 'date' : FILES.test(b.v) && !/^(name|title)/i.test(b.l) ? 'file' : undefined })) })

export const listOf = (rows: Cell[][]): RowData[] => rows.map((r) => {
  const badge = r.find((c) => typeof c === 'object' && !Array.isArray(c)) as { b: string } | undefined
  const rest = r.slice(1).filter((c) => c !== badge)
  const first = r[0]
  const who = typeof first === 'string' && Array.isArray(rest[0]) ? rest.shift() : undefined
  return {
    t: who ? `${cellText(first)} · ${cellText(who)}` : cellText(first),
    s: [...(Array.isArray(first) && first[1] ? [first[1]] : []), ...rest.map((c) => allText(c)).filter((x) => x && x !== '—')].filter((x, i, a) => !a[i + 1]?.startsWith(x)).join(' · '),
    badge: badge ? [toneOf(badge.b) ?? 'neutral', badge.b] : undefined,
  }
})
/** The phone version of a page that Figma only draws on the computer: tables become lists, tabs become the "Show" field. */
export function toPhone(d: Side, m?: Side): Side {
  const body = mapBlocks(d.body, (b) => b.k === 'table' ? { k: 'list', rows: listOf(b.rows) } : b.k === 'tabs' ? { k: 'select', l: showLabel(m), v: b.on } : b)
  return { title: m?.title ?? d.title, tab: m?.tab, back: m?.back, toast: d.toast, body: d.sub ? [{ k: 'body2', x: d.sub }, ...body] : body }
}
const showLabel = (m?: Side) => { const s = m && [...walk(m.body)].find((b) => b.k === 'select'); return s && isLeaf(s) ? s.l : m?.ov?.title ?? 'Show' }

/** Put other rows in the page's first (or nth) table or list. */
export function setRows(side: Side, rows: Cell[][], nth = 0, icon?: (t: string) => string | undefined): Side {
  let i = -1
  return { ...side, body: mapBlocks(side.body, (b) => {
    if (b.k !== 'table' && b.k !== 'list') return b
    if (++i !== nth) return b
    return b.k === 'table' ? { ...b, rows: rows.map((r) => b.cols.map((_, j) => r[j] ?? '')) } : { ...b, rows: listOf(rows).map((r) => ({ ...r, icon: icon?.(r.t) ?? b.rows.find((x) => x.t === r.t)?.icon ?? b.rows[0]?.icon })) }
  }) }
}
/** Change the list under a grey label ("Waiting on you · 3"); an empty list goes, label and all. */
export function setGroup(side: Side, label: string, fn: (rows: RowData[]) => RowData[]): Side {
  const go = (bs: Block[]): Block[] => {
    const out: Block[] = []
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], n = bs[i + 1]
      if (b.k === 'label' && norm(b.x) === label && n?.k === 'list') {
        const rows = fn(n.rows)
        i++
        if (rows.length) out.push(/ · \d+$/.test(b.x) ? { ...b, x: `${label} · ${rows.length}` } : b, { ...n, rows })
      } else out.push(b.k === 'cols' ? { ...b, cols: b.cols.map((c) => ({ ...c, body: go(c.body) })) } : b)
    }
    return out
  }
  return { ...side, body: go(side.body) }
}
/** Set the counts on tabs (and on the phone's "Show" field): { 'Waiting for you': 2 }. */
export const setCounts = (side: Side, n: Record<string, number>): Side => {
  const f = (x: string) => { const k = norm(x); return n[k] === undefined ? x : n[k] ? `${k} · ${n[k]}` : k }
  return { ...side, body: mapBlocks(side.body, (b) => b.k === 'tabs' ? { ...b, on: f(b.on), items: b.items.map(f) } : b.k === 'select' ? { ...b, v: f(b.v) } : b) }
}
export const dropBlock = (side: Side, test: (b: Block) => boolean): Side => ({ ...side, body: mapBlocks(side.body, (b) => (test(b) ? null : b)) })

/** Pages whose notice says what was just sent, decided or closed: it goes to the top, under any tab or month picker. */
const STATUS_FRAMES = ['A1.38', 'C2.47b', 'C3.01', 'C3.09', 'C3.15', 'K2.17']
export const statusFirst = (side: Side, frame: string): Side => {
  if (!STATUS_FRAMES.includes(frame)) return side
  const notes = side.body.filter((b) => b.k === 'alert')
  const rest = side.body.filter((b) => b.k !== 'alert')
  const at = rest.findIndex((b) => b.k !== 'tabs' && b.k !== 'select')
  return { ...side, body: at < 0 ? [...rest, ...notes] : [...rest.slice(0, at), ...notes, ...rest.slice(at)] }
}

export const activeTab = (f: Frame) => { const t = f.d && [...walk(f.d.body)].find((b) => b.k === 'tabs'); return t?.k === 'tabs' ? norm(t.on) : undefined }

export interface Wiring {
  acts: Record<string, string>
  opts: Record<string, (string | [string, string])[]>
  pageOf: Record<string, PageDef>
}
/** What Figma's order already says: a button whose dialog comes next opens it, the dialog's button leads to the frame after, … */
export function wire(def: PortalDef, data: PortalData): Wiring {
  const acts: Record<string, string> = {}
  const opts: Wiring['opts'] = {}
  const pageOf: Record<string, PageDef> = {}
  for (const p of def.pages) for (const f of [...p.fs, ...(p.tabs ?? []), ...(p.empty ? [p.empty] : [])]) pageOf[f] ??= p
  const F = data.frames
  const btns = (s?: Side) => s ? [...(s.acts ?? []), ...[...walk(s.body)].flatMap((b) => (b.k === 'buttons' ? b.items : []))] : []
  for (const [, , ks] of data.sections) {
    let page: string | undefined
    ks.forEach((k, i) => {
      const f = F[k], ov = f.d?.ov ?? f.m?.ov
      const next = ks[i + 1]
      if (ov?.body && page) {
        const main = ov.body.flatMap((b) => (b.k === 'buttons' ? b.items : [])).find((b) => b.l !== 'Cancel')
        if (main) {
          const from = btns(F[page].d ?? F[page].m)
          const hit = from.find((b) => b.l === main.l) ?? from.find((b) => main.l.startsWith(b.l) || b.l.startsWith(main.l)) ?? from.find((b) => b.v === 'primary' || b.v === 'danger')
          if (hit) acts[`${page}|${hit.l}`] ??= '#' + k
          if (next && !F[next].d?.ov && !F[next].m?.ov) acts[`${k}|${main.l}`] ??= '@' + next
        }
        return
      }
      for (const o of [f.d?.ov, f.m?.ov]) {
        if (!o?.opts || o.kind === 'menu') continue
        const list = o.opts.map((x) => (x.s ? [x.t, x.s] as [string, string] : x.t))
        const val = (o.opts.find((x) => x.on) ?? o.opts[0])?.t
        for (const b of [...walk(f.d?.body ?? []), ...walk(f.m?.body ?? [])]) if (b.k === 'select' && (b.l === o.title || norm(b.v) === norm(val ?? '') || o.opts.some((x) => norm(x.t) === norm(b.v)))) {
          opts[`${k}|${b.l}`] ??= list
          if (page) opts[`${page}|${b.l}`] ??= list
          opts['*|' + b.l] ??= list
        }
      }
      if (page && page !== k && pageOf[k] && !acts[`${page}|>`]) {
        const from = btns(F[page].d ?? F[page].m), main = from.find((b) => b.v === 'primary') ?? (from.length === 1 && !/^Back/.test(from[0].l) ? from[0] : undefined)
        if (main) acts[`${page}|${main.l}`] ??= '@' + k
      }
      page = k
    })
  }
  return { acts, opts, pageOf }
}

const isTabs = (b: Block) => b.k === 'tabs' || (b.k === 'select' && /^(show|showing|status)$/i.test(b.l))
/** Gives a tab the line, summary cards and (if asked) buttons that its page has above the tabs. */
export function sameTop(side: Side, base: Side, acts: boolean): Side {
  const at = side.body.findIndex(isTabs), end = base.body.findIndex(isTabs), mine = at < 0 ? [] : side.body.slice(0, at)
  const add = at < 0 || end < 0 ? [] : base.body.slice(0, end).filter((b) => (b.k === 'body2' || b.k === 'kpis' || (acts && b.k === 'buttons')) && !mine.some((x) => x.k === b.k))
  return { ...side, sub: side.sub ?? base.sub, acts: side.acts ?? (acts ? base.acts : undefined), body: add.length ? [...add, ...side.body] : side.body }
}
