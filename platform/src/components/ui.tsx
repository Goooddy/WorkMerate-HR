import { useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import {
  CaretRightIcon, CaretLeftIcon, CheckIcon, CheckCircleIcon, InfoIcon, WarningIcon, WarningCircleIcon, XIcon,
  XCircleIcon, EyeIcon, EyeSlashIcon, CaretDownIcon, CalendarBlankIcon, UploadSimpleIcon, FileTextIcon,
} from '@phosphor-icons/react'
import { useApp } from '../store/app'
import { useIsMobile } from './useIsMobile'

const cx = (...a: unknown[]) => a.filter((x) => typeof x === "string" && x).join(' ')
export { cx }

/* ---------- Button ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  v?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'danger-outline'
  size?: 'sm' | 'md'
  block?: boolean
  to?: string
  icon?: ReactNode
  iconEnd?: ReactNode
  loading?: boolean
  /** router state passed along with `to` */
  state?: unknown
}
export function Btn({ v = 'primary', size = 'md', block, to, state, icon, iconEnd, loading, className, children, onClick, ...rest }: BtnProps) {
  const nav = useNavigate()
  const cls = cx('btn', v, size === 'sm' && 'sm', block && 'block', loading && 'loading', className)
  return (
    <button
      type="button"
      className={cls}
      onClick={(e) => { onClick?.(e); if (to && !e.defaultPrevented) nav(to, state ? { state } : undefined) }}
      {...rest}
    >
      {icon}{children}{iconEnd}
    </button>
  )
}

export function TextLink({ to, onClick, children, caret, className }: { to?: string; onClick?: () => void; children: ReactNode; caret?: boolean; className?: string }) {
  const inner = <>{children}{caret && <CaretRightIcon />}</>
  if (to) return <Link className={cx('link', className)} to={to} onClick={onClick}>{inner}</Link>
  return <button type="button" className={cx('link', className)} onClick={onClick}>{inner}</button>
}

