// Draws the blocks of a portal page with the shared components (lists, tables, details, forms, results).
import { createContext, useContext, useState, type ReactNode } from 'react'
import { CheckCircleIcon, CheckIcon, InfoIcon, MagnifyingGlassIcon, WarningCircleIcon, type IconProps } from '@phosphor-icons/react'
import { Alert, Badge, Btn, Check, DateField, Details, Empty, Field, Hero, Kpi, RadioCards, Row, Select, Skeleton, Tabs, Upload, cx, type Opt } from '../components/ui'
import { AccountToPay } from '../components/AccountToPay'
import { useIsMobile } from '../components/useIsMobile'
import { TableFoot, usePages } from '../components/pages'
import { menuName } from '../components/menuNames'
import { allText, cellText, isEmail, isSearch, norm, rowKeys, toneOf } from './lib'
import { ICONS } from './icons'
import type { Block, BtnData, Cell } from './types'

export interface BlockCtx {
  vals: Record<string, string>
  setVal: (label: string, v: string) => void
  ticks: Record<string, boolean>
  setTick: (label: string, v: boolean) => void
  errs: Record<string, string>
  can: (label: string) => boolean
  act: (label: string, main?: boolean) => void
  options: (label: string) => Opt[]
  pick: (label: string, v: string) => void
  /** what the search box and filters above a list are set to */
  filters: string[]
  clear: () => void
  gated: boolean
  offline: boolean
  loading?: boolean
  /** this page's lists are menus (Me, Company settings), so their rows are written as menu names */
  menu?: boolean
}
const Ctx = createContext<BlockCtx | null>(null)
export const BlocksProvider = Ctx.Provider
const useB = () => useContext(Ctx)!

export function Ico({ n, ...p }: { n?: string } & IconProps) {
  const C = ICONS[n ?? 'Info'] ?? InfoIcon
  return <C {...p} />
}
const Pre = ({ children }: { children: string }) => <span className="num pre">{children}</span>
const DATE = /^\d{2}\/\d{2}\/\d{4}$/
const FILE = /\.(pdf|jpg|jpeg|png|xlsx|csv)\b/i
const isFile = (l: string, v: string) => FILE.test(v) && !/^(name|title)/i.test(l)
export { isSearch }

function PButton({ b, block, first }: { b: BtnData; block?: boolean; first?: boolean }) {
  const c = useB()
  const main = b.v === 'primary' || b.v === 'danger' || !!first
  const v = b.v === 'danger' ? (first ? 'danger' : 'danger-outline') : (b.v as 'primary' | 'secondary' | 'tertiary')
  const goes = !/^(back|cancel|close$|see |view |open|show|try again|choose|check another|done$)/i.test(b.l)
  return <Btn block={block} v={v} icon={b.icon ? <Ico n={b.icon} /> : undefined} disabled={(main && c.gated && goes) || (c.offline && goes && main)} onClick={() => c.act(b.l, main && goes)}>{b.l}</Btn>
}
export function Buttons({ items, stack }: { items: BtnData[]; stack?: boolean }) {
  const mobile = useIsMobile()
  const block = stack ?? mobile
  return <div className={block ? 'stack gsm' : 'row gsm wrap-row'}>{items.map((b, i) => <PButton key={b.l} b={b} block={block} first={i === 0} />)}</div>
}

