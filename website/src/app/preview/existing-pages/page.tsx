import type { Metadata } from 'next'
import { HR } from '@/config'
import { AnnouncementBar } from '@/components/AnnouncementBar'
import { MainSiteHeader } from '@/components/MainSiteHeader'
import { ArrowLink, Button } from '@/components/ui'

export const metadata: Metadata = { title: 'Changes to the WorkMerate site – preview', robots: { index: false, follow: false } }

function Part({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return <section className="mt-12"><div className="wrap mb-4"><h2 className="t-h4">{title}</h2><p className="t-m mt-1 text-muted">{note}</p></div>{children}</section>
}

/** Prototype only: what changes on the parent site's own pages. */
export default function ExistingPages() {
  return (
    <main className="pb-24">
      <div className="wrap pt-10">
        <h1 className="t-h1">Changes to the WorkMerate site</h1>
        <p className="t-l mt-2 max-w-[760px] text-muted">These four changes belong on workmeraterp.com.ng. Open each menu to try it. In the demo, only the WorkMerate HR links open.</p>
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2"><ArrowLink href="/">See the demo homepage</ArrowLink><ArrowLink href={HR}>Back to WorkMerate HR</ArrowLink></p>
      </div>
      <Part title="Homepage (/) and main header · announcement bar, Products menu and Pricing menu" note="The header changes on every page. The announcement bar shows on the homepage for the launch period, and visitors can dismiss it.">
        <div className="min-h-[560px] border-y border-line bg-stone"><AnnouncementBar /><MainSiteHeader /></div>
      </Part>
      <Part title="HR module page (/hr) · banner" note="Directly under the hero. Nothing else on the page changes.">
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-lime-soft px-6 py-5">
            <div className="min-w-0 flex-1 basis-80"><p className="t-h5">Need more than the HR module?</p><p className="t-l mt-1">WorkMerate HR is our full HR and payroll product, with memos, verified letters and compliance proof built in.</p></div>
            <Button href={HR}>Explore WorkMerate HR</Button>
          </div>
        </div>
      </Part>
      <Part title="ERP pricing page (/pricing) · one line under the title" note="No HR prices are shown on the ERP page.">
        <div className="bg-stone"><div className="wrap py-10 text-center"><p className="t-display">Pricing built for businesses & organizations of all sizes</p><p className="t-l mt-4">Looking for WorkMerate HR? <ArrowLink href={`${HR}/pricing`}>See WorkMerate HR pricing</ArrowLink></p></div></div>
      </Part>
      <Part title="Learning page (/learning) · one link to fix" note="The McTechy “Visit Website” button goes nowhere today.">
        <p className="wrap t-l">Link it to <a className="text-green underline" href="https://mctechy.com" target="_blank" rel="noopener">https://mctechy.com</a></p>
      </Part>
    </main>
  )
}