/* ---------- Text field ---------- */
interface FieldProps {
  label: ReactNode
  value?: string
  onChange?: (v: string) => void
  placeholder?: string
  type?: string
  required?: boolean
  optional?: boolean
  help?: ReactNode
  error?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  icon?: ReactNode
  multiline?: boolean
  inputMode?: 'numeric' | 'decimal' | 'text' | 'email' | 'tel'
  maxLength?: number
  disabled?: boolean
  readOnly?: boolean
  className?: string
  autoComplete?: string
  count?: boolean
  id?: string
}
export function Field({ label, value, onChange, placeholder, type = 'text', required, optional, help, error, prefix, suffix, icon, multiline, inputMode, maxLength, disabled, readOnly, className, autoComplete, count, id }: FieldProps) {
  const auto = useId()
  const fid = id ?? auto
  const [show, setShow] = useState(false)
  const isPw = type === 'password'
  const props = {
    id: fid, value: value ?? '', placeholder, disabled, readOnly, maxLength, autoComplete, inputMode,
    'aria-invalid': !!error || undefined, 'aria-describedby': help || error ? fid + '-h' : undefined,
    onChange: (e: { target: { value: string } }) => onChange?.(e.target.value),
  }
  return (
    <div className={cx('field', error && 'error', disabled && 'disabled', className)}>
      <label className="field-label" htmlFor={fid}>
        {label}{required && <span className="req" aria-hidden>*</span>}{optional && <span className="opt"> (optional)</span>}
      </label>
      <div className="field-box">
        {icon}
        {prefix && <span className="prefix">{prefix}</span>}
        {multiline ? <textarea {...props} rows={4} /> : <input {...props} type={isPw && show ? 'text' : type} />}
        {suffix && <span className="suffix">{suffix}</span>}
        {isPw && (
          <button type="button" className="trail" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeSlashIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {(error || help || count) && (
        <div className="row gsm field-help" id={fid + '-h'}>
          <span className="grow">{error || help}</span>
          {count && maxLength && <span className="field-count num">{(value ?? '').length}/{maxLength}</span>}
        </div>
      )}
    </div>
  )
}

/* ---------- Select (sheet on phone, menu on computer) ---------- */
export interface Opt { value: string; label: string; sub?: string; icon?: ReactNode; disabled?: boolean }
/** Keeps a menu or calendar on screen: lines it up with the trigger's right edge when there's no room on the right,
 *  and opens it above the trigger when there's no room below. Returns the style for the popover. */
export function usePopPlace(open: boolean, anchor: React.RefObject<HTMLElement | null>, pop: React.RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState({ right: false, up: false, shift: 0 })
  useLayoutEffect(() => {
    if (!open) { setPlace({ right: false, up: false, shift: 0 }); return }
    const f = anchor.current?.getBoundingClientRect(), p = pop.current?.getBoundingClientRect()
    if (!f || !p) return
    const main = anchor.current?.closest('.d-main')?.getBoundingClientRect()
    const edgeR = Math.min(window.innerWidth, main?.right ?? Infinity) - 16
    const edgeL = Math.max(0, main?.left ?? 0) + 16
    const right = f.left + p.width > edgeR
    const leftIfRight = f.right - p.width
    const shift = right && leftIfRight < edgeL ? edgeL - leftIfRight : 0
    const up = f.bottom + p.height + 8 > window.innerHeight && f.top - p.height - 8 > 64
    setPlace({ right, up, shift })
  }, [open, anchor, pop])
  return {
    ...(place.up ? { bottom: '100%', marginBottom: 4 } : { top: '100%', marginTop: 4 }),
    ...(place.right ? { right: -place.shift } : { left: 0 }),
  } as React.CSSProperties
}

export function Select({ label, value, onChange, options, placeholder = 'Choose', required, help, error, className, title, display, search }: {
  /** a box that narrows a long list */ search?: boolean; display?: string; label: ReactNode; value?: string; onChange: (v: string) => void; options: Opt[]; placeholder?: string; required?: boolean; help?: ReactNode; error?: ReactNode; className?: string; title?: string
}) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [find, setFind] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const fid = useId()
  const cur = options.find((o) => o.value === value)
  const anchor = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null)
  const placeStyle = usePopPlace(open && !mobile, anchor, pop)
  useEffect(() => {
    if (!open || mobile) return
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [open, mobile])
  const shown = search && find.trim() ? options.filter((o) => `${typeof o.label === 'string' ? o.label : o.value} ${o.sub ?? ''}`.toLowerCase().includes(find.trim().toLowerCase())) : options
  const list = (
    <>
    {search && <div className="select-find"><Field label="Search" value={find} onChange={setFind} /></div>}
    <div role="listbox" aria-labelledby={fid}>
      {shown.map((o) => (
        <button key={o.value} type="button" role="option" aria-selected={o.value === value} disabled={o.disabled}
          className={cx('menu-item', o.value === value && 'on')}
          onClick={() => { onChange(o.value); setOpen(false); setFind('') }}>
          {o.icon}
          <span className="grow stack"><span>{o.label}</span>{o.sub && <span className="small c2">{o.sub}</span>}</span>
          {o.value === value && <CheckIcon className="check-mark" />}
        </button>
      ))}
      {!shown.length && <p className="small c2 select-find">Nothing matches.</p>}
    </div>
    </>
  )
  return (
    <div className={cx('field', error && 'error', className)} ref={box} style={{ position: 'relative' }}>
      <span className="field-label" id={fid}>{label}{required && <span className="req" aria-hidden>*</span>}</span>
      {/* The menu hangs off the box itself, not the help text under it */}
      <div className="select-anchor" ref={anchor}>
        <button type="button" className="field-box field-select" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={fid} onClick={() => setOpen(!open)}>
          <span className={cx('value ellipsis', !cur && 'placeholder')}>{cur ? (display ?? cur.label) : placeholder}</span>
          <CaretDownIcon />
        </button>
        {open && !mobile && <div ref={pop} className="popover select-pop" style={placeStyle}>{list}</div>}
      </div>
      {(error || help) && <span className="field-help">{error || help}</span>}
      {open && mobile && <Sheet title={title ?? (typeof label === 'string' ? label : 'Choose')} onClose={() => setOpen(false)}>{list}</Sheet>}
    </div>
  )
}

/* ---------- Filter chip (Figma "Filter chip", used in "Filter bar") ---------- */
export function FilterChip({ label, value, onChange, options, title }: { label: string; value: string; onChange: (v: string) => void; options: Opt[]; title?: string }) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const cur = options.find((o) => o.value === value)
  const isAll = !cur || cur.value === options[0]?.value
  const pop = useRef<HTMLDivElement>(null)
  const placeStyle = usePopPlace(open && !mobile, box, pop)
  useEffect(() => {
    if (!open || mobile) return
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [open, mobile])
  const list = (
    <div role="listbox" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={cx('menu-item', o.value === value && 'on')}
          onClick={() => { onChange(o.value); setOpen(false) }}>
          <span className="grow">{o.label}</span>{o.value === value && <CheckIcon className="check-mark" />}
        </button>
      ))}
    </div>
  )
  return (
    <div className="filter-chip-wrap" ref={box}>
      <button type="button" className={cx('filter-chip', !isAll && 'on')} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ellipsis">{isAll ? label : cur!.label}</span><CaretDownIcon />
      </button>
      {open && !mobile && <div ref={pop} className="popover select-pop" style={{ ...placeStyle, minWidth: 200 }}>{list}</div>}
      {open && mobile && <Sheet title={title ?? label} onClose={() => setOpen(false)}>{list}</Sheet>}
    </div>
  )
}

