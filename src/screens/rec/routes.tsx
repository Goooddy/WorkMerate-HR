// Recruitment workspace routes (Tolulope Ade, HR officer).
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { Page } from '../../components/Shell'
import { Alert, Btn } from '../../components/ui'
import { RecHome, RecMe, RecMemos } from './Home'
import { HodHire, HodHireDone, HodOffer, HodOfferDone, HodShortlist, HodShortlistDone, KhadijaScorecard, KhadijaScorecardSent } from './Hod'
import { EditOffer, MakeOffer, OfferPage, OffersPage } from './Offers'
import { JobAbout, JobClosed, JobPosted, JobsPage, PostJob, Requisition029, RequisitionSupervisor, Requisitions } from './Jobs'
import { CandidatesPage, PoolPerson, RecordCheck, ReferralsPage, TalentPool } from './Candidates'
import { HireChoice, HireSent, InterviewsPage, InvitesSent, JoyPage, SchedulePage, ScorecardsPage, ScoresPage, ShortlistPage, ShortlistSent } from './Interviews'
import { StartOnboarding } from './Onboarding'
import { AiOrder, AiPage, AiSetup, AiSummary, TestResult } from './Ai'
import { AcceptOffer, CandidateOffer, CareersApply, CareersApplyAi, CareersSentAi, CareersHub, CareersJob, CareersSent, DeclineOffer, JoyMove, JoyStatus, VerifyDoc } from './Careers'
import { AccountInvite, KhadijaStatus, OfferLetter, PoolQuestion, TrackSent, TrackStart } from './Candidate'
import { SharedPack, VerifyStart } from './Verify'
import { AddCandidate, CandidatePage, CandidateSent, PipelinePage, RejectedPage } from './Pipeline'

function RecOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'rec') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <RecOnly>{element}</RecOnly> })
export const recRoutes = [
  R('/rec', <RecHome />),
  R('/rec/me', <RecMe />),
  R('/rec/memos', <RecMemos />),
  R('/rec/requisitions', <Requisitions />),
  R('/rec/requisitions/029', <Requisition029 />),
  R('/rec/requisitions/supervisor', <RequisitionSupervisor />),
  R('/rec/jobs', <JobsPage />),
  R('/rec/jobs/029/post', <PostJob />),
  R('/rec/jobs/029/posted', <JobPosted />),
  R('/rec/jobs/021/about', <JobAbout job="021" />),
  R('/rec/jobs/093/about', <JobAbout job="093" />),
  R('/rec/jobs/029/about', <JobAbout job="029" />),
  R('/rec/jobs/093/closed', <JobClosed />),
  R('/rec/jobs/:job', <PipelinePage />),
  R('/rec/jobs/:job/rejected', <RejectedPage />),
  R('/rec/candidates', <CandidatesPage />),
  R('/rec/candidates/:id/check', <RecordCheck />),
  R('/rec/referrals', <ReferralsPage />),
  R('/rec/talent-pool', <TalentPool />),
  R('/rec/talent-pool/:id', <PoolPerson />),
  R('/rec/interviews', <InterviewsPage />),
  R('/rec/interviews/shortlist', <ShortlistPage />),
  R('/rec/interviews/shortlist/sent', <ShortlistSent />),
  R('/rec/interviews/schedule', <SchedulePage />),
  R('/rec/interviews/schedule/sent', <InvitesSent />),
  R('/rec/interviews/joy', <JoyPage />),
  R('/rec/interviews/scorecards', <ScorecardsPage />),
  R('/rec/interviews/scores', <ScoresPage />),
  R('/rec/interviews/hire', <HireChoice />),
  R('/rec/interviews/hire/sent', <HireSent />),
  R('/rec/candidates/add', <AddCandidate />),
  R('/rec/candidates/add/sent', <CandidateSent />),
  R('/rec/candidates/:id', <CandidatePage />),
  R('/rec/offers', <OffersPage />),
  R('/rec/offers/:who', <OfferPage />),
  R('/rec/offers/:who/new', <MakeOffer />),
  R('/rec/offers/:who/edit', <EditOffer />),
  R('/rec/onboarding/:who', <StartOnboarding />),
  R('/rec/ai', <AiPage />),
  R('/rec/jobs/029/ai', <AiSetup />),
  R('/rec/jobs/029/suggested', <AiOrder />),
  R('/rec/candidates/hadiza/test', <TestResult />),
  R('/rec/interviews/summary/khadija', <AiSummary />),
  R('/rec/*', <RecComingSoon />),
]

/** The candidate's careers pages and the verifier: no sign-in (X4, V1 · 05). */
export const careersRoutes = [
  { path: '/careers', element: <CareersHub /> },
  { path: '/careers/jobs/021', element: <CareersJob /> },
  { path: '/careers/jobs/021/apply', element: <CareersApply /> },
  { path: '/careers/jobs/021/sent', element: <CareersSent /> },
  { path: '/careers/jobs/029/apply', element: <CareersApplyAi /> },
  { path: '/careers/jobs/029/sent', element: <CareersSentAi /> },
  { path: '/careers/status/joy', element: <JoyStatus /> },
  { path: '/careers/status/joy/move', element: <JoyMove /> },
  { path: '/careers/offer/:who', element: <CandidateOffer /> },
  { path: '/careers/offer/:who/accept', element: <AcceptOffer /> },
  { path: '/careers/offer/:who/decline', element: <DeclineOffer /> },
  { path: '/careers/track', element: <TrackStart /> },
  { path: '/careers/track/sent', element: <TrackSent /> },
  { path: '/careers/status/khadija', element: <KhadijaStatus /> },
  { path: '/careers/status/ibrahim', element: <PoolQuestion /> },
  { path: '/careers/offer/:who/letter', element: <OfferLetter /> },
  { path: '/careers/offer/:who/account', element: <AccountInvite /> },
  { path: '/verify', element: <VerifyStart /> },
  { path: '/shared/:id', element: <SharedPack /> },
  { path: '/verify/:code', element: <VerifyDoc /> },
]

/** Ngozi's hiring-manager pages live in her Head of department workspace. */
function NgoziOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'hod') return <Navigate to="/no-access" replace />
  return <>{children}</>
}
const H = (path: string, element: ReactNode) => ({ path, element: <NgoziOnly>{element}</NgoziOnly> })
export const recHodRoutes = [
  H('/hod/approvals/rec-shortlist', <HodShortlist />),
  H('/hod/approvals/rec-shortlist/done', <HodShortlistDone />),
  H('/hod/approvals/rec-hire', <HodHire />),
  H('/hod/approvals/rec-hire/done', <HodHireDone />),
  H('/hod/approvals/rec-offer', <HodOffer />),
  H('/hod/approvals/rec-offer/done', <HodOfferDone />),
  H('/hod/scorecard/khadija', <KhadijaScorecard />),
  H('/hod/scorecard/khadija/sent', <KhadijaScorecardSent />),
]

function RecComingSoon() {
  return (
    <Page title="Coming in the next batch" back="/rec" backLabel="Home" width="narrow">
      <Alert tone="info" title="Coming in the next batch">This part of Recruitment is being built now. Home, the side menu and your account already work.</Alert>
      <Btn to="/rec">Back to Home</Btn>
    </Page>
  )
}