function PField({ b }: { b: Extract<Block, { k: 'field' | 'area' | 'select' }> }) {
  const c = useB()
  const [gone, setGone] = useState(false)
  const v = c.vals[b.l] ?? (isSearch(b.l) ? '' : b.v)
  const err = c.errs[b.l] || (b.err && c.vals[b.l] === undefined ? ' ' : undefined)
  if (b.k === 'select') {
    const o = c.options(b.l)
    const has = o.some((x) => norm(x.value) === norm(v))
    return <Select search={o.length > 20} label={b.l} required={!!b.req} help={b.help} error={c.errs[b.l]} value={has ? o.find((x) => norm(x.value) === norm(v))!.value : v} options={has || !v ? o : [{ value: v, label: v }, ...o]} onChange={(x) => c.pick(b.l, x)} />
  }
  if (b.k === 'field' && (b.as === 'date' || DATE.test(b.v))) return <DateField label={b.l} required={!!b.req} help={b.help} error={c.errs[b.l]} value={v} onChange={(x) => c.setVal(b.l, x)} />
  const span = b.k === 'field' && /^(\d{2}\/\d{2}\/\d{4}) – (\d{2}\/\d{2}\/\d{4})$/.exec(v)
  if (span) return (
    <div className="portal-span" role="group" aria-label={b.l}>
      <DateField label="From" value={span[1]} onChange={(x) => c.setVal(b.l, `${x || span[1]} – ${span[2]}`)} />
      <DateField label="To" value={span[2]} onChange={(x) => c.setVal(b.l, `${span[1]} – ${x || span[2]}`)} />
    </div>
  )
  if (b.k === 'field' && (b.as === 'file' || isFile(b.l, b.v))) {
    return (
      <div className={cx('field', err && 'error')}>
        <Upload label={b.l} required={!!b.req} hint="PDF, JPG or PNG · up to 10 MB" file={gone && c.vals[b.l] === undefined ? undefined : v || undefined}
          onFile={(f, size) => { if (f && (size ?? 0) > 10_000_000 && c.can('File too large')) c.act('File too large'); else { setGone(!f); c.setVal(b.l, f ?? '') } }} />
        {(err?.trim() || b.help) && <span className="field-help">{err?.trim() || b.help}</span>}
      </div>
    )
  }
  return <Field label={b.l} type={isEmail(b.l) ? 'email' : undefined} required={!!b.req} multiline={b.k === 'area'} prefix={b.prefix} help={b.help} error={err} maxLength={b.count ?? (b.k === 'area' ? 1000 : undefined)} count={!!b.count}
    placeholder={isSearch(b.l) ? b.v : undefined} value={v} onChange={(x) => c.setVal(b.l, x)} icon={isSearch(b.l) ? <MagnifyingGlassIcon /> : undefined} />
}

/** Leading spaces in a frame's table mark a row that sits under the one above. */
const indent = (x: string) => (x.startsWith('  ') ? { paddingLeft: 'var(--inset-lg)' } : undefined)
const cell = (x: Cell): ReactNode => typeof x === 'string' ? <span className={cx('num pre', /^\d{2}\/\d{2}\/\d{4}$|^₦[\d,.]+$/.test(x) && 'nowrap')} style={indent(x)}>{x.trim()}</span> : Array.isArray(x) ? <span className="stack"><span className="label num">{x[0]}</span>{x[1] && <span className="small c2 num">{x[1]}</span>}</span> : <Badge tone={toneOf(x.b)}>{x.b}</Badge>
export const match = (hay: string, fs: string[]) => { const h = hay.toLowerCase(); return fs.every((f) => h.includes(f.toLowerCase())) }
const NoMatch = () => { const c = useB(); return <div className="card"><Empty icon={<MagnifyingGlassIcon />} title="Nothing matches" action={<Btn v="secondary" onClick={c.clear}>Clear filters</Btn>}>Try another search term, or clear the filters.</Empty></div> }

/** Lists longer than this get page buttons under them. */
const PAGE = 12
function PTable({ b }: { b: Extract<Block, { k: 'table' }> }) {
  const c = useB()
  const rows = b.rows.filter((r) => match(r.map(allText).join(' '), c.filters))
  const total = b.cols.reduce((n, x) => n + x.w, 0)
  const pg = usePages(rows, PAGE, `${c.filters.join('|')}|${b.rows.length}`)
  if (!rows.length) return <NoMatch />
  return (
    <div className="table-card">
      <table className="table portal-table">
        <colgroup>{b.cols.map((x, i) => <col key={i} style={{ width: `${(100 * x.w) / total}%` }} />)}</colgroup>
        <thead><tr>{b.cols.map((x, i) => <th key={i} className={x.r ? 'r' : undefined}>{x.l}</th>)}</tr></thead>
        <tbody>{pg.shown.map((r, i) => {
          const key = rowKeys(r).find(c.can)
          const go = key ? () => c.act(key) : undefined
          return <tr key={i} className={go ? 'click' : undefined} tabIndex={go ? 0 : undefined} onClick={go} onKeyDown={go ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } } : undefined}>
            {r.map((x, j) => <td key={j} className={b.cols[j]?.r ? 'r' : undefined}>{cell(x)}</td>)}
          </tr>
        })}</tbody>
      </table>
      {rows.length > PAGE && <TableFoot left={`Showing ${pg.range} of ${rows.length.toLocaleString('en-NG')}`} {...pg.foot} />}
    </div>
  )
}

