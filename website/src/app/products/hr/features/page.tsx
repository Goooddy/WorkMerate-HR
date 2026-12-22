import { Check } from 'lucide-react'
import { HR } from '@/config'
import { appraisal, caseFile, exit, journal, loans, mdHome, onboarding, payRun, profile, remittances, requisition, leave } from '@/content/demo-data'
import { stages, type Stage } from '@/content/features'
import { closing } from '@/content/overview'
import { seo } from '@/content/seo'
import { FeaturesNav } from '@/components/FeaturesNav'
import { SelfServicePhone } from '@/components/phones'
import { Facts, Groups, Label, LeaveCalendar, Pipeline, ProductShot, Rows, ScreenGrab, Stats, Table } from '@/components/shots'
import { Button, ClosingBand, LineArt, Section, Tag, cx } from '@/components/ui'

export const metadata = seo.features

const shots: Record<string, React.ReactNode> = {
  plan: (
    <ProductShot bar="Requisitions" title="Sales officer · Kano" sub="Sales · Kano · Grade 4 · 1 place" label="A requisition for a sales officer in Kano, approved by HR and the managing director, with the headcount and the salary budget it was checked against.">
      <Facts facts={requisition.top} /><Rows rows={requisition.rows} /><Facts facts={requisition.bottom} />
    </ProductShot>
  ),
  hire: <ProductShot bar="Jobs" title="Sales officer · Kano" sub="2 places · 38 applicants · interviews today" label="The applicant board for a sales officer job, with people under Applied, Screened and Interview."><Pipeline /></ProductShot>,
  onboard: <ProductShot bar="Onboarding" title="Onboarding" sub="4 people · 1 in progress" label="The onboarding list: two people starting soon, one with 5 of 7 steps done, and one added to payroll."><Groups groups={onboarding} /></ProductShot>,
  records: (
    <ProductShot bar="Staff" title="Halima Bello" sub="Customer service officer · Operations · Kano · MCG-0187" label="An employee’s file with her manager, grade and employment. Her pay and bank account are masked, her BVN and NIN are checked, and a medical certificate is expiring.">
      <Facts facts={profile.facts} /><Rows rows={profile.rows} />
    </ProductShot>
  ),
  'time-and-leave': <ProductShot bar="Leave" title="December 2026" sub="Customer service · Kano" label="The team leave calendar for December 2026 with five people’s leave, and a leave approval filed as a memo."><Rows rows={leave.approved} /><LeaveCalendar /></ProductShot>,
  pay: (
    <ScreenGrab
      bar="Approvals" file="pay-run-approval.webp" width={1520} height={1804}
      alt="The December 2026 pay run waiting for second approval: net pay of ₦59,062,476.89 for 207 staff, and the balanced journal it will post."
      phone={
        <ProductShot bar="Approvals" title="Pay run approval · December 2026" sub="Finance review by Chidi Nwosu · you give the second approval" label="The December 2026 pay run waiting for second approval: net pay of ₦59.06 million for 207 staff, and the journal it will post.">
          <Stats stats={payRun.stats} /><Label>Journal preview</Label><Table data={payRun.journal} />
        </ProductShot>
      }
    />
  ),
  loans: <ProductShot bar="Loans and advances" title="Loans and advances" sub="Pay out approved loans and follow repayments" label="The loans page: ₦18,450,000 out on loan, ₦1,879,000 repaid each month, and a staff loan of ₦600,000 ready to pay out."><Stats stats={loans.stats} /><Rows rows={loans.rows} /></ProductShot>,
  books: <ProductShot bar="Journals" title="JV-2026-0347 · December 2026 pay run" sub="Posted 22/12/2026, 09:05 · automatically on approval" label="The journal the December 2026 pay run posted, by account and cost centre, with debits equal to credits."><Facts facts={journal.facts} /><Table data={journal.table} /></ProductShot>,
  statutory: <ProductShot bar="Remittances" title="Remittances · November 2026" sub="Every statutory payment for each month" label="The remittance register for November 2026: PAYE, pension and NSITF are confirmed, and the National Housing Fund is due soon."><Table data={remittances} /></ProductShot>,
  relations: <ProductShot bar="Employee relations" title="Absent without permission" sub="Query issued 02/12/2026 · memo MCG/HRM/2026/402" label="A disciplinary case file in date order: the query, the reply, the line manager’s minute and the panel hearing next."><Rows rows={caseFile} /></ProductShot>,
  exit: <ProductShot bar="Exit" title="Tunde Bakare is leaving" sub="Sales officer · Kano · last working day 31/12/2026" label="An exit case: who clears each item, and a final settlement of ₦212,290.91 waiting for second approval."><Table data={exit.table} /><Facts facts={exit.facts} /></ProductShot>,
  grow: <ProductShot bar="Performance and learning" title="2026 annual appraisal" sub="Self-reviews by 15/12 · manager reviews by 22/12" label="An appraisal cycle for 198 staff, with 131 self-reviews sent, 64 manager reviews done and progress by department."><Stats stats={appraisal.stats} /><Table data={appraisal.table} /></ProductShot>,
}

