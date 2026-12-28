// The careers pages and the document verifier load on their own: visitors never need the staff screens.
import { AcceptOffer, CandidateOffer, CareersHub, CareersJob, DeclineOffer, VerifyDoc } from './Careers'
import { CareersApply, CareersSent } from './Apply'
import { AccountInvite, OfferLetter, PoolQuestion, TrackSent, TrackStart } from './Candidate'
import { InviteApply, InvitePage } from './Invite'
import { MovePage, StatusPage } from './Status'
import { SharedPack, VerifyStart } from './Verify'

/** The candidate's careers pages and the verifier: no sign-in (X4, V1 · 05). */
export const careersRoutes = [
  { path: '/careers', element: <CareersHub /> },
  { path: '/careers/jobs/021', element: <CareersJob /> },
  { path: '/careers/jobs/021/apply', element: <CareersApply /> },
  { path: '/careers/jobs/021/sent', element: <CareersSent /> },
  { path: '/careers/jobs/029', element: <CareersJob job="029" /> },
  { path: '/careers/jobs/029/apply', element: <CareersApply job="029" /> },
  { path: '/careers/jobs/029/sent', element: <CareersSent job="029" /> },
  { path: '/careers/invite/:job/:id', element: <InvitePage /> },
  { path: '/careers/invite/:job/:id/apply', element: <InviteApply /> },
  { path: '/careers/status/joy', element: <StatusPage key="joy" who="joy" /> },
  { path: '/careers/status/joy/move', element: <MovePage key="joy" who="joy" /> },
  { path: '/careers/offer/:who', element: <CandidateOffer /> },
  { path: '/careers/offer/:who/accept', element: <AcceptOffer /> },
  { path: '/careers/offer/:who/decline', element: <DeclineOffer /> },
  { path: '/careers/track', element: <TrackStart /> },
  { path: '/careers/track/sent', element: <TrackSent /> },
  { path: '/careers/status/khadija', element: <StatusPage key="khadija" who="khadija" /> },
  { path: '/careers/status/khadija/move', element: <MovePage key="khadija" who="khadija" /> },
  { path: '/careers/status/ibrahim', element: <PoolQuestion /> },
  { path: '/careers/offer/:who/letter', element: <OfferLetter /> },
  { path: '/careers/offer/:who/account', element: <AccountInvite /> },
  { path: '/verify', element: <VerifyStart /> },
  { path: '/shared/:id', element: <SharedPack /> },
  { path: '/verify/:code', element: <VerifyDoc /> },
]
