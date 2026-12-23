import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { HourglassMediumIcon, CheckCircleIcon, PhoneIcon, ChatTextIcon, EnvelopeIcon, XCircleIcon } from '@phosphor-icons/react'
import { AuthLayout } from '../../components/AuthLayout'
import { Logo } from '../../components/Logo'
import { Alert, Btn, CodeInput, ResendCode, DateField, Details, Field, Progress, Sheet, TextLink } from '../../components/ui'
import { COMPANY, PEOPLE } from '../../data/people'
import { PasswordRules } from './SignIn'
import { useApp } from '../../store/app'

/** Who the invite is for: Halima (employee, HR approves) or Funke (HR manager, the MD approves). /invite/hr starts Funke's. */
function useInvitee() {
  const { flag } = useApp()
  const who = flag('invitee')
  // Funke (HR manager) and Tolulope (HR officer) are approved by the MD.
  const md = who === 'adebayo'
  const hr = who === 'funke' || who === 'tolulope' || who === 'ibrahim' || md
  return { md, P: md ? PEOPLE.adebayo : who === 'ibrahim' ? PEOPLE.ibrahim : who === 'tolulope' ? PEOPLE.tolulope : hr ? PEOPLE.funke : PEOPLE.halima, hr, dob: md ? '22/07/1971' : who === 'ibrahim' ? '14/03/1990' : who === 'tolulope' ? '11/09/1992' : hr ? '22/03/1985' : '14/06/1994' }
}