function LifecycleBlock({ stage, flip }: { stage: Stage; flip: boolean }) {
  return (
    <Section id={stage.id} tone={flip ? 'cream' : 'white'} aria-labelledby={`${stage.id}-title`} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-16" style={{ scrollMarginTop: 130 }}>
      <div className={cx(flip && 'lg:order-2')}>
        <div className="flex flex-wrap gap-2">{stage.tags.map(t => <Tag key={t} name={t} />)}</div>
        <h2 id={`${stage.id}-title`} className="t-h1 mt-5">{stage.title}</h2>
        <ul className="mt-5 grid gap-2.5">
          {stage.included.map(x => <li key={x} className="t-m flex gap-2.5"><Check aria-hidden size={18} className="mt-px shrink-0 text-green" />{x}</li>)}
        </ul>
        {stage.note && <p className="t-small mt-4 text-muted">{stage.note}</p>}
        <div className="mt-5 rounded-lg bg-lime-soft px-5 py-4"><p className="t-h6 text-green">WorkMerate difference</p><p className="t-l mt-0.5">{stage.difference}</p></div>
      </div>
      <div className="min-w-0">{shots[stage.id]}</div>
    </Section>
  )
}

export default function Features() {
  return (
    <>
      <section className="relative overflow-hidden bg-stone">
        <LineArt tone="bold" className="max-lg:hidden" /><LineArt className="lg:hidden" />
        <div className="wrap pad-y relative">
          <div className="max-w-[760px]">
            <h1 className="t-display">Everything HR, from the first vacancy to the last payslip</h1>
            <p className="t-xl mt-3 lg:mt-4">WorkMerate HR covers the whole employee lifecycle in one system, and every step leaves a record you can show an auditor.</p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-10"><Button href={`${HR}/demo`}>Book a demo</Button><Button href={`${HR}/pricing`} variant="secondary">See pricing</Button></div>
          </div>
        </div>
      </section>
      <FeaturesNav />
      {stages.map((s, i) => <LifecycleBlock key={s.id} stage={s} flip={i % 2 === 1} />)}

      <Section tone="stone" lines linesOffset={30} className="grid items-center justify-items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="t-h2">Every employee gets their own space</h2>
          <p className="t-xl mt-2">Staff check payslips with every deduction explained, request leave and salary advances, upload rent receipts for tax relief, choose whether to contribute to NHF where the law allows and download verified letters, from a phone or laptop. Approvals go to the right person automatically.</p>
        </div>
        <SelfServicePhone />
      </Section>

      <Section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="lg:order-2">
          <h2 className="t-h2">The numbers the MD asks for, on one screen</h2>
          <p className="t-xl mt-2">Role dashboards for the MD, HR and payroll, with headcount, payroll cost, pending approvals, compliance alerts and remittances due this week. Standard reports export to Excel and PDF.</p>
        </div>
        <div className="min-w-0">
          <ScreenGrab
            bar="Home" file="md-home.webp" width={1760} height={1826}
            alt="The managing director’s home page: 207 staff, December payroll cost of ₦74,060,224.07, four approvals waiting, a National Housing Fund remittance due this week, and compliance alerts."
            phone={
              <ProductShot bar="Home" title="Good morning, Adebayo" sub="Tuesday 22/12/2026 · 4 things need your decision" label="The managing director’s home page: 207 staff, payroll cost of ₦74.06 million, approvals waiting, a remittance due this week and a compliance alert.">
                <Stats stats={mdHome.stats} /><Groups groups={mdHome.groups} />
              </ProductShot>
            }
          />
        </div>
      </Section>

      <Section tone="cream"><p className="t-l text-center">Fleet, visitor front desk and staff ID cards are available as add-ons.</p></Section>
      <ClosingBand {...closing} />
    </>
  )
}