function PList({ b }: { b: Extract<Block, { k: 'list' }> }) {
  const c = useB()
  const mobile = useIsMobile()
  const rows = b.rows.filter((r) => match(`${r.t} ${r.s ?? ''} ${r.badge?.[1] ?? ''}`, c.filters))
  const pg = usePages(rows, PAGE, `${c.filters.join('|')}|${b.rows.length}`)
  if (!rows.length) return <NoMatch />
  return (
    <div className={cx('list card flush', b.long && 'long')}>
      {pg.shown.map((r, i) => {
        const key = [r.t, norm(r.t)].find(c.can)
        const name = r.t.split(' · ')
        const k = key ?? name.find(c.can)
        const pill = r.badge && <Badge tone={toneOf(r.badge[1]) ?? (r.badge[0] === 'neutral' ? undefined : r.badge[0])}>{r.badge[1]}</Badge>
        // On a phone a long status would squeeze the name, so it goes under it.
        const under = !!pill && mobile && r.badge![1].length > 12
        return <Row key={r.t + i} title={<Pre>{c.menu ? menuName(r.t) : r.t}</Pre>} sub={under ? <span className="stack gxs portal-under">{r.s && <span className="num clamp2">{r.s}</span>}<span>{pill}</span></span> : r.s && <span className="num">{r.s}</span>} leadPlain lead={r.icon ? <Ico n={r.icon} /> : undefined}
          className={/^sign out$/i.test(r.t) ? 'danger' : undefined}
          end={under ? undefined : pill ? pill : r.end ? <span className="num">{r.end}</span> : undefined} onClick={k ? () => c.act(k) : undefined} />
      })}
      {rows.length > PAGE && <TableFoot left={`Showing ${pg.range} of ${rows.length.toLocaleString('en-NG')}`} {...pg.foot} />}
    </div>
  )
}

function PSteps({ b }: { b: Extract<Block, { k: 'steps' }> }) {
  const c = useB()
  return (
    <ol className="pay-steps portal-steps" aria-label="Steps">
      {b.items.map((st, i) => {
        const go = c.can(st.t)
        return (
          <li key={st.t} className={cx('pay-step', st.st)} aria-current={st.st === 'now' ? 'step' : undefined}>
            <span className="pay-step-top"><span className="pay-dot">{st.st === 'done' ? <CheckIcon weight="bold" /> : <span className="num">{i + 1}</span>}</span>{i < b.items.length - 1 && <span className="pay-line" />}</span>
            {go ? <button type="button" className="link portal-step-link" onClick={() => c.act(st.t)}>{st.t}</button> : <span className="label">{st.t}</span>}
            {st.s && <span className="small c2 num">{st.s}</span>}
          </li>
        )
      })}
    </ol>
  )
}

const TONES = { success: 'success', error: 'error', warning: 'warning', info: 'info' } as const

