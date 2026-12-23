'use client'
import { useCallback, useState } from 'react'
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react'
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

function LinkPanel({ links, onPick, flat }: { links: MenuLink[]; onPick: () => void; flat?: boolean }) {
  return (
    <ul className={cx('grid', flat ? 'pb-2 pl-3' : 'w-max min-w-[280px] rounded-2xl bg-white p-3 shadow-[0_16px_40px_-8px_rgba(31,41,10,0.24)]')}>
      {links.map(l => <li key={l.label}><A href={l.href} onClick={onPick} className="flex min-h-12 items-center justify-between gap-6 rounded-lg px-3 text-base font-semibold hover:text-green">{l.label}<ArrowRight aria-hidden size={18} className="shrink-0 text-green" /></A></li>)}
    </ul>
  )
}

/** The parent site's own header with the two changes it needs: a Products menu, and Pricing as a menu. A model for the parent site, not part of the product pages. */
export function MainSiteHeader() {
  const [open, setOpen] = useState<string>()
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => { setOpen(undefined); setMenu(false) }, [])
  const { box } = useDismiss<HTMLElement>(!!open || menu, close)
  const panel = (i: Item, flat: boolean) => (i.menu === 'products' ? <ProductsPanel flat={flat} onPick={close} /> : i.menu && <LinkPanel links={i.menu} flat={flat} onPick={close} />)
  const toggle = (label: string) => setOpen(open === label ? undefined : label)

  return (
    <header ref={box} className="relative z-20 border-b border-line bg-white" onKeyDown={e => {
      // Escape returns to the button of the menu that was open.
      if (e.key === 'Escape' && open) box.current?.querySelector<HTMLElement>('nav:not([hidden]) [aria-expanded="true"]')?.focus()
    }}>
      <div className="wrap flex h-[72px] items-center gap-4 lg:h-[92px]">
        <A href={parent('/')} className="mr-auto shrink-0 rounded-sm min-[1360px]:mr-2"><Logo kind="parent" alt="WorkMerate home" className="h-[22px] w-auto lg:h-[25px]" /></A>
        <nav aria-label="Main site" className="mr-auto hidden items-center min-[1360px]:flex">
          {items.map(i => i.menu ? (
            <div key={i.label} className="relative">
              <button type="button" aria-expanded={open === i.label} onClick={() => toggle(i.label)} className={cx('inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-[15px] font-medium whitespace-nowrap', open === i.label ? 'border-green text-green' : 'border-transparent hover:text-green')}>
                {i.label}<ChevronDown aria-hidden size={14} className={cx('transition-transform', open === i.label && 'rotate-180')} />
              </button>
              {open === i.label && <div className="absolute top-[calc(100%+12px)] left-0">{panel(i, false)}</div>}
            </div>
          ) : <A key={i.label} href={i.href!} className="rounded-sm px-3 py-2 text-[15px] font-medium whitespace-nowrap hover:text-green">{i.label}</A>)}
        </nav>
        <A href={parent('/login')} className="hidden rounded-sm px-3 py-2 text-[15px] font-medium hover:text-green min-[1360px]:block">Login</A>
        <A href={parent('/contact-us')} className={buttonClass('primary', 'header', 'whitespace-nowrap max-sm:hidden')}>Request Demo</A>
        <button type="button" aria-expanded={menu} aria-label={menu ? 'Close main site menu' : 'Open main site menu'} onClick={() => { setMenu(!menu); setOpen(undefined) }} className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-stone min-[1360px]:hidden">{menu ? <X aria-hidden /> : <Menu aria-hidden />}</button>
      </div>
      {menu && (
        <nav aria-label="Main site menu" className="wrap border-t border-line py-2 min-[1360px]:hidden">
          {items.map(i => i.menu ? (
            <div key={i.label}>
              <button type="button" aria-expanded={open === i.label} onClick={() => toggle(i.label)} className="flex min-h-12 w-full items-center justify-between font-medium hover:text-green">{i.label}<ChevronDown aria-hidden size={20} className={cx('transition-transform', open === i.label && 'rotate-180')} /></button>
              {open === i.label && panel(i, true)}
            </div>
          ) : <A key={i.label} href={i.href!} className="flex min-h-12 items-center font-medium hover:text-green">{i.label}</A>)}
          <A href={parent('/login')} className="flex min-h-12 items-center font-medium hover:text-green">Login</A>
          <A href={parent('/contact-us')} className={buttonClass('primary', 'card', 'my-2 sm:hidden')}>Request Demo</A>
        </nav>
      )}
    </header>
  )
}
