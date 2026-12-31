// Managing Director routes (Adebayo Okafor and Olumide Bankole sign in to the /md workspace).
// The pay run, settlement and grade change pages live with payroll (/md/approvals/md-*, see pay/routes.tsx).
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { Memo087Page } from '../memos/Memo087'
import { useApp } from '../../store/app'
import { MdHome, MdApprovals, MdAccountsWaiting, MdItemRoute, MdOutcomeRoute } from './Approvals'
import {
  MdPeople, MdWb, MdWbReplied, MdWbClosed, MdPayroll, MdCompliance, MdCertificate, MdRisk, MdNhfOverdue, MdNhfReminded,
  MdTenders, MdTender, MdTenderDone, MdTenderActivity, MdRules, MdRuleChange, MdActingRules, MdAdmins, MdAuditor, MdPlan, MdInvoices, MdLocked,
  MdSupport, MdSupportDone, MdReports, MdCostReport, MdAudit,
} from './Company'
import { MdTenderPreview } from './TenderPreview'
import { MdMemos, MdMemo031, MdCircular, MdMe, MdSettings, MdDelegate, MdDelegateDone, MdDelegateStopped } from './Me'

export function MdOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'md') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <MdOnly>{element}</MdOnly> })
export const mdRoutes = [
  R('/md', <MdHome />),
  R('/md/approvals', <MdApprovals />),
  R('/md/approvals/:key', <MdItemRoute />),
  R('/md/done/:key', <MdOutcomeRoute />),
  R('/md/memos', <MdMemos />),
  R('/md/memos/031', <MdMemo031 />),
  R('/md/memos/circular', <MdCircular />),
  R('/md/memos/087', <Memo087Page from="md" />),
  R('/md/memos/:key', <MdItemRoute />),
  R('/md/people', <MdPeople />),
  R('/md/people/wb', <MdWb />),
  R('/md/people/wb/replied', <MdWbReplied />),
  R('/md/people/wb/closed', <MdWbClosed />),
  R('/md/payroll', <MdPayroll />),
  R('/md/compliance', <MdCompliance />),
  R('/md/compliance/nsitf', <MdCertificate />),
  R('/md/compliance/risk', <MdRisk />),
  R('/md/compliance/nhf', <MdNhfOverdue />),
  R('/md/compliance/nhf/reminded', <MdNhfReminded />),
  R('/md/tender-packs', <MdTenders />),
  R('/md/tender-packs/:id', <MdTender />),
  R('/md/tender-packs/:id/preview', <MdTenderPreview />),
  R('/md/tender-packs/:id/done', <MdTenderDone />),
  R('/md/tender-packs/:id/activity', <MdTenderActivity />),
  R('/md/reports', <MdReports />),
  R('/md/reports/cost', <MdCostReport />),
  R('/md/rules', <MdRules />),
  R('/md/rules/change', <MdRuleChange />),
  R('/md/rules/acting', <MdActingRules />),
  R('/md/admin-users', <MdAdmins />),
  R('/md/admin-users/waiting', <MdAccountsWaiting />),
  R('/md/admin-users/auditor', <MdAuditor />),
  R('/md/admin-users/:key', <MdItemRoute />),
  R('/md/plan', <MdPlan />),
  R('/md/plan/invoices', <MdInvoices />),
  R('/md/plan/companies', <MdLocked />),
  R('/md/support', <MdSupport />),
  R('/md/support/done', <MdSupportDone />),
  R('/md/audit', <MdAudit />),
  R('/md/me', <MdMe />),
  R('/md/settings', <MdSettings />),
  R('/md/delegate', <MdDelegate />),
  R('/md/delegate/done', <MdDelegateDone />),
  R('/md/delegate/stopped', <MdDelegateStopped />),
]
