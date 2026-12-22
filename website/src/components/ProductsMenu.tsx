import { ArrowRight, FileText, Users } from 'lucide-react'
import { HR, parent } from '@/config'
import { A, Tag, buttonClass, cx } from './ui'

/** The Products panel. The parent site's header and the bar above every product page share it. */
export function ProductsPanel({ onPick, flat }: { onPick?: () => void; flat?: boolean }) {
  return (
    <div className={cx('text-left', flat ? 'grid gap-4 pt-1 pb-3' : 'grid w-[460px] gap-5 rounded-2xl bg-white p-6 shadow-[0_16px_40px_-8px_rgba(31,41,10,0.24)]')}>
      <A href={HR} onClick={onPick} className="group flex items-start gap-4 rounded-lg">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-lime text-green"><Users aria-hidden size={22} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-base font-semibold group-hover:text-green">WorkMerate HR <Tag name="New" /></span>
          <span className="t-small mt-0.5 block text-muted">HR, payroll and compliance proof for Nigerian organisations</span>
        </span>
        <ArrowRight aria-hidden size={20} className="mt-3 shrink-0 text-green transition-transform group-hover:translate-x-0.5" />
      </A>
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-stone text-muted"><FileText aria-hidden size={22} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-base font-semibold text-muted">WorkMerate E-memo <Tag name="Coming soon" /></span>
          <span className="t-small mt-0.5 block text-muted">Formal memos, minutes and document management</span>
        </span>
      </div>
      <A href={parent('/contact-us')} onClick={onPick} className={buttonClass('primary', 'card')}>Talk to sales</A>
    </div>
  )
}
