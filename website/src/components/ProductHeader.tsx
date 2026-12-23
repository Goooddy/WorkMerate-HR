'use client'
import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import { HR, PRODUCT, SIGN_IN_URL, parent } from '@/config'
import { rememberPage } from '@/lib/last-page'
import { ProductsPanel } from './ProductsMenu'
import { A, Logo, buttonClass, cx } from './ui'
import { useDismiss } from './useDismiss'

export type HeaderProduct = { name: string; home: string; demo: string; signIn: string; links: { label: string; href: string }[] }
const hr: HeaderProduct = {
  name: PRODUCT,
  home: HR,
  demo: `${HR}/demo`,
  signIn: SIGN_IN_URL,
  links: [
    { label: 'Overview', href: HR },
    { label: 'Features', href: `${HR}/features` },
    { label: 'Compliance', href: `${HR}/compliance` },
    { label: 'Pricing', href: `${HR}/pricing` },
  ],
}

/** The slim bar on top: always one click from the parent site, its contact page and the other products. */
function GlobalBar() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const { box, button } = useDismiss<HTMLDivElement>(open, close)
  return (
    <div className="relative z-50 hidden bg-lime-strip lg:block">
      <nav aria-label="WorkMerate" className="wrap flex h-10 items-center justify-between">
        <A href={parent('/')} className="rounded-sm"><Logo kind="parent" alt="WorkMerate home" className="h-4 w-auto" /></A>
        <div ref={box} className="relative flex items-center gap-6 text-[13px] leading-[18px] font-medium">
          <button ref={button} type="button" aria-expanded={open} aria-controls="all-products" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 rounded-sm py-1 hover:text-green">
            All products <ChevronDown aria-hidden size={14} className={cx('transition-transform', open && 'rotate-180')} />
          </button>
          <A href={parent('/contact-us')} className="rounded-sm py-1 hover:text-green">Contact us</A>
          <div id="all-products" hidden={!open} className="absolute top-[34px] right-0"><ProductsPanel onPick={close} /></div>
        </div>
      </nav>
    </div>
  )
}

export function ProductHeader({ product = hr }: { product?: HeaderProduct }) {
  const path = usePathname()
  const [menu, setMenu] = useState(false)
  const [products, setProducts] = useState(false)
  const close = useCallback(() => { setMenu(false); setProducts(false) }, [])
  const { box, button } = useDismiss<HTMLElement>(menu, close)

  useEffect(() => { rememberPage(path) }, [path])
  useEffect(() => {
    if (!menu) return
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => { if (wide.matches) close() }
    wide.addEventListener('change', onWide)
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before; wide.removeEventListener('change', onWide) }
  }, [menu, close])

  const row = 'flex min-h-12 w-full items-center justify-between rounded-sm text-base font-medium hover:text-green'
  return (
    <>
      <a href="#main" className="sr-only z-60 rounded-lg bg-white px-4 py-3 text-green focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <GlobalBar />
      <header ref={box} className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="wrap flex h-[72px] items-center justify-between gap-3">
          <A href={product.home} className="shrink-0 rounded-sm">
            <Logo alt={product.name} className="hidden h-6 w-auto lg:block" />
            <Logo kind="compact" alt={product.name} className="h-7 w-auto lg:hidden" />
          </A>
          <nav aria-label={product.name} className="hidden gap-2 lg:flex">
            {product.links.map(l => {
              const on = path === l.href
              return <A key={l.href} href={l.href} aria-current={on ? 'page' : undefined} className={cx('border-b-2 px-3 py-2 text-base leading-5 whitespace-nowrap', on ? 'border-green font-semibold text-green' : 'border-transparent font-medium hover:text-green')}>{l.label}</A>
            })}
          </nav>
          <div className="flex items-center gap-3">
            <a href={product.signIn} target="_blank" rel="noopener" className={buttonClass('secondary', 'header', 'max-lg:hidden')}>Sign in</a>
            <A href={product.demo} className={buttonClass('primary', 'header', 'whitespace-nowrap max-lg:py-2 max-lg:text-base max-[350px]:px-2.5 max-[350px]:text-sm')}>Book a demo</A>
            <button ref={button} type="button" aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => (menu ? close() : setMenu(true))} className="flex size-11 items-center justify-center rounded-lg bg-stone lg:hidden">
              {menu ? <X aria-hidden size={24} /> : <Menu aria-hidden size={24} />}
            </button>
          </div>
        </div>
        {menu && (
          <div id="mobile-menu" className="absolute inset-x-0 top-[calc(100%+1px)] h-[calc(100dvh-73px)] overflow-y-auto overscroll-contain bg-white lg:hidden">
            <nav aria-label="Menu" className="wrap pt-2.5 pb-2">
              {product.links.map(l => <A key={l.href} href={l.href} onClick={close} aria-current={path === l.href ? 'page' : undefined} className={cx(row, path === l.href && 'font-semibold text-green')}>{l.label}</A>)}
              <a href={product.signIn} target="_blank" rel="noopener" onClick={close} className={row}>Sign in</a>
              <hr className="border-line" />
              <A href={parent('/')} onClick={close} className={row}>WorkMerate home</A>
              <button type="button" aria-expanded={products} aria-controls="mobile-products" onClick={() => setProducts(!products)} className={row}>
                All products <ChevronDown aria-hidden size={20} className={cx('transition-transform', products && 'rotate-180')} />
              </button>
              <div id="mobile-products" hidden={!products}><ProductsPanel flat onPick={close} /></div>
              <A href={parent('/contact-us')} onClick={close} className={row}>Contact us</A>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
