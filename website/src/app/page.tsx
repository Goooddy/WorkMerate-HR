import type { Metadata } from 'next'
import { parent } from '@/config'
import { AnnouncementBar } from '@/components/AnnouncementBar'
import { Footer } from '@/components/Footer'
import { HomeIcon, type HomeIconName } from '@/components/home-icons'
import { MainSiteHeader } from '@/components/MainSiteHeader'
import { A, Button, Logo, buttonClass, cx } from '@/components/ui'
import { endorsements, howItWorks, integrations, intelligentErp, uniqueness, type Feature } from '@/content/home'

/* eslint-disable @next/next/no-img-element -- small static files already at their display size */

export const metadata: Metadata = {
  title: 'WorkMerate – Smart. Secure. Simplified.',
  description: 'WorkMerate streamlines tax processes, automates compliance, and manages financial reporting for Nigerian businesses.',
}

/** Hero tiles, measured from the green tile in the middle: [x, y] on a computer, then on a phone. */
const tiles: { icon: HomeIconName; look: string; at: [number, number]; phone: [number, number] }[] = [
  { icon: 'headset', look: 'bg-white text-green', at: [-526, -104], phone: [-143, -86] },
  { icon: 'cart', look: 'bg-ink text-white', at: [-542, 50], phone: [-155, 100] },
  { icon: 'group', look: 'bg-white text-[#c84c09]', at: [-366, 50], phone: [-113, 35] },
  { icon: 'parcel', look: 'bg-[#c84c09] text-white', at: [-268, -46], phone: [-75, -43] },
  { icon: 'wallet', look: 'bg-[#c84c09] text-white', at: [268, -6], phone: [117, 1] },
  { icon: 'calculator', look: 'bg-white text-green', at: [360, 103], phone: [79, 56] },
  { icon: 'chat', look: 'bg-white text-[#c84c09]', at: [452, -127], phone: [142, -71] },
  { icon: 'robot', look: 'bg-lime text-ink', at: [544, 39], phone: [154, 87] },
]

/** Decorative curves: one drawing for the phone design, one for the 1440 px design. */
function Lines({ name, height }: { name: string; height: number }) {
  return (
    <>
      <img src={`/home/${name}-phone.svg`} width={393} height={height} loading="lazy" alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full object-cover lg:hidden" />
      <img src={`/home/${name}.svg`} width={1440} height={height} loading="lazy" alt="" aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-auto w-[1440px] max-w-none -translate-x-1/2 max-lg:hidden min-[1440px]:w-full" />
    </>
  )
}

/** Phone buttons on this page are 44 px high; from 1024 px they take the usual size. */
const slim = 'max-lg:py-[11px]'

function LongArrow({ back }: { back?: boolean }) {
  return <svg aria-hidden width="28" height="11" viewBox="0 0 28 11" fill="none" className={cx('shrink-0', back && 'rotate-180')}><path d="M0 5.5H27M22.5 1L27 5.5L22.5 10" stroke="currentColor" strokeWidth="1.5" /></svg>
}

/** Square-cornered 36 px on phones, a 48 px circle on computers. */
function FeatureIcon({ name, look }: { name: HomeIconName; look: string }) {
  return <span className={cx('flex size-9 shrink-0 items-center justify-center rounded-xl lg:size-12 lg:rounded-full', look)}><HomeIcon name={name} className="size-[18px] lg:size-6" /></span>
}