/* ---------- Date filter chip with a custom From/To range (RESERVATIONS #79) ---------- */
/** Value is a preset's value, or "custom:DD/MM/YYYY|DD/MM/YYYY". */
export function inDateFilter(date: string, value: string, presets: Record<string, (d: Date) => boolean> = {}) {
  if (!value || value === 'any') return true
  const d = parseDate(date.slice(0, 10))
  if (!d) return true
  if (value.startsWith('custom:')) {
    const [a, b] = value.slice(7).split('|').map((x) => parseDate(x))
    return (!a || d >= a) && (!b || d <= b)
  }
  return presets[value]?.(d) ?? true
}
export function DateFilterChip({ label = 'Date', value, onChange, options }: { label?: string; value: string; onChange: (v: string) => void; options: Opt[] }) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState(false)
  const box = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null)
  const placeStyle = usePopPlace(open && !mobile, box, pop)
  const isCustom = value.startsWith('custom:')
  const [cf, ct] = isCustom ? value.slice(7).split('|') : ['', '']
  const [from, setFrom] = useState(cf), [to, setTo] = useState(ct)
  const fd = parseDate(from), td = parseDate(to)
  const bad = !!fd && !!td && td < fd
  const cur = options.find((o) => o.value === value)
  const isAll = !isCustom && (!cur || cur.value === options[0]?.value)
  const short = (x: string) => x.slice(0, 5)
  const chip = isCustom ? `${cf.slice(6) === ct.slice(6) ? short(cf) : cf} – ${ct}` : isAll ? label : cur!.label
  useEffect(() => {
    if (!open || mobile) return
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open, mobile])
  const close = () => { setOpen(false); setCustom(false) }
  const startCustom = () => { setFrom(cf); setTo(ct); setCustom(true) }
  const list = (
    <div role="listbox" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={cx('menu-item', o.value === value && 'on')}
          onClick={() => { onChange(o.value); close() }}>
          <span className="grow">{o.label}</span>{o.value === value && <CheckIcon className="check-mark" />}
        </button>
      ))}
      <button type="button" role="option" aria-selected={isCustom} className={cx('menu-item', isCustom && 'on')} onClick={startCustom}>
        <CalendarBlankIcon /><span className="grow">{isCustom ? chip : 'Custom range…'}</span>{isCustom && <CheckIcon className="check-mark" />}
      </button>
    </div>
  )
  const range = (
    <div className="stack gmd range-pick">
      <div className={mobile ? 'stack gmd' : 'form-grid pair'}>
        <DateField label="From" value={from} onChange={setFrom} title="From" />
        <DateField label="To" value={to} onChange={setTo} title="To" error={bad ? 'Select a date on or after From.' : undefined} />
      </div>
      {/* Phone: full-width 48 px buttons, the main one first; computer: small buttons on the right */}
      <div className={mobile ? 'stack gsm' : 'row gsm'} style={mobile ? undefined : { justifyContent: 'flex-end' }}>
        {mobile && <Btn block disabled={!fd || !td || bad} onClick={() => { onChange(`custom:${from}|${to}`); close() }}>Apply</Btn>}
        <Btn v="secondary" block={mobile} size={mobile ? undefined : 'sm'} onClick={() => { onChange(options[0]?.value ?? 'any'); setFrom(''); setTo(''); close() }}>Clear</Btn>
        {!mobile && <Btn size="sm" disabled={!fd || !td || bad} onClick={() => { onChange(`custom:${from}|${to}`); close() }}>Apply</Btn>}
      </div>
    </div>
  )
  return (
    <div className="filter-chip-wrap" ref={box}>
      <button type="button" className={cx('filter-chip', !isAll && 'on')} aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        <span className="ellipsis num">{chip}</span><CaretDownIcon />
      </button>
      {open && !mobile && <div ref={pop} className={cx('popover select-pop', custom && 'range-pop')} style={{ ...placeStyle, minWidth: 220 }}>{custom ? range : list}</div>}
      {open && mobile && <Sheet title={custom ? 'Custom range' : label} onClose={close}>{custom ? range : list}</Sheet>}
    </div>
  )
}

