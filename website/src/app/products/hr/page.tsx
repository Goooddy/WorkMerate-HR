import { Check } from 'lucide-react'
import { HR, STAT_SOURCES } from '@/config'
import { heroStatus, preRun } from '@/content/demo-data'
import { closing, differences, integrations, lifecycle, payrollChecks, problem, roles, sectors, security } from '@/content/overview'
import { seo } from '@/content/seo'
import { ApprovePhone } from '@/components/phones'
import { Groups, ProductShot, Rows } from '@/components/shots'
import { ArrowLink, Button, ClosingBand, IconCard, Section, SectionHeading, Steps } from '@/components/ui'

export const metadata = seo.overview

function Source({ name }: { name: string }) {
  const url = STAT_SOURCES.find(s => s.name === name)?.url
  return url ? <a href={url} target="_blank" rel="noopener" className="underline">{name}</a> : name
}

export default function Overview() {
  return (
    <>
      <section className="relative overflow-hidden bg-cream">
        <div aria-hidden className="absolute inset-0 max-lg:top-auto max-lg:h-[1050px]">
          <div className="absolute inset-y-0 left-1/2 w-[720px] max-lg:left-0 max-lg:w-full">
            <div className="absolute top-[-140px] left-[156px] h-[425px] w-[564px] rounded-[45%] bg-sage-strong blur-[110px]" />
            <div className="absolute top-[261px] left-[70px] h-[583px] w-[620px] rounded-[45%] bg-lime blur-[60px]" />
            <div className="absolute inset-y-0 right-0 left-[-130px] bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.16)_0,rgba(255,255,255,0)_85px)] max-lg:left-0" />
          </div>
        </div>
        <div className="wrap pad-y relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] xl:gap-14">
          <div>
            <p className="t-h5 text-green">{'WorkMerate HR'}</p>
            <h1 className="t-display mt-3 lg:mt-4">HR and payroll that keep you compliant, down to the last naira</h1>
            <p className="t-xl mt-3 lg:mt-4">Calculate, remit and reconcile every statutory deduction, post every naira to your books, and run every HR action as a formal memo or a letter anyone can verify. Built for Nigerian organisations of 30 to 1,000 staff.</p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-10">
              <Button href={`${HR}/demo`}>Book a demo</Button>
              <Button href={`${HR}/demo?type=health-check`} variant="secondary">Get a free compliance health check</Button>
            </div>
            <p className="t-small mt-5 text-muted">Hosted in a Nigerian data centre · PAYE under the Nigeria Tax Act 2025 · Part of the WorkMerate family</p>
          </div>
          <div className="max-sm:grid max-sm:justify-items-center max-sm:gap-5 sm:relative sm:mx-auto sm:h-[574px] sm:w-[596px] sm:max-lg:[zoom:0.93] lg:max-xl:[zoom:0.84]">
            <ProductShot bar="Compliance" title="November 2026 payroll" sub="Checked today, 22/12/2026, 08:00" className="w-full sm:w-[428px]" label="The compliance status page for November 2026: PAYE for Lagos and pension are paid and confirmed, the National Housing Fund is due soon, and the ITF certificate is valid.">
              <Rows rows={heroStatus} />
            </ProductShot>
            <ApprovePhone className="sm:absolute sm:top-11 sm:right-[-56px] sm:max-xl:right-0 xl:right-[-56px]" />
          </div>
        </div>
      </section>

      <Section>
        <SectionHeading title={problem.title} body={problem.body} />
        <ul className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          {problem.cards.map(c => (
            <li key={c.figure} className="rounded-2xl bg-stone p-6"><p className="t-h1 text-green">{c.figure}</p><p className="t-l mt-2">{c.text}</p></li>
          ))}
        </ul>
        <p className="t-small mt-6 text-center text-muted lg:mt-8">Sources: <Source name="BusinessDay" /> and <Source name="AllAfrica" />, reporting PenCom figures (March 2026); <Source name="Nairametrics" />, reporting TRCN.</p>
      </Section>

      <Section tone="stone" lines linesOffset={8} aria-label="What makes WorkMerate HR different">
        <ul className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          {differences.map(d => (
            <li key={d.title}><IconCard icon={d.icon} tone="lime" look="white" title={<h2 className="t-h4">{d.title}</h2>} footer={<ArrowLink href={d.href}>{d.link}</ArrowLink>}>{d.body}</IconCard></li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHeading title="One system from vacancy to certificate of service" />
        <Steps steps={lifecycle} className="grid-cols-2 sm:grid-cols-4 lg:grid-cols-8" />
        <p className="mt-6 text-center lg:mt-8"><ArrowLink href={`${HR}/features`}>See all features</ArrowLink></p>
      </Section>

      <Section tone="cream" className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="t-h2">Payroll checked before it runs, and posted to your books</h2>
          <p className="t-xl mt-2">Before any pay run is submitted, WorkMerate HR flags the problems that cause rejected pension records and wrong payments. The second approver, usually the MD, sees the journal the run will post before approving, even on a phone. Once approved, the run posts itself to the general ledger.</p>
          <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2 sm:gap-y-6 lg:max-xl:grid-cols-1 lg:max-xl:gap-y-3">
            {payrollChecks.map(c => (
              <li key={c} className="t-h5 flex items-center gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green text-white"><Check aria-hidden size={16} /></span>{c}</li>
            ))}
          </ul>
          <p className="t-small mt-6 text-muted">A second approval is required for pay runs, statutory remittances, bank-account changes, adding staff to payroll, salary changes and loans.</p>
        </div>
        <ProductShot bar="Pay runs" title="Pay run · December 2026" sub="207 staff checked on 21/12/2026 · 4 to fix · 6 to look at" label="The checks before the December 2026 pay run: three problems to fix, such as a missing RSA PIN and two staff sharing one bank account, one thing to look at and one check passed.">
          <Groups groups={preRun} />
        </ProductShot>
      </Section>

      <Section>
        <SectionHeading title="Built for organisations that must prove compliance to win business" />
        <ul className="flex flex-wrap justify-center gap-3">
          {sectors.map(s => <li key={s} className="t-l rounded-[20px] border border-[#a5b08b] px-4 py-2 lg:py-[7px]">{s}</li>)}
        </ul>
        <ul className="mt-6 grid gap-4 sm:grid-cols-6 sm:gap-6 lg:mt-8 lg:grid-cols-5 lg:max-xl:gap-4">
          {roles.map(([who, what], i) => (
            <li key={who} className={`rounded-2xl bg-stone p-5 lg:py-6 ${i < 3 ? 'sm:max-lg:col-span-2' : 'sm:max-lg:col-span-3'}`}><h3 className="t-h4">{who}</h3><p className="t-m mt-2 text-muted">{what}</p></li>
          ))}
        </ul>
      </Section>

      <Section tone="stone" lines>
        <SectionHeading title="Connected to your bank, your pension provider and your accounts" body="WorkMerate HR produces bank payment files, exports statutory schedules in each authority’s upload format, works with approved pension remittance providers, imports attendance from biometric devices and sends email and SMS alerts. Payroll journals post straight to WorkMerate ERP accounting, or export for QuickBooks, Sage or Xero." />
        <ul className="flex flex-wrap justify-center gap-3">
          {integrations.map(s => <li key={s} className="t-h5 rounded-lg bg-white px-5 py-3">{s}</li>)}
        </ul>
      </Section>

      <Section>
        <SectionHeading title="Your staff data stays in Nigeria, and stays private" />
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {security.map(s => <li key={s.text}><IconCard icon={s.icon} body="ink">{s.text}</IconCard></li>)}
        </ul>
      </Section>

      <Section tone="cream" className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="t-h2">Priced per employee, in naira</h2><p className="t-xl mt-1.5 text-muted">Plans start at ₦1,850 per employee per month.</p></div>
        <ArrowLink href={`${HR}/pricing`}>See pricing</ArrowLink>
      </Section>

      <ClosingBand {...closing} />
    </>
  )
}
