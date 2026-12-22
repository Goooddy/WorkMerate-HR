import Image from 'next/image'
import { Landmark } from 'lucide-react'
import { deadlines, leave, pipeline, type Cell, type Fact, type Row, type Stat, type TableData, type Tone } from '@/content/demo-data'
import { Logo, cx } from './ui'

/** Pictures of the app, built in HTML. Each one is a single image to a screen reader, and nothing inside can be clicked. */

const badgeTone: Record<Tone, string> = { ok: 'bg-ok-bg text-ok', warn: 'bg-warn-bg text-warn', bad: 'bg-bad-bg text-bad', neutral: 'bg-neutral-bg text-muted' }
const iconTone = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad' }

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={cx('t-small inline-block shrink-0 rounded-full px-2 py-0.5 font-medium whitespace-nowrap', badgeTone[tone])}>{children}</span>
}
export function Marker({ n, className, style }: { n: number; className?: string; style?: React.CSSProperties }) {
  return <span className={cx('flex size-[22px] shrink-0 items-center justify-center rounded-full bg-ink text-xs text-white', className)} style={style}>{n}</span>
}

const frame = 'overflow-hidden rounded-xl border border-line bg-app-bg text-left shadow-shot'
function Bar({ title }: { title: string }) {
  return (
    <div className="flex h-11 items-center gap-3 border-b border-line bg-white px-5">
      <Logo kind="compact" alt="" className="h-[18px] w-auto" />
      <span className="text-[13px] font-semibold sm:text-sm">{title}</span>
    </div>
  )
}

export function ProductShot({ bar, label, title, sub, className, children }: { bar: string; label: string; title: string; sub: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="img" aria-label={label} className={cx(frame, className)}>
      <div aria-hidden>
        <Bar title={bar} />
        <div className="grid gap-3 px-5 py-6 lg:max-xl:[zoom:0.85]">
          <div className="-mt-0.5">
            <p className="text-base leading-6 font-semibold sm:text-lg">{title}</p>
            <p className="t-small text-muted">{sub}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

/** A real screen grab in the same frame, from 640 px up. Below that, `phone` shows instead, because the grab is too small to read. */
export function ScreenGrab({ bar, file, width, height, alt, phone, children }: { bar: string; file: string; width: number; height: number; alt: string; phone: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
      <div className={cx(frame, 'max-sm:hidden')}>
        <div aria-hidden><Bar title={bar} /></div>
        <div className="relative">
          <Image src={`/shots/${file}`} width={width} height={height} alt={alt} loading="lazy" unoptimized className="h-auto w-full" />
          {children}
        </div>
      </div>
      <div className="sm:hidden">{phone}</div>
    </>
  )
}

const card = 'overflow-hidden rounded-lg border border-line bg-white'
export const Label = ({ children }: { children: React.ReactNode }) => <p className="-mb-1 text-[13px] leading-[18px] font-medium text-muted">{children}</p>

export function Rows({ rows }: { rows: Row[] }) {
  return (
    <div className={cx(card, 'divide-y divide-line')}>
      {rows.map(r => (
        <div key={r.title} className="flex items-center gap-3 px-4 py-3">
          <r.icon size={20} className={cx('shrink-0', r.iconTone && iconTone[r.iconTone])} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-[18px] font-semibold break-words sm:text-sm sm:leading-5">{r.title}</p>
            <p className="t-small break-words text-muted">{r.detail}</p>
          </div>
          <StatusBadge tone={r.tone}>{r.badge}</StatusBadge>
          {r.marker && <Marker n={r.marker} />}
        </div>
      ))}
    </div>
  )
}
export function Groups({ groups }: { groups: { label: string; rows: Row[] }[] }) {
  return groups.map(g => <div key={g.label} className="grid gap-3"><Label>{g.label}</Label><Rows rows={g.rows} /></div>)
}
export function Facts({ facts, narrow }: { facts: Fact[]; narrow?: boolean }) {
  return (
    <div className={cx(card, 'px-4 py-1')}>
      {facts.map(([k, v], i) => (
        <div key={k} className={cx('t-table grid gap-0 py-[9px]', narrow ? 'grid-cols-[92px_1fr] sm:grid-cols-[112px_1fr]' : 'grid-cols-[112px_1fr] sm:grid-cols-[152px_1fr]', i > 0 && 'border-t border-line')}>
          <span className="text-muted">{k}</span><span className="min-w-0 break-words">{v}</span>
        </div>
      ))}
    </div>
  )
}
export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <div className={cx('grid grid-cols-2 gap-3', stats.length > 2 && 'sm:grid-cols-3')}>
      {stats.map((s, i) => (
        <div key={s.label} className={cx(card, 'px-2.5 py-3.5 xl:px-3.5', i > 1 && 'max-sm:hidden')}>
          <p className="t-small text-muted">{s.label}</p>
          <p className="mt-1.5 text-[15px] leading-6 font-semibold whitespace-nowrap sm:text-base xl:text-lg">{s.value}</p>
          <p className="mt-1.5 text-[11px] leading-4 text-muted">{s.note}</p>
        </div>
      ))}
    </div>
  )
}