/* ---------- Choice (radio cards) ---------- */
export function RadioCards({ value, onChange, options, name }: { value?: string; onChange: (v: string) => void; options: Opt[]; name: string }) {
  // Figma "Radio": a plain radio with a label and an optional line under it.
  return (
    <div className="stack gmd radio-list" role="radiogroup">
      {options.map((o) => (
        <label key={o.value} className={cx('check', o.disabled && 'disabled')}>
          <input type="radio" name={name} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          {o.icon && <span className="chip">{o.icon}</span>}
          <span className="t"><span className="body">{o.label}</span>{o.sub && <span className="small c2">{o.sub}</span>}</span>
        </label>
      ))}
    </div>
  )
}

export function Check({ checked, onChange, children, sub, type = 'checkbox', name }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; sub?: ReactNode; type?: 'checkbox' | 'radio'; name?: string }) {
  return (
    <label className="check">
      <input type={type} name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="t"><span className="body">{children}</span>{sub && <span className="small c2">{sub}</span>}</span>
    </label>
  )
}

export function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; sub?: ReactNode }) {
  const id = useId()
  return (
    <div className="row gmd toggle-row">
      <label htmlFor={id} className="stack g2xs grow"><span className="label">{label}</span>{sub && <span className="small c2">{sub}</span>}</label>
      <input id={id} type="checkbox" role="switch" className="toggle" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </div>
  )
}

/* ---------- Code input ---------- */
export function CodeInput({ value, onChange, error, length = 6 }: { value: string; onChange: (v: string) => void; error?: boolean; length?: number }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')
  return (
    <div className={cx('code-digits', error && 'error')}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el }} inputMode="numeric" maxLength={1} value={d} aria-label={`Digit ${i + 1}`}
          onChange={(e) => {
            const ch = e.target.value.replace(/\D/g, '').slice(-1)
            const arr = digits.slice(); arr[i] = ch
            onChange(arr.join('').slice(0, length))
            if (ch && i < length - 1) refs.current[i + 1]?.focus()
          }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus() }}
          onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length); if (t) { e.preventDefault(); onChange(t) } }}
        />
      ))}
    </div>
  )
}

/* ---------- Alert ---------- */
const ALERT_ICON = { info: InfoIcon, success: CheckCircleIcon, warning: WarningIcon, error: WarningCircleIcon, neutral: InfoIcon }
export function Alert({ tone = 'info', title, children, action, onClose, icon }: { tone?: keyof typeof ALERT_ICON; title?: ReactNode; children?: ReactNode; action?: ReactNode; onClose?: () => void; icon?: ReactNode }) {
  const I = ALERT_ICON[tone]
  return (
    <div className={cx('alert', tone)} role={tone === 'error' ? 'alert' : 'status'}>
      {icon ?? <I weight="regular" />}
      <div className="t body">
        {title && <span className="ttl">{title}</span>}
        {children && <span className={title ? 'c2' : undefined}>{children}</span>}
        {action && <span className="act">{action}</span>}
      </div>
      {onClose && <button className="close" aria-label="Dismiss" onClick={onClose}><XIcon size={16} /></button>}
    </div>
  )
}

export function Badge({ tone, children, icon, dot = true }: { tone?: string; children: ReactNode; icon?: ReactNode; dot?: boolean }) {
  return <span className={cx('badge', tone, !dot && 'nodot', icon && 'icon')}>{icon}{children}</span>
}

/* ---------- Lists ---------- */
export function Row({ title, sub, to, onClick, lead, leadPlain, end, chevron = true, className }: {
  title: ReactNode; sub?: ReactNode; to?: string; onClick?: () => void; lead?: ReactNode; leadPlain?: boolean; end?: ReactNode; chevron?: boolean; className?: string
}) {
  const inner = (
    <>
      {lead && <span className={cx('lead', leadPlain && 'plain')}>{lead}</span>}
      <span className="t"><span className="n">{title}</span>{sub && <span className="s">{sub}</span>}</span>
      {end && <span className="end">{end}</span>}
      {(to || onClick) && chevron && <CaretRightIcon className="chev" />}
    </>
  )
  if (to) return <Link to={to} className={cx('lrow', className)}>{inner}</Link>
  if (onClick) return <button type="button" onClick={onClick} className={cx('lrow', className)}>{inner}</button>
  return <div className={cx('lrow', className)}>{inner}</div>
}

