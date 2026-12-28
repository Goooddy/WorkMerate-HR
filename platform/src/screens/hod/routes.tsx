// Head of department routes.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Memo087Page } from '../memos/Memo087'
import { useApp } from '../../store/app'
import { ApprovalsPage, ApprovalPage, MaternityApproved, ApprovalEmail, DelegatePage, DelegateDone } from './Approvals'
import { HodHome, HodMe } from './Home'
import { TeamPage, MemberPage, TeamLeave, TeamLeaveCalendar, Attendance, ImprovementPlan, PlanNote, ProbationReview, ProbationSent, ProbationOutcome, Leaving } from './Team'
import { HiringPage, Requisition, RequisitionOutcome, Scorecard, ScorecardSent } from './Hiring'
import { PerformancePage, Appraisal, AppraisalOutcome, Transfer, TransferOutcome } from './Performance'
import { ActingStatus, AppointActing } from './Acting'
import { HodMemos, HodMemo } from './Memos'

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
  R('/hod/performance/acting', <AppointActing />),
  R('/hod/performance/acting/:id', <ActingStatus />),
  R('/hod/performance/transfer', <Transfer />),
  R('/hod/performance/transfer/outcome', <TransferOutcome />),
  R('/hod/me', <HodMe />),
]
