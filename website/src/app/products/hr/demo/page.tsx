import { Check } from 'lucide-react'
import { cover, versions, type DemoKind } from '@/content/demo-form'
import { seo } from '@/content/seo'
import { LeadForm } from '@/components/LeadForm'
import { Section } from '@/components/ui'

export const metadata = seo.demo

export default async function Demo({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams
  const kind: DemoKind = query.type === 'health-check' ? 'health-check' : 'demo'
  const v = versions[kind]
  return (
    <Section tone="cream" lines linesOffset={0} className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,500fr)_minmax(0,684fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:py-18 xl:gap-x-16">
      <div>
        <p className="t-h5 text-green">WorkMerate HR</p>
        <h1 className="t-display mt-3 lg:mt-4">{v.title}</h1>
        <p className="t-xl mt-3 lg:mt-4">{v.body}</p>
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><LeadForm key={kind} kind={kind} fail={query.simulate === 'failure'} /></div>
      <div className="self-start rounded-2xl border border-[#a5b08b] bg-white p-6 lg:mt-3">
        <h2 className="t-h3">What we’ll cover</h2>
        <ul className="mt-4 grid gap-4">
          {cover.map(c => <li key={c} className="t-h5 flex items-center gap-4"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-lime text-green"><Check aria-hidden size={16} /></span>{c}</li>)}
        </ul>
      </div>
    </Section>
  )
}