export function Details({ rows, variant, className }: { rows: ([ReactNode, ReactNode] | [ReactNode, ReactNode, 'total'] | null | false)[]; variant?: 'stacked' | 'boxed' | 'card' | 'stacked-boxed' | 'auto'; className?: string }) {
  const v = variant === 'auto' ? 'boxed auto' : variant === 'stacked-boxed' ? 'stacked boxed' : variant === 'card' ? 'card-like' : variant
  return (
    <div className={cx('details', v, className)}>
      {rows.filter(Boolean).map((r, i) => {
        const [k, val, t] = r as [ReactNode, ReactNode, string?]
        return <div key={i} className={cx('drow', t === 'total' && 'total')}><span className="k">{k}</span><span className="v">{val}</span></div>
      })}
    </div>
  )
}

/* ---------- KPI tile ---------- */
export function Kpi({ label, value, meta, icon, link, to }: { label: string; value: ReactNode; meta?: ReactNode; icon: ReactNode; link?: string; to?: string }) {
  return (
    <div className="card kpi">
      <div className="top"><span className="lbl body num">{label}</span><span className="chip">{icon}</span></div>
      <span className="val">{value}</span>
      {meta && <span className="small c2 num">{meta}</span>}
      {link && to && <TextLink to={to} caret>{link}</TextLink>}
    </div>
  )
}

/* ---------- Hero (icon ring + title) ---------- */
const HERO_ICON = { success: CheckCircleIcon, error: XCircleIcon, warning: WarningIcon, info: InfoIcon }
export function Hero({ tone = 'success', icon, title, children }: { tone?: 'success' | 'error' | 'warning' | 'info' | 'brand' | 'neutral'; icon?: ReactNode; title: ReactNode; children?: ReactNode }) {
  const I = HERO_ICON[tone as keyof typeof HERO_ICON] ?? CheckCircleIcon
  return (
    <div className="hero">
      <span className={cx('ring', tone)}>{icon ?? <I />}</span>
      <h1 className="h2">{title}</h1>
      {children && <div className="body c2">{children}</div>}
    </div>
  )
}

export function Progress({ value, tone, label }: { value: number; tone?: string; label?: string }) {
  return <div className={cx('progress', tone)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}

export function Avatar({ initials, size }: { initials: string; size?: 'sm' | 'lg' | 'xl' }) {
  return <span className={cx('avatar', size)} aria-hidden>{initials}</span>
}

export function Empty({ icon, title, children, action }: { icon: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="ring neutral">{icon}</span>
      <p className="h4">{title}</p>
      {children && <p className="body c2">{children}</p>}
      {action && <div className="mt-sm">{action}</div>}
    </div>
  )
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: ReactNode }[] }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => <button key={t.value} role="tab" aria-selected={t.value === value} className={cx(t.value === value && 'on')} onClick={() => onChange(t.value)}>{t.label}</button>)}
    </div>
  )
}

export function Chips<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode }[] }) {
  return <div className="chips">{items.map((t) => <button key={t.value} aria-pressed={t.value === value} className={cx(t.value === value && 'on')} onClick={() => onChange(t.value)}>{t.label}</button>)}</div>
}

/* ---------- Sheet / dialog ---------- */
export function Sheet({ title, onClose, children, wide, footer }: { title?: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', k)
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => { document.removeEventListener('keydown', k); prev?.focus?.() }
  }, [onClose])
  // Rendered at the end of the page, so the dim layer covers everything, the top bar included.
  return createPortal(
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={cx('sheet', wide && 'wide')} role="dialog" aria-modal="true" tabIndex={-1} ref={ref}>
        <div className="handle" />
        {title && (
          <div className="sheet-title"><h2 className="h3">{title}</h2>
            <button className="icon-btn only-desktop" aria-label="Close" onClick={onClose}><XIcon /></button>
          </div>
        )}
        {children}
        {footer}
      </div>
    </div>,
    document.body,
  )
}

