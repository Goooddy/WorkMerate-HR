import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LockIcon, KeyIcon, EnvelopeIcon, CopyIcon } from '@phosphor-icons/react'
import { AuthLayout } from '../../components/Shell'
import { Alert, Btn, Check, CodeInput, Field, ResendCode, TextLink } from '../../components/ui'
import { ACCOUNTS, DEMO_PASSWORD, PEOPLE } from '../../data/people'
import { useApp } from '../../store/app'

/** Prototype-only card that lists the demo accounts and fills the form. */
function DemoAccounts({ onPick }: { onPick: (email: string) => void }) {
  return (
    <div className="card subtle stack gsm" style={{ textAlign: 'left' }}>
      <div className="row gsm"><KeyIcon size={18} /><span className="label grow">Demo accounts (prototype only)</span></div>
      <p className="small c2">Every account uses the password <b className="num">{DEMO_PASSWORD}</b>. Tap one to fill the form.</p>
      {([['employee', 'Employees'], ['hod', 'Heads of department'], ['hr', 'HR manager'], ['rec', 'Recruitment (HR officer)'], ['payroll', 'Payroll and finance'], ['md', 'Managing Director (MD)'], ['coop', 'Cooperative officer'], ['compliance', 'Compliance officer'], ['auditor', 'Auditor (read only)'], ['platform', 'WorkMerate platform team']] as const).map(([role, heading]) => (
      <div key={role} className="stack">
        <span className="overline c2" style={{ padding: '8px 0 4px' }}>{heading}</span>
        {ACCOUNTS.filter((a) => a.role === role).map((a) => (
          <button key={a.email} type="button" className="lrow dense" style={{ borderBottom: '1px solid var(--color-border-subtle)', background: 'none' }} onClick={() => onPick(a.email)}>
            <span className="t">
              <span className="n">{PEOPLE[a.persona].first} {PEOPLE[a.persona].last}{a.plan === 'essentials' ? ' · Essentials plan' : a.plan === 'growth' ? ' · Growth plan' : ''}</span>
              <span className="s">{a.label}</span>
              <span className="s ellipsis" style={{ display: 'block' }}>{a.email}</span>
            </span>
            <CopyIcon size={16} className="c3" />
          </button>
        ))}
      </div>
      ))}
      <TextLink to="/invite">Open the invite email to try account activation</TextLink>
      <TextLink to="/invite/hr">Open Funke’s invite email (HR manager: the MD approves her account)</TextLink>
      <TextLink to="/invite/rec">Open Tolulope’s invite email (HR officer: the MD approves her account)</TextLink>
      <TextLink to="/invite/md">Open the MD’s invite email (client super admin, set up by WorkMerate)</TextLink>
      <TextLink to="/invite/payroll">Open Ibrahim’s invite email (payroll officer: the MD approves his account)</TextLink>
      <TextLink to="/careers">Open the candidate and verifier pages (careers page, offers, letter check)</TextLink>
    </div>
  )
}

