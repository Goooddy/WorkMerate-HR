// One page of a portal: which Figma frame it is at, its fields, dialogs and what its controls do.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/Shell'
import { Sheet, Skeleton, useLoading, type Opt } from '../components/ui'
import { useIsMobile } from '../components/useIsMobile'
import { useApp } from '../store/app'
import { usePresence, usePresenceKnown } from '../store/sync'
import { Blocks, BlocksProvider, Buttons, match as matches, isSearch, type BlockCtx } from './Blocks'
import { sameTop, activeTab, allText, isEmail, isLeaf, mapBlocks, norm, rowKeys, statusFirst, swap, toPhone, walk, wire, type Wiring } from './lib'
import { download, review } from '../docs'
import type { DocKey } from '../docs/catalog'
import type { PageIn } from '../docs/catalog/company'
import type { Act, Api, Block, BtnData, PageDef, PortalData, PortalDef, Side } from './types'

const cache = new Map<string, { data: PortalData; w: Wiring }>()
export function usePortalData(def: PortalDef) {
  const [d, setD] = useState(() => cache.get(def.id))
  useEffect(() => {
    if (d) return
    let on = true
    def.load().then((m) => { const raw = m.default as PortalData; const data = { ...raw, frames: { ...raw.frames, ...def.extra } }; const v = { data, w: wire(def, data) }; cache.set(def.id, v); if (on) setD(v) })
    return () => { on = false }
  }, [def, d])
  return d
}
interface At { f: string; key?: string; sub?: Record<string, string> }

export function usePortalApi(def: PortalDef, w: Wiring | undefined, page: PageDef | undefined, vals: Record<string, string>, extra: { open: (f: string) => void; close: () => void; sub: () => Record<string, string>; view: string | null; frame: string; page?: () => PageIn }): Api {
  const app = useApp()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const present = usePresence()
  const known = usePresenceKnown()
  const key = (k: string) => `${def.id}:${k}`
  const atOf = (p: string) => {
    const a = app.s.flags[key('at:' + def.base + p)] as At | undefined
    const it = def.pages.find((x) => x.p === p)?.item?.({ app })
    return a && (!it || a.key === it.key) ? a : undefined
  }
  const self: Api = {
    app, mobile, here: (x) => !known || present.some((p) => p.persona === x), vals, frame: extra.frame, view: extra.view,
    get: (k) => app.s.flags[key(k)] as never,
    put: (k, v) => app.setFlag(key(k), v),
    at: (p) => atOf(p)?.f,
    reset: (p) => app.setFlag(key('at:' + def.base + p), undefined),
    show: (f, more) => {
      const p = page && [...page.fs, ...(page.tabs ?? [])].includes(f) ? page : w?.pageOf[f]
      if (!p) { if (import.meta.env.DEV) console.warn('No page for frame', f); return }
      const it = p.item?.({ app })
      const sub: Record<string, string> = { ...(page && p.p === page.p ? atOf(p.p)?.sub : undefined), ...it?.sub, ...extra.sub(), ...more }
      app.setFlag(key('at:' + def.base + p.p), { f, key: it?.key, sub } satisfies At)
      const t = cache.get(def.id)?.data.frames[f]
      const msg = t?.d?.toast ?? t?.m?.toast
      def.reach?.(f, self, sub)
      nav(def.base + p.p, { state: { fresh: f } })
      if (msg) app.toast({ text: swap(msg, sub), tone: 'success' })
    },
    open: extra.open, close: extra.close, nav, toast: (t) => app.toast({ text: t, tone: 'success' }), download, review,
    sheet: (file, title, note) => { const now = extra.page?.(); if (now) download('page-sheet', JSON.stringify({ ...now, title: title ?? now.title, file }), note) },
    record: (note) => { const now = extra.page?.(); if (now) review('page-record', JSON.stringify(now), note) },
  }
  return self
}

/** Settings pages whose Save button keeps what was typed, so it is there on the next visit. */
const KEEP = ['coop/setup', 'admin/profile/edit', 'admin/approval-rules/staff-loan', 'admin/roles/kano', 'admin/templates/reference', 'compliance/remittances/reminders']

