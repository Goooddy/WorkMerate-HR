// HR manager routes, and the stand-in for the MD's second approval.
import { useEffect, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { Page } from '../../components/Shell'
import { Alert, Btn } from '../../components/ui'
import { DelegatePage, DelegateDone } from '../hod/Approvals'
import { HR_MD_ITEMS } from '../../data/hr'
import { HrHome, HrTasks, HrMe } from './Home'
import { HrApprovalsPage, HrApprovalPage, HrApprovalDone, HrApprovalEmail } from './Approvals'
import { AishaDocuments, AishaOnboarding, AssetDone, MakeOffer, OnboardingPage, PostJob, RecordAsset, RecruitmentPage } from './People'
import { LetterPage, LetterReturned, LettersPage, TransferLetter } from './Letters'
import { AccountRequests, AddStaff, ChangeDone, ChangeRequestPage, ImportCheck, ImportDone, ImportStaff, OrgChart, StaffPage, StaffProfile } from './Staff'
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
  R('/hr/staff/:id', <StaffProfile />),
  R('/hr/onboarding', <OnboardingPage />),
  R('/hr/onboarding/aisha', <AishaOnboarding />),
  R('/hr/onboarding/aisha/documents', <AishaDocuments />),
  R('/hr/onboarding/aisha/asset', <RecordAsset />),
  R('/hr/onboarding/aisha/asset/done', <AssetDone />),
  R('/hr/recruitment', <RecruitmentPage />),
  R('/hr/recruitment/post', <PostJob />),
  R('/hr/recruitment/offer', <MakeOffer />),
  R('/hr/letters', <LettersPage />),
  R('/hr/letters/transfer-fatima', <TransferLetter />),
  R('/hr/letters/:id', <LetterPage />),
  R('/hr/letters/:id/returned', <LetterReturned />),
  R('/hr/*', <HrComingSoon />),
]

function HrComingSoon() {
  return (
    <Page title="Coming soon" back="/hr" backLabel="Dashboard" width="narrow">
      <Alert tone="info" title="Coming in the next batch">This part of the HR manager workspace is being built. Approvals, Home and your tasks work now.</Alert>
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