export function SignIn() {
  const { s, set, signIn, flag, setFlag } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const signedOut = (loc.state as { timedOut?: boolean } | null)?.timedOut
  const byChoice = !!flag('justSignedOut')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [emailErr, setEmailErr] = useState<string | null>(null)
  const tries = (flag<number>('pwTries') ?? 0)

  const submit = () => {
    setErr(null); setEmailErr(null)
    if (!email.trim()) { setEmailErr('Enter your email address.'); return }
    if (!pw) { setErr('Enter your password.'); return }
    const acc = ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
    if (!acc || pw !== acc.password) {
      const n = tries + 1
      setFlag('pwTries', n)
      setFlag('pwEmail', email.trim())
      if (n >= 5) { nav('/sign-in/paused'); return }
      setErr(`That email and password don’t match. ${5 - n} more ${5 - n === 1 ? 'try' : 'tries'} before sign-in is paused for 15 minutes.`)
      return
    }
    setFlag('pwTries', 0)
    setFlag('justSignedOut', undefined)
    const firstKey = 'firstDone:' + acc.email
    if (s.flags.justActivated === acc.email && !s.flags[firstKey]) { setFlag('pendingAccount', acc.email); set({ persona: acc.persona, plan: acc.plan ?? 'full' }); nav('/sign-in/code'); return }
    // HR confirms a texted code on every new device (ACC-07), unless she trusted this one.
    if (acc.role !== 'employee' && acc.role !== 'hod' && !s.flags['trusted:' + acc.email]) { setFlag('pendingAccount', acc.email); set({ persona: acc.persona, plan: acc.plan ?? 'full' }); nav('/sign-in/code'); return }
    signIn(acc)
    nav(acc.start ?? '/')
  }

  return (
    <AuthLayout>
      {signedOut && <Alert tone="info" title="You were signed out">For your security, we sign you out after 15 minutes without activity. Sign in again to carry on where you stopped.</Alert>}
      {err && tries > 0 && <Alert tone="error">{err}</Alert>}
      {byChoice && <div className="stack gsm"><h1 className="h1">You’ve signed out</h1><p className="body c2">Sign in again when you next need WorkMerate HR.</p></div>}
      <div className="stack gsm">{byChoice ? <h2 className="h3">Sign in</h2> : <h1 className="h1">Sign in</h1>}<p className="body c2">Use your email and password.</p></div>
      <form className="stack gxl" onSubmit={(e) => { e.preventDefault(); submit() }} noValidate>
        <div className="stack glg">
          <Field label="Email" type="email" autoComplete="username" placeholder="name@example.com" value={email} onChange={setEmail} error={emailErr} />
          <Field label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" value={pw} onChange={setPw}
            error={err ? (tries > 0 ? 'Check the password and try again.' : err) : undefined} />
          <div className="row" style={{ justifyContent: 'flex-end' }}><TextLink to="/forgot-password">Forgot password?</TextLink></div>
        </div>
        <button className="btn primary block" type="submit">Sign in</button>
        <p className="small c3 center">New here? Ask your HR team to send you an invite.</p>
      </form>
      <DemoAccounts onPick={(e) => { setEmail(e); setPw(DEMO_PASSWORD); setErr(null) }} />
      {false && set}
    </AuthLayout>
  )
}

export function SignInPaused() {
  const { flag, setFlag } = useApp()
  const email = flag<string>('pwEmail') ?? 'your email'
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring neutral"><LockIcon /></span>
        <h1 className="h2">Sign-in paused for 15 minutes</h1>
        <p className="body c2">The password was wrong 5 times for {email}. You can try again at 09:14, or reset your password now.</p>
      </div>
      <Alert tone="info">Not you? Reset your password and tell HR. No one has accessed your account.</Alert>
      <Btn block to="/forgot-password">Reset password</Btn>
      <div className="row" style={{ justifyContent: 'center' }}><TextLink to="/sign-in" onClick={() => setFlag('pwTries', 0)}>Back to sign in</TextLink></div>
    </AuthLayout>
  )
}

/** S1 · 03 Two-factor code (first sign-in) */
export function TwoFactor() {
  const { flag, setFlag, signIn } = useApp()
  const nav = useNavigate()
  const acc = ACCOUNTS.find((a) => a.email === flag<string>('pendingAccount'))
  const p = PEOPLE[acc?.persona ?? 'halima']
  const [code, setCode] = useState('')
  const [trust, setTrust] = useState(false)
  const [err, setErr] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  return (
    <AuthLayout>
      <div className="stack gsm"><h1 className="h1">Check your phone</h1><p className="body c2">We sent a 6-digit code by text message to <span className="num">{p.phoneMasked}</span>. It expires in 10 minutes.</p></div>
      {sent && <Alert tone="info">{sent}</Alert>}
      <div className="field">
        <span className="field-label">Code</span>
        <CodeInput value={code} onChange={(v) => { setCode(v); setErr(false) }} error={err} />
        <span className={err ? 'field-help ce' : 'field-help'}>{err ? 'Enter all 6 digits of the code.' : <ResendCode sentTo={p.phoneMasked} />}</span>
      </div>
      <Check checked={trust} onChange={setTrust}>Trust this phone for 30 days</Check>
      <Btn block onClick={() => {
        if (code.length < 6) { setErr(true); return }
        if (acc && trust) setFlag('trusted:' + acc.email, true)
        // First sign-in after activation shows the privacy notice; an HR manager's new-device code goes straight in.
        if (acc && acc.role !== 'employee' && acc.role !== 'hod' && (flag('justActivated') !== acc.email || flag('firstDone:' + acc.email))) { signIn(acc); nav(acc.start ?? '/' + acc.role); return }
        nav('/sign-in/privacy')
      }}>Verify and sign in</Btn>
      <div className="stack gsm" style={{ alignItems: 'center' }}>
        <TextLink onClick={() => setSent(`We sent a code to ${p.email}.`)}>Send the code to my email instead</TextLink>
        <TextLink to="/sign-in">Use a different account</TextLink>
      </div>
      <p className="small c3 center">Prototype: any 6 digits work.</p>
    </AuthLayout>
  )
}

