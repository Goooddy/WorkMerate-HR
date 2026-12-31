// Moving through a long list one page at a time.
import { useState, type ReactNode } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Btn } from './ui'

/** Table footer: "Showing 1–11 of 214 · Page 1 of 20" with page buttons. */
export function TableFoot({ left, page = 'Page 1 of 1', onPage, onBack }: { left: ReactNode; page?: string; onPage?: () => void; onBack?: () => void }) {
  return (
    <div className="table-foot row gsm">
      <span className="small c2 grow num">{left}</span>
      <Btn v="secondary" size="sm" disabled={!onBack} onClick={onBack} aria-label="Previous page" icon={<CaretLeftIcon />} />
      <span className="small c2 num">{page}</span>
      <Btn v="secondary" size="sm" disabled={!onPage} onClick={onPage} aria-label="Next page" icon={<CaretRightIcon />} />
    </div>
  )
}

/** One page of a long list, and the footer that moves through it. `n` rows a page; `reset` returns to page 1 when it changes. */
export function usePages<T>(rows: T[], n: number, reset = '') {
  const [at, setAt] = useState({ page: 0, reset })
  const pages = Math.max(1, Math.ceil(rows.length / n))
  const page = at.reset === reset ? Math.min(at.page, pages - 1) : 0
  const go = (p: number) => setAt({ page: p, reset })
  const from = page * n
  return {
    shown: rows.slice(from, from + n), page,
    range: rows.length ? `${from + 1}–${Math.min(from + n, rows.length)}` : '0',
    foot: { page: `Page ${page + 1} of ${pages}`, onPage: page < pages - 1 ? () => go(page + 1) : undefined, onBack: page > 0 ? () => go(page - 1) : undefined },
  }
}
