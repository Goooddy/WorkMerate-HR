import { MemoDriver } from './screens/memos/MemoDriver'
import { useEffect, useState, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, Route, RouterProvider, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { LeaveGuard } from './components/LeaveGuard'
import type { ReqStatus } from './data/requests'
import { AppProvider, initialState, useApp } from './store/app'
import { LiveSync, joinRoom, resetRoom, usePresence } from './store/sync'
import { APPROVALS } from './data/hod'
import { Toasts } from './components/ui'
import { SignIn, SignInPaused, TwoFactor, ForgotPassword, ResetSent, NewPassword, PasswordChanged } from './screens/auth/SignIn'
import { InviteEmail, Welcome, ActivateCode, ActivateDob, ActivatePassword, ActivateWaiting, ActivateReady, ActivateNotApproved } from './screens/auth/Activate'
import { PrivacyNotice, NoAccess, InactivityGuard, ComingSoon } from './screens/auth/FirstRun'
import { Home } from './screens/home/Home'
import { Notifications, NotificationSettings } from './screens/home/Notifications'
import { employeeRoutes } from './routes'
import { SearchRoute } from './screens/SearchResults'
import { hodRoutes, HodRouting, HodFakeApprovers, MySpaceGate } from './screens/hod/routes'
import { hrRoutes, HrFakeMd } from './screens/hr/routes'
import { ContractDriver } from './screens/hr/Contracts'
import { recRoutes, recHodRoutes, careersRoutes } from './screens/rec/routes'
import { RecDriver } from './screens/rec/Driver'
import { payRoutes } from './screens/pay/routes'
import { portalRoutes } from './portal/routes'
import { mdRoutes } from './screens/md/routes'
import { PayDriver } from './screens/pay/Driver'

function RequireAuth({ children }: { children: ReactNode }) {
  const { s } = useApp()
  const loc = useLocation()
  if (!s.signedIn) return <Navigate to="/sign-in" replace state={{ from: loc.pathname }} />
  return <>{children}</>
}

/** Keeps the online flag in step with the device's real connection. */
function Connectivity() {
  const { set } = useApp()
  useEffect(() => {
    const on = () => set({ online: true })
    const off = () => set({ online: false })
    set({ online: navigator.onLine })
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [set])
  return null
}

/** Stands in for the approvers: a request she sends is decided about 20 seconds later (data.decideAt). */
function FakeApprovers() {
  const { s, decide, toast } = useApp()
  const nav = useNavigate()
  const present = usePresence()
  useEffect(() => {
    // A request whose head of department is signed in on another device waits for their real decision.
    const approverHere = (r: (typeof s.requests)[number]) => {
      const owner = APPROVALS.find((a) => a.reqId === r.id)?.owner
      if (owner && !r.data?.managerApproved && present.some((p) => p.persona === owner)) return true
      // Ibrahim's own leave waits for Chidi Nwosu when he is signed in elsewhere (F13 · 22).
      if (r.persona === 'ibrahim' && r.type === 'leave' && present.some((p) => p.persona === 'chidi')) return true
      // A head of department's or the HR manager's own leave waits for the MD when a super admin is signed in elsewhere;
      // the MD's own leave waits for Olumide Bankole (M30).
      if (r.type === 'leave' && ['ngozi', 'bala', 'funke'].includes(r.persona) && present.some((p) => p.persona === 'adebayo' || p.persona === 'olumide')) return true
      // Tolulope's own leave waits for Funke Adeyemi when she is signed in elsewhere (H4 · 16–20).
      if (r.type === 'leave' && r.persona === 'tolulope' && present.some((p) => p.persona === 'funke')) return true
      // Tax relief claims wait for Ibrahim Musa when they are signed in elsewhere; Ibrahim’s own wait for Chidi Nwosu.
      if (r.type === 'relief' || r.type === 'rent') return present.some((p) => p.persona === (r.persona === 'ibrahim' ? 'chidi' : 'ibrahim'))
      // Cooperative requests wait for Yetunde Bakare when she is signed in elsewhere (C2, C4).
      if ((r.type === 'cooperative' || r.type === 'withdrawal') && present.some((p) => p.persona === 'yetunde')) return true
      if (r.type === 'leave' && r.persona === 'adebayo' && present.some((p) => p.persona === 'olumide')) return true
      // Kunle's appeal waits for the MD's decision through HR when Funke is signed in elsewhere.
      if ((r.data?.kind === 'appeal' || r.type === 'letter') && present.some((p) => p.persona === 'funke')) return true
      // Once the manager has approved, a request HR decides waits for Funke when she is signed in elsewhere.
      return (r.data?.stage === 'hr' || !!r.data?.managerApproved) && !r.data?.hr && present.some((p) => p.persona === 'funke')
    }
    // Only the device where the requester is signed in plays the approver, so a decision happens once.
    if (!s.signedIn) return
    const pending = s.requests.filter((r) => r.status === 'waiting' && r.data?.autoDecide && r.persona === s.persona && !approverHere(r))
    const timers = pending.map((r) => setTimeout(() => {
      const st = r.data?.autoDecide as ReqStatus
      decide(r.id, st)
      const word = r.type === 'question' && st === 'done' ? 'HR replied' : r.id === 'PIP-CHECKIN' && st === 'rejected' ? 'extended to 30/04/2027' : st === 'rejected' ? 'not approved' : st === 'returned' ? 'sent back to you' : st === 'done' ? 'ready' : 'approved'
      toast({ text: `${r.title}: ${word}.`, action: { label: 'View', onClick: () => nav(r.to ?? '/requests/' + r.id) } })
    }, Math.max(0, ((r.data?.decideAt as number) ?? Date.now()) - Date.now())))
    return () => timers.forEach(clearTimeout)
  }, [s.requests, s.signedIn, s.persona, present, decide, toast, nav])
  return null
}

/** /reset: clears every saved demo change, on this device and for everyone in its demo room, and returns
 *  to sign-in. Not linked from the UI. */
function ResetDemo() {
  const { set } = useApp()
  const [done, setDone] = useState(false)
  useEffect(() => {
    set((p) => ({ ...initialState(), theme: p.theme }))
    resetRoom().finally(() => setDone(true))
  }, [set])
  return done ? <Navigate to="/sign-in" replace /> : null
}

/** /room/<name>: puts this device in a private demo room, so a tester's two devices share data only with
 *  each other. Open the same link on both devices. /room/main is the shared room everyone starts in. */
function JoinRoom() {
  const { name = 'main' } = useParams()
  useEffect(() => { joinRoom(name); window.location.replace('/sign-in') }, [name])
  return null
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Root() {
  return (
      <LiveSync>
        <ScrollTop />
        <LeaveGuard />
        <Connectivity />
        <FakeApprovers />
        <HodFakeApprovers />
        <HrFakeMd />
        <ContractDriver />
        <RecDriver />
        <PayDriver />
        <MemoDriver />
        <HodRouting />
        <InactivityGuard />
        <Routes>
          <Route path="/reset" element={<ResetDemo />} />
          <Route path="/room/:name" element={<JoinRoom />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-in/paused" element={<SignInPaused />} />
          <Route path="/sign-in/code" element={<TwoFactor />} />
          <Route path="/sign-in/privacy" element={<PrivacyNotice />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-password/sent" element={<ResetSent />} />
          <Route path="/forgot-password/new" element={<NewPassword />} />
          <Route path="/forgot-password/done" element={<PasswordChanged />} />
          <Route path="/invite" element={<InviteEmail />} />
          <Route path="/invite/:who" element={<InviteEmail />} />
          <Route path="/activate" element={<Welcome />} />
          <Route path="/activate/code" element={<ActivateCode />} />
          <Route path="/activate/dob" element={<ActivateDob />} />
          <Route path="/activate/password" element={<ActivatePassword />} />
          <Route path="/activate/waiting" element={<ActivateWaiting />} />
          <Route path="/activate/ready" element={<ActivateReady />} />
          <Route path="/activate/not-approved" element={<ActivateNotApproved />} />
          {careersRoutes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)}
          <Route path="/" element={<RequireAuth><MySpaceGate path="/"><Home /></MySpaceGate></RequireAuth>} />
          {hodRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {hrRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {recHodRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {recRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {payRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {mdRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          {portalRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          <Route path="/search" element={<RequireAuth><SearchRoute /></RequireAuth>} />
          <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
          <Route path="/notifications/settings" element={<RequireAuth><NotificationSettings /></RequireAuth>} />
          <Route path="/no-access" element={<RequireAuth><NoAccess /></RequireAuth>} />
          {employeeRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth><MySpaceGate path={r.path}>{r.element}</MySpaceGate></RequireAuth>} />)}
          <Route path="*" element={<RequireAuth><ComingSoon title="Not built yet" /></RequireAuth>} />
        </Routes>
        <Toasts />
      </LiveSync>
  )
}

const router = createBrowserRouter([{ path: '*', element: <Root /> }])

export default function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  )
}