function One({ b }: { b: Block }) {
  const c = useB()
  switch (b.k) {
    case 'small': return <p className="small c2 num pre">{b.x}</p>
    case 'label': return <h2 className="label c2 num">{b.x}</h2>
    case 'strong': return <p className="label num pre">{b.x}</p>
    case 'h1': return <h1 className="h2 num">{b.x}</h1>
    case 'h3': return <h2 className="h4 num">{b.x}</h2>
    case 'body': return <p className="body num pre">{b.x}</p>
    case 'body2': return <p className="body c2 num pre">{b.x}</p>
    case 'link': return c.can(b.x) ? <button type="button" className="link" style={{ alignSelf: 'flex-start' }} onClick={() => c.act(b.x)}>{b.x}</button> : <p className="body c2">{b.x}</p>
    case 'kpis': return <div className="kpi-grid portal-kpis">{b.items.map((k) => <Kpi key={k.l} label={k.l} value={<span className="num">{k.v}</span>} meta={k.m} icon={<Ico n={k.icon} />} />)}</div>
    case 'list': return <PList b={b} />
    case 'table': return <PTable b={b} />
    case 'details': return <Details variant="stacked-boxed" rows={b.rows.map(([k, v]) => [k, b.pay?.row === k ? <AccountToPay id={b.pay.id} note={b.pay.note} /> : /^(waiting|active|suspended|approved|published)$/i.test(v) ? <Badge tone={toneOf(v)}>{v}</Badge> : <Pre>{v}</Pre>])} />
    case 'amounts': return <div className="card pad-md"><Details rows={b.rows.map(([k, v, t]) => t ? [k, <b className="num">{v}</b>, 'total'] : [k, <span className="num">{v}</span>])} /></div>
    case 'steps': return <PSteps b={b} />
    case 'tabs': return <Tabs value={b.on} onChange={(v) => c.pick('=tab', v)} tabs={b.items.map((x) => ({ value: x, label: <span className="num">{x}</span> }))} />
    case 'field': case 'area': case 'select': return <PField b={b} />
    case 'tick': return <Check checked={c.ticks[b.l] ?? false} onChange={(v) => c.setTick(b.l, v)} sub={b.s || undefined}>{b.l}</Check>
    case 'radio': return <RadioCards name={b.items.join()} value={c.vals[b.items.join()] ?? b.on ?? undefined} onChange={(v) => c.setVal(b.items.join(), v)} options={b.items.map((x) => ({ value: x, label: x }))} />
    case 'checks': return (
      <div className="list card flush">{b.items.map((x) => (
        <div key={x.t} className="lrow"><span className={cx('portal-check', x.ok ? 'ok' : 'bad')}>{x.ok ? <CheckCircleIcon weight="fill" /> : <WarningCircleIcon weight="fill" />}</span>
          <span className="t"><span className="n num">{x.t}{!x.ok && <span className="sr-only"> (needs attention)</span>}</span>{x.s && <span className="s num">{x.s}</span>}</span></div>
      ))}</div>
    )
    case 'alert': return <Alert tone={b.tone} title={b.title}><span className="num pre">{b.x}</span></Alert>
    case 'badge': return <Badge tone={b.tone === 'neutral' ? undefined : b.tone} icon={b.icon ? <Ico n={b.icon} /> : undefined}>{b.l}</Badge>
    case 'buttons': return <Buttons items={b.items} />
    case 'hero': return <Hero tone={TONES[b.tone as keyof typeof TONES] ?? 'neutral'} icon={<Ico n={b.icon} weight={b.tone === 'success' || b.tone === 'error' ? 'fill' : 'regular'} />} title={<span className="num">{b.t}</span>}>{b.x && <span className="num pre">{b.x}</span>}</Hero>
    case 'state': return <div className="card"><Empty icon={<Ico n={b.icon} />} title={b.t} action={b.l ? <Btn v="secondary" onClick={() => c.act(b.l!)}>{b.l}</Btn> : undefined}><span className="num">{b.x}</span></Empty></div>
    case 'cols': return <div className="portal-cols" style={{ gridTemplateColumns: b.cols.map((x) => `minmax(0, ${x.w}fr)`).join(' ') }}>{b.cols.map((x, i) => <div key={i} className="stack gxl"><Blocks body={x.body} /></div>)}</div>
    case 'frow': return <div className={cx('form-grid', b.items.length > 2 && 'four')}>{b.items.map((x, i) => <One key={i} b={x} />)}</div>
    case 'card': return <div className="card stack gmd portal-paper"><Blocks body={b.body} /></div>
    case 'sec': case 'heading': case 'jobhead': return <div className="stack gsm"><Blocks body={b.body} flat /></div>
    case 'main': case 'col': return <div className="stack gxl"><Blocks body={b.body} /></div>
    case 'applycard': return <div className="card stack glg"><Blocks body={b.body} /></div>
    case 'tags': return <div className="row gxs wrap-row">{b.items.map((x, i) => <One key={i} b={x} />)}</div>
    case 'file': return <div className="file-row"><Ico n={b.icon} /><span className="grow stack" style={{ minWidth: 0 }}><span className="body ellipsis">{b.t}</span><span className="small c2 num">{b.s}</span></span></div>
    case 'upload': return <Upload label="" hint={b.hint} file={c.vals.upload || undefined} onFile={(f) => c.setVal('upload', f ?? '')} />
    case 'verify': return <div className="row gmd card subtle"><Qr /><p className="small c2 grow">{b.x}</p></div>
    case 'qr': return <Qr />
    case 'skel': return <Skeleton lines={2} />
    case 'icon': return <Ico n={b.icon} />
    case 'qrcard': {
      const t = b.res === 'verified' ? 'success' : b.res === 'withdrawn' ? 'warning' : 'error'
      return (
        <div className="card stack glg portal-verified">
          <Hero tone={t} icon={<Ico n={b.icon} />} title={b.t}>{b.x}</Hero>
          <Details rows={b.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
          <p className="small c3 num" style={{ textAlign: 'center' }}>{b.foot}</p>
        </div>
      )
    }
  }
}
/** A drawn QR pattern (decoration: it isn't a real code). */
export function Qr({ size = 72 }: { size?: number }) {
  const n = 21, cells: string[] = []
  const eye = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => { const i = x - a, j = y - b; return i >= 0 && j >= 0 && i < 7 && j < 7 })
  const eyeOn = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => { const i = x - a, j = y - b; return i >= 0 && j >= 0 && i < 7 && j < 7 && (i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)) })
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (eye(x, y) ? eyeOn(x, y) : (x * 7 + y * 13 + x * y) % 5 < 2) cells.push(`M${x} ${y}h1v1h-1z`)
  return <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} role="img" aria-label="QR code" className="portal-qr"><path d={cells.join('')} /></svg>
}

