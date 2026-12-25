// The candidate's own pages after applying (X5): tracking by email link, the talent pool question, the offer letter and the account invitation.
import { useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, CheckIcon, QrCodeIcon, TrashIcon } from '@phosphor-icons/react'
import { Alert, Btn, Details, Field, Hero, Sheet, TextLink, cx } from '../../components/ui'
import { useApp } from '../../store/app'
import { OFFER_REF } from '../../data/rec'
import { Again, CareersShell, Head, NAME, VISIBLE, type Who } from './Careers'
import { useRec } from './state'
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

/* ---------------- X5 · 09 Where the application is ---------------- */
type St = 'done' | 'now' | 'todo'
const Track = ({ items }: { items: [string, ReactNode, St][] }) => (
  <ol className="careers-steps card" aria-label="Your application, step by step">
    {items.map(([t, s, st], i) => (
      <li key={t} className={cx('careers-step pay-step', st)} aria-current={st === 'now' ? 'step' : undefined}>
        <span className="pay-dot">{st === 'done' ? <CheckIcon weight="bold" /> : <span className="num">{i + 1}</span>}</span>
        <span className="stack g2xs"><span className="label">{t}</span>{s && <span className="small c2 num">{s}</span>}</span>
      </li>
    ))}
  </ol>
)
export function KhadijaStatus() {
  const r = useRec()
  const o = r.offer('khadija')
  const offer = !!o && VISIBLE.includes(o.stage)
  const over = o?.stage === 'accepted' ? 'You accepted' : o?.stage === 'declined' ? 'You declined' : undefined
  return (
    <CareersShell page>
      <Head title="Your application" sub="Sales officer · McGeorge Consulting Ltd, Kano · MCG/SAL/2026/021" />
      <Track items={[
        ['Applied', '18/11/2026, 20:14', 'done'], ['Screened', '02/12/2026', 'done'],
        ['Interview', 'Wed 09/12/2026, 09:00 · Kano office, 12 Bompai Road', offer ? 'done' : 'now'],
        ['Offer', offer ? `Sent · reply by ${o!.terms.reply}` : '', offer ? (over ? 'done' : 'now') : 'todo'], ['Decision', over ?? '', over ? 'done' : 'todo'],
      ]} />
      {offer ? <Btn block to="/careers/offer/khadija">{over ? 'See what happens next' : 'See your offer'}</Btn> : <Alert tone="info">We’ll email and text you at each step. Bring your original certificates to the interview.</Alert>}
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
  if (said === 'no') return <CareersShell page><Head title="Your details are deleted" /><Hero tone="error" icon={<TrashIcon />} title="We’ve deleted your details">Your CV, certificates and answers are gone. Thank you for applying.</Hero>{again}</CareersShell>
  return (
    <CareersShell page>
      {said === 'yes' ? (
        <>
          <Head title="Your details are kept" />
          <Hero tone="success" icon={<CheckCircleIcon weight="fill" />} title="You’re in McGeorge’s talent pool"><span className="num">We’ll keep your application until 10/06/2027. You can ask us to delete it any time from this page.</span></Hero>
          <Btn block v="secondary" onClick={() => setSure(true)}>Delete my details</Btn>
          {again}
        </>
      ) : (
        <>
          <Head title="Your application" sub="Sales officer · Kano · 10/12/2026" />
          <p className="body num">Thank you for interviewing on 09/12/2026. We’ve offered the two places to other candidates. This decision was made by people, not by a computer.</p>
          <section className="card stack gsm"><h2 className="h4">Can we keep your details?</h2><p className="body c2 num">We’d like to keep your application in our talent pool until 10/06/2027 and contact you about similar jobs. Only McGeorge’s recruiters see it.</p></section>
          <div className="careers-pair"><Btn block onClick={() => r.put('keep:ibrahim', 'yes')}>Yes, keep my details</Btn><Btn block v="secondary" onClick={() => setSure(true)}>No, delete them</Btn></div>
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
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<string>()
  const [done, setDone] = useState(false)
  if (o?.stage !== 'accepted') return <Navigate to={`/careers/offer/${w}`} replace />
  return (
    <CareersShell page careers={false} bar={<><Btn block onClick={() => (pw.length < 8 ? setErr('Use at least 8 characters.') : setDone(true))}>Create account</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back</Btn></>}>
      <Head title="Set up your WorkMerate HR account" sub="Invitation sent 11/12/2026, 08:50" />
      <Field label="Email" value={OFFER_REF[w].email} onChange={() => {}} readOnly />
      <Field label="Create a password" required type="password" value={pw} onChange={(v) => { setPw(v); setErr(undefined) }} help="At least 8 characters" error={err} autoComplete="new-password" />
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