function Features({ items, muted }: { items: Feature[]; muted?: boolean }) {
  return (
    <ul className={cx('grid gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-8 lg:gap-y-8', muted ? 'mt-8' : 'mt-6')}>
      {items.map(f => (
        <li key={f.title} className="flex gap-3 lg:gap-4">
          <FeatureIcon name={f.icon} look="bg-lime" />
          <div className="min-w-0">
            <h3 className="t-h4">{f.title}</h3>
            <p className={cx('t-m mt-2 lg:mt-1.5', muted && 'text-muted')}>{f.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white from-19% to-stone [--u:min(1px,calc(100vw/393))] lg:[--u:min(1px,calc(100vw/1440))]">
      <div className="wrap relative z-10 pt-14 text-center lg:pt-24">
        <h1 className="t-display">Smart. Secure. Simplified.</h1>
        <p className="t-xl mt-4 lg:mt-5">WorkMerate streamlines tax processes, automates compliance, and manages financial reporting for Nigerian businesses</p>
        <div className="mt-8 flex flex-wrap justify-center lg:mt-12">
          <Button href={parent('/contact-us')} className={slim}>Request Demo</Button>
          <A href={parent('/pricing')} className={buttonClass('secondary', 'lg', cx(slim, 'border-transparent text-ink'))}>Explore Modules</A>
        </div>
      </div>
      <div aria-hidden className="relative h-[260px] sm:h-[300px] lg:h-[calc(376*var(--u))]">
        <div className="absolute top-[87px] sm:top-[128px] left-1/2 lg:top-[calc(124*var(--u))]">
          <img src="/home/lines-hero.svg" width={1636} height={506} fetchPriority="low" alt="" className="absolute h-[396px] w-[480px] max-w-none -translate-1/2 sm:w-[720px] lg:h-[calc(506*var(--u))] lg:w-[calc(1636*var(--u))]" />
          <span className="absolute size-20 -translate-1/2 rounded-full bg-white blur-[14px] lg:size-[112px]" />
          <span className="absolute flex size-12 -translate-1/2 items-center justify-center rounded-lg bg-green text-white lg:size-[60px]"><HomeIcon name="bag" className="size-[22px] lg:size-7" /></span>
          {tiles.map(t => (
            <span
              key={t.icon}
              style={{ '--x': t.at[0], '--y': t.at[1], '--px': t.phone[0], '--py': t.phone[1] } as React.CSSProperties}
              className={cx('absolute top-[calc(var(--py)*var(--u))] left-[calc(var(--px)*var(--u))] flex size-9 -translate-1/2 items-center justify-center rounded-lg lg:rounded-xl shadow-[0_4px_16px_rgba(18,18,18,0.08)] lg:top-[calc(var(--y)*var(--u))] lg:left-[calc(var(--x)*var(--u))] lg:size-[calc(56*var(--u))]', t.look)}
            ><HomeIcon name={t.icon} className="size-[43%]" /></span>
          ))}
        </div>
      </div>
    </section>
  )
}

function Uniqueness() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y grid items-center gap-6 lg:grid-cols-[minmax(0,669fr)_minmax(0,531fr)] lg:gap-12">
        <div>
          <h2 className="t-h2">WorkMerate ERP Suite’s uniqueness</h2>
          <p className="t-xl mt-2 text-muted">WorkMerate ERP automates all tax computations, filings, PIT, PAYE, VAT, WHT, CIT, and the ability to integrate with NRS platform real-time.</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-y-6 xl:grid-cols-[1.08fr_1fr]">
            {uniqueness.map(u => (
              <li key={u} className="t-h4 flex items-center gap-3 lg:gap-4">
                <FeatureIcon name="check" look="bg-green text-white" /><span>{u}</span>
              </li>
            ))}
          </ul>
        </div>
        <picture>
          <source media="(max-width: 639px)" srcSet="/home/team-at-laptop-phone.webp" />
          <img src="/home/team-at-laptop.webp" width={531} height={284} loading="lazy" alt="Two colleagues reviewing work on a laptop" className="w-full rounded-lg object-cover max-sm:h-[240px]" />
        </picture>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-stone">
      <Lines name="lines-steps" height={792} />
      <div className="wrap pad-y relative">
        <h2 className="t-h2 text-center">How WorkMerate Works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:mt-8 lg:grid-cols-6 lg:gap-6">
          {howItWorks.map((s, i) => (
            <li key={s.title} className={cx('rounded-lg bg-white p-4 lg:p-6', i < 3 ? 'lg:col-span-2' : 'lg:col-span-3', i === 4 && 'sm:max-lg:col-span-2')}>
              <span aria-hidden className="t-h4 flex size-9 items-center justify-center rounded-full bg-lime lg:size-12">{i + 1}</span>
              <h3 className="t-h4 mt-3 lg:mt-4">{s.title}</h3>
              <p className="t-m mt-2 lg:mt-1.5">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-9 text-center lg:mt-12">
          <p className="t-xl">Discover the estimated cost of non-compliance and safeguard your business</p>
          <Button href={parent('/compliance-calculator')} className={cx(slim, 'mt-3 max-sm:w-auto! lg:mt-4')}>Estimate Your Compliance Losses</Button>
        </div>
      </div>
    </section>
  )
}

function IntelligentErp() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y grid items-center gap-6 lg:gap-8 lg:grid-cols-[minmax(0,505fr)_minmax(0,711fr)]">
        <img src="/home/colleagues-on-stairs.webp" width={503} height={380} loading="lazy" alt="Two colleagues talking through a file on the office stairs" className="w-full rounded-lg object-cover max-sm:h-[240px]" />
        <div>
          <h2 className="t-h2">Everything You Need in One Intelligent ERP</h2>
          <p className="t-xl mt-2">Stay compliant, protect your data, scale easily, and run your business with a system built specifically for Nigerian businesses.</p>
          <Features items={intelligentErp} />
        </div>
      </div>
    </section>
  )
}

/** The diagram as the phone design draws it: one row, with what passes between them written underneath. */
function McFlowPhone() {
  const box = 'flex h-8 w-full items-center justify-center rounded bg-white shadow-[0_2px_10px_rgba(18,18,18,0.06)]'
  const note = 'mt-2 block text-center text-[9px] leading-[11px] font-semibold'
  const arrow = <svg aria-hidden viewBox="0 0 16 8" fill="none" className="mt-3 h-2 w-4 shrink-0"><path d="M0 4H15M12 1L15 4L12 7" stroke="currentColor" /></svg>
  return (
    <div className="flex w-full max-w-[420px] items-start gap-px md:hidden">
      <div className="flex-[121]"><span className={box}><Logo kind="parent" className="h-auto w-[84%]" /></span><span className={note}>E-Invoicing<br />Data</span></div>
      {arrow}
      <div className="flex-[87]"><span className={box}><img src="/home/mcflow.svg" width={119} height={27} loading="lazy" alt="McFlow" className="h-auto w-[78%]" /></span><span className={note}>Automated Tax<br />Submission</span></div>
      {arrow}
      <div className="relative flex-[52]">
        <span className={box}><img src="/home/nrs.webp" width={78} height={58} loading="lazy" alt="Nigeria Revenue Service (NRS)" className="h-auto w-[43px]" /></span>
        <span className="absolute top-[25px] -right-1.5 text-green"><span className="absolute inset-1 rounded-full bg-white" /><HomeIcon name="check" className="relative size-3.5" /></span>
      </div>
    </div>
  )
}

function McFlow() {
  const box = 'flex h-20 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_4px_24px_rgba(18,18,18,0.06)]'
  const note = 'flex shrink-0 flex-col items-center gap-0.5 text-center text-[8px] leading-[10px] font-semibold whitespace-nowrap xl:min-w-[48px]'
  return (
    <section className="relative overflow-hidden bg-green text-white">
      <Lines name="lines-mcflow" height={412} />
      <div className="wrap pad-y relative grid grid-cols-[minmax(0,1fr)] items-center gap-8 xl:grid-cols-[718px_minmax(0,1fr)] xl:gap-12">
        <div className="flex items-center justify-center rounded-lg bg-stone px-4 py-6 text-ink md:py-8 xl:h-[284px]">
          <McFlowPhone />
          <div className="flex items-center gap-4 max-md:hidden">
            <span className={cx(box, 'w-[217px]')}><Logo kind="parent" className="h-auto w-[181px]" /></span>
            <span className={note}><LongArrow /><span>E-Invoicing<br />Data</span></span>
            <span className={cx(box, 'w-[156px]')}><img src="/home/mcflow.svg" width={119} height={27} loading="lazy" alt="McFlow" /></span>
            <span className={note}>
              <span>Clearance Receipt,<br />IRN & QR Code</span>
              <span className="flex flex-col py-0.5"><LongArrow back /><LongArrow /></span>
              <span>Automated Tax<br />Submission</span>
            </span>
            <span className={cx(box, 'relative w-[94px]')}>
              <img src="/home/nrs.webp" width={78} height={58} loading="lazy" alt="Nigeria Revenue Service (NRS)" />
              <span className="absolute -right-3 -bottom-3 text-green"><span className="absolute inset-1 rounded-full bg-white" /><HomeIcon name="check" className="relative size-6" /></span>
            </span>
          </div>
        </div>
        <div>
          <h2 className="t-h2">Seamless NRS Integration with McFlow</h2>
          <p className="t-xl mt-2">WorkMerate uses McFlow as a platform to integrate your ERP for e-invoicing directly to NRS. Automate submissions, stay fully compliant, and fiscalize.</p>
          <A href={parent('/mcflow')} className={buttonClass('secondary', 'lg', cx(slim, 'mt-8 border-white bg-white text-ink hover:bg-cream'))}>Learn How McFlow Works</A>
        </div>
      </div>
    </section>
  )
}

function Endorsements() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y max-sm:py-6">
        <h2 className="t-h2">Endorsement</h2>
        <p className="t-xl mt-2">Businesses across retail, manufacturing, hospitality, healthcare, oil & gas, and education rely on our ERP to streamline operations, reduce manual work, and scale confidently, making everyday work easier and smarter.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-5">
          {endorsements.map(e => (
            <li key={e.name}>
              <figure className="flex h-full flex-col">
                <blockquote className="flex-1 rounded-2xl rounded-br-none bg-stone p-6 lg:p-8">
                  <img src="/home/quote.svg" width={32} height={24} loading="lazy" alt="" />
                  <p className="t-m mt-3.5">{e.quote}</p>
                </blockquote>
                {/* The author sits in a white notch cut out of the card's bottom-left corner. */}
                <div className="flex">
                  <div className="bg-stone">
                    <figcaption className="flex min-h-[68px] min-w-[266px] items-center gap-2 rounded-tr-2xl bg-white py-3 pr-3.5 pl-3.5">
                      <img src={`/home/${e.photo}.webp`} width={40} height={40} loading="lazy" alt="" className="shrink-0" />
                      <span><span className="t-h6 block">{e.name}</span><span className="block text-[12px] leading-[16px] text-muted">{e.role}</span></span>
                    </figcaption>
                  </div>
                  <div className="flex-1 rounded-b-2xl bg-stone" />
                </div>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Integrations() {
  return (
    <section className="bg-stone">
      <div className="wrap pad-y grid items-center gap-6 max-sm:pt-12 lg:grid-cols-[minmax(0,705fr)_minmax(0,495fr)] lg:gap-12">
        <div>
          <h2 className="t-h2">WorkMerate: Built to fit your tools</h2>
          <p className="t-xl mt-2 text-muted">WorkMerate connects with your existing tools and systems, no disruption or complex setup. Enjoy smooth integration across your workflow.</p>
          <Features items={integrations} muted />
        </div>
        <img src="/home/officer-at-desk.webp" width={495} height={424} loading="lazy" alt="An officer working on a laptop at her desk" className="w-full rounded-lg object-cover max-sm:h-[240px]" />
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y max-sm:py-6">
        <div className="relative overflow-hidden rounded-2xl bg-green p-8 pb-[240px] text-white sm:pb-8 lg:rounded-3xl lg:p-16">
          <img src="/home/arrows-phone.webp" width={345} height={216} loading="lazy" alt="" className="absolute right-0 bottom-0 h-auto w-full max-w-[400px] sm:hidden" />
          <img src="/home/arrows.webp" width={493} height={308} loading="lazy" alt="" className="absolute right-0 bottom-0 h-auto w-[320px] max-sm:hidden lg:w-[min(493px,34vw)]" />
          <div className="relative sm:max-w-[60%] lg:max-w-[770px]">
            <h2 className="t-h1 lg:max-xl:max-w-[560px]">Power Your Business With Smarter & Faster Tools</h2>
            <p className="t-xl mt-2 lg:max-xl:max-w-[520px]">Streamline operations, stay tax-ready, and make data-driven decisions with an all-in-one platform designed to help your business grow confidently.</p>
            <div className="mt-6 flex flex-wrap gap-4 lg:mt-8 lg:gap-6">
              <A href={parent('/contact-us')} className={buttonClass('secondary', 'lg', cx(slim, 'border-white bg-white hover:bg-cream max-sm:w-auto!'))}>Book a Demo</A>
              <A href={parent('/contact-us')} className={buttonClass('secondary', 'lg', cx(slim, 'border-white text-white hover:bg-white/10 max-sm:w-auto!'))}>Contact Us</A>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Demo only: a copy of the parent site's homepage with the new header and footer, so the whole route can be shown from one link. */
export default function DemoHome() {
  return (
    <>
      <a href="#main" className="sr-only z-60 rounded-lg bg-white px-4 py-3 text-green focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <AnnouncementBar />
      <MainSiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Uniqueness />
        <HowItWorks />
        <IntelligentErp />
        <McFlow />
        <Endorsements />
        <Integrations />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
