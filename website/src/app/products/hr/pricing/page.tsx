import { parent } from '@/config'
import { ANNUAL_DISCOUNT, extras, plans } from '@/content/pricing'
import { seo } from '@/content/seo'
import { Accordion, BillingProvider, BillingToggle, CostCalculator, PlanCard } from '@/components/pricing'
import { A, ClosingBand, IconCard, Section, SectionHeading } from '@/components/ui'

export const metadata = seo.pricing

export default function Pricing() {
  return (
    <BillingProvider>
      <Section tone="stone" lines className="text-center">
        <h1 className="t-display">Simple pricing, per employee, in naira</h1>
        <p className="t-xl mx-auto mt-3 max-w-[860px] lg:mt-4">Pay for each active employee on your payroll. Every plan includes payroll under the Nigeria Tax Act 2025, memos and verified letters, the compliance status page and hosting in Nigeria.</p>
        <div className="mt-6 lg:mt-10"><BillingToggle /></div>
        <p className="t-small mt-3 text-muted">Pay monthly, or pay for 12 months at once and save {ANNUAL_DISCOUNT}%.</p>
      </Section>
      <Section>
        <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">{plans.map(p => <li key={p.name}><PlanCard plan={p} /></li>)}</ul>
        <p className="t-l mt-5 text-center text-muted"><A href={parent('/terms-and-condition')} className="underline underline-offset-4">Terms and conditions</A> apply.</p>
      </Section>
      <Section tone="cream">
        <SectionHeading title="Estimate your cost" />
        <CostCalculator />
        <p className="t-small mt-6 text-center text-muted lg:mt-8">Excludes the one-time implementation fee.</p>
      </Section>
      <Section>
        <SectionHeading title="One-time fees and extras" />
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">{extras.map(e => <li key={e.title}><IconCard icon={e.icon} title={<h3 className="t-h4">{e.title}</h3>}>{e.text}</IconCard></li>)}</ul>
      </Section>
      <Section tone="stone"><SectionHeading title="Frequently asked questions" /><Accordion /></Section>
      <ClosingBand title="Not sure which plan fits?" body="Book a demo and we’ll recommend a plan based on your staff size and the certificates you need." />
    </BillingProvider>
  )
}
