'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
import { parent } from '@/config'
import { modulesMenu, pricingMenu, resourcesMenu, servicesMenu, type MenuLink } from '@/content/parent-site'
import { ProductsPanel } from './ProductsMenu'
import { A, Logo, buttonClass, cx } from './ui'
import { useDismiss } from './useDismiss'

type Item = { label: string; href?: string; menu?: MenuLink[] | 'products' }
const items: Item[] = [
  { label: 'Agentic AI', href: parent('/agentic-ai') },
  { label: 'Products', menu: 'products' },
  { label: 'Services', menu: servicesMenu },
  { label: 'Modules', menu: modulesMenu },
  { label: 'Pricing', menu: pricingMenu },
  { label: 'Resources', menu: resourcesMenu },
  { label: 'About us', href: parent('/about') },
]

function LinkPanel({ links, onPick }: { links: MenuLink[]; onPick: () => void }) {
  return (
    <ul className="grid w-max min-w-[280px] rounded-2xl bg-white p-3 shadow-[0_16px_40px_-8px_rgba(31,41,10,0.24)]">
      {links.map(l => <li key={l.label}><A href={l.href} onClick={onPick} className="flex min-h-12 items-center justify-between gap-6 rounded-lg px-3 text-base font-semibold hover:text-green">{l.label}<ArrowRight aria-hidden size={18} className="shrink-0 text-green" /></A></li>)}
    </ul>
  )
}

/** The phone menu: a full-screen dark page, where Products, Services and the other groups open as a second page with a way back. */
function PhoneMenu({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null)
  const [page, setPage] = useState<Item>()
  const [last, setLast] = useState<string>()
  useEffect(() => {
    const dialog = box.current
    dialog?.showModal()
    const wide = window.matchMedia('(min-width: 1360px)')
    wide.addEventListener('change', onClose)
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before; wide.removeEventListener('change', onClose); dialog?.close() }
  }, [onClose])
  const row = 'flex min-h-12 items-center justify-center gap-4 rounded-sm px-3 text-lg leading-6 hover:text-lime focus-visible:outline-lime'
  return (
    <dialog ref={box} aria-label="Main site menu" onClose={onClose} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-ink text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/40 px-6 sm:px-10">
        <A href={parent('/')} onClick={onClose} className="rounded-sm focus-visible:outline-lime"><Logo kind="parent-light" alt="WorkMerate home" className="h-[19px] w-auto" /></A>
        <button type="button" aria-label="Close main site menu" onClick={onClose} className="flex size-14 items-center justify-center rounded-lg hover:bg-white/10 focus-visible:outline-lime"><X aria-hidden /></button>
      </div>
      {page && (
        <button key={page.label} type="button" autoFocus aria-label={`Back from ${page.label}`} onClick={() => { setLast(page.label); setPage(undefined) }} className="flex min-h-14 w-full items-center gap-2.5 bg-white px-6 text-lg font-semibold text-ink focus-visible:-outline-offset-4 sm:px-10">
          <ArrowLeft aria-hidden size={22} />{page.label}
        </button>
      )}
      {page?.menu === 'products' && <div className="border-t border-line bg-white px-6 pt-5 pb-3 text-ink sm:px-10"><ProductsPanel flat onPick={onClose} /></div>}
      <nav aria-label="Main site menu" className="mx-auto max-w-[480px] px-6 pt-4 pb-9">
        {page?.menu !== 'products' && (
          <ul className={cx('grid', page ? 'gap-6' : 'gap-[21px] pt-2')}>
            {page ? page.menu?.map(l => <li key={l.label}><A href={l.href} onClick={onClose} className={row}>{l.label}</A></li>) : items.map(i => (
              <li key={i.label}>{i.menu
                ? <button type="button" autoFocus={i.label === last} onClick={() => setPage(i)} className={cx(row, 'w-full')}>{i.label}<ArrowRight aria-hidden size={22} /></button>
                : <A href={i.href!} onClick={onClose} className={row}>{i.label}</A>}</li>
            ))}
          </ul>
        )}
        <div className="mt-8 grid gap-6">
          <A href={parent('/contact-us')} onClick={onClose} className="flex min-h-15 items-center justify-center rounded border border-green bg-green font-medium hover:bg-green-hover focus-visible:outline-lime">Request Demo</A>
          <A href={parent('/login')} onClick={onClose} className="flex min-h-15 items-center justify-center rounded border border-green font-medium hover:bg-white/10 focus-visible:outline-lime">Login</A>
        </div>
      </nav>
    </dialog>
  )
}

/** The parent site's own header with the two changes it needs: a Products menu, and Pricing as a menu. A model for the parent site, not part of the product pages. */
export function MainSiteHeader() {
  const [open, setOpen] = useState<string>()
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => setOpen(undefined), [])
  const closeMenu = useCallback(() => setMenu(false), [])
  const { box } = useDismiss<HTMLElement>(!!open, close)
  const panel = (i: Item) => (i.menu === 'products' ? <ProductsPanel onPick={close} /> : i.menu && <LinkPanel links={i.menu} onPick={close} />)
  const toggle = (label: string) => setOpen(open === label ? undefined : label)

  return (
    <header ref={box} className="relative z-20 border-b border-line bg-white" onKeyDown={e => {
      // Escape returns to the button of the menu that was open.
      if (e.key === 'Escape' && open) box.current?.querySelector<HTMLElement>('nav:not([hidden]) [aria-expanded="true"]')?.focus()
    }}>
      <div className="wrap flex h-20 items-center gap-4 lg:h-[92px]">
        <A href={parent('/')} className="mr-auto shrink-0 rounded-sm min-[1360px]:mr-2"><Logo kind="parent" alt="WorkMerate home" className="h-6 w-auto lg:h-[25px]" /></A>
        <nav aria-label="Main site" className="mr-auto hidden items-center min-[1360px]:flex">
          {items.map(i => i.menu ? (
            <div key={i.label} className="relative">
              <button type="button" aria-expanded={open === i.label} onClick={() => toggle(i.label)} className={cx('inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-[15px] font-medium whitespace-nowrap', open === i.label ? 'border-green text-green' : 'border-transparent hover:text-green')}>
                {i.label}<ChevronDown aria-hidden size={14} className={cx('transition-transform', open === i.label && 'rotate-180')} />
              </button>
              {open === i.label && <div className="absolute top-[calc(100%+12px)] left-0">{panel(i)}</div>}
            </div>
          ) : <A key={i.label} href={i.href!} className="rounded-sm px-3 py-2 text-[15px] font-medium whitespace-nowrap hover:text-green">{i.label}</A>)}
        </nav>
        <A href={parent('/login')} className="hidden rounded-sm px-3 py-2 text-[15px] font-medium hover:text-green min-[1360px]:block">Login</A>
        <A href={parent('/contact-us')} className={buttonClass('primary', 'header', 'whitespace-nowrap max-sm:hidden')}>Request Demo</A>
        <button type="button" aria-haspopup="dialog" aria-label="Open main site menu" onClick={() => setMenu(true)} className="-mr-4 flex size-14 shrink-0 items-center justify-center rounded-lg hover:bg-stone min-[1360px]:hidden"><Menu aria-hidden /></button>
      </div>
      {menu && <PhoneMenu onClose={closeMenu} />}
    </header>
  )
}
