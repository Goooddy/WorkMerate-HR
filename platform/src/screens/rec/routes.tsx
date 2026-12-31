// Recruitment workspace routes (Tolulope Ade, HR officer).
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useApp } from '../../store/app'
import { Page } from '../../components/Shell'
import { Alert, Btn } from '../../components/ui'
import { HrDocPage } from '../memos/HrDocs'
import { MemosPage, OldMemo } from '../me/MyFile'
import { StaffSurvey, SurveyDone } from '../notes/ComesToHer'
import { recPath } from '../../data/memos'
import { RecHome, RecMe } from './Home'
import { HodHire, HodHireDone, HodOffer, HodOfferDone, HodShortlist, HodShortlistDone, KhadijaScorecard, KhadijaScorecardSent } from './Hod'
import { EditOffer, MakeOffer, OfferPage, OffersPage } from './Offers'
import { OfferPreview } from './Careers'
import { OfferLetter } from './Candidate'
import { JobAbout, JobClosed, JobPosted, JobsPage, PostJob, Requisition029, RequisitionSupervisor, Requisitions } from './Jobs'
import { CandidatesPage, PoolPerson, RecordCheck, ReferralsPage, TalentPool } from './Candidates'
import { HireChoice, HireSent, InterviewsPage, InvitesSent, MoveRequest, SchedulePage, ScorecardsPage, ScoresPage, ShortlistPage, ShortlistSent } from './Interviews'
import { InvitedPool, InvitePool, Recommended, RecommendedPerson } from './Recommend'
import { StartOnboarding } from './Onboarding'
import { AiOrder, AiPage, AiSetup, AiSummary, TestResult } from './Ai'
import { AddCandidate, CandidatePage, CandidateSent, PipelinePage, RejectedPage } from './Pipeline'

function RecMemo() {
  const { id = '' } = useParams()
  return id.startsWith('hr-') ? <HrDocPage n={id.slice(3)} back="/rec/memos" /> : <Navigate to="/rec/memos" replace />
}

function RecOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'rec') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <RecOnly>{element}</RecOnly> })
export const recRoutes = [
  R('/rec', <RecHome />),
  R('/rec/me', <RecMe />),
  R('/rec/memos', <MemosPage back="/rec/me" path={recPath} />),
  R('/rec/memos/survey', <StaffSurvey base="/rec/memos" />),
  R('/rec/memos/survey/done', <SurveyDone base="/rec/memos" />),
  R('/rec/memos/old/:id', <OldMemo base="/rec/memos" />),
  R('/rec/memos/:id', <RecMemo />),
  R('/rec/requisitions', <Requisitions />),
  R('/rec/requisitions/029', <Requisition029 />),
  R('/rec/requisitions/supervisor', <RequisitionSupervisor />),
  R('/rec/jobs', <JobsPage />),
  R('/rec/jobs/029/post', <PostJob key="029" />),
  R('/rec/jobs/supervisor/post', <PostJob key="sup" sup />),
  R('/rec/jobs/029/posted', <JobPosted />),
  R('/rec/jobs/021/about', <JobAbout job="021" />),
  R('/rec/jobs/093/about', <JobAbout job="093" />),
  R('/rec/jobs/029/about', <JobAbout job="029" />),
  R('/rec/jobs/093/closed', <JobClosed />),
  R('/rec/jobs/:job', <PipelinePage />),
  R('/rec/jobs/:job/rejected', <RejectedPage />),
  R('/rec/jobs/:job/recommended', <Recommended />),
  R('/rec/jobs/:job/recommended/:id', <RecommendedPerson />),
  R('/rec/jobs/:job/invite', <InvitePool />),
  R('/rec/jobs/:job/invited', <InvitedPool />),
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
  R('/rec/interviews/joy', <MoveRequest key="joy" who="joy" />),
  R('/rec/interviews/khadija', <MoveRequest key="khadija" who="khadija" />),
  R('/rec/interviews/scorecards', <ScorecardsPage />),
  R('/rec/interviews/scores', <ScoresPage />),
  R('/rec/interviews/hire', <HireChoice />),
  R('/rec/interviews/hire/sent', <HireSent />),
  R('/rec/candidates/add', <AddCandidate />),
  R('/rec/candidates/add/sent', <CandidateSent />),
  R('/rec/candidates/:id', <CandidatePage />),
  R('/rec/offers', <OffersPage />),
  R('/rec/offers/:who', <OfferPage />),
  R('/rec/offers/:who/preview', <OfferPreview />),
  R('/rec/offers/:who/preview/letter', <OfferLetter preview />),
  R('/rec/offers/:who/new', <MakeOffer />),
  R('/rec/offers/:who/edit', <EditOffer />),
  R('/rec/onboarding/:who', <StartOnboarding />),
  R('/rec/ai', <AiPage />),
  R('/rec/jobs/029/ai', <AiSetup />),
  R('/rec/jobs/029/suggested', <AiOrder />),
  R('/rec/candidates/hadiza/test', <TestResult />),
  R('/rec/interviews/summary/khadija', <AiSummary />),
  R('/rec/*', <RecNotFound />),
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

function RecNotFound() {
  return (
    <Page title="Page not found" back="/rec" backLabel="Home" width="narrow">
      <Alert tone="info">This address does not match a page in Recruitment. Return to Home and select the page from the menu.</Alert>
      <Btn to="/rec">Back to Home</Btn>
    </Page>
  )
}
