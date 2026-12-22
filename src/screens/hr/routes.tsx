// HR manager routes, and the stand-in for the MD's second approval.
import { useEffect, type ReactNode } from 'react'
import { CircQuestionPage, CircReplyPage, GrievancePage, GrievanceReplyPage } from './Questions'
import { Navigate, useNavigate } from 'react-router-dom'
import { Memo087Page } from '../memos/Memo087'
import { useApp } from '../../store/app'
import { Page } from '../../components/Shell'
import { Alert, Btn } from '../../components/ui'
import { DelegatePage, DelegateDone } from '../hod/Approvals'
import { HR_MD_ITEMS } from '../../data/hr'
import { HrHome, HrTasks, HrMe } from './Home'
import { HrApprovalsPage, HrApprovalPage, HrApprovalDone, HrApprovalEmail } from './Approvals'
import { AishaDocuments, AishaDetailsCheck, AishaOnboarding, AssetDone, MakeOffer, OnboardingPage, PostJob, RecordAsset, RecruitmentPage } from './People'
import { AttImportPage, HrAttendancePage, HrLeavePage } from './Work'
import { AddCourse, AppraisalPage, BalancePage, KunlePlan, KunlePlanDone, OutcomesMemo, OutcomesSent, PerformanceHub, ProbationPage, RatingChanged, SkillsPage, SurveyPage, TrainingPlan } from './Growth'
import { LetterPage, LetterReturned, LettersPage, TransferLetter } from './Letters'
import { ContractChange, ContractPage, ContractsPage } from './Contracts'
import { AccountRequests, AddStaff, ChangeDone, ChangeRequestPage, ImportCheck, ImportDone, ImportStaff, OrgChart, StaffPage, StaffProfile } from './Staff'
import { CircularReads, HearingBooked, IssueQuery, KunleAppeal, KunleCase, OutcomeIssued, QuerySent, RelationsPage, SendCircular } from './Relations'
import { Certificate, ExitPage, PensionNotice, PensionSent, SaniRetirement, StartExit, TundeExit } from './Exit'
import { HrMemoRead, HrMemos, MemoReads, MemoSent, WriteMemo } from './Memos'
import { hrDecision } from './state'

function HrOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'hr') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <HrOnly>{element}</HrOnly> })
export const hrRoutes = [
  R('/hr', <HrHome />),
  R('/hr/tasks', <HrTasks />),
  R('/hr/me', <HrMe />),
  R('/hr/approvals', <HrApprovalsPage />),
  R('/hr/approvals/email', <HrApprovalEmail />),
  R('/hr/approvals/:id', <HrApprovalPage />),
  R('/hr/approvals/:id/done', <HrApprovalDone />),
  R('/hr/delegate', <DelegatePage />),
  R('/hr/delegate/done', <DelegateDone />),
  R('/hr/staff', <StaffPage />),
  R('/hr/staff/add', <AddStaff />),
  R('/hr/staff/org', <OrgChart />),
  R('/hr/staff/import', <ImportStaff />),
  R('/hr/staff/import/check', <ImportCheck />),
  R('/hr/staff/import/done', <ImportDone />),
  R('/hr/staff/accounts', <AccountRequests />),
  R('/hr/staff/changes/:id', <ChangeRequestPage />),
  R('/hr/staff/changes/:id/done', <ChangeDone />),
  R('/hr/staff/contracts', <ContractsPage />),
  R('/hr/staff/contracts/:id', <ContractPage />),
  R('/hr/staff/contracts/:id/new', <ContractChange />),
  R('/hr/staff/:id', <StaffProfile />),
  R('/hr/onboarding', <OnboardingPage />),
  R('/hr/onboarding/aisha', <AishaOnboarding />),
  R('/hr/onboarding/aisha/documents', <AishaDocuments />),
  R('/hr/onboarding/aisha/details', <AishaDetailsCheck />),
  R('/hr/onboarding/aisha/asset', <RecordAsset />),
  R('/hr/onboarding/aisha/asset/done', <AssetDone />),
  R('/hr/recruitment', <RecruitmentPage />),
  R('/hr/recruitment/post', <PostJob />),
  R('/hr/recruitment/offer', <MakeOffer />),
  R('/hr/letters', <LettersPage />),
  R('/hr/letters/transfer-fatima', <TransferLetter />),
  R('/hr/letters/:id', <LetterPage />),
  R('/hr/letters/:id/returned', <LetterReturned />),
  R('/hr/leave', <HrLeavePage />),
  R('/hr/attendance', <HrAttendancePage />),
  R('/hr/attendance/import', <AttImportPage />),
  R('/hr/performance', <PerformanceHub />),
  R('/hr/performance/probation', <ProbationPage />),
  R('/hr/performance/appraisal', <AppraisalPage />),
  R('/hr/performance/appraisal/balance', <BalancePage />),
  R('/hr/performance/appraisal/balance/musa', <RatingChanged id="musa" />),
  R('/hr/performance/appraisal/balance/halima', <RatingChanged id="halima" />),
  R('/hr/performance/appraisal/balance/grace', <RatingChanged id="grace" />),
  R('/hr/performance/appraisal/memo', <OutcomesMemo />),
  R('/hr/performance/appraisal/memo/sent', <OutcomesSent />),
  R('/hr/performance/plan/kunle', <KunlePlan />),
  R('/hr/performance/plan/kunle/done', <KunlePlanDone />),
  R('/hr/performance/skills', <SkillsPage />),
  R('/hr/performance/training', <TrainingPlan />),
  R('/hr/performance/training/add', <AddCourse />),
  R('/hr/performance/survey', <SurveyPage />),
  R('/hr/relations', <RelationsPage />),
  R('/hr/relations/query', <IssueQuery />),
  R('/hr/relations/query/sent', <QuerySent />),
  R('/hr/relations/kunle', <KunleCase />),
  R('/hr/relations/kunle/booked', <HearingBooked />),
  R('/hr/relations/kunle/outcome', <OutcomeIssued />),
  R('/hr/relations/kunle/appeal', <KunleAppeal />),
  R('/hr/relations/circular/new', <SendCircular />),
  R('/hr/relations/circular/kano', <CircularReads />),
  R('/hr/relations/circular/question', <CircQuestionPage />),
  R('/hr/relations/circular/question/reply', <CircReplyPage />),
  R('/hr/relations/grievance/aminat', <GrievancePage />),
  R('/hr/relations/grievance/aminat/reply', <GrievanceReplyPage />),
  R('/hr/exit', <ExitPage />),
  R('/hr/exit/start', <StartExit />),
  R('/hr/exit/tunde', <TundeExit />),
  R('/hr/exit/tunde/pension', <PensionNotice />),
  R('/hr/exit/tunde/pension/sent', <PensionSent />),
  R('/hr/exit/tunde/certificate', <Certificate />),
  R('/hr/exit/sani', <SaniRetirement />),
  R('/hr/memos', <HrMemos />),
  R('/hr/memos/new', <WriteMemo />),
  R('/hr/memos/new/sent', <MemoSent />),
  R('/hr/memos/christmas', <HrMemoRead />),
  R('/hr/memos/087', <Memo087Page from="hr" />),
  R('/hr/memos/:id', <MemoReads />),
  R('/hr/*', <HrComingSoon />),
]

function HrComingSoon() {
  return (
    <Page title="Reports" back="/hr" backLabel="Dashboard" width="narrow">
      <Alert tone="info" title="Not designed yet">Reports aren’t in the HR manager designs yet. Everything else in this workspace can be clicked through.</Alert>
      <Btn to="/hr">Back to Dashboard</Btn>
    </Page>
  )
}

/** Stands in for the MD: what HR sends on is decided about 20 seconds later; HR gets a toast when it lands. */
export function HrFakeMd() {
  const { s, account, toast, setFlag } = useApp()
  const nav = useNavigate()
  useEffect(() => {
    if (account?.role !== 'hr' || !s.signedIn) return
    const timers = HR_MD_ITEMS.map((it) => {
      const d = hrDecision(s, it.id)
      if (!d?.mdAt || d.mdAt <= Date.now()) return undefined
      return setTimeout(() => {
        setFlag(`hod:${s.accountEmail}:tick`, Date.now())
        const first = it.who.split(' ')[0]
        const what = it.line.split(' · ')[0].toLowerCase()
        toast({ text: d.md === 'rejected' ? `Adebayo Okafor (MD) didn’t approve ${first}’s ${what}.` : `Adebayo Okafor (MD) approved ${first}’s ${what}.`, action: { label: 'View', onClick: () => nav(it.path ?? `/hr/approvals/${it.id}/done`) } })
      }, d.mdAt - Date.now())
    })
    return () => timers.forEach((t) => t && clearTimeout(t))
  }, [s.flags, s.signedIn, s.accountEmail, account, toast, setFlag, nav, s])
  return null
}
