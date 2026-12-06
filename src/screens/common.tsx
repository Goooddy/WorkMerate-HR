// Small pieces shared by the employee flows: status timelines, result screens, request helpers.
import type { ReactNode } from 'react'
import { CheckIcon, HourglassMediumIcon, XIcon } from '@phosphor-icons/react'
import { cx } from '../components/ui'
import { useApp } from '../store/app'
import { PEOPLE } from '../data/people'

export interface TlItem { title: ReactNode; sub?: ReactNode; state: 'done' | 'now' | 'todo' | 'bad' }

export function Timeline({ items }: { items: TlItem[] }) {
  return (
    <div className="timeline card">
      {items.map((it, i) => (
        <div key={i} className={cx('tl', it.state)}>
          <span className="dotc">{it.state === 'done' ? <CheckIcon weight="bold" /> : it.state === 'now' ? <HourglassMediumIcon /> : it.state === 'bad' ? <XIcon weight="bold" /> : null}</span>
          <span className="t"><span className="label">{it.title}</span>{it.sub && <span className="small c2 num">{it.sub}</span>}</span>
        </div>
      ))}
    </div>
  )
}

/** Left-aligned result header used on status and outcome pages (ring icon, title, text). */
export function ResultHead({ tone, icon, title, children, overline }: { tone: 'success' | 'error' | 'warning' | 'info' | 'neutral'; icon: ReactNode; title: ReactNode; children?: ReactNode; overline?: ReactNode }) {
  return (
    <div className="hero result-head">
      <span className={cx('ring', tone)}>{icon}</span>
      {overline}
      <h1 className="h2">{title}</h1>
      {children && <div className="body c2">{children}</div>}
    </div>
  )
}

/** The person's manager, split for use in sentences ("Ask Bala to …"). */
export function useManager() {
  const { person } = useApp()
  const name = person.manager
  return { name, first: name.split(' ')[0], title: person.managerTitle }
}

export const nowTime = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export const personName = (id: keyof typeof PEOPLE) => `${PEOPLE[id].first} ${PEOPLE[id].last}`
