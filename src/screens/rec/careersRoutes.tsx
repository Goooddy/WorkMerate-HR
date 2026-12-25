// The careers pages and the document verifier load on their own: visitors never need the staff screens.
import { AcceptOffer, CandidateOffer, CareersHub, CareersJob, DeclineOffer, JoyMove, JoyStatus, VerifyDoc } from './Careers'
import { CareersApply, CareersSent } from './Apply'
import { AccountInvite, KhadijaStatus, OfferLetter, PoolQuestion, TrackSent, TrackStart } from './Candidate'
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
