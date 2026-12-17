// Payroll and finance routes (Ibrahim Musa, Chidi Nwosu and the MD sign in to the /payroll workspace).
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { PayHome, PayAccounting, PayMe, PayComingSoon } from './Home'
import {
  PayApprovals, ReviewRun, ReviewRunApprove, ReviewRunBack, ReviewRunDone, CorrectionApproval, CorrectionNo, CorrectionDone,
  OneOffApproval, OneOffNo, OneOffDone, MdRun, MdRunSign, MdRunReject, MdRunDone, MdSettle, MdSettleReject, MdSettleDone,
} from './Approvals'
import {
  PayRuns, StartRun, RunPage, FixBello, FixHauwa, Register, SubmitRun, MarkPaid, RunComplete, Reverse, ReverseSent, NovRun, JanRun,
  OneOffs, NewOneOff, OneOffSent, Leavers, TundeSettlement, TundeSent,
} from './Runs'
import {
  PayLoans, LoanPage, OwnAdvance, PayoutApproval, PayoutNo, PayoutDone, PayCooperative, PaySociety, SocietySent, SocietyRecord, SocietyDone, CoopDecember,
  RentCheck, RentNo, RentDone, NhfNote, PayExpenses, KunleExpense,
} from './Money'
import { PayMapping, MappingChange, MappingSaved, PayJournals, JournalDec, JournalQueued, PayReconciliation, ExplainDifference, ClosePeriod, PeriodClosed, PayAudit, AuditNov } from './Accounting'
import { PayStatutory, NhfPage, NhfSent, PensionPage, PayeKano, WhtPage, OverduePage, FileReturn } from './Statutory'

function PayOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'payroll') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <PayOnly>{element}</PayOnly> })
export const payRoutes = [
  R('/payroll', <PayHome />),
  R('/payroll/approvals', <PayApprovals />),
  R('/payroll/approvals/run', <ReviewRun />),
  R('/payroll/approvals/run/approve', <ReviewRunApprove />),
  R('/payroll/approvals/run/back', <ReviewRunBack />),
  R('/payroll/approvals/run/done', <ReviewRunDone />),
  R('/payroll/approvals/corr', <CorrectionApproval />),
  R('/payroll/approvals/corr/no', <CorrectionNo />),
  R('/payroll/approvals/corr/done', <CorrectionDone />),
  R('/payroll/approvals/oneoff', <OneOffApproval />),
  R('/payroll/approvals/oneoff/no', <OneOffNo />),
  R('/payroll/approvals/oneoff/done', <OneOffDone />),
  R('/payroll/approvals/md-run', <MdRun />),
  R('/payroll/approvals/md-run/sign', <MdRunSign />),
  R('/payroll/approvals/md-run/reject', <MdRunReject />),
  R('/payroll/approvals/md-run/done', <MdRunDone />),
  R('/payroll/approvals/md-settle', <MdSettle />),
  R('/payroll/approvals/md-settle/reject', <MdSettleReject />),
  R('/payroll/approvals/md-settle/done', <MdSettleDone />),
  R('/payroll/runs', <PayRuns />),
  R('/payroll/runs/start', <StartRun />),
  R('/payroll/runs/dec', <RunPage />),
  R('/payroll/runs/dec/fix/bello', <FixBello />),
  R('/payroll/runs/dec/fix/hauwa', <FixHauwa />),
  R('/payroll/runs/dec/register', <Register />),
  R('/payroll/runs/dec/submit', <SubmitRun />),
  R('/payroll/runs/dec/paid', <MarkPaid />),
  R('/payroll/runs/dec/complete', <RunComplete />),
  R('/payroll/runs/dec/reverse', <Reverse />),
  R('/payroll/runs/dec/reverse/sent', <ReverseSent />),
  R('/payroll/runs/nov', <NovRun />),
  R('/payroll/runs/jan', <JanRun />),
  R('/payroll/runs/oneoff', <OneOffs />),
  R('/payroll/runs/oneoff/new', <NewOneOff />),
  R('/payroll/runs/oneoff/sent', <OneOffSent />),
  R('/payroll/runs/leavers', <Leavers />),
  R('/payroll/runs/leavers/tunde', <TundeSettlement />),
  R('/payroll/runs/leavers/tunde/sent', <TundeSent />),
  R('/payroll/approvals/rent/:who', <RentCheck />),
  R('/payroll/approvals/rent/:who/no', <RentNo />),
  R('/payroll/approvals/rent/:who/done', <RentDone />),
  R('/payroll/approvals/nhf-halima', <NhfNote />),
  R('/payroll/approvals/:flow', <PayoutApproval />),
  R('/payroll/approvals/:flow/no', <PayoutNo />),
  R('/payroll/approvals/:flow/done', <PayoutDone />),
  R('/payroll/loans', <PayLoans />),
  R('/payroll/loans/ibrahim', <OwnAdvance />),
  R('/payroll/loans/:who', <LoanPage />),
  R('/payroll/loans/:who/sent', <LoanPage />),
  R('/payroll/cooperative', <PayCooperative />),
  R('/payroll/cooperative/december', <CoopDecember />),
  R('/payroll/cooperative/pay', <PaySociety />),
  R('/payroll/cooperative/pay/sent', <SocietySent />),
  R('/payroll/cooperative/pay/record', <SocietyRecord />),
  R('/payroll/cooperative/pay/done', <SocietyDone />),
  R('/payroll/expenses', <PayExpenses />),
  R('/payroll/expenses/december', <PayExpenses />),
  R('/payroll/expenses/kunle/sent', <KunleExpense />),
  R('/payroll/statutory', <PayStatutory />),
  R('/payroll/statutory/nhf', <NhfPage />),
  R('/payroll/statutory/nhf/sent', <NhfSent />),
  R('/payroll/statutory/pension', <PensionPage />),
  R('/payroll/statutory/paye-kano', <PayeKano />),
  R('/payroll/statutory/wht', <WhtPage />),
  R('/payroll/statutory/overdue', <OverduePage />),
  R('/payroll/statutory/returns', <Navigate to="/payroll/statutory?tab=returns" replace />),
  R('/payroll/statutory/returns/lagos', <FileReturn />),
  R('/payroll/mapping', <PayMapping />),
  R('/payroll/mapping/advances', <MappingChange />),
  R('/payroll/mapping/saved', <MappingSaved />),
  R('/payroll/journals', <PayJournals />),
  R('/payroll/journals/0347', <JournalDec />),
  R('/payroll/journals/0331', <JournalQueued />),
  R('/payroll/reconciliation', <PayReconciliation />),
  R('/payroll/reconciliation/explain', <ExplainDifference />),
  R('/payroll/reconciliation/close', <ClosePeriod />),
  R('/payroll/reconciliation/closed', <PeriodClosed />),
  R('/payroll/audit', <PayAudit />),
  R('/payroll/audit/nov', <AuditNov />),
  R('/payroll/accounting', <PayAccounting />),
  R('/payroll/me', <PayMe />),
  R('/payroll/*', <PayComingSoon />),
]
