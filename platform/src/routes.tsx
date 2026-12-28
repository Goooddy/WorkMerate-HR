// Employee routes added batch by batch. Unbuilt paths fall through to "Coming in the next batch".
import type { ReactNode } from 'react'
import { OnboardingStart, OnboardingStep, OnboardingSent } from './screens/onboarding/Onboarding'
import { ClockPage, ClockLocation, ClockOut, OvertimeOutcome, MyTimes, EarlierTimes, DayTimes, CorrectTime } from './screens/clock/Clock'
import { LeavePage, RequestLeave, LeaveBalance } from './screens/leave/Leave'
import { CircularPage, CircularAsk, CircularReply } from './screens/memos/Circular'
import { RequestsPage, RequestDetail } from './screens/requests/Requests'
import { LettersPage, IssuedLetter, RequestLetter } from './screens/letters/Letters'
import { LoansPage, ApplyLoan, LoanStatement, EarlyRepaid, TopUp, PartnerLenders, PartnerApply, PastLoan } from './screens/loans/Loans'
import { CooperativePage } from './screens/coop/Cooperative'
import { PayslipsPage, EarlierPayslips, PayslipPage, TaxSummary, ClaimRentRelief } from './screens/pay/Payslips'
import { AskTraining, ClaimExpense, RaiseConcern, ReportSent, CheckReport, ReportReplies } from './screens/requests/NewRequests'
import { PersonalDetails, ChangeDetails, ChangeRequestPage } from './screens/me/Details'
import { ClaimRelief, TaxReliefs } from './screens/pay/Reliefs'
import { MyContract } from './screens/hr/Contracts'
import { MeRentRelief, TaxIds, JobPage, MemosPage, OldMemo, Documents, UploadMedical } from './screens/me/MyFile'
import { AssetsPage, ReportAsset, InsurancePage, AddFamily, FamilySent, FamilyOutcome, ExpensesPage, PassportPage, PassportMonth, ReferPage, ReferralsPage, ResignPage, LeavingPage, ExitSurvey, ExitSurveyDone, FinalSettlement, PensionAfter } from './screens/me/MoreMe'
import { SettingsPage, SecurityPage, ChangePassword, PrivacyPage, LocationConsent, AskQuestion, AskAnswer, AskSent, SignOutNow } from './screens/me/Settings'
import { AppraisalsPage, SelfReview, SelfReviewSent, GoalsPage, UpdateGoal, ImprovementPlan, PlanTargets, PlanComment, TrainingPage, SkillsPage, CoursePage, CourseQuiz, CourseDone } from './screens/growth/Growth'
import { ChangeSaving, Borrow, JoinCoop, JoinForm } from './screens/coop/CoopMore'
import { NotificationSettings } from './screens/home/Notifications'
import { useParams } from 'react-router-dom'
import { QueryPage, QuerySent, OutcomePage, AppealPage, GuaranteePage, AppraisalResult, StaffSurvey, SurveyDone, TransferPage, ProbationConfirmed, TransferLetter } from './screens/notes/ComesToHer'
import { MePage, Beneficiaries, ChangeBeneficiaries, ChangeBank, PensionPage, ExtraPension, NhfPage } from './screens/me/Me'

