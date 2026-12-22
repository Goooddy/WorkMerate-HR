import { HR } from '@/config'
import { callouts, markers, memoSteps, monthSteps, next, obligations, whyNow } from '@/content/compliance'
import { certificates, memo, statusPage } from '@/content/demo-data'
import { seo } from '@/content/seo'
import { LetterShot } from '@/components/LetterShot'
import { VerifyPhone } from '@/components/phones'
import { DeadlineCalendar, Facts, Groups, Label, Marker, ProductShot, Rows, ScreenGrab, StatusBadge } from '@/components/shots'
import { ArrowLink, Button, ClosingBand, IconCard, LineArt, Section, SectionHeading, Steps, Tag } from '@/components/ui'

export const metadata = seo.compliance

const statusAlt = 'The compliance status page for November 2026: remittances with receipts, certificates and annual returns. PAYE for Lagos is confirmed, the Kano annual return is due soon and the National Housing Fund is overdue.'

export default function Compliance() {
  return (
    <>
      <section className="relative overflow-hidden bg-stone">
        <LineArt tone="bold" offset={60} className="max-lg:hidden" /><LineArt className="lg:hidden" />
        <div className="wrap pad-y relative grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 className="t-display">Prove compliance any day of the year, not just at tender time</h1>
            <p className="t-xl mt-3 lg:mt-4">WorkMerate HR keeps the evidence that buyers, auditors and regulators ask for: remittance receipts, books that reconcile, certificate expiry dates and letters anyone can verify.</p>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-10"><Button href={`${HR}/demo?type=health-check`}>Get a free compliance health check</Button><Button href={`${HR}/demo`} variant="secondary">Book a demo</Button></div>
          </div>
          <ProductShot bar="Compliance" title="Certificates and annual returns" sub="Checked today, 22/12/2026, 08:00" label="Certificates and annual returns: the NSITF and ITF certificates are valid, the pension certificate is due soon and the Lagos annual return is filed."><Rows rows={certificates} /></ProductShot>
        </div>
      </section>

      <Section>
        <SectionHeading title="Why now" />
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {whyNow.map(w => <li key={w.text}><IconCard icon={w.icon} tone="lime" look="stone" title={<p className="t-h5">{w.text}</p>} /></li>)}
        </ul>
      </Section>

      <Section tone="cream">
        <SectionHeading title="One page that answers “Are we compliant this month?”" body="See whether this month’s PAYE, pension, NHF and NSITF have been paid, with the receipts attached, whether this year’s ITF is paid, and when each certificate expires. Every item is marked green, amber or red. Reminders go out 5 days and 2 days before each deadline and on the day, and anything overdue goes to the finance controller or the MD." />
        <ScreenGrab
          bar="Compliance" file="compliance-status.webp" width={2368} height={1114} alt={statusAlt}
          phone={<ProductShot bar="Compliance" title="Compliance" sub="November 2026 payroll · checked 28/12/2026, 08:00" label={statusAlt}><Groups groups={statusPage} /></ProductShot>}
        >
          {markers.map(m => <Marker key={m.n} n={m.n} className="absolute -translate-y-1/2 max-lg:size-[18px]! max-lg:text-[10px]!" style={{ right: `calc(${100 - m.x}% + 8px)`, top: `${m.y}%` }} />)}
        </ScreenGrab>
        <ol className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-6 lg:mt-8">
          {callouts.map(c => <li key={c.n} className="t-h5 flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3.5"><Marker n={c.n} /><span className="flex-1">{c.text}</span><StatusBadge tone={c.tone}>{c.badge}</StatusBadge></li>)}
        </ol>
      </Section>

      <Section>
        <SectionHeading title="What WorkMerate HR tracks" />
        <div className="overflow-hidden rounded-2xl border border-[#a5b08b] max-sm:hidden">
          <table className="w-full table-fixed text-left">
            <colgroup><col className="w-[19%]" /><col className="w-[33%]" /><col /></colgroup>
            <thead className="bg-stone"><tr className="t-h5">{['Obligation', 'The rule', 'What WorkMerate HR does'].map(h => <th key={h} scope="col" className="px-4 py-4 font-semibold lg:px-6">{h}</th>)}</tr></thead>
            <tbody>
              {obligations.map(([name, rule, does]) => (
                <tr key={name} className="border-line align-top not-first:border-t">
                  <th scope="row" className="t-h5 px-4 py-5 font-semibold lg:px-6">{name}</th><td className="t-m px-4 py-5 lg:px-6">{rule}</td><td className="t-m px-4 py-5 text-muted lg:px-6">{does}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="grid gap-4 sm:hidden">
          {obligations.map(([name, rule, does]) => (
            <li key={name} className="rounded-2xl border border-[#a5b08b] p-5">
              <h3 className="t-h4">{name}</h3>
              <dl className="t-m"><dt className="t-h6 mt-2 text-green">The rule</dt><dd className="mt-1">{rule}</dd><dt className="t-h6 mt-2.5 text-green">What WorkMerate HR does</dt><dd className="mt-1 text-muted">{does}</dd></dl>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="stone" lines>
        <SectionHeading title="Close every month with books that balance" body="Schedules come straight from the approved pay run. Once a remittance is approved, paid and its receipt uploaded, the status page turns green and the payable reconciles in your books. A difference blocks the month-end close until someone explains it." />
        <Steps steps={monthSteps} lastFull className="mt-8 grid-cols-2 sm:grid-cols-4 lg:mt-12 lg:grid-cols-7 lg:gap-x-5" />
        <div className="mt-8 grid items-center gap-6 lg:mt-12 lg:grid-cols-[minmax(0,808fr)_minmax(0,400fr)] lg:gap-10">
          <ProductShot bar="Remittances" title="Statutory deadlines · December 2026" sub="November 2026 remittances" label="A calendar of December 2026 deadlines: pension on 4 December, PAYE on 10 December, the National Housing Fund on 25 December and NSITF on 31 December. All are confirmed except the National Housing Fund, which is due soon."><DeadlineCalendar /></ProductShot>
          <div className="rounded-2xl bg-white p-6">
            <Tag name="Growth plan and up" />
            <h3 className="t-h3 mt-4">Auditor access</h3>
            <p className="t-l mt-2 text-muted">Give your auditor read-only access that ends on a date you set, and one download per period with the payroll register, journals, schedules, receipts and approval history.</p>
          </div>
        </div>
      </Section>

      <Section id="memos" className="scroll-mt-[73px]" style={{ scrollMarginTop: 73 }}>
        <SectionHeading title="Every HR decision, on the record" body="WorkMerate HR works the way your organisation already does, with formal memos instead of WhatsApp messages and loose paper." />
        <Steps steps={memoSteps} className="mt-8 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-x-8" />
        <div className="mx-auto mt-8 max-w-[960px] lg:mt-12">
          <ProductShot bar="Memos" title="Requisition · Sales officer, Kano" sub="Registry number MCG/SAL/2026/029" label="A requisition memo to the managing director, through the HR manager, from the head of sales, with its minute trail: raised, approved by HR and approved by the managing director.">
            <div className="grid items-start gap-3 sm:grid-cols-2 sm:gap-5">
              <div className="grid min-w-0 gap-3"><Label>Memo</Label><Facts narrow facts={memo.facts} /></div>
              <div className="grid min-w-0 gap-3"><Label>Minute trail</Label><Rows rows={memo.trail} /></div>
            </div>
          </ProductShot>
        </div>
      </Section>

      <Section id="letters" tone="cream" className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10 xl:gap-16" style={{ scrollMarginTop: 73 }}>
        <div className="lg:order-2">
          <h2 className="t-h2">Fake letters stop at the scan</h2>
          <p className="t-xl mt-2">Offer, employment, reference and exit letters, and certificates of service, carry a QR code. Anyone can scan it, with no sign-in, and see whether the letter is valid or revoked, who issued it and when. The holder’s name is partly masked to protect their privacy.</p>
        </div>
        <div className="flex items-center justify-center gap-6 max-sm:flex-col max-sm:gap-5 sm:max-md:[zoom:0.85] lg:max-xl:[zoom:0.85]"><LetterShot /><VerifyPhone /></div>
      </Section>

      <Section>
        <div className="rounded-2xl border border-dashed border-[#8f8c93] bg-app-bg p-6 lg:p-10">
          <div className="flex flex-wrap gap-2"><Tag name="Coming soon" /><Tag name="Compliance plan" /></div>
          <h2 className="t-h2 mt-6">Next: compliance you can share</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:gap-y-6">
            {next.map(([t, d]) => <li key={t}><h3 className="t-h5">{t}</h3><p className="t-m mt-1 text-muted">{d}</p></li>)}
          </ul>
          <ArrowLink href={`${HR}/demo`} className="mt-6">Ask about early access</ArrowLink>
        </div>
      </Section>

      <ClosingBand title="Free compliance health check" body="We’ll review your pension remittances and certificates with you and show you where the gaps are." primary={{ label: 'Book my health check', href: `${HR}/demo?type=health-check` }} secondary={null} />
      <p className="wrap t-small pb-8 text-center text-muted lg:pb-10">WorkMerate HR helps you meet your obligations. It does not replace advice from your tax adviser or lawyer.</p>
    </>
  )
}