/** A run of blocks. A grey label keeps close to what it introduces; everything else sits a section gap apart. */
export function Blocks({ body, flat }: { body: Block[]; flat?: boolean }) {
  if (flat) return <>{body.map((b, i) => <One key={i} b={b} />)}</>
  const out: ReactNode[] = []
  const form = (b: Block) => b.k === 'field' || b.k === 'select' || b.k === 'area' || b.k === 'frow' || b.k === 'tick' || b.k === 'radio'
  for (let i = 0; i < body.length; i++) {
    const b = body[i]
    if (b.k === 'label' || b.k === 'strong' || b.k === 'h3') {
      const g: Block[] = [b]
      const n = body[i + 1]
      if (n && form(n)) while (body[i + 1] && form(body[i + 1])) g.push(body[++i])
      else if (n && n.k !== 'label') g.push(body[++i])
      const isForm = g.length > 1 && form(g[1])
      out.push(isForm
        ? <section key={i} className="stack glg"><One b={g[0]} /><FormGrid items={g.slice(1)} /></section>
        : <section key={i} className="stack gsm">{g.map((x, j) => <One key={j} b={x} />)}</section>)
    } else if (form(b)) {
      const g: Block[] = [b]
      while (body[i + 1] && form(body[i + 1])) g.push(body[++i])
      out.push(<FormGrid key={i} items={g} />)
    } else out.push(<One key={i} b={b} />)
  }
  return <>{out}</>
}
/** Fields: one under the other on the phone, two to a row on the computer; an odd one out, text areas and files take the full width. */
function FormGrid({ items }: { items: Block[] }) {
  const flat = items.flatMap((b) => (b.k === 'frow' ? b.items : [b]))
  const wide = (b: Block) => b.k === 'area' || b.k === 'tick' || b.k === 'radio' || (b.k === 'field' && (b.as === 'file' || isFile(b.l, b.v)))
  if (items.length === 1 && items[0].k === 'frow' && items[0].items.length > 2) return <div className="portal-form four" data-nodirty>{flat.map((b, i) => <One key={i} b={b} />)}</div>
  const cells: ReactNode[] = []
  let run = 0
  flat.forEach((b, i) => {
    if (wide(b)) { run = 0; cells.push(<div key={i} className="full"><One b={b} /></div>); return }
    const next = flat[i + 1]
    const alone = run % 2 === 0 && (!next || wide(next))
    run++
    cells.push(<div key={i} className={alone ? 'full' : undefined}><One b={b} /></div>)
  })
  return <div className="portal-form">{cells}</div>
}
export { cellText }