const cell = (c: Cell) => (typeof c === 'string' ? c : <StatusBadge tone={c.tone}>{c.badge}</StatusBadge>)
export function Table({ data }: { data: TableData }) {
  const { head, rows, widths, right = [], phone, journal } = data
  // On a phone, a journal's debit and credit columns become one Amount column.
  const small = (r: Cell[]) => [r[phone[0]], journal ? r[1] || r[2] : r[phone[1]]]
  const line = (cells: Cell[], key: number, header: boolean, onPhone: boolean) => (
    <div key={key} className={cx('t-table grid items-center gap-x-3 px-3.5', header ? 't-small bg-neutral-bg py-[9px] text-muted' : 'min-h-10 border-t border-line py-[9px]')} style={{ gridTemplateColumns: onPhone ? (journal ? '1fr auto' : '1fr 120px') : widths }}>
      {cells.map((c, i) => <span key={i} className={cx((onPhone ? journal && i === 1 : right.includes(i)) && 'text-right tabular-nums', 'min-w-0')}>{cell(c)}</span>)}
    </div>
  )
  return (
    <div className={card}>
      <div className="max-sm:hidden">{line(head, -1, true, false)}{rows.map((r, i) => line(r, i, false, false))}</div>
      <div className="sm:hidden">{line([head[phone[0]], journal ? 'Amount' : head[phone[1]]], -1, true, true)}{rows.map((r, i) => line(small(r), i, false, true))}</div>
    </div>
  )
}

export function Pipeline() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {pipeline.map((c, i) => (
        <div key={c.stage} className={cx('rounded-lg bg-neutral-bg p-2 pt-3', i > 1 && 'max-sm:hidden')}>
          <p className="t-table font-medium">{c.stage}</p>
          <div className="mt-2 grid gap-2">
            {c.people.map(([n, d]) => (
              <div key={n} className={cx(card, 'px-2.5 py-2.5')}>
                <p className="t-table font-medium">{n}</p><p className="text-[11px] leading-4 text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const barTone: Record<string, string> = { Annual: 'bg-green text-white', Taken: 'bg-neutral-bg text-muted', Waiting: 'bg-warn-bg text-warn' }
export function LeaveCalendar() {
  return (
    <>
      <div className={cx(card, 'divide-y divide-line')}>
        {leave.bars.map(b => {
          const end = b.to === 31
          return (
            <div key={b.name} className="t-small flex h-10 items-center pr-6 pl-3">
              <span className="w-[92px] shrink-0 sm:w-[118px]">{b.name}</span>
              <span className="relative h-6 flex-1">
                <span className={cx('absolute inset-y-0 min-w-14 truncate rounded px-1.5 leading-6 sm:px-2', barTone[b.label])} style={{ [end ? 'right' : 'left']: end ? 0 : `${((b.from - 1) / 31) * 100}%`, width: `${((b.to - b.from + 1) / 31) * 100}%` }}>{b.label}</span>
              </span>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] leading-4 text-muted">{leave.note}</p>
    </>
  )
}

/** December 2026 starts on a Tuesday. On a phone the same dates become a list. */
export function DeadlineCalendar() {
  const cells = Array.from({ length: 35 }, (_, i) => (i >= 1 && i <= 31 ? i : 0))
  return (
    <>
      <div className={cx(card, 'max-sm:hidden')}>
        <div className="t-small grid grid-cols-7 bg-neutral-bg text-muted">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <span key={d} className="px-2 py-[7px]">{d}</span>)}</div>
        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            const due = deadlines.find(x => x.day === d)
            return (
              <div key={i} className={cx('t-small min-h-[60px] border-t border-line px-2 pt-2 pb-1.5', i % 7 > 4 && 'bg-app-bg')}>
                {d || ''}{due && <div className="mt-0.5"><StatusBadge tone={due.tone}>{due.name}</StatusBadge></div>}
              </div>
            )
          })}
        </div>
      </div>
      <div className="sm:hidden">
        <Rows rows={deadlines.map(d => ({ icon: Landmark, title: `${d.name} · ${String(d.day).padStart(2, '0')}/12/2026`, detail: d.detail, badge: d.badge, tone: d.tone }))} />
      </div>
    </>
  )
}

const phones = {
  sm: { width: 242, screen: 516, edge: 7, radius: 34 },
  md: { width: 250, screen: 486, edge: 7, radius: 34 },
  lg: { width: 302, screen: 590, edge: 8, radius: 34 },
}
/** A phone that keeps real phone proportions: the screen is always at least 2.05 times as tall as it is wide. */
export function PhoneShot({ size, title, label, children, className }: { size: keyof typeof phones; title: string; label: string; children: React.ReactNode; className?: string }) {
  const p = phones[size]
  return (
    <div role="img" aria-label={label} className={cx('shrink-0 bg-ink text-left shadow-[0_16px_36px_-8px_rgba(31,41,10,0.3)]', className)} style={{ width: p.width, padding: p.edge, borderRadius: p.radius }}>
      <div aria-hidden className="flex flex-col overflow-hidden bg-app-bg" style={{ minHeight: p.screen, borderRadius: p.radius - p.edge }}>
        <div className="border-b border-line bg-white">
          <div className="relative flex h-[34px] items-center justify-between px-4 pt-0.5 text-[11px] font-semibold">
            9:41
            <span className="absolute top-2 left-1/2 h-4 w-[27%] -translate-x-1/2 rounded-full bg-ink" />
            <svg width="39" height="11" viewBox="0 0 39 11" fill="none">
              <path fill="#121212" d="M0 7h2.5v3H0zM4 5h2.5v5H4zM8 2.7h2.5V10H8zM12 .5h2.5V10H12z" />
              <rect x="19.5" y="1" width="16" height="8.6" rx="2.4" stroke="#121212" /><rect x="21" y="2.5" width="11.5" height="5.6" rx="1.2" fill="#121212" /><path fill="#121212" d="M36.8 3.8h1.2v3h-1.2z" />
            </svg>
          </div>
          <p className={cx('px-3.5 pt-2 pb-3 font-semibold', size === 'lg' ? 'text-base' : 'text-sm')}>{title}</p>
        </div>
        <div className="flex-1 p-3.5">{children}</div>
        <div className="mx-auto mb-2 h-1 w-[36%] rounded-full bg-ink" />
      </div>
    </div>
  )
}
