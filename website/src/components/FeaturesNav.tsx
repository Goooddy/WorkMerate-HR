'use client'
import { useEffect, useRef, useState } from 'react'
import { stages } from '@/content/features'
import { cx } from './ui'

/** The sticky row of stages. It marks the stage in view and keeps that item visible when the row scrolls sideways. */
export function FeaturesNav() {
  const [on, setOn] = useState(stages[0].id)
  const row = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      let current = stages[0].id
      for (const s of stages) if ((document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= 200) current = s.id
      setOn(current)
    }
    const onScroll = () => { frame ||= requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame) }
  }, [])

  useEffect(() => {
    const list = row.current
    const item = list?.querySelector<HTMLElement>('[aria-current]')
    if (list && item) list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2 })
  }, [on])

  return (
    <nav aria-label="Employee lifecycle" className="sticky top-[73px] z-30 border-b border-line bg-white">
      <ul ref={row} className="wrap relative flex gap-1 overflow-x-auto py-3 [scrollbar-width:none] xl:justify-between">
        {stages.map(s => (
          <li key={s.id} className="shrink-0">
            <a href={`#${s.id}`} aria-current={on === s.id ? 'location' : undefined} className={cx('t-button block rounded-lg px-3 py-2 whitespace-nowrap focus-visible:-outline-offset-2', on === s.id ? 'bg-green text-white focus-visible:outline-white' : 'hover:text-green')}>{s.nav}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
