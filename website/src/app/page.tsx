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
  { icon: 'headset', look: 'bg-white text-green', at: [-526, -104], phone: [-134, -62] },
  { icon: 'cart', look: 'bg-ink text-white', at: [-542, 50], phone: [-140, 34] },
  { icon: 'group', look: 'bg-white text-[#c84c09]', at: [-366, 50], phone: [-78, 52] },
  { icon: 'parcel', look: 'bg-[#c84c09] text-white', at: [-268, -46], phone: [-72, -26] },
  { icon: 'wallet', look: 'bg-[#c84c09] text-white', at: [268, -6], phone: [72, -8] },
  { icon: 'calculator', look: 'bg-white text-green', at: [360, 103], phone: [84, 60] },
  { icon: 'chat', look: 'bg-white text-[#c84c09]', at: [452, -127], phone: [130, -64] },
  { icon: 'robot', look: 'bg-lime text-ink', at: [544, 39], phone: [140, 24] },
]

/** Decorative curves drawn for a 1440 px section. */
function Lines({ name, height }: { name: string; height: number }) {
  return <img src={`/home/${name}.svg`} width={1440} height={height} loading="lazy" alt="" aria-hidden className="pointer-events-none absolute top-0 left-1/2 h-auto w-[1440px] max-w-none -translate-x-1/2 min-[1440px]:w-full" />
}

function LongArrow({ back }: { back?: boolean }) {
  return <svg aria-hidden width="28" height="11" viewBox="0 0 28 11" fill="none" className={cx('shrink-0 max-md:my-2', back ? 'rotate-180 max-md:-rotate-90' : 'max-md:rotate-90')}><path d="M0 5.5H27M22.5 1L27 5.5L22.5 10" stroke="currentColor" strokeWidth="1.5" /></svg>
}

