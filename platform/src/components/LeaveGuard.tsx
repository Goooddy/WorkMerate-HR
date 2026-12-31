// "Leave without finishing?" — when she has started filling something in and taps the menu, the top bar,
// a back link or the browser's back button, ask before leaving (Goodness, 06/12; RESERVATIONS #54).
import { useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation } from 'react-router-dom'
import { Btn, Sheet } from './ui'
import { pageOpened, setFilling } from '../pages/update'

/** Places whose taps leave the current task: menus, bars and "← parent" links. */
const CHROME = '.sidenav, header.topbar, .bottomnav, .backlink, .popover, .menu, [data-leave]'
/** Inputs that never count as "started": search and filters. */
const NOT_WORK = '.topbar-search, .filter-bar, .search-page, [data-nodirty]'

export function LeaveGuard() {
  const { pathname } = useLocation()
  const [dirty, setDirty] = useState(false)
  const fromChrome = useRef(false)

  useEffect(() => { setDirty(false) }, [pathname])
  useEffect(() => { setFilling(dirty) }, [dirty])
  useEffect(() => { pageOpened() }, [pathname])

  useEffect(() => {
    const mark = (e: Event) => {
      const t = e.target as HTMLElement | null
      if (!t || !t.closest('main') || t.closest(NOT_WORK)) return
      if (t.matches('input, textarea, select') || t.closest('[role="option"], [role="radiogroup"], .cal')) setDirty(true)
    }
    const down = (e: Event) => { fromChrome.current = !!(e.target as HTMLElement | null)?.closest(CHROME) }
    document.addEventListener('input', mark, true)
    document.addEventListener('change', mark, true)
    document.addEventListener('click', mark, true)
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', down, true)
    return () => {
      document.removeEventListener('input', mark, true)
      document.removeEventListener('change', mark, true)
      document.removeEventListener('click', mark, true)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', down, true)
    }
  }, [])

  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const blocker = useBlocker(({ currentLocation, nextLocation, historyAction }) =>
    dirty && currentLocation.pathname !== nextLocation.pathname && (fromChrome.current || historyAction === 'POP'))

  if (blocker.state !== 'blocked') return null
  return (
    <Sheet title="Leave without saving?" onClose={() => blocker.reset?.()}>
      <p className="body c2">What you have filled in here will not be saved.</p>
      <div className="stack gsm">
        <Btn block onClick={() => blocker.reset?.()}>Stay and finish</Btn>
        <Btn block v="secondary" className="danger-outline" onClick={() => { setDirty(false); blocker.proceed?.() }}>Leave</Btn>
      </div>
    </Sheet>
  )
}
