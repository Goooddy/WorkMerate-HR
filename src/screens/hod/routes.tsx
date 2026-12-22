// Head of department routes, workspace switching by path, and the stand-in for HR and the MD.
import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Memo087Page } from '../memos/Memo087'
import { useApp } from '../../store/app'
import { ApprovalsPage, ApprovalPage, MaternityApproved, ApprovalEmail, DelegatePage, DelegateDone } from './Approvals'
import { HodHome, MySpaceHome, HodMe, NotInMySpace } from './Home'
import { TeamPage, MemberPage, TeamLeave, TeamLeaveCalendar, Attendance, ImprovementPlan, PlanNote, ProbationReview, ProbationSent, ProbationOutcome, Leaving } from './Team'
import { HiringPage, Requisition, RequisitionOutcome, Scorecard, ScorecardSent } from './Hiring'
import { PerformancePage, Appraisal, AppraisalOutcome, Transfer, TransferOutcome } from './Performance'
import { HodMemos, HodMemo } from './Memos'
import { hodGet, isShared, type Sent } from './state'
import { HrMySpaceHome } from '../hr/Home'
import { RecMySpaceHome } from '../rec/Home'
import { PayMySpaceHome } from '../pay/Home'
import { MdMySpaceHome } from '../md/Me'
import { portalOf, portalAt } from '../../portal/registry'
import { PortalMySpace } from '../../portal/routes'

function HodOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'hod') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <HodOnly>{element}</HodOnly> })
export const hodRoutes = [
  R('/hod', <HodHome />),
  R('/hod/approvals', <ApprovalsPage />),
  R('/hod/approvals/email', <ApprovalEmail />),
  R('/hod/approvals/ml-aisha/done', <MaternityApproved />),
  R('/hod/approvals/:id', <ApprovalPage />),
  R('/hod/delegate', <DelegatePage />),
  R('/hod/delegate/done', <DelegateDone />),
  R('/hod/memos', <HodMemos />),
  R('/hod/memos/087', <Memo087Page from="hod" />),
  R('/hod/memos/:id', <HodMemo />),
  R('/hod/team', <TeamPage />),
  R('/hod/team/:id', <MemberPage />),
  R('/hod/team-leave', <TeamLeave />),
  R('/hod/team-leave/calendar', <TeamLeaveCalendar />),
  R('/hod/attendance', <Attendance />),
  R('/hod/plan', <ImprovementPlan />),
  R('/hod/plan/note', <PlanNote />),
  R('/hod/probation', <ProbationReview />),
  R('/hod/probation/sent', <ProbationSent />),
  R('/hod/probation/outcome', <ProbationOutcome />),
  R('/hod/leaving', <Leaving />),
  R('/hod/hiring', <HiringPage />),
  R('/hod/hiring/new', <Requisition />),
  R('/hod/hiring/outcome', <RequisitionOutcome />),
  R('/hod/scorecard', <Scorecard />),
  R('/hod/scorecard/sent', <ScorecardSent />),
  R('/hod/performance', <PerformancePage />),
  R('/hod/performance/halima', <Appraisal />),
  R('/hod/performance/outcome', <AppraisalOutcome />),
  R('/hod/performance/transfer', <Transfer />),
  R('/hod/performance/transfer/outcome', <TransferOutcome />),
  R('/hod/me', <HodMe />),
]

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
  return <NotInMySpace title={NAMES[seg] ?? 'My space'} />
}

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
