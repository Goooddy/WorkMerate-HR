// Pieces shared by the HR manager screens: tab bars with counts, "Show with a reason", simple tables and cards.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CaretLeftIcon, CaretRightIcon, CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { Avatar, Badge, Btn, Details, Field, Select, Sheet, Tabs, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'

export const countPill = (n: number | string) => <span className="count-pill num">{n}</span>

/** Page tabs that live in the address (?tab=). On the phone they become a "Showing" dropdown (H2 · 01, H2 · 02 phone). */
export function RouteTabs<T extends string>({ value, base, tabs, param = 'tab' }: { value: T; base: string; tabs: { value: T; label: string; count?: number | string }[]; param?: string }) {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const go = (v: T) => nav(v === tabs[0].value ? base : `${base}?${param}=${v}`, { replace: true })
  if (mobile) {
    return <Select label="Showing" value={value} onChange={(v) => go(v as T)} options={tabs.map((t) => ({ value: t.value, label: t.count !== undefined ? `${t.label} (${t.count})` : t.label }))} />
  }
  return <Tabs value={value} onChange={go} tabs={tabs.map((t) => ({ value: t.value, label: t.count !== undefined ? <span className="row gsm">{t.label}{countPill(t.count)}</span> : t.label }))} />
}

/** A person cell: avatar, name and a grey line under it. */
export function Who({ initials, name, sub }: { initials: string; name: ReactNode; sub?: ReactNode }) {
  return (
    <div className="row gsm" style={{ minWidth: 0 }}>
      <Avatar initials={initials} size="sm" />
      <div className="stack" style={{ minWidth: 0 }}><span className="label ellipsis">{name}</span>{sub && <span className="small c2 ellipsis">{sub}</span>}</div>
    </div>
  )
}

/** A white card with a heading, an optional link at the right and detail rows. */
export function InfoCard({ title, rows, end, note, children, className }: { title: ReactNode; rows?: [ReactNode, ReactNode][]; end?: ReactNode; note?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className={cx('card pad-xl stack gmd', className)}>
      <div className="stack g2xs"><div className="row gsm"><h2 className="h3 grow">{title}</h2>{end}</div>{note && <p className="small c2">{note}</p>}</div>
      {rows && <Details className="hr-kv" rows={rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />}
      {children}
    </section>
  )
}

/** Tick or warning rows (Record complete?, payroll checks). */
export function TickList({ items }: { items: [boolean, ReactNode][] }) {
  return (
    <ul className="tick-list" role="list">
      {items.map(([ok, t], i) => (
        <li key={i} className={cx('row gsm', ok ? 'ok' : 'warn')}>
          {ok ? <CheckCircleIcon weight="fill" aria-label="Done" /> : <WarningCircleIcon weight="fill" aria-label="Requires review" />}
          <span className="body num">{t}</span>
        </li>
      ))}
    </ul>
  )
}

const REASONS = [
  { value: 'payroll', label: 'Checking a payroll query' },
  { value: 'letter', label: 'Preparing a letter' },
  { value: 'audit', label: 'Audit or compliance check' },
  { value: 'request', label: 'Requested by the staff member' },
]

/** "₦•••,••• · Show": every Show is logged with a reason, and the value hides again after 60 seconds (H2 · 10). */
export function ShowValue({ masked, value, what }: { masked: string; value: string; what: string }) {
  const { toast } = useApp()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [shown, setShown] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = () => {
    setOpen(false); setShown(true)
    toast(`Logged: you viewed ${what}. It hides again in 60 seconds.`)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShown(false), 60000)
  }
  return (
    <>
      {shown ? <span className="num">{value}</span> : <span className="num">{masked} · <button className="link" onClick={() => setOpen(true)}>Show</button></span>}
      {open && (
        <Sheet title={`Show ${what}?`} onClose={() => setOpen(false)}>
          <p className="body c2">Every Show is logged with your reason, and the value hides again after 60 seconds.</p>
          <Select label="Reason" required value={reason} onChange={setReason} options={REASONS} />
          <div className="stack gsm">
            <Btn block disabled={!reason} onClick={show}>Show</Btn>
            <Btn block v="tertiary" onClick={() => setOpen(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </>
  )
}

/** A reason sheet: Reject, Return, Decline, Withdraw (H2 · 22, H3 · 09, S2 · 11). */
export function ReasonSheet({ title, text, label = 'Reason', value = '', button, danger, onClose, onDone, children }: {
  title: string; text: ReactNode; label?: string; value?: string; button: string; danger?: boolean; onClose: () => void; onDone: (t: string) => void; children?: ReactNode
}) {
  const [t, setT] = useState(value)
  const [tried, setTried] = useState(false)
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="body c2">{text}</p>
      {children}
      <Field label={label} multiline required value={t} onChange={setT} maxLength={500} count error={tried && !t.trim() ? 'Enter a reason.' : undefined} />
      <div className="stack gsm">
        <Btn block v={danger ? 'danger' : 'primary'} onClick={() => { setTried(true); if (t.trim()) onDone(t.trim()) }}>{button}</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/** Status pill with words (never colour alone). */
export const Pill = ({ tone, children }: { tone?: string; children: ReactNode }) => <Badge tone={tone}>{children}</Badge>

/** Table footer: "Showing 1–11 of 214 · Page 1 of 20" with page buttons. */
export function TableFoot({ left, page = 'Page 1 of 1', onPage, onBack }: { left: ReactNode; page?: string; onPage?: () => void; onBack?: () => void }) {
  return (
    <div className="table-foot row gsm">
      <span className="small c2 grow num">{left}</span>
      <Btn v="secondary" size="sm" disabled={!onBack} onClick={onBack} aria-label="Previous page" icon={<CaretLeftIcon />} />
      <span className="small c2 num">{page}</span>
      <Btn v="secondary" size="sm" disabled={!onPage} onClick={onPage} aria-label="Next page" icon={<CaretRightIcon />} />
    </div>
  )
}

/** One page of a long list, and the footer that moves through it. `n` rows a page; `reset` returns to page 1 when it changes. */
export function usePages<T>(rows: T[], n: number, reset = '') {
  const [at, setAt] = useState({ page: 0, reset })
  const pages = Math.max(1, Math.ceil(rows.length / n))
  const page = at.reset === reset ? Math.min(at.page, pages - 1) : 0
  const go = (p: number) => setAt({ page: p, reset })
  const from = page * n
  return {
    shown: rows.slice(from, from + n), page,
    range: rows.length ? `${from + 1}–${Math.min(from + n, rows.length)}` : '0',
    foot: { page: `Page ${page + 1} of ${pages}`, onPage: page < pages - 1 ? () => go(page + 1) : undefined, onBack: page > 0 ? () => go(page - 1) : undefined },
  }
}
