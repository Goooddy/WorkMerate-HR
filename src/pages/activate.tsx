// The invite email and account activation, before anyone has signed in.
import type { RouteRow } from './index'
import { InviteEmail, Welcome, ActivateCode, ActivateDob, ActivatePassword, ActivateWaiting, ActivateReady, ActivateNotApproved } from '../screens/auth/Activate'

export const activateRoutes: RouteRow[] = [
  { path: '/invite', element: <InviteEmail /> },
  { path: '/invite/:who', element: <InviteEmail /> },
  { path: '/activate', element: <Welcome /> },
  { path: '/activate/code', element: <ActivateCode /> },
  { path: '/activate/dob', element: <ActivateDob /> },
  { path: '/activate/password', element: <ActivatePassword /> },
  { path: '/activate/waiting', element: <ActivateWaiting /> },
  { path: '/activate/ready', element: <ActivateReady /> },
  { path: '/activate/not-approved', element: <ActivateNotApproved /> },
]
