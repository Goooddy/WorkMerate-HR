import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { XCircleIcon } from '@phosphor-icons/react'
import { AuthLayout } from '../../components/AuthLayout'
import { Page } from '../../components/Shell'
import { Alert, Btn, Check, Details, Sheet } from '../../components/ui'
import { ACCOUNTS } from '../../data/people'
import { useApp } from '../../store/app'
import { portalOf, type PortalRole } from '../../portal/registry'
import { ContactHrSheet } from './Activate'

/** E14 · 01 Privacy notice: shown on the first sign-in, before Home. */
export function PrivacyNotice() {
  const { flag, setFlag, signIn } = useApp()
  const nav = useNavigate()
  const [ok, setOk] = useState(false)
  const [err, setErr] = useState(false)
  const acc = ACCOUNTS.find((a) => a.email === flag<string>('pendingAccount'))
  if (!acc) return <Navigate to="/sign-in" replace />
  return (
    <AuthLayout>
      <h1 className="body c2" style={{ fontWeight: 400 }}>How McGeorge uses your information</h1>
      <Details variant="stacked" className="card" rows={[
        ['What we keep', 'Your HR record, pay, bank details and IDs, leave and clock-in times'],
        ['Reason', 'To pay you, meet tax and pension law, and run HR'],
        ['Who can see it', 'You, HR and payroll; your manager sees your team work. Never sold.'],
        ['How long', '6 years after you leave, as the law requires'],
        ['Your rights', 'See, correct or ask about your data under the Nigeria Data Protection Act 2023'],
      ]} />
      <Alert tone="info">You can see what you have agreed to, and change it, at any time in Me › Privacy and consent.</Alert>
      <div className="stack gxs">
        <Check checked={ok} onChange={(v) => { setOk(v); setErr(false) }}>I understand how McGeorge Consulting Ltd uses my personal information, and I agree to it being used to run my employment, as set out above.</Check>
        {err && <span className="small ce">Select the box to agree before you continue.</span>}
      </div>
      <Btn block disabled={!ok} onClick={() => {
          if (!ok) { setErr(true); return }
          setFlag('firstDone:' + acc.email, true)
          setFlag('justActivated', undefined)
          setFlag('e19', acc.start ? 'done' : 'install')
          signIn(acc)
          nav(acc.start ?? '/')
        }}>Agree and continue</Btn>
    </AuthLayout>
  )
}

const NO_ACCESS: Record<PortalRole, string> = {
  coop: 'The cooperative officer sees what payroll takes for the society, not anyone’s pay. Contact Ibrahim Musa (payroll) if you need something.',
  compliance: 'You see what was remitted and the receipts, not anyone’s pay. Contact Ibrahim Musa (payroll) if you need a figure.',
  auditor: 'Your access is read only: payroll, accounting, compliance and staff records for January – December 2026. Contact Chidi Nwosu if PKF needs more.',
  platform: 'Client data is closed to you unless the client grants you access. Request support access on the ticket.',
}

/** S8 · 09 No permission */
export function NoAccess() {
  const [contact, setContact] = useState(false)
  const { account, toast } = useApp()
  const hr = account?.role === 'hr' || account?.role === 'rec'
  const pay = account?.role === 'payroll'
  const md = account?.role === 'md'
  const portal = portalOf(account?.role)
  const home = account?.role === 'hr' || account?.role === 'rec' || account?.role === 'hod' || pay || md ? '/' + account!.role : portal ? portal.nav[0].items[0].to : '/'
  return (
    <Page title="No access" back={home} backLabel="Home" width="narrow" noHeading>
      <div className="hero" style={{ paddingTop: 24 }}>
        <span className="ring error"><XCircleIcon /></span>
        <h1 className="h2">You cannot open this page</h1>
        <p className="body c2">{portal ? NO_ACCESS[portal.id] : md ? 'Medical details are for HR only, even for super admins. If you need something from it, contact Funke Adeyemi (HR manager).' : pay ? 'This page is for HR. If you need something from it, contact Funke Adeyemi (HR manager).' : hr ? 'This page is for payroll and finance. If you need something from it, contact Ibrahim Musa (payroll officer).' : 'This page is for HR and payroll. If you need something from it, contact HR.'}</p>
      </div>
      <div className="stack gsm">
        <Btn block to={home}>Back to Home</Btn>
        <Btn block v="secondary" onClick={() => (hr ? toast('Message sent to Ibrahim Musa (payroll officer).') : setContact(true))}>{hr ? 'Contact payroll' : 'Contact HR'}</Btn>
      </div>
      {contact && <ContactHrSheet onClose={() => setContact(false)} />}
    </Page>
  )
}

/** S1 · 04 inactivity warning, then sign-out after 15 minutes without activity. */
export function InactivityGuard() {
  const { s, signOut } = useApp()
  const nav = useNavigate()
  const [warn, setWarn] = useState(false)
  const [left, setLeft] = useState(59)
  useEffect(() => {
    if (!s.signedIn) return
    let last = Date.now()
    // Working in one tab keeps the browser's other tabs signed in too.
    const bump = () => {
      if (Date.now() - last > 5000 || !shared()) try { localStorage.setItem('wm-active', String(Date.now())) } catch { /* blocked */ }
      last = Date.now()
    }
    const shared = () => { try { return Number(localStorage.getItem('wm-active')) || 0 } catch { return 0 } }
    const evs = ['mousemove', 'keydown', 'touchstart', 'scroll', 'click']
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    const t = setInterval(() => {
      const idle = (Date.now() - Math.max(last, shared())) / 1000
      if (idle >= 15 * 60) { signOut(); nav('/sign-in', { state: { timedOut: true } }) }
      else if (idle >= 14 * 60) { setWarn(true); setLeft(Math.max(0, Math.round(15 * 60 - idle))) }
    }, 1000)
    return () => { clearInterval(t); evs.forEach((e) => window.removeEventListener(e, bump)) }
  }, [s.signedIn, signOut, nav])
  if (!warn || !s.signedIn) return null
  return (
    <Sheet title="Your session is about to end" onClose={() => setWarn(false)}>
      <p className="body c2">For your security, we will sign you out in <span className="num">0:{String(left).padStart(2, '0')}</span> because there has been no activity for 14 minutes.</p>
      <div className="stack gsm">
        <Btn block onClick={() => setWarn(false)}>Stay signed in</Btn>
        <Btn block v="secondary" onClick={() => { setWarn(false); signOut(); nav('/sign-in') }}>Sign out now</Btn>
      </div>
    </Sheet>
  )
}

export function ComingSoon({ title }: { title: string }) {
  return (
    <Page title={title} back="/" backLabel="Home" width="narrow">
      <Alert tone="info" title="Not available in this prototype yet">This part of the employee portal has not been built in the prototype.</Alert>
      <Btn to="/">Back to Home</Btn>
    </Page>
  )
}