export function ContactHrSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Contact HR" onClose={onClose}>
      <div className="stack">
        <a className="menu-item" href={`tel:${COMPANY.hrPhone.replace(/\s/g, '')}`}><PhoneIcon />Call {COMPANY.hrPhone}</a>
        <a className="menu-item" href={`https://wa.me/${COMPANY.hrPhone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><ChatTextIcon />WhatsApp {COMPANY.hrPhone}</a>
        <a className="menu-item" href={`mailto:${COMPANY.hrEmail}`}><EnvelopeIcon /><span className="ellipsis">Email {COMPANY.hrEmail}</span></a>
      </div>
      <p className="small c2">HR office hours: {COMPANY.hrHours}</p>
    </Sheet>
  )
}

/** S2 · 01 The invite email, shown as an email so testers can start activation. */
export function InviteEmail() {
  const { who } = useParams()
  const { setFlag } = useApp()
  const hr = who === 'hr' || who === 'rec' || who === 'payroll' || who === 'md'
  const name = who === 'payroll' ? 'Ibrahim' : who === 'rec' ? 'Tolulope' : 'Funke'
  useEffect(() => { setFlag('invitee', who === 'md' ? 'adebayo' : who === 'payroll' ? 'ibrahim' : who === 'rec' ? 'tolulope' : hr ? 'funke' : 'halima') }, [who, hr, setFlag])
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)', display: 'flex', justifyContent: 'center', padding: 'var(--inset-xl) var(--grid-margin)' }}>
      <div className="stack gxl" style={{ width: '100%', maxWidth: 560 }}>
        <Logo width={190} version="auto" />
        <div className="card stack glg">
          <div className="stack g2xs small c2">
            <span>From: WorkMerate HR &lt;no-reply@workmerate.com&gt;</span>
            <span>Subject: Activate your WorkMerate HR account</span>
          </div>
          <hr className="divider" />
          <p className="body">{who === 'md' ? 'Hi Adebayo, WorkMerate has set up McGeorge Consulting Ltd on WorkMerate HR. You’re a client super admin: you approve admin accounts, give second approvals and set company rules.' : who === 'payroll' ? 'Hi Ibrahim, McGeorge Consulting Ltd has invited you to WorkMerate HR — where you’ll run payroll for 207 staff, pay loans and remittances, and see your own payslips.' : hr ? `${who === 'rec' ? 'Hi' : 'Dear'} ${name}, McGeorge Consulting Ltd has invited you to WorkMerate HR — where you’ll run HR for 207 staff, sign memos and see your own payslips.` : 'Dear Halima, McGeorge Consulting Ltd has invited you to WorkMerate HR — where you’ll see your payslips, request leave and sign memos.'}</p>
          <Btn block to="/activate">Activate my account</Btn>
          <p className="small c2">This link works for 7 days. If you weren’t expecting it, ignore this email or tell HR.</p>
        </div>
        <TextLink to="/sign-in">← Back to sign in (prototype)</TextLink>
      </div>
    </div>
  )
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <div className="stack gsm">
      <span className="small c2">Step {n} of 3 · {label}</span>
      <Progress value={(n / 3) * 100} label={`Step ${n} of 3`} />
    </div>
  )
}

export function Welcome() {
  const { P, hr, md } = useInvitee()
  return (
    <AuthLayout>
      <div className="stack gsm"><h1 className="h1">Welcome, {P.first}</h1><p className="body c2">{md ? 'WorkMerate has set up McGeorge Consulting Ltd for you.' : 'McGeorge Consulting Ltd has invited you to WorkMerate HR.'} Setting up takes about 2 minutes.</p></div>
      <div className="steps">
        {['Confirm it’s you with a code sent to your phone', 'Enter your date of birth to match your HR record', md ? 'Create a password — your account is ready straight away' : hr ? 'Create a password — the MD then approves your account' : 'Create a password — HR then approves your account'].map((t, i) => (
          <div className="step" key={i}><span className="num">{i + 1}</span><span className="body" style={{ paddingTop: 3 }}>{t}</span></div>
        ))}
      </div>
      <Btn block to="/activate/code">Get started</Btn>
    </AuthLayout>
  )
}

export function ActivateCode() {
  const { P, md } = useInvitee()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [err, setErr] = useState(false)
  return (
    <AuthLayout>
      <Step n={1} label="Confirm it’s you" />
      <div className="stack gsm"><h1 className="h1">Enter the code we texted you</h1><p className="body c2">We sent it to <span className="num">{P.phoneMasked}</span> — {md ? 'the phone number on your company’s setup' : 'the phone number HR has for you'}.</p></div>
      <div className="field">
        <span className="field-label">Code</span>
        <CodeInput value={code} onChange={(v) => { setCode(v); setErr(false) }} error={err} />
        <span className={err ? 'field-help ce' : 'field-help'}>{err ? 'Enter all 6 digits of the code.' : <ResendCode sentTo={P.phoneMasked} />}</span>
      </div>
      <Btn block onClick={() => (code.length === 6 ? nav('/activate/dob') : setErr(true))}>Continue</Btn>
      <p className="small c2">Not your number? Ask HR to update your phone number, then use the invite link again.</p>
      <p className="small c3 center">Prototype: any 6 digits work.</p>
    </AuthLayout>
  )
}

export function ActivateDob() {
  const { P, dob: onFile } = useInvitee()
  const nav = useNavigate()
  const [dob, setDob] = useState('')
  const [tries, setTries] = useState(3)
  const [wrong, setWrong] = useState(false)
  const [contact, setContact] = useState(false)
  const [empty, setEmpty] = useState(false)
  const check = () => {
    if (!dob) { setEmpty(true); return }
    if (dob === onFile) { nav('/activate/password'); return }
    setWrong(true); setTries(tries - 1)
  }
  return (
    <AuthLayout>
      <Step n={2} label="Match your record" />
      <div className="stack gsm"><h1 className="h1">What’s your date of birth?</h1><p className="body c2">We check it against your HR record so only you can activate this account.</p></div>
      {wrong && <Alert tone="error" title="That doesn’t match your HR record">You have {Math.max(0, tries - 1)} more tries. If you’re sure it’s right, your record may be wrong — contact HR to fix it.</Alert>}
      <DateField dob max={new Date(2026, 11, 4)} label="Date of birth" required value={dob} onChange={(v) => { setDob(v); setEmpty(false) }}
        error={wrong ? 'Check the day, month and year.' : empty ? 'Enter your date of birth.' : undefined} help="Format: DD/MM/YYYY" />
      <div className="stack gsm">
        <Btn block onClick={check}>{wrong ? 'Try again' : 'Continue'}</Btn>
        {wrong && <Btn block v="tertiary" onClick={() => setContact(true)}>Contact HR</Btn>}
      </div>
      <p className="small c3 center">Prototype: {P.first}’s date of birth on file is {onFile}.</p>
      {contact && <ContactHrSheet onClose={() => setContact(false)} />}
    </AuthLayout>
  )
}

export function ActivatePassword() {
  const { P, md } = useInvitee()
  const nav = useNavigate()
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const valid = a.length >= 10 && /[\d\W_]/.test(a) && !a.toLowerCase().includes(P.first.toLowerCase())
  return (
    <AuthLayout>
      <Step n={3} label="Create a password" />
      <div className="stack gsm"><h1 className="h1">Create a password</h1><p className="body c2">You’ll use it with {md ? P.email : P.personalEmail} to sign in.</p></div>
      <div className="stack glg">
        <Field label="Password" type="password" value={a} onChange={setA} />
        <PasswordRules pw={a} name={P.first.toLowerCase()} />
        <Field label="Confirm password" type="password" value={b} onChange={setB} error={err} />
      </div>
      <Btn block onClick={() => { if (!valid) { setErr('The password doesn’t meet all the rules above.'); return } if (a !== b) { setErr('The passwords don’t match.'); return } nav(md ? '/activate/ready' : '/activate/waiting') }}>Finish</Btn>
    </AuthLayout>
  )
}

export function ActivateWaiting() {
  const { P, hr } = useInvitee()
  const [contact, setContact] = useState(false)
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring warning"><HourglassMediumIcon /></span>
        <h1 className="h2">{hr ? 'Almost there — the MD needs to approve your account' : 'Almost there — HR needs to approve your account'}</h1>
        <p className="body c2">This usually takes less than one working day. We’ll text and email you as soon as it’s ready.</p>
      </div>
      <Details variant="stacked-boxed" rows={[['Company', COMPANY.name], ['Approver', hr ? 'Adebayo Okafor, Managing Director' : 'Funke Adeyemi, HR manager'], ['Submitted', <span className="num">02/12/2026, 21:40</span>]]} />
      <div className="row" style={{ justifyContent: 'center' }}><TextLink onClick={() => setContact(true)}>Contact HR</TextLink></div>
      <div className="card subtle stack gsm">
        <span className="small c2">Prototype: see what {P.first} gets once {hr ? 'the MD' : 'HR'} decides.</span>
        <div className="row gmd wrap-row"><TextLink to="/activate/ready" caret>{hr ? 'The MD approved' : 'HR approved'}</TextLink><TextLink to="/activate/not-approved" caret>{hr ? 'The MD didn’t approve' : 'HR didn’t approve'}</TextLink></div>
      </div>
      {contact && <ContactHrSheet onClose={() => setContact(false)} />}
    </AuthLayout>
  )
}

export function ActivateReady() {
  const { P, hr, md } = useInvitee()
  const { setFlag } = useApp()
  useEffect(() => { setFlag('justActivated', P.email) }, [])  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring success"><CheckCircleIcon /></span>
        <h1 className="h2">Your account is ready</h1>
        <p className="body c2">{md ? '' : hr ? 'Adebayo Okafor (MD) approved it. ' : 'Funke Adeyemi approved it. '}Sign in with your email and password — we’ll text a code to <span className="num">{P.phoneMasked}</span> {hr ? 'each time you sign in on a new device' : 'the first time'}.</p>
      </div>
      <Btn block to="/sign-in">Sign in</Btn>
    </AuthLayout>
  )
}

export function ActivateNotApproved() {
  const { hr } = useInvitee()
  const { toast } = useApp()
  return (
    <AuthLayout>
      <div className="hero">
        <span className="ring error"><XCircleIcon /></span>
        <h1 className="h2">Account not approved</h1>
        <p className="body c2">{hr ? 'Adebayo Okafor (MD) couldn’t approve your WorkMerate account yet.' : 'HR couldn’t approve your WorkMerate account yet.'}</p>
      </div>
      <Details variant="stacked-boxed" rows={[['Why', 'The phone number on your HR record is out of date.'], ['What to do', hr ? 'Ask Tolulope Ade (HR officer) to update it. They’ll send a new invite.' : `Visit HR or call ${COMPANY.hrPhone} to update it. They’ll send a new invite.`]]} />
      <a className="btn primary block" href={`tel:${COMPANY.hrPhone.replace(/\s/g, '')}`} onClick={() => toast('Calling HR…')}>Call HR</a>
      <div className="row" style={{ justifyContent: 'center' }}><TextLink to="/sign-in">Back to sign in</TextLink></div>
    </AuthLayout>
  )
}