export function ForgotPassword() {
  const { flag, setFlag } = useApp()
  const nav = useNavigate()
  const [email, setEmail] = useState(flag<string>('pwEmail') ?? PEOPLE.halima.email)
  const [err, setErr] = useState<string | null>(null)
  return (
    <AuthLayout>
      <TextLink to="/sign-in">← Back to sign in</TextLink>
      <div className="stack gsm"><h1 className="h1">Reset your password</h1><p className="body c2">Enter the email you sign in with. We’ll send you a link to set a new password.</p></div>
      <Field label="Email" type="email" value={email} onChange={setEmail} error={err} />
      <Btn block onClick={() => { if (!/\S+@\S+\.\S+/.test(email)) { setErr('Enter an email address like name@example.com.'); return } setFlag('resetEmail', email); nav('/forgot-password/sent') }}>Send reset link</Btn>
    </AuthLayout>
  )
}

export function ResetSent() {
  const { flag, toast } = useApp()
  const email = flag<string>('resetEmail') ?? PEOPLE.halima.email
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring"><EnvelopeIcon /></span>
        <h1 className="h2">Check your email</h1>
        <p className="body c2">If {email} has an account, a reset link is on its way. The link works for 30 minutes.</p>
      </div>
      <Alert tone="info">Not in your inbox? Check spam or promotions. Still nothing after 5 minutes? Ask HR to confirm your email address.</Alert>
      <Btn v="secondary" block onClick={() => toast('Reset link sent again.')}>Resend link</Btn>
      <div className="row" style={{ justifyContent: 'center' }}><TextLink to="/sign-in">Back to sign in</TextLink></div>
      <div className="card subtle stack gsm"><span className="small c2">Prototype: this is where she taps the link in the email.</span><TextLink to="/forgot-password/new" caret>Open the reset link</TextLink></div>
    </AuthLayout>
  )
}

export function PasswordRules({ pw, name }: { pw: string; name: string }) {
  const rules = [
    { ok: pw.length >= 10, t: 'At least 10 characters' },
    { ok: /[\d\W_]/.test(pw), t: 'A number or symbol' },
    { ok: pw.length > 0 && !pw.toLowerCase().includes(name.toLowerCase()), t: 'Not your name or email' },
  ]
  return (
    <ul className="stack gxs" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Password rules">
      {rules.map((r) => (
        <li key={r.t} className={'row gsm small ' + (r.ok ? 'cs' : 'c2')}>
          <span aria-hidden>{r.ok ? '✓' : '○'}</span><span>{r.t}</span><span className="sr-only">{r.ok ? 'met' : 'not met yet'}</span>
        </li>
      ))}
    </ul>
  )
}

export function NewPassword() {
  const nav = useNavigate()
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const valid = a.length >= 10 && /[\d\W_]/.test(a) && !a.toLowerCase().includes('halima')
  return (
    <AuthLayout>
      <div className="stack gsm"><h1 className="h1">Set a new password</h1><p className="body c2">Choose a password you don’t use anywhere else.</p></div>
      <div className="stack glg">
        <Field label="New password" type="password" value={a} onChange={setA} />
        <PasswordRules pw={a} name="halima" />
        <Field label="Confirm new password" type="password" value={b} onChange={setB} error={err} />
      </div>
      <Btn block onClick={() => { if (!valid) { setErr('The new password doesn’t meet all the rules above.'); return } if (a !== b) { setErr('The passwords don’t match.'); return } nav('/forgot-password/done') }}>Save password</Btn>
    </AuthLayout>
  )
}

export function PasswordChanged() {
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring success"><svg width="32" height="32" viewBox="0 0 256 256"><path fill="currentColor" d="M173.66 98.34a8 8 0 0 1 0 11.32l-56 56a8 8 0 0 1-11.32 0l-24-24a8 8 0 0 1 11.32-11.32L112 148.69l50.34-50.35a8 8 0 0 1 11.32 0ZM232 128A104 104 0 1 1 128 24a104.11 104.11 0 0 1 104 104Zm-16 0a88 88 0 1 0-88 88a88.1 88.1 0 0 0 88-88Z" /></svg></span>
        <h1 className="h2">Password changed</h1>
        <p className="body c2">You’ve been signed out on other devices. Sign in with your new password.</p>
      </div>
      <Btn block to="/sign-in">Go to sign in</Btn>
      <p className="small c3 center">Prototype: demo accounts still use {DEMO_PASSWORD}.</p>
    </AuthLayout>
  )
}
