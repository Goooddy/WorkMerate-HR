// Who may open which My Space page. Each role's own My Space home is loaded only for that role.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { lazyPage } from '../../pages/load'
import { portalOf } from '../../portal/registry'
import { MySpaceHome } from './Home'
import { isShared } from './state'

const HrMySpaceHome = lazyPage(() => import('../hr/Home').then((m) => m.HrMySpaceHome))
const RecMySpaceHome = lazyPage(() => import('../rec/Home').then((m) => m.RecMySpaceHome))
const PayMySpaceHome = lazyPage(() => import('../pay/Home').then((m) => m.PayMySpaceHome))
const MdMySpaceHome = lazyPage(() => import('../md/Me').then((m) => m.MdMySpaceHome))
const PortalMySpace = lazyPage(() => import('../../portal/routes').then((m) => m.PortalMySpace))

/** My Space is the same for everyone who works at the company: only Home differs by role. The auditor and the WorkMerate team have no My Space. */
export function MySpaceGate({ path, children }: { path: string; children: ReactNode }) {
  const { account, s } = useApp()
  const role = account?.role
  const portal = portalOf(role)
  if (portal) {
    if (path === '/') return portal.mySpace && s.flags.space === 'me' ? <PortalMySpace portal={portal} /> : <Navigate to={portal.nav[0].items[0].to} replace />
    if (!portal.mySpace && !isShared(path)) return <Navigate to="/no-access" replace />
  } else if (role !== 'hod' && role !== 'hr' && role !== 'rec' && role !== 'payroll' && role !== 'md') return <>{children}</>
  if (path === '/') return s.flags.space === 'me' ? (role === 'hr' ? <HrMySpaceHome /> : role === 'rec' ? <RecMySpaceHome /> : role === 'payroll' ? <PayMySpaceHome /> : role === 'md' ? <MdMySpaceHome /> : <MySpaceHome />) : <Navigate to={'/' + role} replace />
  return <>{children}</>
}
