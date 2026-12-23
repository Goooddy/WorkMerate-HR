// My Space: the employee pages, plus search and notifications, which every role shares.
import type { RouteRow } from './index'
import { employeeRoutes } from '../routes'
import { Home } from '../screens/home/Home'
import { Notifications, NotificationSettings } from '../screens/home/Notifications'
import { SearchRoute } from '../screens/SearchResults'
import { MySpaceGate } from '../screens/hod/MySpaceGate'
import { NoAccess } from '../screens/auth/FirstRun'

export const mySpaceRoutes: RouteRow[] = [
  { path: '/', element: <MySpaceGate path="/"><Home /></MySpaceGate> },
  { path: '/search', element: <SearchRoute /> },
  { path: '/notifications', element: <Notifications /> },
  { path: '/notifications/settings', element: <NotificationSettings /> },
  { path: '/no-access', element: <NoAccess /> },
  ...employeeRoutes.map((r) => ({ path: r.path, element: <MySpaceGate path={r.path}>{r.element}</MySpaceGate> })),
]
