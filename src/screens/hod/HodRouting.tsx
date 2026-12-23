import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../store/app'
import { portalOf, portalAt } from '../../portal/registry'
import { isShared } from './state'

/** Keeps the workspace in step with the page: /hod pages are Head of department, employee pages are My space. */
export function HodRouting() {
  const { account, s, setFlag } = useApp()
  const { pathname } = useLocation()
  const last = useRef('')
  useEffect(() => {
    // Only when the page changes: switching workspace sets the flag a moment before the new page renders.
    if (last.current === pathname) return
    last.current = pathname
    const role = account?.role
    const portal = portalOf(role)
    if (portal && s.signedIn) {
      const own = portalAt(pathname) === portal
      if (own && s.flags.space !== role) setFlag('space', role)
      else if (portal.mySpace && !own && pathname !== '/' && !isShared(pathname) && !pathname.startsWith('/sign-in') && s.flags.space !== 'me') setFlag('space', 'me')
      return
    }
    if ((role !== 'hod' && role !== 'hr' && role !== 'rec' && role !== 'payroll' && role !== 'md') || !s.signedIn) return
    const own = pathname === '/' + role || pathname.startsWith('/' + role + '/')
    if (own && s.flags.space !== role) setFlag('space', role)
    else if (!own && pathname !== '/' && !isShared(pathname) && !pathname.startsWith('/sign-in') && s.flags.space !== 'me') setFlag('space', 'me')
  }, [pathname, account, s.signedIn, s.flags.space, setFlag])
  return null
}