const gates = (l: string) => /\b(i agree|i consent|i confirm|i accept|consent to|agree to)\b/i.test(l)

export function PortalPage({ def, page, wrap }: { def: PortalDef; page: PageDef; wrap?: (p: { side: Side; body: React.ReactNode; back?: string; backLabel?: string }) => React.ReactNode }) {
  const d = usePortalData(def)
  const top = !!page.top
  const loading = useLoading(top ? 600 : 1)
  if (!d) return <Page title="" tab={top}><Skeleton lines={4} /></Page>
  return <Ready key={page.p} def={def} page={page} data={d.data} w={d.w} loading={loading} wrap={wrap} />
}

function Ready({ def, page, data, w, loading, wrap }: { def: PortalDef; page: PageDef; data: PortalData; w: Wiring; loading: boolean; wrap?: Parameters<typeof PortalPage>[0]['wrap'] }) {
  const app = useApp()
  const mobile = useIsMobile()
  const loc = useLocation()
  const [q, setQ] = useSearchParams()
  const view = q.get('tab')
  const item = page.item?.({ app })
  const at0 = app.s.flags[`${def.id}:at:${def.base}${page.p}`] as At | undefined
  const at = at0 && (!item || at0.key === item.key) ? at0 : undefined
  const [vals, setVals] = useState<Record<string, string>>({})
  const [ticks, setTicks] = useState<Record<string, boolean>>({})
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [ov, setOv] = useState<string | null>(null)

  const fresh = (loc.state as { fresh?: string } | null)?.fresh
  const first = activeTab(data.frames[page.fs[0]])
  const tabFrame = view ? (at && activeTab(data.frames[at.f]) === norm(view) ? at.f : [...page.fs, ...(page.tabs ?? [])].find((f) => activeTab(data.frames[f]) === norm(view))) : undefined
  // `start` lets a page open at another frame when something elsewhere has moved the story on.
  const probe = usePortalApi(def, w, page, vals, { open: setOv, close: () => setOv(null), sub: () => ({}), view, frame: '' })
  // A list left on another tab opens on its first one again; coming straight from saving something, it stays there.
  const stay = at && data.frames[at.f] && (fresh === at.f || activeTab(data.frames[at.f]) === first)
  const frame = tabFrame ?? (page.live ? page.start?.(probe) : undefined) ?? (stay ? at.f : undefined) ?? page.start?.(probe) ?? page.fs[0]
  const F = data.frames[frame]

  // Settings forms open as forms each time, not on the "saved" result of the last visit.
  useEffect(() => {
    if (at && KEEP.includes(def.id + page.p) && (loc.state as { fresh?: string } | null)?.fresh !== at.f) api.reset(page.p)
  }, [loc.key]) // eslint-disable-line react-hooks/exhaustive-deps
  // New page state: forget what was typed.
  // A saved draft (compliance's tender pack) fills the fields again.
  // Settings pages (KEEP) show what was last saved.
  const draft = (app.s.flags[`${def.id}:draft:${frame}`] ?? app.s.flags[`${def.id}:kept:${page.p}`]) as Record<string, string> | undefined
  useEffect(() => { setVals(draft ?? {}); setTicks({}); setErrs({}); setOv(null) }, [frame, view]) // eslint-disable-line react-hooks/exhaustive-deps

  const defaults = useMemo(() => {
    const o: Record<string, string> = {}
    for (const s of [F.d, F.m, ov ? data.frames[ov].d : undefined, ov ? data.frames[ov].m : undefined]) for (const b of [...walk(s?.body ?? []), ...walk(s?.ov?.body ?? [])]) if (isLeaf(b) && !isSearch(b.l)) o[b.l] ??= b.v
    return o
  }, [F, ov, data])
  /** What she changed from the sample text, so later pages say what she wrote. */
  const sub = () => Object.fromEntries(Object.entries(vals).filter(([k, v]) => defaults[k] && defaults[k].length > 2 && v && v !== defaults[k]).map(([k, v]) => [defaults[k], v]))
  const shown = useRef<() => PageIn>(() => ({ title: '' }))
  const api = usePortalApi(def, w, page, vals, { open: setOv, close: () => setOv(null), sub, view, frame, page: () => shown.current() })
  useEffect(() => def.onPage?.(api))

  let side = useMemo(() => {
    const phoneFromComputer = mobile && F.d && (!F.m || (!!F.m.ov?.opts && !F.d.ov && (!!view || F.m.body.length < F.d.body.length)))
    const s0 = page.p === '/me' && F.m ? F.m : mobile ? (phoneFromComputer ? toPhone(F.d!, F.m) : F.m ?? toPhone(F.d!)) : F.d ?? F.m!
    return at?.sub && at.f === frame ? swap(s0, at.sub) : item ? swap(s0, item.sub) : s0
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [F, mobile, view, at, frame, item?.key])
  if (def.tweak) side = def.tweak(side, api)
  // Figma leaves the top of the page out of some tabs. The line under the title and the summary cards stay on every tab.
  if (page.tabs?.includes(frame)) {
    const B = data.frames[page.fs[0]], raw = (mobile ? B.m : B.d) ?? B.d ?? B.m!
    side = sameTop(side, def.tweak ? def.tweak(raw, { ...api, frame: page.fs[0] }) : raw, !!page.sameActs)
  }
  side = statusFirst(side, frame)
  if (view && !tabFrame) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'tabs' ? { ...b, on: b.items.find((x) => norm(x) === norm(view)) ?? b.on } : b) }
  // A phone page with a "Show" field that lists its tabs follows the tab, too.
  if (view && mobile) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'select' && /^(show|status)$/i.test(b.l) ? { ...b, v: (opts(b.l).find((o) => norm(o.value) === norm(view))?.value) ?? view } : b) }

  // Dealt-with rows leave the list, and the counts follow.
  let emptied = false
  if (def.hide) {
    const gone = (k: string[]) => k.some((x) => def.hide!(x, api))
    const count: Record<string, number> = {}
    const src = side.body
    const drop = (bs: Block[]): Block[] => {
      const out: Block[] = []
      for (let i = 0; i < bs.length; i++) {
        let b = bs[i]
        if (b.k === 'cols') b = { ...b, cols: b.cols.map((c) => ({ ...c, body: drop(c.body) })) }
        if (b.k === 'list' || b.k === 'table') {
          const n = b.rows.length
          b = b.k === 'list' ? { ...b, rows: b.rows.filter((r) => !gone([r.t, norm(r.t)])) } : { ...b, rows: b.rows.filter((r) => !gone(rowKeys(r))) }
          const m = b.rows.length
          if (m !== n) {
            const p = out[out.length - 1]
            for (const t of [...walk(src)]) { const l = t.k === 'tabs' ? t.on : t.k === 'select' ? t.v : ''; if (l.endsWith(` · ${n}`)) count[l] = m }
            if (p?.k === 'label') { if (m) out[out.length - 1] = { ...p, x: p.x.replace(new RegExp(` · ${n}\\b`), ` · ${m}`) }; else out.pop() }
            if (!m) { emptied = true; continue }
          }
        }
        out.push(b)
      }
      return out
    }
    const body = drop(side.body)
    side = { ...side, body: Object.keys(count).length ? mapBlocks(body, (b) => {
      const fix = (x: string) => count[x] === undefined ? x : count[x] ? x.replace(/\d+$/, String(count[x])) : norm(x)
      return b.k === 'tabs' ? { ...b, on: fix(b.on), items: b.items.map(fix) } : b.k === 'select' ? { ...b, v: fix(b.v) } : b
    }) : body }
  }
  if (emptied && page.empty && !view) {
    const e = data.frames[page.empty], es = (mobile ? e.m : e.d) ?? e.d ?? e.m!
    const keep = side.body.filter((b) => b.k === 'tabs' || (b.k === 'select' && /^show$/i.test(b.l)))
    side = { ...side, body: [...(es.body.some((b) => b.k === 'tabs' || b.k === 'select') ? [] : keep), ...es.body] }
  }
  if (!app.s.online && page.offline) { const o = data.frames[page.offline]; side = { ...side, body: ((mobile ? o.m : o.d) ?? o.m ?? o.d)!.body } }

  function opts(label: string): Opt[] {
    const o = def.opts?.[`${frame}|${label}`] ?? w.opts[`${frame}|${label}`] ?? def.opts?.[label] ?? w.opts['*|' + label] ?? []
    if (/^(show|status)$/i.test(label) && F.d) {
      // The computer's tabs with today's counts, which the phone lists under "Show".
      const now = def.tweak ? def.tweak(F.d, { ...api, mobile: false }) : F.d
      const t = [...walk(side.body), ...walk(now.body)].find((b) => b.k === 'tabs')
      const subs = new Map(o.map((x) => (typeof x === 'string' ? [norm(x), ''] : [norm(x[0]), x[1]])))
      if (t?.k === 'tabs') return t.items.map((x) => ({ value: x, label: x, sub: subs.get(norm(x)) || undefined }))
    }
    return o.map((x) => (typeof x === 'string' ? { value: x, label: x } : { value: x[0], label: x[0], sub: x[1] }))
  }
  const find = (label: string, f = ov ?? frame): Act | undefined => {
    const g = def.go?.(label, api)
    if (g !== undefined) return g
    for (const l of [label, norm(label)]) {
      // A button named in the definition goes where that says; Figma's frame order is only a guess for the rest.
      const a = def.acts[`${f}|${l}`] ?? (def.acts[`*|${l}`] === undefined ? w.acts[`${f}|${l}`] : undefined) ?? (ov && f === ov ? undefined : def.acts[`${page.fs[0]}|${l}`]) ?? def.acts[`*|${l}`]
      if (a !== undefined) return a
    }
    if (label === 'OK') return () => setOv(null)
    if (/^back to /i.test(label) || label === 'Cancel') return ov ? () => setOv(null) : parent.to
    return undefined
  }
  const up = parentOf(def, page), who = q.get('who')
  const parent = page.keepWho && who ? { ...up, to: `${up.to}?who=${encodeURIComponent(who)}` } : up
  const run = (a: Act, label: string) => {
    if (typeof a === 'function') { a(api, label); return }
    if (a.startsWith('#')) { setErrs({}); setOv(a.slice(1)) }
    else if (a.startsWith('@')) { setOv(null); api.show(a.slice(1)) }
    else if (/^(download|review):/.test(a)) { setOv(null); const [how, key, ...arg] = a.split(':'); (how === 'review' ? review : download)(key as DocKey, arg.join(':')) }
    else if (a.startsWith('toast:')) { setOv(null); api.toast(a.slice(6)) }
    else {
      setOv(null)
      // A form for something new opens empty each time, not on what was saved the last time.
      if (a.startsWith('~') && a.endsWith('/new') && !a.includes('preview')) api.reset(a.slice(1))
      api.nav(a.startsWith('~') ? def.base + a.slice(1) : a)
    }
  }
  const overlay = ov ? data.frames[ov] : undefined
  const ovRaw = overlay && ((mobile ? overlay.m : overlay.d) ?? overlay.d ?? overlay.m)?.ov
  const words = ov ? item?.sub ?? def.ovWords?.(ov, api) : undefined
  const ovSide = ovRaw && words ? swap(ovRaw, words) : ovRaw
  const leaves = [...walk(ov ? ovSide?.body ?? [] : side.body)].filter(isLeaf)
  const act = (label: string, main?: boolean) => {
    if (label === 'Cancel') { if (ov) setOv(null); else api.nav(parent.to); return }
    if (main) {
      const e: Record<string, string> = {}
      for (const b of leaves) if (b.req && !(vals[b.l] ?? b.v).trim()) e[b.l] = b.k === 'select' ? 'Choose one.' : b.k === 'area' && /why|reason/i.test(b.l) ? 'Enter a reason.' : 'Enter this before you continue.'
      for (const b of leaves) { const v = (vals[b.l] ?? b.v).trim(); if (isEmail(b.l) && v && !/^\S+@\S+\.\S+$/.test(v)) e[b.l] = 'Enter an email address like name@example.com.' }
      setErrs(e)
      if (Object.keys(e).length) return
    }
    if (main && KEEP.includes(`${def.id}${page.p}`) && /^(save|publish)/i.test(label)) app.setFlag(`${def.id}:kept:${page.p}`, { ...vals })
    const a = find(label)
    if (a !== undefined) run(a, label)
    else if (/^(try again|clear filters)$/i.test(label)) { setVals({}); api.nav(def.base + page.p) }
    else if (import.meta.env.DEV) console.warn('Not wired:', frame, label)
  }
  const tabsHere = [...walk(side.body)].some((b) => b.k === 'tabs')
  const tabNames = new Set((F.d ? [...walk(F.d.body)] : []).flatMap((b) => (b.k === 'tabs' ? b.items.map(norm) : [])))
  const setTab = (v: string) => setQ({ tab: norm(v) }, { replace: true })
  const pick = (label: string, v: string) => {
    if (label === '=tab' || (/^(show|status)$/i.test(label) && tabNames.has(norm(v)))) {
      const a = find(v); if (label === '=tab' && a && typeof a === 'string' && !a.startsWith('@')) run(a, v); else setTab(v)
      return
    }
    const a = def.acts[`${frame}|${label}=${v}`] ?? def.acts[`*|${label}=${v}`]
    if (a) { run(a, v); return }
    setVals((x) => ({ ...x, [label]: v }))
  }
  // A search box or a filter above a list narrows it.
  const hasRows = [...walk(side.body)].some((b) => b.k === 'list' || b.k === 'table')
  const isForm = [...walk(side.body)].some((b) => (isLeaf(b) && b.req) || (b.k === 'buttons' && b.items.some((x) => x.v === 'primary' && !/^(invite|add|new|upload|build|export|download)/i.test(x.l))))
  const filters = !hasRows || isForm ? [] : leaves.filter((b) => !def.noFilter?.includes(b.l)).map((b) => {
    const v = vals[b.l]
    if (!v || (!isSearch(b.l) && v === b.v)) return ''
    if (b.k === 'select' && /^(all|any|every)/i.test(v)) return ''
    return norm(v).replace(/^(Lagos) HQ$/, '$1')
  }).filter(Boolean)

  // What the page shows now, for buttons that download it. A phone lists the same rows as cards, so the computer's table is used.
  shown.current = () => {
    const full = [...walk(side.body)], wide = F.d ? [...walk((at?.sub && at.f === frame ? swap(F.d, at.sub) : F.d).body)] : full
    const from = full.some((b) => b.k === 'table') ? full : wide
    const table = from.flatMap((b) => (b.k === 'table' ? [{ cols: b.cols.map((c) => c.l), rows: b.rows.filter((r) => matches(r.map(allText).join(' '), filters)) }] : b.k === 'amounts' ? [{ cols: ['Item', 'Amount'], rows: b.rows.map((r) => [r[0], r[1]]) }] : []))
    return { title: side.h1 ?? F.d?.h1 ?? side.title ?? '', sub: undefined, tables: table, rows: full.flatMap((b) => (b.k === 'details' ? b.rows : [])) }
  }

  const consent = [...walk(ov ? ovSide?.body ?? [] : side.body)].filter((b): b is Extract<Block, { k: 'tick' }> => b.k === 'tick')
  const ctx: BlockCtx = {
    vals, errs, act, pick, options: opts, filters,
    setVal: (l, v) => { setVals((x) => ({ ...x, [l]: v })); setErrs((x) => ({ ...x, [l]: '' })) },
    ticks: Object.fromEntries(consent.map((b) => [b.l, ticks[b.l] ?? (gates(b.l) ? false : b.on)])),
    setTick: (l, v) => setTicks((x) => ({ ...x, [l]: v })),
    can: (l) => def.acts[`${frame}|${l}`] !== undefined || find(l, frame) !== undefined,
    clear: () => setVals({}),
    gated: consent.some((b) => gates(b.l) && !ticks[b.l]),
    offline: !app.s.online && !wrap,
    menu: page.p === '/me' || (def.id === 'admin' && page.p === ''),
  }

  let body = side.body
  // The phone's top bar already carries the title, and the computer's heading does: don't say it twice.
  const title = mobile ? side.title ?? '' : side.h1 ?? side.title ?? ''
  if (body[0] && 'x' in body[0] && ['h1', 'h3', 'strong'].includes(body[0].k) && (body[0] as { x: string }).x === title && !wrap) body = body.slice(1)
  // Figma's phone frames sometimes leave out a button the computer has beside its title (Add branch, New template, Export). The phone gets it above the list.
  if (mobile && !wrap && app.s.online && F.d?.acts && !body.some((b) => b.k === 'buttons')) {
    const items = F.d.acts.filter((x) => !/^(cancel|save)\b/i.test(x.l))
    const i = body.findIndex((b) => !['body2', 'body', 'select', 'field', 'alert'].includes(b.k))
    if (items.length) body = i < 0 ? [...body, { k: 'buttons', items }] : [...body.slice(0, i), { k: 'buttons', items }, ...body.slice(i)]
  }
  let bar: BtnData[] | undefined
  const last = body[body.length - 1]
  if (mobile && !wrap && !side.tab && !page.top && last?.k === 'buttons' && last.items.some((b) => b.v === 'primary' || b.v === 'danger')) { bar = last.items; body = body.slice(0, -1) }
  const content = loading && page.top && !fresh ? <Skeleton lines={4} kpis={body[0]?.k === 'kpis' || body[1]?.k === 'kpis' ? 4 : 0} kind={tabsHere ? 'table' : 'list'} /> : <Blocks body={body} />
  const dialog = ovSide && (
    <Sheet title={ovSide.title} onClose={() => setOv(null)}>
      <Blocks body={(ovSide.body ?? []).filter((b) => b.k !== 'buttons')} />
      {(ovSide.body ?? []).map((b, i) => b.k === 'buttons' && <Buttons key={i} items={b.items} />)}
    </Sheet>
  )
  // Buttons that finish the page (save, send, cancel) come after the last field. Buttons that open something stay beside the title.
  const finish = !mobile && !!side.acts?.some((x) => /^(cancel$|save\b|publish$|request access$|resubmit\b|send to the MD\b)/i.test(x.l))
  const back = page.top ? undefined : page.back ?? parent.to
  const backLabel = side.back ?? parent.label
  const inner = <BlocksProvider value={ctx}>{wrap ? wrap({ side, body: content, back, backLabel }) : (
    <Page title={side.title ?? title} dTitle={title} dSub={mobile ? undefined : side.sub} tab={!!side.tab || (page.top && mobile && TAB_PATHS.has(def.base + page.p))} back={back} backLabel={backLabel} top={page.top}
      actions={!mobile && !finish && side.acts ? <Buttons items={side.acts} stack={false} /> : undefined}
      bar={bar ? <Buttons items={bar} stack /> : finish ? <Buttons items={side.acts!} stack={false} /> : undefined}>
      {content}
    </Page>
  )}{dialog}</BlocksProvider>
  return inner
}
/** Filled in from the registry: pages that keep the bottom bar on the phone. */
export const TAB_PATHS = new Set<string>()

function parentOf(def: PortalDef, page: PageDef): { to: string; label: string } {
  if (page.back) return { to: page.back, label: 'Back' }
  const segs = page.p.split('/').filter(Boolean)
  while (segs.length) { segs.pop(); const p = '/' + segs.join('/'); const hit = def.pages.find((x) => x.p === (p === '/' ? '' : p)); if (hit) return { to: def.base + hit.p, label: 'Back' } }
  return { to: def.base || '/', label: 'Back' }
}
