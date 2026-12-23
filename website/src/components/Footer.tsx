import { footerColumns, social, support } from '@/content/parent-site'
import { DEMO, parent } from '@/config'
import { Newsletter } from './Newsletter'
import { A, Logo, cx } from './ui'

/** The parent site's footer, with the Products column added. */
export function Footer() {
  return (
    <footer className="bg-stone">
      <div className="wrap flex flex-col py-8 lg:py-16">
        <div className="contents gap-6 lg:flex lg:justify-between">
          <div className="order-2 max-lg:mt-6 max-lg:border-t max-lg:border-[#a3a3a3] max-lg:pt-6 max-lg:text-center lg:w-[246px]">
            <A href={parent('/')} className="inline-block rounded-sm text-left">
              <Logo kind="parent" alt="WorkMerate home" className="h-7 w-auto" />
              <span className="mt-2 block text-xl leading-6">Smart. Secure. Simplified.</span>
            </A>
            <dl className="t-small mt-4 lg:mt-5 grid gap-1">
              {support.map(s => (
                <div key={s.label}>
                  <dt className="leading-5 font-semibold">{s.label}</dt>
                  <dd className="text-muted">{s.lines.map((l, i) => <span key={l.href}>{i > 0 && '; '}<A href={l.href} className="hover:text-green hover:underline">{l.text}</A></span>)}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-4 flex gap-2 lg:mt-5 max-lg:justify-center">
              {social.filter(s => s.href || DEMO).map(s => (
                <li key={s.name}>
                  <A href={s.href ?? ''} target="_blank" rel="noopener" aria-label={`WorkMerate on ${s.name}`} className="flex size-6 items-center justify-center rounded-sm hover:text-green">
                    <svg aria-hidden width="24" height="24" viewBox="0 0 24 24"><path fillRule="evenodd" fill="currentColor" d={s.path} /></svg>
                  </A>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer" className="order-1 grid grid-cols-2 gap-x-6 gap-y-6 sm:max-lg:grid-cols-3 lg:order-3 lg:flex-1 lg:grid-cols-5">
            {footerColumns.map((c, i) => (
              <div key={c.title} className={cx(i === 0 && 'max-sm:col-span-2')}>
                <h2 className={cx('t-h5', i === 0 && 'max-sm:text-base max-sm:leading-[22px]')}>{c.title}</h2>
                <ul className="mt-2 grid gap-2">
                  {c.links.map(l => <li key={l.label}><A href={l.href} className={cx('t-l block text-ink/80', i === 0 && 'max-sm:text-base max-sm:leading-6', 'hover:text-green hover:underline')}>{l.label}</A></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="order-3 mt-6 border-t border-[#a3a3a3] pt-6 lg:mt-8 lg:pt-8"><Newsletter /></div>
        <div className="order-4 mt-6 flex flex-col-reverse items-center justify-between gap-4 border-t border-[#a3a3a3] pt-6 lg:mt-8 lg:flex-row lg:pt-8">
          <p className="t-small text-muted">© 2025 WorkMerate - All rights reserved</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/certifications.webp" width={1198} height={145} loading="lazy" className="h-9 w-auto" alt="ISO 9001, ISO 14001, ISO 45001 and ISO 27001 certified. Nigeria data protection seal. National Information Technology Development Agency (NITDA)." />
        </div>
      </div>
    </footer>
  )
}