/* ---------- Toasts ---------- */
export function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="toast-area" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={cx('toast', t.tone === 'error' && 'error')}>
          {t.tone === 'error' ? <WarningCircleIcon /> : <CheckCircleIcon />}
          <span className="t body">{t.text}</span>
          {t.undo && <button onClick={() => { t.undo?.(); dismissToast(t.id) }}>Undo</button>}
          {t.action && <button onClick={() => { t.action?.onClick(); dismissToast(t.id) }}>{t.action.label}</button>}
          <button aria-label="Dismiss" onClick={() => dismissToast(t.id)} style={{ textDecoration: 'none', display: 'flex' }}><XIcon size={16} /></button>
        </div>
      ))}
    </div>
  )
}

/* ---------- Loading skeleton ---------- */
export function useLoading(ms = 600) {
  const [loading, setLoading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setLoading(false), ms); return () => clearTimeout(t) }, [ms])
  return loading
}
/** Loading state, shaped like the content (shared design S8 · 02, node 91:3409): KPI tiles, then a list or a table
 *  of rows (round avatar, two lines, a pill), shimmering. Shown for about 600 ms when a page first opens. */
export function Skeleton({ lines = 4, card = true, kind, kpis = 0 }: { lines?: number; card?: boolean; kind?: 'list' | 'table'; kpis?: number }) {
  const mobile = useIsMobile()
  const k = kind ?? 'list'
  const rows = Array.from({ length: Math.min(lines, 6) }).map((_, i) => (
    <div key={i} className={cx('skel-row', k === 'table' && !mobile && 'table')}>
      <span className="skel round" />
      <span className="skel-lines"><span className="skel" style={{ width: '70%' }} /><span className="skel sm" style={{ width: '40%' }} /></span>
      {k === 'table' && !mobile && <><span className="skel" /><span className="skel" /><span className="skel" /></>}
      <span className="skel pill" />
    </div>
  ))
  const tiles = kpis > 0 && (
    <div className="skel-kpis">{Array.from({ length: mobile ? Math.min(kpis, 2) : kpis }).map((_, i) => (
      <div key={i} className="card stack gsm"><span className="skel" style={{ width: '55%' }} /><span className="skel lg" style={{ width: '35%' }} /><span className="skel sm" style={{ width: '70%' }} /></div>
    ))}</div>
  )
  const list = <div className={cx(card ? 'card flush' : '', 'skel-list', k === 'table' && !mobile && 'with-head')}>{rows}</div>
  return <div className="stack glg" aria-busy="true" aria-label="Loading" role="status">{tiles}{list}</div>
}

/* ---------- Upload (fake) ---------- */
/** Opens the file chooser from a plain button. */
export function pickFile(onFile: (name: string) => void) {
  const i = document.createElement('input')
  i.type = 'file'
  i.onchange = () => { const f = i.files?.[0]; if (f) onFile(f.name) }
  i.click()
}
export function Upload({ label, hint, file, onFile, required }: { label: ReactNode; hint?: string; file?: string; onFile: (name: string | undefined, size?: number) => void; required?: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className="field">
      <span className="field-label">{label}{required && <span className="req" aria-hidden>*</span>}</span>
      {file ? (
        <div className="file-row">
          <FileTextIcon />
          <span className="grow ellipsis body">{file}</span>
          <button className="link" onClick={() => onFile(undefined)}>Remove</button>
        </div>
      ) : (
        <button type="button" className="upload" onClick={() => ref.current?.click()}>
          <UploadSimpleIcon />
          <span className="stack g2xs"><span className="label cb">Choose a file or take a photo</span>{hint && <span className="small c2">{hint}</span>}</span>
        </button>
      )}
      <input ref={ref} type="file" hidden onChange={(e) => onFile(e.target.files?.[0]?.name, e.target.files?.[0]?.size)} />
    </div>
  )
}

