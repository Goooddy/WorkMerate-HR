// The candidate's own pages after applying (X5): tracking by email link, the talent pool question, the offer letter and the account invitation.
import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, QrCodeIcon, TrashIcon } from '@phosphor-icons/react'
import { Alert, Btn, Details, Field, Hero, Sheet, TextLink } from '../../components/ui'
import { useApp } from '../../store/app'
import { OFFER_REF } from '../../data/rec'
import { Again, CareersShell, Head, NAME, VISIBLE, type Who } from './Careers'
import { Track } from './Status'
import { useRec } from './state'
import { PasswordRules, passwordOk } from '../auth/SignIn'
import { review } from '../../docs'

/* ---------------- X5 · 05 – 07 Track by email link ---------------- */
const PEOPLE_AT: Record<string, string> = { 'khadija.umar@gmail.com': 'khadija', 'joy.eke@gmail.com': 'joy', 'ibrahim.yakubu@gmail.com': 'ibrahim' }
/** k••••••.umar@gmail.com: enough to recognise, not enough to copy. */
const mask = (e: string) => { const [a, d] = e.split('@'); const [x, ...rest] = a.split('.'); return `${x[0]}${'•'.repeat(Math.max(3, x.length - 1))}${rest.length ? '.' + rest.join('.') : ''}@${d}` }
export function TrackStart() {
  const nav = useNavigate()
  const { s } = useApp()
  const [email, setEmail] = useState('khadija.umar@gmail.com')
  const [err, setErr] = useState<string>()
  const send = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Enter an email address like name@example.com.'); return }
    nav('/careers/track/sent', { state: { email: email.trim().toLowerCase() } })
  }
  return (
    <CareersShell page>
      <Head title="Track your application" sub="No password needed. We send a sign-in link to the email you applied with." />
      {!s.online && <Alert tone="warning" title="You’re offline">Connect to get your link.</Alert>}
      <Field label="Email" required type="email" value={email} onChange={(v) => { setEmail(v); setErr(undefined) }} error={err} autoComplete="email" />
      <Btn block onClick={send} disabled={!s.online}>Send me a link</Btn>
    </CareersShell>
  )
}
export function TrackSent() {
  const { toast } = useApp()
  const email = (useLocation().state as { email?: string } | null)?.email
  if (!email) return <Navigate to="/careers/track" replace />
  const who = PEOPLE_AT[email]
  return (
    <CareersShell page>
      <Head title="Check your email" sub={`We sent a link to ${mask(email)}. It works for 30 minutes.`} />
      <Btn block v="secondary" onClick={() => toast('Link sent again.')}>Send it again</Btn>
      {who && <TextLink to={`/careers/status/${who}`} className="center">Open the link in the email (prototype)</TextLink>}
    </CareersShell>
  )
}

/* ---------------- X5 · 11 – 15 Not hired: the talent pool ---------------- */
export function PoolQuestion() {
  const r = useRec()
  const said = r.get('pool:ibrahim') === 'removed' ? 'no' : r.get<string>('keep:ibrahim')
  const [sure, setSure] = useState(false)
  const del = () => { r.put('keep:ibrahim', 'no'); r.put('pool:ibrahim', 'removed'); setSure(false) }
  const again = <Again onClick={() => { r.put('keep:ibrahim', undefined); if (said === 'no') r.put('pool:ibrahim', undefined) }} />
  if (said === 'no') return <CareersShell page><Head title="Your details are deleted" /><Hero tone="error" icon={<TrashIcon />} title="We’ve deleted your details">Your CV, certificates and answers are gone. Thank you for the time you gave us, Ibrahim. We wish you all the best.</Hero>{again}</CareersShell>
  return (
    <CareersShell page>
      {said === 'yes' ? (
        <>
          <Head title="Your details are kept" />
          <Hero tone="success" icon={<CheckCircleIcon weight="fill" />} title="You’re in McGeorge’s talent pool"><span className="num">We’ll keep your details until 10/06/2027 and reach out when a job that suits you opens. You can delete them any time from this page.</span></Hero>
          <Btn block v="secondary" onClick={() => setSure(true)}>Delete my details</Btn>
          {again}
        </>
      ) : (
        <>
          <Head title="Your application" sub="Sales officer · McGeorge Consulting Ltd, Kano · MCG/SAL/2026/021" />
          <Track items={[
            { t: 'Applied', s: '21/11/2026', st: 'done' }, { t: 'Screened', s: '02/12/2026', st: 'done' },
            { t: 'Interview', s: 'Wednesday 09/12/2026, 11:00 · McGeorge office, 12 Bompai Road, Kano', st: 'done' },
            { t: 'Decision', s: '10/12/2026', st: 'now', children: (
              <>
                <p className="body">Thank you for interviewing with us, Ibrahim. We enjoyed meeting you, and we know the time you put in. This was a very difficult decision, and we won’t be going further with your application for this job.</p>
                <h2 className="h4">We’d love to stay in touch</h2>
                <p className="body c2 num">With your permission, we’ll keep your details in our talent pool until 10/06/2027 and reach out when a job that suits you opens. Only McGeorge’s recruiters see them.</p>
                <div className="careers-pair"><Btn block onClick={() => r.put('keep:ibrahim', 'yes')}>Keep my details</Btn><Btn block v="secondary" onClick={() => setSure(true)}>Delete my details</Btn></div>
              </>
            ) },
          ]} />
        </>
      )}
      {sure && (
        <Sheet title="Delete your details?" onClose={() => setSure(false)}>
          <p className="body">Your CV, certificates and answers are deleted now. We can’t get them back.</p>
          <Btn block v="danger" onClick={del}>Delete my details</Btn>
          <Btn block v="secondary" onClick={() => setSure(false)}>Cancel</Btn>
        </Sheet>
      )}
    </CareersShell>
  )
}

