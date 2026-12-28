// The portal's pages in groups, one per role. Each group downloads the first time one of its pages is opened.
import { Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from '../store/app'
import { lazyPage, PageFailed, PageLoading } from './load'

export interface RouteRow { path: string; element: ReactNode }

function RequireAuth({ children }: { children: ReactNode }) {
  const { s } = useApp()
  const loc = useLocation()
  if (!s.signedIn) return <Navigate to="/sign-in" replace state={{ from: loc.pathname }} />
  return <>{children}</>
}

const loadBackground = () => import('./Background')
export const Background = lazyPage(() => loadBackground().then((m) => m.default))
export const PrivacyNotice = lazyPage(() => import('../screens/auth/FirstRun').then((m) => m.PrivacyNotice))
const NotBuilt = lazyPage(() => import('../screens/auth/FirstRun').then((m) => () => <m.ComingSoon title="Not built yet" />))

const open = (load: () => Promise<RouteRow[]>, wrap: (e: ReactNode) => ReactNode) => lazyPage(async () => {
  const rows = await load()
  return () => (
    <Routes>
      {rows.map((r) => <Route key={r.path} path={r.path} element={wrap(r.element)} />)}
      <Route path="*" element={<RequireAuth><NotBuilt /></RequireAuth>} />
    </Routes>
  )
})
/** Pages anyone can open. */
const visitors = (load: () => Promise<RouteRow[]>) => open(load, (e) => e)
/** Pages for signed-in people. What runs behind them arrives with them, so both start together. */
const staff = (load: () => Promise<RouteRow[]>) => open(async () => (await Promise.all([load(), loadBackground()]))[0], (e) => <RequireAuth>{e}</RequireAuth>)

const loadMySpace = () => import('./mySpace').then((m) => m.mySpaceRoutes)
const MySpace = staff(loadMySpace)
const Hr = staff(() => import('../screens/hr/routes').then((m) => m.hrRoutes))
const Rec = staff(() => import('../screens/rec/routes').then((m) => m.recRoutes))
const Pay = staff(() => import('../screens/pay/routes').then((m) => m.payRoutes))
/** The MD's pay approvals are written with the payroll screens. */
const Md = staff(async () => {
  const [md, pay] = await Promise.all([import('../screens/md/routes'), import('../screens/pay/routes')])
  return [...pay.payRoutes.filter((r) => r.path.startsWith('/md/')), ...md.mdRoutes]
})
const Portals = staff(() => import('../portal/routes').then((m) => m.portalRoutes))
const Hod = staff(async () => {
  const [hod, rec] = await Promise.all([import('../screens/hod/routes'), import('../screens/rec/routes')])
  return [...hod.hodRoutes, ...rec.recHodRoutes]
})
const Group = staff(() => import('../screens/group/routes').then((m) => m.groupRoutes))
const Careers = visitors(() => import('../screens/rec/careersRoutes').then((m) => m.careersRoutes))
const Activate = visitors(() => import('./activate').then((m) => m.activateRoutes))

/** The first part of the address decides the group. Anything else is My Space. */
const GROUPS = {
  hr: Hr, hod: Hod, rec: Rec, payroll: Pay, md: Md, group: Group, company: Group,
  'coop-officer': Portals, 'my-cooperative': Portals, compliance: Portals, 'my-compliance': Portals, auditor: Portals, platform: Portals,
  careers: Careers, verify: Careers, shared: Careers,
  invite: Activate, activate: Activate,
}

const groupFor = (pathname: string) =>
  // Company settings sits under /hr but is one of the portals.
  /^\/hr\/settings(\/|$)/.test(pathname) ? Portals : GROUPS[pathname.split('/')[1] as keyof typeof GROUPS] ?? MySpace

export function Pages() {
  const Part = groupFor(useLocation().pathname)
  return <PageFailed><Suspense fallback={<PageLoading />}><Part /></Suspense></PageFailed>
}

/** Pages that are in the first download. */
const FIRST = /^\/(sign-in|forgot-password|reset|room)(\/|$)/
/** The page this visit opened on, fetched before anything else. */
export const firstPage = FIRST.test(window.location.pathname) ? Promise.resolve() : groupFor(window.location.pathname).preload()

/** Once that page is in, and while someone may still be typing their password, fetch what they'll need next. */
export const warmUp = () => firstPage.then(() => Promise.all([Background.preload(), MySpace.preload()])).then(() => {})