function Features({ items, muted }: { items: Feature[]; muted?: boolean }) {
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-8 lg:gap-y-8">
      {items.map(f => (
        <li key={f.title} className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-lime"><HomeIcon name={f.icon} className="size-6" /></span>
          <div className="min-w-0">
            <h3 className="t-h4">{f.title}</h3>
            <p className={cx('t-m mt-1.5', muted && 'text-muted')}>{f.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white from-19% to-stone [--u:1px] lg:[--u:min(1px,calc(100vw/1440))]">
      <div className="wrap relative z-10 pt-12 text-center lg:pt-24">
        <h1 className="t-display">Smart. Secure. Simplified.</h1>
        <p className="t-xl mt-3 lg:mt-5">WorkMerate streamlines tax processes, automates compliance, and manages financial reporting for Nigerian businesses</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 sm:gap-0 lg:mt-12">
          <Button href={parent('/contact-us')}>Request Demo</Button>
          <A href={parent('/pricing')} className={buttonClass('secondary', 'lg', 'border-transparent text-ink')}>Explore Modules</A>
        </div>
      </div>
      <div aria-hidden className="relative h-[250px] lg:h-[calc(376*var(--u))]">
        <div className="absolute top-[125px] left-1/2 lg:top-[calc(124*var(--u))]">
          <img src="/home/lines-hero.svg" width={1636} height={506} fetchPriority="low" alt="" className="absolute h-auto w-[720px] max-w-none -translate-x-1/2 -translate-y-1/2 lg:w-[calc(1636*var(--u))]" />
          <span className="absolute size-20 -translate-1/2 rounded-full bg-white blur-[14px] lg:size-[112px]" />
          <span className="absolute flex size-12 -translate-1/2 items-center justify-center rounded-lg bg-green text-white lg:size-[60px]"><HomeIcon name="bag" className="size-[22px] lg:size-7" /></span>
          {tiles.map(t => (
            <span
              key={t.icon}
              style={{ '--x': t.at[0], '--y': t.at[1], '--px': `${t.phone[0]}px`, '--py': `${t.phone[1]}px` } as React.CSSProperties}
              className={cx('absolute top-(--py) left-(--px) flex size-10 -translate-1/2 items-center justify-center rounded-xl shadow-[0_4px_16px_rgba(18,18,18,0.08)] lg:top-[calc(var(--y)*var(--u))] lg:left-[calc(var(--x)*var(--u))] lg:size-[calc(56*var(--u))]', t.look)}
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
      <div className="wrap pad-y grid items-center gap-8 lg:grid-cols-[minmax(0,669fr)_minmax(0,531fr)] lg:gap-12">
        <div>
          <h2 className="t-h2">WorkMerate ERP Suite’s uniqueness</h2>
          <p className="t-xl mt-2 text-muted">WorkMerate ERP automates all tax computations, filings, PIT, PAYE, VAT, WHT, CIT, and the ability to integrate with NRS platform real-time.</p>
          <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-[1.08fr_1fr]">
            {uniqueness.map(u => (
              <li key={u} className="t-h4 flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green text-white"><HomeIcon name="check" className="size-6" /></span><span>{u}</span>
              </li>
            ))}
          </ul>
        </div>
        <img src="/home/team-at-laptop.webp" width={531} height={284} loading="lazy" alt="Two colleagues reviewing work on a laptop" className="h-auto w-full rounded-lg" />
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
            <li key={s.title} className={cx('rounded-lg bg-white p-6', i < 3 ? 'lg:col-span-2' : 'lg:col-span-3', i === 4 && 'sm:max-lg:col-span-2')}>
              <span aria-hidden className="t-h4 flex size-12 items-center justify-center rounded-full bg-lime">{i + 1}</span>
              <h3 className="t-h4 mt-4">{s.title}</h3>
              <p className="t-m mt-1.5">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center lg:mt-12">
          <p className="t-xl">Discover the estimated cost of non-compliance and safeguard your business</p>
          <Button href={parent('/compliance-calculator')} className="mt-4">Estimate Your Compliance Losses</Button>
        </div>
      </div>
    </section>
  )
}

function IntelligentErp() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y grid items-center gap-8 lg:grid-cols-[minmax(0,505fr)_minmax(0,711fr)]">
        <img src="/home/colleagues-on-stairs.webp" width={503} height={380} loading="lazy" alt="Two colleagues talking through a file on the office stairs" className="h-auto w-full rounded-lg" />
        <div className="max-lg:-order-1">
          <h2 className="t-h2">Everything You Need in One Intelligent ERP</h2>
          <p className="t-xl mt-2">Stay compliant, protect your data, scale easily, and run your business with a system built specifically for Nigerian businesses.</p>
          <Features items={intelligentErp} />
        </div>
      </div>
    </section>
  )
}

function McFlow() {
  const box = 'flex h-20 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_4px_24px_rgba(18,18,18,0.06)]'
  const note = 'flex shrink-0 flex-col items-center gap-0.5 text-center text-[11px] leading-[13px] font-semibold whitespace-nowrap md:text-[8px] md:leading-[10px] xl:min-w-[48px]'
  return (
    <section className="relative overflow-hidden bg-green text-white">
      <Lines name="lines-mcflow" height={412} />
      <div className="wrap pad-y relative grid grid-cols-[minmax(0,1fr)] items-center gap-8 xl:grid-cols-[718px_minmax(0,1fr)] xl:gap-12">
        <div className="flex items-center justify-center rounded-lg bg-stone px-4 py-8 text-ink xl:h-[284px]">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <span className={cx(box, 'w-[217px]')}><Logo kind="parent" className="h-auto w-[181px]" /></span>
            <span className={note}><LongArrow /><span>E-Invoicing<br />Data</span></span>
            <span className={cx(box, 'w-[156px]')}><img src="/home/mcflow.svg" width={119} height={27} loading="lazy" alt="McFlow" /></span>
            <span className={note}>
              <span>Clearance Receipt,<br />IRN & QR Code</span>
              <span className="flex max-md:my-1 md:flex-col md:py-0.5"><LongArrow back /><LongArrow /></span>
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
          <A href={parent('/mcflow')} className={buttonClass('secondary', 'lg', 'mt-6 border-white bg-white text-ink hover:bg-cream lg:mt-8')}>Learn How McFlow Works</A>
        </div>
      </div>
    </section>
  )
}

function Endorsements() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y">
        <h2 className="t-h2">Endorsement</h2>
        <p className="t-xl mt-2">Businesses across retail, manufacturing, hospitality, healthcare, oil & gas, and education rely on our ERP to streamline operations, reduce manual work, and scale confidently, making everyday work easier and smarter.</p>
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {endorsements.map(e => (
            <li key={e.name}>
              <figure className="flex h-full flex-col">
                <blockquote className="flex-1 rounded-2xl rounded-br-none bg-stone p-8 pb-8">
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
      <div className="wrap pad-y grid items-center gap-8 lg:grid-cols-[minmax(0,705fr)_minmax(0,495fr)] lg:gap-12">
        <div>
          <h2 className="t-h2">WorkMerate: Built to fit your tools</h2>
          <p className="t-xl mt-2 text-muted">WorkMerate connects with your existing tools and systems, no disruption or complex setup. Enjoy smooth integration across your workflow.</p>
          <Features items={integrations} muted />
        </div>
        <img src="/home/officer-at-desk.webp" width={495} height={424} loading="lazy" alt="An officer working on a laptop at her desk" className="h-auto w-full rounded-lg" />
      </div>
    </section>
  )
}

function Closing() {
  return (
    <section className="bg-white">
      <div className="wrap pad-y">
        <div className="relative overflow-hidden rounded-3xl bg-green px-6 pt-8 pb-44 text-white sm:pb-8 lg:p-16">
          <img src="/home/arrows.webp" width={493} height={308} loading="lazy" alt="" className="absolute right-0 bottom-0 h-auto w-[256px] sm:w-[320px] lg:w-[min(493px,34vw)]" />
          <div className="relative sm:max-w-[60%] lg:max-w-[770px]">
            <h2 className="t-h1 lg:max-xl:max-w-[560px]">Power Your Business With Smarter & Faster Tools</h2>
            <p className="t-xl mt-2 lg:max-xl:max-w-[520px]">Streamline operations, stay tax-ready, and make data-driven decisions with an all-in-one platform designed to help your business grow confidently.</p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-8 lg:gap-6">
              <A href={parent('/contact-us')} className={buttonClass('secondary', 'lg', 'border-white bg-white hover:bg-cream')}>Book a Demo</A>
              <A href={parent('/contact-us')} className={buttonClass('secondary', 'lg', 'border-white text-white hover:bg-white/10')}>Contact Us</A>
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
