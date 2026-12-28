import { Suspense, useEffect, useState } from 'react'
import { createBrowserRouter, Navigate, Route, RouterProvider, Routes, useLocation, useParams } from 'react-router-dom'
import { LeaveGuard } from './components/LeaveGuard'
import { AppProvider, initialState, useApp } from './store/app'
import { LiveSync, joinRoom, resetRoom } from './store/sync'
import { Toasts } from './components/ui'
import { SignIn, SignInPaused, TwoFactor, ForgotPassword, ResetSent, NewPassword, PasswordChanged } from './screens/auth/SignIn'
import { DocHost } from './docs/Host'
import { Background, Pages, PrivacyNotice, warmUp } from './pages'
import { PageFailed, PageLoading } from './pages/load'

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

/** Sign-in shows first. The rest of what every page needs follows once it has. */
function useWarmUp() {
  const { s } = useApp()
  const [ready, setReady] = useState(s.signedIn)
  useEffect(() => {
    const start = () => { warmUp().then(() => setReady(true)) }
    if (document.readyState === 'complete') { start(); return }
    window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])
  return ready || s.signedIn
}

function Root() {
  const ready = useWarmUp()
  return (
      <LiveSync>
        <ScrollTop />
        <LeaveGuard />
        <Connectivity />
        {ready && <Suspense fallback={null}><Background /></Suspense>}
        <Routes>
          <Route path="/reset" element={<ResetDemo />} />
          <Route path="/room/:name" element={<JoinRoom />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-in/paused" element={<SignInPaused />} />
          <Route path="/sign-in/code" element={<TwoFactor />} />
          <Route path="/sign-in/privacy" element={<PageFailed><Suspense fallback={<PageLoading />}><PrivacyNotice /></Suspense></PageFailed>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-password/sent" element={<ResetSent />} />
          <Route path="/forgot-password/new" element={<NewPassword />} />
          <Route path="/forgot-password/done" element={<PasswordChanged />} />
          <Route path="*" element={<Pages />} />
        </Routes>
        <DocHost />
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