export const employeeRoutes: { path: string; element: ReactNode }[] = [
  { path: '/onboarding', element: <OnboardingStart /> },
  { path: '/onboarding/step/:n', element: <OnboardingStep /> },
  { path: '/onboarding/sent', element: <OnboardingSent /> },
  // Batch 2
  { path: '/clock', element: <ClockPage /> },
  { path: '/clock/location', element: <ClockLocation /> },
  { path: '/clock/out', element: <ClockOut /> },
  { path: '/clock/overtime/:id', element: <OvertimeOutcome /> },
  { path: '/clock/times', element: <MyTimes /> },
  { path: '/clock/times/earlier', element: <EarlierTimes /> },
  { path: '/clock/times/:day', element: <DayTimes /> },
  { path: '/clock/times/:day/correct', element: <CorrectTime /> },
  { path: '/leave', element: <LeavePage /> },
  { path: '/leave/new', element: <RequestLeave /> },
  { path: '/leave/balance', element: <LeaveBalance /> },
  { path: '/memos/:id', element: <CircularPage /> },
  { path: '/memos/:id/ask', element: <CircularAsk /> },
  { path: '/memos/:id/reply', element: <CircularReply /> },
  { path: '/requests', element: <RequestsPage /> },
  { path: '/requests/new/letter', element: <RequestLetter /> },
  { path: '/requests/:id', element: <RequestDetail /> },
  { path: '/letters', element: <LettersPage /> },
  { path: '/letters/:id', element: <IssuedLetter /> },
  { path: '/loans', element: <LoansPage /> },
  { path: '/loans/staff', element: <ApplyLoan /> },
  { path: '/loans/advance', element: <ApplyLoan advance /> },
  { path: '/loans/statement', element: <LoanStatement /> },
  { path: '/loans/statement/:id', element: <LoanStatement /> },
  { path: '/loans/past', element: <PastLoan /> },
  { path: '/loans/repaid', element: <EarlyRepaid /> },
  { path: '/loans/top-up', element: <TopUp /> },
  { path: '/loans/top-up/:id', element: <TopUp /> },
  { path: '/loans/partners', element: <PartnerLenders /> },
  { path: '/loans/partners/:id', element: <PartnerApply /> },
  { path: '/cooperative', element: <CooperativePage /> },
  { path: '/payslips', element: <PayslipsPage /> },
  { path: '/payslips/earlier', element: <EarlierPayslips /> },
  { path: '/payslips/:id', element: <PayslipPage /> },
  // Batch 3
  { path: '/tax', element: <TaxSummary /> },
  { path: '/tax/rent-relief', element: <ClaimRentRelief /> },
  { path: '/requests/new/training', element: <AskTraining /> },
  { path: '/requests/new/expense', element: <ClaimExpense /> },
  { path: '/requests/new/concern', element: <RaiseConcern /> },
  { path: '/requests/new/concern/sent', element: <ReportSent /> },
  { path: '/requests/check-report', element: <CheckReport /> },
  { path: '/requests/report/:code', element: <ReportReplies /> },
  { path: '/me/details', element: <PersonalDetails /> },
  { path: '/me/details/change', element: <ChangeDetails /> },
  { path: '/me/details/phone', element: <ChangeRequestPage /> },
  // Batch 4
  { path: '/me', element: <MePage /> },
  { path: '/me/beneficiaries', element: <Beneficiaries /> },
  { path: '/me/beneficiaries/change', element: <ChangeBeneficiaries /> },
  { path: '/me/bank', element: <ChangeBank /> },
  { path: '/me/pension', element: <PensionPage /> },
  { path: '/me/pension/extra', element: <ExtraPension /> },
  { path: '/me/nhf', element: <NhfPage /> },
  { path: '/me/rent-relief', element: <MeRentRelief /> },
  { path: '/me/tax-reliefs', element: <TaxReliefs /> },
  { path: '/me/tax-reliefs/:kind', element: <ClaimRelief /> },
  { path: '/me/tax-id', element: <TaxIds /> },
  { path: '/me/job', element: <JobPage /> },
  { path: '/me/contract', element: <MyContract /> },
  { path: '/memos', element: <MemosPage /> },
  { path: '/memos/old/:id', element: <OldMemo /> },
  { path: '/me/documents', element: <Documents /> },
  { path: '/me/documents/medical', element: <UploadMedical /> },
  { path: '/me/assets', element: <AssetsPage /> },
  { path: '/me/assets/report', element: <ReportAsset /> },
  { path: '/me/insurance', element: <InsurancePage /> },
  { path: '/me/insurance/family', element: <AddFamily /> },
  { path: '/me/insurance/family/sent', element: <FamilySent /> },
  { path: '/me/insurance/family/outcome', element: <FamilyOutcome /> },
  { path: '/expenses', element: <ExpensesPage /> },
  { path: '/passport', element: <PassportPage /> },
  { path: '/passport/:month', element: <PassportMonthRoute /> },
  { path: '/appraisals', element: <AppraisalsPage /> },
  { path: '/appraisals/self-review', element: <SelfReview /> },
  { path: '/appraisals/self-review/sent', element: <SelfReviewSent /> },
  { path: '/appraisals/goals', element: <GoalsPage /> },
  { path: '/appraisals/goals/update', element: <UpdateGoal /> },
  { path: '/appraisals/plan', element: <ImprovementPlan /> },
  { path: '/appraisals/plan/targets', element: <PlanTargets /> },
  { path: '/appraisals/plan/comment', element: <PlanComment /> },
  { path: '/training', element: <TrainingPage /> },
  { path: '/training/skills', element: <SkillsPage /> },
  { path: '/training/course', element: <CoursePage /> },
  { path: '/training/course/quiz', element: <CourseQuiz /> },
  { path: '/training/course/done', element: <CourseDone /> },
  { path: '/cooperative/saving', element: <ChangeSaving /> },
  { path: '/cooperative/borrow', element: <Borrow /> },
  { path: '/cooperative/join', element: <JoinCoop /> },
  { path: '/cooperative/join/form', element: <JoinForm /> },
  { path: '/me/refer', element: <ReferPage /> },
  { path: '/me/referrals', element: <ReferralsPage /> },
  { path: '/me/resign', element: <ResignPage /> },
  { path: '/me/leaving', element: <LeavingPage /> },
  { path: '/me/leaving/survey', element: <ExitSurvey /> },
  { path: '/me/leaving/survey/done', element: <ExitSurveyDone /> },
  { path: '/me/leaving/settlement', element: <FinalSettlement /> },
  { path: '/me/leaving/pension', element: <PensionAfter /> },
  { path: '/me/settings', element: <SettingsPage /> },
  { path: '/me/notifications', element: <NotificationSettings back="/me" backLabel="Me" /> },
  { path: '/me/security', element: <SecurityPage /> },
  { path: '/me/security/password', element: <ChangePassword /> },
  { path: '/me/privacy', element: <PrivacyPage /> },
  { path: '/me/privacy/location', element: <LocationConsent /> },
  { path: '/me/ask', element: <AskQuestion /> },
  { path: '/me/ask/answer', element: <AskAnswer /> },
  { path: '/me/ask/sent', element: <AskSent /> },
  { path: '/me/sign-out', element: <SignOutNow /> },
  // Batch 5
  { path: '/memos/query', element: <QueryPage /> },
  { path: '/memos/query/sent', element: <QuerySent /> },
  { path: '/memos/outcome/:kind', element: <OutcomePage /> },
  { path: '/memos/outcome/:kind/appeal', element: <AppealPage /> },
  { path: '/guarantee/car', element: <GuaranteePage type="car" /> },
  { path: '/guarantee/coop', element: <GuaranteePage type="coop" /> },
  { path: '/appraisals/result', element: <AppraisalResult /> },
  { path: '/notifications/survey', element: <StaffSurvey /> },
  { path: '/notifications/survey/done', element: <SurveyDone /> },
  { path: '/transfer', element: <TransferPage /> },
  { path: '/probation', element: <ProbationConfirmed /> },
  { path: '/transfer/letter', element: <TransferLetter /> },
]

function PassportMonthRoute() {
  const { month = '' } = useParams()
  return <PassportMonth month={month} />
}
