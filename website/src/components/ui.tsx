import Link from 'next/link'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { HR, PRODUCT, isClosed, parent } from '@/config'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** Internal pages use the router. Everything else is a plain link in the same tab. In the demo, links outside the route show but open nothing. */
export function A({ href, children, ...rest }: React.ComponentProps<'a'> & { href: string }) {
  if (isClosed(href)) return <a role="link" aria-disabled="true" title="Not part of this demo" aria-label={rest['aria-label']} className={cx(rest.className, 'cursor-default')}>{children}</a>
  return href.startsWith('/') ? <Link href={href} {...rest}>{children}</Link> : <a href={href} {...rest}>{children}</a>
}

/* eslint-disable @next/next/no-img-element -- small static SVG files */
export function Logo({ kind = 'product', className, alt }: { kind?: 'product' | 'compact' | 'parent' | 'parent-light'; className?: string; alt?: string }) {
  const file = { product: ['workmerate-hr', 316, 30], compact: ['workmerate-hr-compact', 102, 30], parent: ['workmerate', 239, 28], 'parent-light': ['workmerate-light', 239, 28] }[kind]
  return <img src={`/logos/${file[0]}.svg`} width={file[1]} height={file[2]} alt={alt ?? (kind.startsWith('parent') ? 'WorkMerate' : PRODUCT)} className={className} />
}

const variants = {
  primary: 'bg-green text-white border-green hover:bg-green-hover hover:border-green-hover',
  secondary: 'bg-transparent text-green border-green hover:bg-green/8',
}
const sizes = {
  lg: 'px-6 lg:px-8 py-4 max-sm:w-full',
  card: 'px-5 py-3 w-full',
  header: 'px-4 lg:px-5 py-[10px] lg:py-3',
}
export function buttonClass(variant: keyof typeof variants = 'primary', size: keyof typeof sizes = 'lg', className?: string) {
  return cx('t-button inline-flex items-center justify-center rounded-lg border text-center transition-colors', variants[variant], sizes[size], className)
}
export function Button({ variant, size, className, ...rest }: React.ComponentProps<'a'> & { href: string; variant?: keyof typeof variants; size?: keyof typeof sizes }) {
  return <A className={buttonClass(variant, size, className)} {...rest} />
}

export function ArrowLink({ className, children, ...rest }: React.ComponentProps<'a'> & { href: string }) {
  return (
    <A className={cx('t-button group inline-flex items-center gap-2.5 rounded text-green hover:underline underline-offset-4', className)} {...rest}>
      {children}
      <ArrowRight aria-hidden size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </A>
  )
}

const tags = {
  Available: 'bg-ok-bg text-ok border-transparent',
  'Coming soon': 'border-dashed border-[#8f8c93] text-muted bg-white',
  'Growth plan and up': 'bg-lime-soft text-green-dark border-transparent',
  'Compliance plan': 'bg-lime-soft text-green-dark border-transparent',
  New: 'bg-green text-white border-transparent',
}
export type TagName = keyof typeof tags
export function Tag({ name, className }: { name: TagName; className?: string }) {
  return <span className={cx('t-small inline-flex w-fit items-center rounded-full border px-3 py-[3px] font-medium whitespace-nowrap', tags[name], className)}>{name}</span>
}

/** Decorative curved lines behind a section. The section clips them. */
export function LineArt({ tone = 'soft', offset = 0, className }: { tone?: 'soft' | 'bold'; offset?: number; className?: string }) {
  return (
    <img
      src={`/lines-${tone}.svg`} width={2640} height={1500} loading="lazy" alt="" aria-hidden
      className={cx('pointer-events-none absolute left-[calc(50%-1320px)] max-w-none select-none', className)}
      style={{ top: -300 + offset }}
    />
  )
}

const tones = { white: 'bg-white', cream: 'bg-cream', stone: 'bg-stone' }
export function Section({ tone = 'white', lines, linesOffset = 0, className, children, ...rest }: React.ComponentProps<'section'> & { tone?: keyof typeof tones; lines?: boolean; linesOffset?: number }) {
  return (
    <section className={cx('relative overflow-hidden', tones[tone])} {...rest}>
      {lines && <LineArt offset={linesOffset} />}
      <div className={cx('wrap pad-y relative', className)}>{children}</div>
    </section>
  )
}

export function SectionHeading({ title, body }: { title: string; body?: string }) {
  return (
    <div className="mb-6 text-center lg:mb-8">
      <h2 className="t-h2">{title}</h2>
      {body && <p className="t-xl mt-2 text-muted">{body}</p>}
    </div>
  )
}

export function IconTile({ icon: Icon, tone = 'green' }: { icon: LucideIcon; tone?: 'green' | 'lime' }) {
  return (
    <span className={cx('flex size-12 shrink-0 items-center justify-center rounded-lg', tone === 'green' ? 'bg-green text-white' : 'bg-lime text-green')}>
      <Icon aria-hidden size={24} strokeWidth={2} />
    </span>
  )
}

export function IconCard({ icon, tone, look = 'line', title, children, footer, body = 'muted' }: {
  icon: LucideIcon; tone?: 'green' | 'lime'; look?: 'line' | 'white' | 'stone'; title?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; body?: 'muted' | 'ink'
}) {
  return (
    <div className={cx('flex h-full flex-col rounded-2xl p-6', { line: 'border border-[#a5b08b] bg-white', white: 'bg-white', stone: 'bg-stone' }[look])}>
      <IconTile icon={icon} tone={tone} />
      <div className="mt-4 grid gap-2">
        {title}
        {children && <p className={cx('t-m', body === 'muted' && 'text-muted')}>{children}</p>}
      </div>
      {footer && <div className="mt-auto pt-4">{footer}</div>}
    </div>
  )
}

export type Step = { title: string; body?: string; href?: string }
/** Numbered steps. The numbers are decoration, so screen readers get an ordered list instead. */
export function Steps({ steps, className, lastFull }: { steps: Step[]; className: string; lastFull?: boolean }) {
  return (
    <ol className={cx('grid gap-x-4 gap-y-6', className)}>
      {steps.map((s, i) => {
        const inner = (
          <>
            <span aria-hidden className="t-h1 block border-b border-sage pb-2 text-sage transition-colors group-hover:border-green">{String(i + 1).padStart(2, '0')}</span>
            <span className="t-h5 mt-3 block group-hover:text-green">{s.title}</span>
            {s.body && <span className="t-m mt-2.5 block text-muted">{s.body}</span>}
          </>
        )
        return (
          <li key={s.title} className={cx(lastFull && i === steps.length - 1 && 'max-sm:col-span-2')}>
            {s.href ? <A href={s.href} className="group block h-full rounded-sm">{inner}</A> : inner}
          </li>
        )
      })}
    </ol>
  )
}

export function ClosingBand({ title, body, primary = { label: 'Book a demo', href: `${HR}/demo` }, secondary = { label: 'Talk to sales', href: parent('/contact-us') } }: {
  title: string; body: string; primary?: { label: string; href: string }; secondary?: { label: string; href: string } | null
}) {
  return (
    <section className="bg-white">
      <div className="wrap pad-y">
        <div className="rounded-3xl bg-lime px-6 py-8 text-center lg:px-16 lg:py-12">
          <h2 className="t-h1">{title}</h2>
          <p className="t-xl mx-auto mt-2 max-w-[770px]">{body}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:mt-8">
            <Button href={primary.href}>{primary.label}</Button>
            {secondary && <Button href={secondary.href} variant="secondary">{secondary.label}</Button>}
          </div>
        </div>
      </div>
    </section>
  )
}