/* ---------- Date field + calendar ---------- */
import { HOLIDAYS, fmtDate, parseDate, sameDay } from '../data/dates'
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Calendar with quick jumps: tap the heading to pick a year, then a month. `counting` strikes out weekends and holidays (leave dates). */
export function Calendar({ value, onPick, range, min, max, booked = [], counting, startView }: { value?: Date; onPick: (d: Date) => void; range?: [Date | undefined, Date | undefined]; min?: Date; max?: Date; booked?: Date[]; counting?: boolean; startView?: 'days' | 'years' }) {
  const start = value ?? range?.[0] ?? (max && max < new Date(2026, 11, 4) ? max : new Date(2026, 11, 4))
  const [month, setMonth] = useState(new Date(start.getFullYear(), start.getMonth(), 1))
  const [view, setView] = useState<'days' | 'months' | 'years'>(startView ?? 'days')
  const [yearPage, setYearPage] = useState(start.getFullYear() - (start.getFullYear() % 12))
  const first = month.getDay()
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const today = new Date(2026, 11, 4)
  const cells: (Date | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  const [a, b] = range ?? []
  const y = month.getFullYear()
  const yearOk = (yr: number) => (!min || yr >= min.getFullYear()) && (!max || yr <= max.getFullYear())
  const monthOk = (mi: number) => (!min || new Date(y, mi + 1, 0) >= min) && (!max || new Date(y, mi, 1) <= max)
  const prev = () => view === 'days' ? setMonth(new Date(y, month.getMonth() - 1, 1)) : view === 'months' ? setMonth(new Date(y - 1, month.getMonth(), 1)) : setYearPage(yearPage - 12)
  const next = () => view === 'days' ? setMonth(new Date(y, month.getMonth() + 1, 1)) : view === 'months' ? setMonth(new Date(y + 1, month.getMonth(), 1)) : setYearPage(yearPage + 12)
  const unit = view === 'days' ? 'month' : view === 'months' ? 'year' : '12 years'
  const heading = view === 'days' ? month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : view === 'months' ? String(y) : `${yearPage} – ${yearPage + 11}`
  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="icon-btn" aria-label={`Previous ${unit}`} onClick={prev}><CaretLeftIcon /></button>
        <button type="button" className="cal-title h4" aria-expanded={view !== 'days'} aria-label={view === 'years' ? 'Back to days' : `Choose ${view === 'days' ? 'month and year' : 'year'}, ${heading}`}
          onClick={() => { if (view === 'days') { setYearPage(y - (y % 12)); setView('years') } else if (view === 'months') { setYearPage(y - (y % 12)); setView('years') } else setView('days') }}>
          {heading}<CaretDownIcon size={14} />
        </button>
        <button type="button" className="icon-btn" aria-label={`Next ${unit}`} onClick={next}><CaretRightIcon /></button>
      </div>
      {view === 'years' && (
        <div className="cal-pick">
          {Array.from({ length: 12 }, (_, i) => yearPage + i).map((yr) => (
            <button key={yr} type="button" disabled={!yearOk(yr) || undefined} className={cx(yr === y && 'sel', yr === today.getFullYear() && 'today')}
              onClick={() => { setMonth(new Date(yr, month.getMonth(), 1)); setView('months') }}>{yr}</button>
          ))}
        </div>
      )}
      {view === 'months' && (
        <div className="cal-pick">
          {MONTHS_SHORT.map((mn, mi) => (
            <button key={mn} type="button" disabled={!monthOk(mi) || undefined} className={cx(mi === month.getMonth() && 'sel')}
              onClick={() => { setMonth(new Date(y, mi, 1)); setView('days') }}>{mn}</button>
          ))}
        </div>
      )}
      {view === 'days' && (
        <>
          <div className="cal-grid">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="dow" aria-hidden>{d}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i} />
              const wk = counting && (d.getDay() === 0 || d.getDay() === 6)
              const hol = counting ? HOLIDAYS.find((h) => sameDay(h.date, d)) : undefined
              const sel = (value && sameDay(value, d)) || (a && sameDay(a, d)) || (b && sameDay(b, d))
              const inr = a && b && d > a && d < b
              return (
                <button key={i} type="button" disabled={(min && d < min) || (max && d > max) || undefined}
                  className={cx(sel && 'sel', inr && 'inrange', (wk || hol) && 'hol', sameDay(d, today) && 'today', booked.some((x) => sameDay(x, d)) && 'booked')}
                  title={hol ? hol.name : wk ? 'Weekend — not counted' : undefined}
                  aria-label={fmtDate(d) + (hol ? `, ${hol.name}` : wk ? ', weekend' : '')}
                  onClick={() => onPick(d)}>{d.getDate()}</button>
              )
            })}
          </div>
          {counting && <div className="cal-legend"><span>Struck-out days are weekends or public holidays and are not counted.</span></div>}
        </>
      )}
      {view !== 'days' && <span className="cal-legend">{view === 'years' ? 'Select a year, then a month.' : 'Select a month.'}</span>}
    </div>
  )
}