/* ---------------- X5 · 17 The letter ---------------- */
function useWho() {
  const { who } = useParams()
  const w: Who = who === 'aminu' ? 'aminu' : 'khadija'
  const o = useRec().candOffer(w)
  return { w, o: VISIBLE.includes(o.stage) ? o : undefined }
}
export function OfferLetter() {
  const { w, o } = useWho()
  const { toast } = useApp()
  if (!o) return <Navigate to={`/careers/offer/${w}`} replace />
  const ref = OFFER_REF[w]
  return (
    <CareersShell page careers={false} bar={<><Btn block v="secondary" onClick={() => review('offer', w)}>Download (PDF)</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back to the offer</Btn></>}>
      <Head title="Offer letter" sub={`${ref.letter} · signed by Adebayo Okafor, MD · 10/12/2026`} />
      <section className="card stack gmd">
        <p className="body">Dear {NAME[w]},</p>
        <p className="body num">We are pleased to offer you the job of Sales officer, {o.terms.grade}, in Kano, from Monday {o.terms.start}. You will report to Ngozi Eze, Head of Sales.</p>
        <Details rows={[['Basic', <span className="num">₦100,000.00</span>], ['Housing', <span className="num">₦50,000.00</span>], ['Transport', <span className="num">₦30,000.00</span>], ['Motorbike allowance', <span className="num">₦20,000.00</span>], ['Monthly gross', <strong className="num">₦200,000.00</strong>]]} />
        <div className="row gsm"><QrCodeIcon size={40} aria-hidden /><p className="small c2 num">Check code {ref.code} · verify.workmerate.com</p></div>
      </section>
    </CareersShell>
  )
}

/* ---------------- X5 · 21 The account invitation ---------------- */
export function AccountInvite() {
  const { w, o } = useWho()
  const first = NAME[w].split(' ')[0]
  const [pw, setPw] = useState('')
  const [again, setAgain] = useState('')
  const [err, setErr] = useState<string>()
  const [done, setDone] = useState(false)
  const create = () => {
    if (!passwordOk(pw, first)) { setErr('The password doesn’t meet all the rules above.'); return }
    if (pw !== again) { setErr('The passwords don’t match.'); return }
    setDone(true)
  }
  if (o?.stage !== 'accepted') return <Navigate to={`/careers/offer/${w}`} replace />
  return (
    <CareersShell page careers={false} bar={<><Btn block onClick={create}>Create account</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back</Btn></>}>
      <Head title="Set up your WorkMerate HR account" sub="Invitation sent 11/12/2026, 08:50" />
      <section className="careers-sec">
        <Field label="Email" value={OFFER_REF[w].email} onChange={() => {}} readOnly />
        <Field label="Create a password" required type="password" value={pw} onChange={(v) => { setPw(v); setErr(undefined) }} autoComplete="new-password" />
        <PasswordRules pw={pw} name={first.toLowerCase()} />
        <Field label="Confirm password" required type="password" value={again} onChange={(v) => { setAgain(v); setErr(undefined) }} error={err} autoComplete="new-password" />
      </section>
      <Alert tone="info"><span className="num">Next: your new starter steps, due 28/12/2026. Your staff ID is MCG-0253.</span></Alert>
      {done && (
        <Sheet title="Your account is ready" onClose={() => setDone(false)}>
          <p className="body">Your new starter steps come next. In this prototype they belong to Aisha Lawal: sign in with aisha.lawal@mcgeorgeconsulting.com and the demo password.</p>
          <Btn block to="/sign-in">Go to sign in</Btn>
          <Btn block v="tertiary" onClick={() => setDone(false)}>Close</Btn>
        </Sheet>
      )}
    </CareersShell>
  )
}
