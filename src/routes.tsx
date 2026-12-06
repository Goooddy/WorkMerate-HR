// Employee routes added batch by batch. Unbuilt paths fall through to "Coming in the next batch".
import type { ReactNode } from 'react'
import { OnboardingStart, OnboardingStep, OnboardingSent } from './screens/onboarding/Onboarding'
import { ClockPage, ClockLocation, ClockOut, OvertimeOutcome, MyTimes, DayTimes, CorrectTime } from './screens/clock/Clock'
import { LeavePage, RequestLeave, LeaveBalance } from './screens/leave/Leave'
import { CircularPage, CircularAsk } from './screens/memos/Circular'
import { RequestsPage, RequestDetail } from './screens/requests/Requests'
import { LettersPage, IssuedLetter, RequestLetter } from './screens/letters/Letters'
import { LoansPage, ApplyLoan, LoanStatement, EarlyRepaid, TopUp, PartnerLenders, PartnerApply } from './screens/loans/Loans'
import { CooperativePage } from './screens/coop/Cooperative'
import { PayslipsPage, PayslipPage, TaxSummary, ClaimRentRelief } from './screens/pay/Payslips'
import { AskTraining, ClaimExpense, RaiseConcern, ReportSent, CheckReport, ReportReplies } from './screens/requests/NewRequests'
import { PersonalDetails, ChangeDetails } from './screens/me/Details'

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
  { path: '/clock/times/:day', element: <DayTimes /> },
  { path: '/clock/times/:day/correct', element: <CorrectTime /> },
  { path: '/leave', element: <LeavePage /> },
  { path: '/leave/new', element: <RequestLeave /> },
  { path: '/leave/balance', element: <LeaveBalance /> },
  { path: '/memos/:id', element: <CircularPage /> },
  { path: '/memos/:id/ask', element: <CircularAsk /> },
  { path: '/requests', element: <RequestsPage /> },
  { path: '/requests/new/letter', element: <RequestLetter /> },
  { path: '/requests/:id', element: <RequestDetail /> },
  { path: '/letters', element: <LettersPage /> },
  { path: '/letters/:id', element: <IssuedLetter /> },
  { path: '/loans', element: <LoansPage /> },
  { path: '/loans/staff', element: <ApplyLoan /> },
  { path: '/loans/advance', element: <ApplyLoan advance /> },
  { path: '/loans/statement', element: <LoanStatement /> },
  { path: '/loans/repaid', element: <EarlyRepaid /> },
  { path: '/loans/top-up', element: <TopUp /> },
  { path: '/loans/partners', element: <PartnerLenders /> },
  { path: '/loans/partners/:id', element: <PartnerApply /> },
  { path: '/cooperative', element: <CooperativePage /> },
  { path: '/payslips', element: <PayslipsPage /> },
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
]
