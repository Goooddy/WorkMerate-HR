// Group and company pages. Only logins whose account manages several companies (people.ts `group`) can open them.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { AddCompany, GroupCompanies, GroupHome, GroupReport, GroupReports } from './Group'
import { CompanyActingRules, CompanyHome, CompanyPayroll, CompanyRemittances, CompanyRun, CompanySettingsEdit, CompanySettingsPage, CompanyStaff } from './Company'

function GroupOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  return account?.group ? <>{children}</> : <Navigate to="/no-access" replace />
}
const R = (path: string, element: ReactNode) => ({ path, element: <GroupOnly>{element}</GroupOnly> })
export const groupRoutes = [
  R('/group', <GroupHome />),
  R('/group/companies', <GroupCompanies />),
  R('/group/companies/add', <AddCompany />),
  R('/group/reports', <GroupReports />),
  R('/group/reports/:kind', <GroupReport />),
  R('/company/:id', <CompanyHome />),
  R('/company/:id/staff', <CompanyStaff />),
  R('/company/:id/payroll', <CompanyPayroll />),
  R('/company/:id/payroll/:m', <CompanyRun />),
  R('/company/:id/remittances', <CompanyRemittances />),
  R('/company/:id/settings', <CompanySettingsPage />),
  R('/company/:id/settings/edit', <CompanySettingsEdit />),
  R('/company/:id/settings/acting', <CompanyActingRules />),
]
