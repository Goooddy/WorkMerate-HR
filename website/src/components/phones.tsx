import { Check, FileText, Landmark, ShieldCheck } from 'lucide-react'
import { COMPANY } from '@/content/demo-data'
import { PhoneShot, StatusBadge } from './shots'

const card = 'rounded-lg border border-line bg-white'

export function ApprovePhone({ className }: { className?: string }) {
  return (
    <PhoneShot size="sm" title="Approve and sign" className={className} label="The managing director approves the December pay run on a phone: ₦59,062,476.89 for 207 staff, with a signature on file and a minute, “Approved. Pay before Christmas as planned.”">
      <div className="t-small">
        <p>You’re approving ₦59,062,476.89 for 207 staff, paid on 24/12/2026.</p>
        <div className={`${card} mt-3 px-2.5 py-2`}>
          <p className="text-[11px] text-muted">Your signature on file</p><p>Adebayo Okafor</p>
          <p className="mt-1.5 text-[11px] text-muted">Registry number</p><p className="mt-0.5">Given when you sign</p>
        </div>
        <p className="mt-2.5 text-[11px] text-muted">Minute (optional)</p>
        <div className="mt-0.5 min-h-[62px] rounded-lg border border-[#b9b9b9] bg-white px-2.5 py-2">Approved. Pay before Christmas as planned.</div>
        <div className="mt-3 flex items-center gap-2">
          <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-ok text-white"><Check size={12} strokeWidth={3} /></span>
          <p>I’ve checked what changed and the journal</p>
        </div>
        <p className="mt-3 rounded-md bg-green py-2.5 text-center text-[13px] font-medium text-white">Approve and sign</p>
        <p className="mt-3 rounded-md border border-[#c4c4c4] bg-white py-2.5 text-center text-[13px] font-medium">Cancel</p>
      </div>
    </PhoneShot>
  )
}

export function SelfServicePhone() {
  return (
    <PhoneShot size="lg" title="Home" label="An employee’s home page on a phone: 8 days of leave left, last pay ₦233,270.50, a circular to read and confirm, a bank change in progress, and shortcuts for leave, letters, loans and the cooperative.">
      <div className="t-small grid gap-3">
        <div><p className="text-sm leading-5 font-semibold">Good afternoon, Halima</p><p className="text-muted">Friday, 04/12/2026</p></div>
        <div className="grid grid-cols-2 gap-2.5">
          {[['Leave left', '8 days', 'See leave'], ['Last pay', '₦233,270.50', 'See payslip']].map(([a, b, c]) => (
            <div key={a} className={`${card} px-3 py-3`}><p className="text-muted">{a}</p><p className="my-1 text-sm leading-5 font-semibold">{b}</p><p className="text-green">{c}</p></div>
          ))}
        </div>
        <div className={`${card} divide-y divide-line`}>
          {([[FileText, 'Read and confirm a circular', 'Confirm by 11/12'], [Landmark, 'Bank change to Access Bank', 'With HR, then the MD']] as const).map(([Icon, a, b]) => (
            <div key={a} className="flex items-center gap-3 px-4 py-3"><Icon size={20} className="shrink-0" /><div><p className="text-sm leading-5 font-semibold">{a}</p><p className="text-muted">{b}</p></div></div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
          {['Request leave', 'Request a letter', 'Loans', 'Cooperative'].map(x => <p key={x} className={`${card} py-3.5 text-center`}>{x}</p>)}
        </div>
      </div>
    </PhoneShot>
  )
}

export function VerifyPhone() {
  return (
    <PhoneShot size="md" title="Verify a document" label="The check result on a phone: the document is valid and genuine. It is an employment letter issued to Halima B, with the rest of the name hidden, by McGeorge Consulting Ltd, Lagos, on 20/11/2026.">
      <div className={`${card} t-small px-3.5 py-4`}>
        <span className="mx-auto flex size-[50px] items-center justify-center rounded-full bg-ok-bg text-ok"><ShieldCheck size={26} /></span>
        <p className="mt-2 text-center"><StatusBadge tone="ok">Valid</StatusBadge></p>
        <p className="mt-2 mb-2.5 text-center text-sm leading-5 font-semibold whitespace-nowrap">This document is genuine</p>
        <dl className="grid gap-2">
          {[['Document', 'Employment letter'], ['Issued to', 'Halima B••• (name partly hidden)'], ['Issued by', `${COMPANY}, Lagos`], ['Date issued', '20/11/2026']].map(([k, v]) => <div key={k}><dt className="text-[11px] text-muted">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </PhoneShot>
  )
}