/** Masks typing into DD/MM/YYYY. */
function maskDate(v: string) {
  const d = v.replace(/[^\d]/g, '').slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

/** Date field: type the date (DD/MM/YYYY) or open the calendar. `dob` starts the calendar on the year list, for dates years back. */
export function DateField({ label, value, onChange, required, help, error, min, max, title, counting, dob }: { label: ReactNode; value?: string; onChange: (v: string) => void; required?: boolean; help?: ReactNode; error?: ReactNode; min?: Date; max?: Date; title?: string; counting?: boolean; dob?: boolean }) {
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(value ?? '')
  const box = useRef<HTMLDivElement>(null)
  const fid = useId()
  useEffect(() => { setText(value ?? '') }, [value])
  useEffect(() => {
    if (!open || mobile) return
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open, mobile])
  const parsed = parseDate(text)
  const typedBad = text.length === 10 && (!parsed || fmtDate(parsed) !== text)
  const onType = (v: string) => {
    const t = maskDate(v)
    setText(t)
    const d = parseDate(t)
    if (t.length === 10 && d && fmtDate(d) === t) onChange(t)
    else if (!t) onChange('')
  }
  const pop = useRef<HTMLDivElement>(null)
  const placeStyle = usePopPlace(open && !mobile, box, pop)
  const cal = <Calendar value={parseDate(value)} min={min} max={max} counting={counting} startView={dob && !value ? 'years' : 'days'} onPick={(d) => { onChange(fmtDate(d)); setText(fmtDate(d)); setOpen(false) }} />
  return (
    <div className={cx('field', (error || typedBad) && 'error')} ref={box} style={{ position: 'relative' }}>
      <label className="field-label" htmlFor={fid}>{label}{required && <span className="req" aria-hidden>*</span>}</label>
      <div className="field-box">
        <input id={fid} className="num" inputMode="numeric" placeholder="DD/MM/YYYY" value={text} onChange={(e) => onType(e.target.value)} aria-invalid={!!error || typedBad || undefined} />
        <button type="button" className="trail" aria-label="Open calendar" onClick={() => setOpen(!open)}><CalendarBlankIcon /></button>
      </div>
      {(error || help || typedBad) && <span className="field-help">{typedBad ? 'That date does not exist. Check the day, month and year.' : error || help}</span>}
      {open && !mobile && <div ref={pop} className="popover" style={{ ...placeStyle, width: 320, maxWidth: 'calc(100vw - 32px)', maxHeight: 'none', padding: 12 }}>{cal}</div>}
      {open && mobile && <Sheet title={title ?? (typeof label === 'string' ? label : 'Select a date')} onClose={() => setOpen(false)}>{cal}</Sheet>}
    </div>
  )
}

export function useScrollTop() { useLayoutEffect(() => { window.scrollTo(0, 0) }, []) }

/* ---------- Resend code countdown (S1 · 03, S2 · 03, E8 · 03) ---------- */
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
export function useCountdown(from: number) {
  const [left, setLeft] = useState(from)
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  return [left, () => setLeft(from)] as const
}
export function ResendCode({ seconds = 45, sentTo, label = 'Resend code', lead = 'Code not received?' }: { seconds?: number; sentTo: string; label?: string; lead?: string }) {
  const { toast } = useApp()
  const [left, restart] = useCountdown(seconds)
  return left > 0
    ? <span className="num" aria-live="polite">{lead} Resend in {mmss(left)}</span>
    : <span>{lead} <TextLink onClick={() => { toast({ text: `New code sent to ${sentTo}.`, tone: 'success' }); restart() }}>{label}</TextLink></span>
}
/** "Code expires in 4:52 · Send it again in 0:58" (E8 · 03) */
export function CodeTimers({ expires = 292, again = 58, sentTo }: { expires?: number; again?: number; sentTo: string }) {
  const { toast } = useApp()
  const [exp, restartExp] = useCountdown(expires)
  const [left, restart] = useCountdown(again)
  return (
    <span className="num" aria-live="polite">
      {exp > 0 ? `Code expires in ${mmss(exp)}` : 'Code expired'} · {left > 0 ? `Resend in ${mmss(left)}` : <TextLink onClick={() => { toast({ text: `New code sent to ${sentTo}.`, tone: 'success' }); restart(); restartExp() }}>Resend</TextLink>}
    </span>
  )
}
