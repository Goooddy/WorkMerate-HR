import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './store/app'
import { Toasts } from './components/ui'
import { SignIn, SignInPaused, TwoFactor, ForgotPassword, ResetSent, NewPassword, PasswordChanged } from './screens/auth/SignIn'
import { InviteEmail, Welcome, ActivateCode, ActivateDob, ActivatePassword, ActivateWaiting, ActivateReady, ActivateNotApproved } from './screens/auth/Activate'
import { PrivacyNotice, NoAccess, InactivityGuard, ComingSoon } from './screens/auth/FirstRun'
import { Home } from './screens/home/Home'
import { Notifications, NotificationSettings } from './screens/home/Notifications'
import { employeeRoutes } from './routes'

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

/** Stands in for the approvers: a request she sends is approved about 20 seconds later. */
function FakeApprovers() {
  const { s, decide, toast } = useApp()
  useEffect(() => {
    const pending = s.requests.filter((r) => r.status === 'waiting' && r.data?.autoDecide)
    const timers = pending.map((r) => setTimeout(() => {
      decide(r.id, (r.data?.autoDecide as 'approved') ?? 'approved')
      toast({ text: `${r.title}: ${r.data?.autoDecide === 'rejected' ? 'not approved' : r.data?.autoDecide === 'returned' ? 'sent back to you' : 'approved'}.` })
    }, 20000))
    return () => timers.forEach(clearTimeout)
  }, [s.requests, decide, toast])
  return null
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollTop />
        <Connectivity />
        <FakeApprovers />
        <InactivityGuard />
        <Routes>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-in/paused" element={<SignInPaused />} />
          <Route path="/sign-in/code" element={<TwoFactor />} />
          <Route path="/sign-in/privacy" element={<PrivacyNotice />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-password/sent" element={<ResetSent />} />
          <Route path="/forgot-password/new" element={<NewPassword />} />
          <Route path="/forgot-password/done" element={<PasswordChanged />} />
          <Route path="/invite" element={<InviteEmail />} />
          <Route path="/activate" element={<Welcome />} />
          <Route path="/activate/code" element={<ActivateCode />} />
          <Route path="/activate/dob" element={<ActivateDob />} />
          <Route path="/activate/password" element={<ActivatePassword />} />
          <Route path="/activate/waiting" element={<ActivateWaiting />} />
          <Route path="/activate/ready" element={<ActivateReady />} />
          <Route path="/activate/not-approved" element={<ActivateNotApproved />} />
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
          <Route path="/notifications/settings" element={<RequireAuth><NotificationSettings /></RequireAuth>} />
          <Route path="/no-access" element={<RequireAuth><NoAccess /></RequireAuth>} />
          {employeeRoutes.map((r) => <Route key={r.path} path={r.path} element={<RequireAuth>{r.element}</RequireAuth>} />)}
          <Route path="/hr/*" element={<RequireAuth><NoAccess /></RequireAuth>} />
          <Route path="/payroll/*" element={<RequireAuth><NoAccess /></RequireAuth>} />
          <Route path="*" element={<RequireAuth><ComingSoon title="Not built yet" /></RequireAuth>} />
        </Routes>
        <Toasts />
      </BrowserRouter>
    </AppProvider>
  )
}
