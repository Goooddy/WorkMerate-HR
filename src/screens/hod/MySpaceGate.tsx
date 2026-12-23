// Who may open which My Space page. Each role's own My Space home is loaded only for that role.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { lazyPage } from '../../pages/load'
import { portalOf } from '../../portal/registry'
import { MySpaceHome, NotInMySpace } from './Home'
import { isShared } from './state'

const HrMySpaceHome = lazyPage(() => import('../hr/Home').then((m) => m.HrMySpaceHome))
const RecMySpaceHome = lazyPage(() => import('../rec/Home').then((m) => m.RecMySpaceHome))
const PayMySpaceHome = lazyPage(() => import('../pay/Home').then((m) => m.PayMySpaceHome))
const MdMySpaceHome = lazyPage(() => import('../md/Me').then((m) => m.MdMySpaceHome))
const PortalMySpace = lazyPage(() => import('../../portal/routes').then((m) => m.PortalMySpace))

/** My space pages a head of department can open in this prototype (D8 · 01 – 03 plus their own file). */
const MY_SPACE = ['/', '/leave', '/leave/new', '/leave/balance', '/requests', '/requests/:id', '/me', '/me/details', '/me/job', '/me/tax-id', '/me/bank', '/me/pension', '/me/ask', '/me/ask/answer', '/me/ask/sent']
const NAMES: Record<string, string> = { payslips: 'Payslips', letters: 'Letters', loans: 'Loans', cooperative: 'Cooperative', clock: 'Clock in', memos: 'Memos', expenses: 'Expenses', passport: 'Contribution passport', appraisals: 'Appraisals', training: 'Training', tax: 'Tax', transfer: 'Transfer' }

/** In My space, heads of department see their own Home; other employee pages not designed for them say so. */
export function MySpaceGate({ path, children }: { path: string; children: ReactNode }) {
  const { account, s } = useApp()
  const role = account?.role
  const portal = portalOf(role)
  if (portal) {
    if (path === '/') return portal.mySpace && s.flags.space === 'me' ? <PortalMySpace portal={portal} /> : <Navigate to={portal.nav[0].items[0].to} replace />
    if (!portal.mySpace && !isShared(path)) return <Navigate to="/no-access" replace />
  } else if (role !== 'hod' && role !== 'hr' && role !== 'rec' && role !== 'payroll' && role !== 'md') return <>{children}</>
  if (path === '/') return s.flags.space === 'me' ? (role === 'hr' ? <HrMySpaceHome /> : role === 'rec' ? <RecMySpaceHome /> : role === 'payroll' ? <PayMySpaceHome /> : role === 'md' ? <MdMySpaceHome /> : <MySpaceHome />) : <Navigate to={'/' + role} replace />
  if (MY_SPACE.includes(path) || isShared(path)) return <>{children}</>
  const seg = path.split('/')[1]
  return <NotInMySpace title={NAMES[seg] ?? 'My Space'} />
}
