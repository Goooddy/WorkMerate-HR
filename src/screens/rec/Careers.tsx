// The candidate's side (X4 · 01 – 13) and the verifier's check of an offer letter (V1 · 05). No sign-in.
// These pages read and write the same shared recruitment flags as Tolulope and Ngozi, so what a candidate does shows
// on the recruiter's screens in the same demo room, and an offer only shows here once the MD has approved it.
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  MapPinIcon, ClockIcon, MoneyIcon, CalendarBlankIcon, FileTextIcon, ImageIcon, DownloadSimpleIcon, TrashIcon, CaretRightIcon, XIcon, UploadSimpleIcon, CheckCircleIcon,
  QrCodeIcon, ShieldCheckIcon, ScanIcon, InfoIcon, XCircleIcon, HourglassMediumIcon, CertificateIcon,
} from '@phosphor-icons/react'
import { Alert, Badge, Btn, Check, DateField, Details, Field, Hero, Progress, RadioCards, Select, TextLink, cx } from '../../components/ui'
import { Logo } from '../../components/Logo'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { COMPANY } from '../../data/people'
import { STATE_OPTIONS, lgaOptions } from '../../data/places'
import { OFFER_REF } from '../../data/rec'
import { LetterResult } from './Verify'
import { useRec } from './state'
import type { Offer } from './story'
import { download } from '../../docs'

export type Who = 'khadija' | 'aminu'
export const NAME: Record<Who, string> = { khadija: 'Khadija Umar', aminu: 'Aminu Bello' }
/** Stages a candidate can see: only after the MD approves (brief section 5). */
export const VISIBLE: Offer['stage'][] = ['sent', 'accepted', 'declined', 'noreply', 'closed']

/* ---------------- Layout ---------------- */
/** `page` is the later, wider layout (X5 and V4), with buttons at their own width on a computer. */
export function CareersShell({ children, bar, careers = true, wide, page, pack }: { children: ReactNode; bar?: ReactNode; careers?: boolean; wide?: boolean; page?: boolean; pack?: boolean }) {
  const mobile = useIsMobile()
  return (
    <div className="careers">
      <header className="careers-top">
        <Link to="/careers" className="careers-brand"><span className="careers-mark" aria-hidden>M</span><span className="label">McGeorge Consulting Ltd</span></Link>
        {pack ? <span className="label c2">Documents</span> : careers && <Link to="/careers/jobs/021" className="link">Careers</Link>}
      </header>
      <main className={cx('careers-main', wide && 'wide', page && 'page')}>
        {children}
        {bar && !mobile && <div className={page ? 'row gsm' : 'stack gsm'}>{bar}</div>}
        <p className="small c2 center careers-foot">{pack ? 'Shared securely with WorkMerate HR' : 'Hiring with WorkMerate HR'}</p>
      </main>
      {bar && mobile && <div className="careers-bar stack gsm">{bar}</div>}
    </div>
  )
}
export const Head = ({ title, sub }: { title: ReactNode; sub?: ReactNode }) => (
  <div className="stack g2xs"><h1 className="h2">{title}</h1>{sub && <p className="body c2 num">{sub}</p>}</div>
)

/* ---------------- Prototype index ---------------- */
export function CareersHub() {
  const r = useRec()
  const k = r.offer('khadija'), a = r.offer('aminu')
  const see = (o?: Offer) => !!o && VISIBLE.includes(o.stage)
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)', display: 'flex', justifyContent: 'center', padding: 'var(--inset-xl) var(--grid-margin)' }}>
      <div className="stack gxl" style={{ width: '100%', maxWidth: 560 }}>
        <Logo width={190} version="auto" />
        <div className="card stack glg">
          <div className="stack g2xs"><h1 className="h3">Candidate and verifier pages</h1><p className="small c2">For the prototype: what candidates and a bank see, with no sign-in. They share the demo room with Tolulope, Ngozi and Amaka.</p></div>
          <div className="list">
            <Hub to="/careers/jobs/021" title="Sales officer · Kano (job page)" sub="Khadija applies from Yusuf Garba’s WhatsApp link" />
            <Hub to="/careers/track" title="Track your application" sub="Khadija asks for a sign-in link by email" />
            <Hub to="/careers/status/ibrahim" title="Ibrahim Yakubu: not hired" sub="He says yes or no to the talent pool" />
            <Hub to="/careers/status/joy" title="Joy Eke’s application" sub="Her interview is booked; she asks for another time" />
            <Hub to="/careers/offer/khadija" title="Khadija Umar’s offer" sub={see(k) ? 'Accept the offer' : 'Shows once the MD approves it'} />
            <Hub to="/careers/offer/aminu" title="Aminu Bello’s offer" sub={see(a) ? 'Decline the offer' : 'Shows once the MD approves it'} />
            <Hub to="/careers/offer/expired" title="An offer with no reply by the date" sub="The offer has expired" />
            <Hub to="/careers/jobs/029/apply" title="Apply when AI recruitment is on" sub="Hadiza Bello agrees, or not, to a computer suggesting a score" />
            <Hub to={`/verify/${OFFER_REF.khadija.code}`} title="Scan the QR on Khadija’s offer letter" sub="What her bank sees" />
            <Hub to="/verify" title="Check a letter" sub="Halima’s employment letter: code K7Q4PX. Withdrawn: H2W9LD. Any other code isn’t genuine" />
            <Hub to="/shared/fct" title="Open the FCT Water Board tender pack" sub="procurement@fctwaterboard.gov.ng opens it; any other email is stopped" />
            <Hub to="/shared/fct-late" title="Open the pack after 18/12/2026" sub="The link has expired" />
          </div>
        </div>
        <TextLink to="/sign-in">← Back to sign in (prototype)</TextLink>
      </div>
    </div>
  )
}
const Hub = ({ to, title, sub }: { to: string; title: string; sub: string }) => (
  <Link to={to} className="lrow"><span className="t"><span className="n">{title}</span><span className="s">{sub}</span></span></Link>
)

/* ---------------- X4 · 01 The job ---------------- */
const NEED = ['OND or degree in any field', '2 years in field sales, ideally fast-moving consumer goods (FMCG)', 'Speak Hausa and English', 'Live in or near Kano']
const DO = ['Visit and sign up new retailers each week', 'Take orders and follow up on payments', 'Report weekly sales to your manager']
export function CareersJob() {
  const mobile = useIsMobile()
  const apply = <Btn block to="/careers/jobs/021/apply">Apply now</Btn>
  const body = (
    <div className="stack glg">
      <div className="stack gsm">
        <p className="small c2">McGeorge Consulting Ltd</p>
        <h1 className="h2">Sales officer</h1>
        <div className="row gxs wrap-row">
          <Badge dot={false} icon={<MapPinIcon />}>Kano</Badge>
          <Badge dot={false} icon={<ClockIcon />}>Full-time</Badge>
          <Badge dot={false} tone="success" icon={<MoneyIcon />}><span className="num">₦180k – ₦230k a month</span></Badge>
          <Badge dot={false} tone="warning" icon={<CalendarBlankIcon />}><span className="num">Closes 30/11/2026</span></Badge>
        </div>
      </div>
      <section className="stack gxs"><h2 className="h4">About the role</h2><p className="body c2">You’ll grow our sales to shops and distributors across Kano, working with a team of 12.</p></section>
      <section className="stack gxs"><h2 className="h4">What you’ll do</h2><ul className="careers-list body c2">{DO.map((x) => <li key={x}>{x}</li>)}</ul></section>
      <section className="stack gxs"><h2 className="h4">What you need</h2><ul className="careers-list body c2">{NEED.map((x) => <li key={x}>{x}</li>)}</ul></section>
      {mobile && <p className="small c2">Takes about 5 minutes. You’ll need your CV and certificates as PDF or photos.</p>}
    </div>
  )
  const track = <TextLink to="/careers/track" className="center">Already applied? Track your application</TextLink>
  if (mobile) return <CareersShell bar={apply}>{body}{track}</CareersShell>
  return (
    <CareersShell wide>
      <div className="careers-job">
        {body}
        <aside className="card stack gmd">
          <Details variant="stacked" rows={[['Location', 'Kano'], ['Type', 'Full time'], ['Pay', <span className="num">₦200,000 – ₦280,000 a month</span>], ['Closes', <span className="num">30/11/2026</span>]]} />
          {apply}
          <p className="small c2">Takes about 5 minutes. You’ll need your CV and certificates as PDF or photos.</p>
          {track}
        </aside>
      </div>
    </CareersShell>
  )
}

/* ---------------- X4 · 02 – 03 Apply ---------------- */
export function CareersApply() {
  const nav = useNavigate()
  const [name, setName] = useState('Khadija Umar')
  const [email, setEmail] = useState('khadija.umar@gmail.com')
  const [phone, setPhone] = useState('806 412 3318')
  const [state, setState] = useState('Kano')
  const [lga, setLga] = useState('Tarauni')
  const [cv, setCv] = useState<string | undefined>('Khadija Umar CV.pdf')
  const [cert, setCert] = useState<string | undefined>('BSc certificate.jpg')
  const [pct, setPct] = useState(60)
  const [start, setStart] = useState('yes')
  const [keep, setKeep] = useState(true)
  const [tried, setTried] = useState(false)
  const [big, setBig] = useState<{ what: string; name: string; mb: number } | null>(null)
  const [waiting, setWaiting] = useState(false)
  const { s: { online }, toast } = useApp()
  useEffect(() => {
    if (!cert || pct >= 100) return
    const t = setTimeout(() => setPct((p) => Math.min(100, p + 20)), 500)
    return () => clearTimeout(t)
  }, [cert, pct])
  const pick = (what: string, set: (f: string) => void, after?: () => void) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.pdf,.jpg,.jpeg,.png'
    i.onchange = () => { const f = i.files?.[0]; if (!f) return; if (f.size > 5 * 1024 * 1024) { setBig({ what, name: f.name, mb: Math.round(f.size / 1048576) }); return } setBig(null); set(f.name); after?.() }
    i.click()
  }
  const err = {
    name: tried && !name.trim() ? 'Enter your full name.' : undefined,
    email: tried && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter an email address like name@example.com.' : undefined,
    phone: tried && phone.replace(/\D/g, '').length !== 10 ? 'Enter the 10 digits after +234.' : undefined,
    cv: tried && !cv,
  }
  const send = () => {
    setTried(true)
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || phone.replace(/\D/g, '').length !== 10 || !lga || !cv || (cert && pct < 100)) return
    if (!online) { setWaiting(true); return }
    nav('/careers/jobs/021/sent', { state: { first: name.trim().split(' ')[0], keep } })
  }
  // An application written offline goes by itself once there is a connection.
  useEffect(() => { if (waiting && online) nav('/careers/jobs/021/sent', { state: { first: name.trim().split(' ')[0], keep } }) }, [waiting, online, nav, name, keep])
  return (
    <CareersShell>
      <Head title="Apply for Sales officer" sub="McGeorge Consulting Ltd · Kano" />
      {!online && <Alert tone="warning" title="You’re offline">Your answers are saved on this device. {waiting ? 'We’ll send your application as soon as you’re back online.' : 'Send your application when you’re back online.'}</Alert>}
      {big && <Alert tone="error" title={`Couldn’t upload your ${big.what}`}><span className="num">{big.name} is {big.mb} MB. Files must be under 5 MB. Try a smaller scan, or take photos of each page.</span></Alert>}
      {big && <Btn block onClick={() => (big.what === 'CV' ? pick('CV', setCv) : pick('certificate', setCert, () => setPct(20)))}>Choose another file</Btn>}
      <div className="form-grid one">
        <Field label="Full name" required value={name} onChange={setName} error={err.name} autoComplete="name" />
        <Field label="Email" required type="email" value={email} onChange={setEmail} help="We’ll send updates here." error={err.email} autoComplete="email" />
        <Field label="Phone" required prefix="+234" inputMode="tel" value={phone} onChange={setPhone} error={err.phone} />
        <Select label="State you live in" required value={state} onChange={(v) => { if (v !== state) setLga(''); setState(v) }} options={STATE_OPTIONS} title="State you live in" />
        <Select label="Local Government Area (LGA)" required value={lga} onChange={setLga} options={lgaOptions(state)} title={`Local Government Area (LGA) in ${state}`} error={tried && !lga ? 'Choose your Local Government Area.' : undefined} />
        <div className="field">
          <span className="field-label">CV</span>
          {cv ? (
            <div className="careers-file">
              <span className="careers-file-ic"><FileTextIcon /></span>
              <span className="t"><span className="n ellipsis">{cv}</span><span className="small c2">PDF · 180 KB</span></span>
              <button type="button" className="icon-btn" aria-label={`Download ${cv}`} onClick={() => download('cv', `${name || cv}|${cv}`)}><DownloadSimpleIcon /></button>
              <button type="button" className="icon-btn" aria-label={`Remove ${cv}`} onClick={() => setCv(undefined)}><TrashIcon /></button>
            </div>
          ) : (
            <button type="button" className="upload" onClick={() => pick('CV', setCv)}>
              <UploadSimpleIcon /><span className="stack g2xs"><span className="label cb">Choose your CV</span><span className="small c2">PDF, JPG or PNG · up to 5 MB</span></span>
            </button>
          )}
          {err.cv && <span className="field-error">Add your CV.</span>}
        </div>
        <div className="field">
          <span className="field-label">Certificates</span>
          {cert && (
            <div className="careers-file">
              <span className="careers-file-ic"><ImageIcon /></span>
              <span className="t">
                <span className="n ellipsis">{cert}</span>
                {pct < 100 ? <><Progress value={pct} label={`Uploading ${cert}`} /><span className="small c2 num">{pct}% · {(2 * pct / 100).toFixed(1)} of 2.0 MB</span></> : <span className="small c2">JPG · 2.0 MB</span>}
              </span>
              <button type="button" className="icon-btn" aria-label={`Remove ${cert}`} onClick={() => setCert(undefined)}><XIcon /></button>
            </div>
          )}
          <button type="button" className="upload careers-drop" onClick={() => pick('certificate', setCert, () => setPct(20))}>
            <UploadSimpleIcon />
            <span className="stack g2xs center"><span className="body">Drag a file here or <span className="link">browse</span></span><span className="small c2">PDF, JPG or PNG · up to 5 MB</span></span>
          </button>
        </div>
        <div className="field">
          <span className="field-label">Can you start within 4 weeks?</span>
          <RadioCards name="start" value={start} onChange={setStart} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        </div>
        <Check checked={keep} onChange={setKeep}>Keep my details on file for 6 months</Check>
      </div>
      {tried && cert && pct < 100 && <Alert tone="warning">Wait for your certificate to finish uploading.</Alert>}
      <Btn block onClick={send} disabled={waiting}>{online ? 'Submit application' : waiting ? 'Waiting for a connection' : 'Send when online'}</Btn>
    </CareersShell>
  )
}
export function CareersSent() {
  return (
    <CareersShell>
      <div className="stack gsm center careers-done">
        <span className="ring success"><CheckCircleIcon weight="fill" /></span>
        <Head title="Thank you, Khadija" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      </div>
      <Alert tone="success">Application sent. We’ve emailed and texted you a link to check where it is.</Alert>
      <Details variant="stacked-boxed" rows={[['Job', 'Sales officer · Kano'], ['Sent', <span className="num">18/11/2026, 20:14</span>], ['Applications close', <span className="num">30/11/2026</span>], ['Your details', 'Kept for 6 months, as you agreed']]} />
    </CareersShell>
  )
}

/* ---------------- X4 · 14 Apply when AI recruitment is on (Hadiza Bello) ---------------- */
export function CareersApplyAi() {
  const nav = useNavigate()
  const [name, setName] = useState('Hadiza Bello')
  const [phone, setPhone] = useState('+234 805 117 2290')
  const [keep, setKeep] = useState(true)
  const [ai, setAi] = useState(true)
  const ok = name.trim() && phone.replace(/\D/g, '').length >= 13
  return (
    <CareersShell>
      <Head title="Apply for Sales officer" sub="McGeorge Consulting Ltd · Kano" />
      <div className="form-grid one">
        <Field label="Full name" required value={name} onChange={setName} autoComplete="name" />
        <Field label="Phone" required inputMode="tel" value={phone} onChange={setPhone} />
      </div>
      <div className="careers-file"><span className="t"><span className="n ellipsis">Hadiza Bello CV.pdf</span><span className="small c2">PDF · 260 KB</span></span></div>
      <h2 className="body c2 sec-gap">How we use your details</h2>
      <Check checked={keep} onChange={setKeep} sub="So we can tell you about other jobs">Keep my details for 6 months</Check>
      <Check checked={ai} onChange={setAi} sub="A person makes every decision">Let a computer suggest a score</Check>
      <p className="small c2">It reads your CV and suggests a score. A person reads every application and makes every decision. Untick this and a person reads your CV instead.</p>
      <p className="small c2">We never use your age, gender, state of origin, religion or photo to score you. You can ask HR to see why you were scored as you were.</p>
      <Btn block disabled={!ok} onClick={() => nav('/careers/jobs/029/sent', { state: { ai } })}>Submit application</Btn>
    </CareersShell>
  )
}
export function CareersSentAi() {
  return (
    <CareersShell>
      <div className="stack gsm center careers-done">
        <span className="ring success"><CheckCircleIcon weight="fill" /></span>
        <Head title="Thank you, Hadiza" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      </div>
      <Alert tone="success">Application sent. We’ve emailed and texted you a link to check where it is.</Alert>
      <Details variant="stacked-boxed" rows={[['Job', 'Sales officer · Kano'], ['Sent', <span className="num">10/12/2026, 21:02</span>], ['Applications close', <span className="num">23/12/2026</span>], ['Your details', 'Kept for 6 months, as you agreed']]} />
    </CareersShell>
  )
}

/* ---------------- X4 · 04 – 07 Joy Eke asks for another time ---------------- */
const WHERE = 'McGeorge office, 12 Bompai Road, Kano'
export function JoyStatus() {
  const r = useRec()
  const joy = r.get<string>('joy')
  const asked = r.get<{ time: string }>('joyAsk')
  const moved = joy === 'moved'
  const steps: [string, ReactNode, ReactNode?][] = [['Applied', '20/11/2026'], ['Reviewed by HR', '01/12/2026']]
  if (r.invited) steps.push(['Interview', `Wednesday 09/12/2026, ${moved ? '14:00' : '13:00'} · ${WHERE}`, <Badge tone={moved ? 'warning' : 'success'} dot={false}>{moved ? 'Moved' : 'Next'}</Badge>])
  return (
    <CareersShell>
      <Head title="Your application" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      {moved && <Alert tone="success">Your interview is moved to 14:00. See you at Bompai Road.</Alert>}
      {joy === 'asked' && <Alert tone="info" icon={<HourglassMediumIcon />}>You asked for {asked?.time ?? '14:00 the same day'}. HR will reply by text and email. Your 13:00 time stays until they do.</Alert>}
      {joy === 'kept' && <Alert tone="warning" title="HR couldn’t move your interview">{r.get<string>('joyMsg') ?? 'Your interview stays at 13:00.'}</Alert>}
      <div className="list card flush">
        {steps.map(([t, s, end]) => (
          <div className="lrow" key={t}><span className="t"><span className="n">{t}</span><span className="s num">{s}</span></span>{end}</div>
        ))}
      </div>
      {!r.invited && <p className="small c2">HR will text and email you if you’re invited to an interview.</p>}
      {r.invited && <Btn block v="secondary" onClick={() => r.toast('Added to your calendar.')}>Add to calendar</Btn>}
      {r.invited && !joy && <TextLink to="/careers/status/joy/move" className="center">Can’t make it? Ask for another time</TextLink>}
    </CareersShell>
  )
}
export function JoyMove() {
  const r = useRec()
  const nav = useNavigate()
  const [time, setTime] = useState('14:00 the same day')
  const [why, setWhy] = useState('I’m travelling from Kaduna this morning and the road is slow.')
  if (r.get('joy')) return <Navigate to="/careers/status/joy" replace />
  const send = () => {
    r.put('joy', 'asked'); r.put('joyAsk', { time, why: why.trim() })
    r.toast('Request sent. HR will reply by text and email.')
    nav('/careers/status/joy', { replace: true })
  }
  return (
    <CareersShell bar={<Btn block onClick={send}>Send request</Btn>}>
      <Head title="Ask for another time" sub="Booked: Wednesday 09/12/2026, 13:00" />
      <div className="form-grid one">
        <Select label="Time you can make" required value={time} onChange={setTime} title="Time you can make" options={[
          { value: '14:00 the same day', label: '14:00 the same day', sub: 'The panel is free' },
          { value: 'Another day', label: 'Another day', sub: 'HR will suggest a day' },
          { value: 'I can’t come at all', label: 'I can’t come at all', sub: 'You can withdraw your application' },
        ]} />
        <Field label="Why (optional)" multiline value={why} onChange={setWhy} maxLength={300} count />
      </div>
      <p className="small c2">HR will reply by text and email. Your 13:00 time stays until they do.</p>
    </CareersShell>
  )
}

/* ---------------- X4 · 08 – 13 The offer ---------------- */
function useCandOffer() {
  const { who } = useParams()
  const r = useRec()
  const w = (who === 'aminu' ? 'aminu' : 'khadija') as Who
  const o = r.offer(w)
  return { r, w, o, name: NAME[w], first: NAME[w].split(' ')[0], seen: !!o && VISIBLE.includes(o.stage) }
}
function NoOffer({ first }: { first: string }) {
  return (
    <CareersShell>
      <Head title="Your application" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      <Alert tone="info" icon={<HourglassMediumIcon />}>Thank you for coming to the interview, {first}. HR will text and email you as soon as there’s news.</Alert>
    </CareersShell>
  )
}
export function CandidateOffer() {
  const { w, o, first, seen } = useCandOffer()
  const { who } = useParams()
  const mobile = useIsMobile()
  if (who === 'expired') return <OfferExpired reply="18/12/2026" />
  if (!o || !seen) return <NoOffer first={first} />
  if (o.stage === 'accepted') return <OfferAccepted o={o} first={first} w={w} />
  if (o.stage === 'declined') return <OfferDeclined o={o} w={w} />
  if (o.stage === 'noreply' || o.stage === 'closed') return <OfferExpired reply={o.terms.reply} />
  const btns = <><Btn block to={`/careers/offer/${w}/accept`}>Accept offer</Btn><Btn block v="secondary" to={`/careers/offer/${w}/decline`}>Decline</Btn></>
  return (
    <CareersShell careers={false} bar={btns}>
      <Head title="You’ve got an offer" sub={`Sales officer at McGeorge Consulting Ltd, Kano. Please reply by ${o.terms.reply}.`} />
      <Details variant="stacked-boxed" rows={[
        ['Start date', <span className="num">Mon {o.terms.start}</span>], ['Pay', <span className="num">₦200,000 a month (gross)</span>],
        ['Reports to', 'Ngozi Eze, Head of Sales'], ['Probation', o.terms.probation], ['Where', 'Kano sales team, Bompai Road'],
      ]} />
      <Link className="careers-file" to={`/careers/offer/${w}/letter`} aria-label="Open Offer letter.pdf">
        <span className="careers-file-ic"><FileTextIcon /></span>
        <span className="t"><span className="n ellipsis">Offer letter.pdf</span><span className="small c2">PDF · 2 pages</span></span>
        <CaretRightIcon className="c2" />
      </Link>
      <div className="careers-qr"><QrCodeIcon size={mobile ? 48 : 40} aria-hidden /><p className="small c2">The QR on the letter proves it’s genuine. Anyone can scan it to check.</p></div>
      <p className="small c2 center num">Questions? Call Tolulope Ade (HR) on +234 700 626 4367.</p>
    </CareersShell>
  )
}
/** X5 · 19 No reply by the date. */
function OfferExpired({ reply }: { reply: string }) {
  return (
    <CareersShell page>
      <Hero tone="error" icon={<XCircleIcon weight="fill" />} title="This offer has expired"><span className="num">The reply date was {reply}. If you still want the job, call HR on {COMPANY.hrPhone}.</span></Hero>
    </CareersShell>
  )
}
export function AcceptOffer() {
  const { r, w, o, name, first, seen } = useCandOffer()
  const nav = useNavigate()
  const [typed, setTyped] = useState(name)
  const [start, setStart] = useState(o?.terms.start ?? '04/01/2027')
  const [ok, setOk] = useState(false)
  const [tried, setTried] = useState(false)
  if (!o || !seen || o.stage !== 'sent') return <Navigate to={`/careers/offer/${w}`} replace />
  const match = typed.trim().toLowerCase() === name.toLowerCase()
  const sign = () => {
    setTried(true)
    if (!match || !ok || !start) return
    r.putOffer({ ...o, stage: 'accepted', due: undefined, terms: { ...o.terms, start }, t: { ...o.t, accepted: '11/12/2026, 08:45' } })
    r.put('day', '11/12')
    nav(`/careers/offer/${w}`, { replace: true })
  }
  return (
    <CareersShell careers={false} bar={<><Btn block disabled={!ok} onClick={sign}>Sign and accept</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back to the offer</Btn></>}>
      <Head title="Accept the offer" sub="Type your full name to sign. This has the same effect as signing the paper letter." />
      <div className="form-grid one">
        <Field label="Your full name" required value={typed} onChange={setTyped} help="Must match the name on your offer letter" autoComplete="name"
          error={tried && !match ? `Type your name as it is on the letter: ${name}.` : undefined} />
        <DateField label="Date you can start" required value={start} onChange={setStart} help="Change it only if you agreed a new date with HR" title="Date you can start" />
      </div>
      <Check checked={ok} onChange={setOk}>I accept the terms in the offer letter</Check>
    </CareersShell>
  )
}
function OfferAccepted({ o, first, w }: { o: Offer; first: string; w: Who }) {
  const [d, t] = (o.t.accepted ?? '11/12/2026, 08:45').split(', ')
  return (
    <CareersShell bar={<Btn block to={`/careers/offer/${w}/account`}>Set up my account</Btn>}>
      <Head title={`Welcome to McGeorge, ${first}`} sub={`Sales officer · Kano · starts Monday ${o.terms.start}`} />
      <Alert tone="success" icon={<CheckCircleIcon />}><span className="num">You accepted on {d} at {t}. A signed copy is in your email.</span></Alert>
      <h2 className="body c2">What happens next</h2>
      <div className="list card flush">
        {([['Set up your WorkMerate HR account', 'We’ve texted you a link · it works for 7 days'], ['Do your new starter steps in the app', 'Bank, tax ID, pension, guarantors, medical report · before 28/12/2026'], ['Your first day', `Monday ${o.terms.start}, 08:00 · Bompai Road · ask for Ngozi Eze`]] as const).map(([a, b]) => (
          <div className="lrow" key={a}><span className="t"><span className="n">{a}</span><span className="s num">{b}</span></span></div>
        ))}
      </div>
    </CareersShell>
  )
}
const WHY_NO = [
  { value: 'I’ve accepted another offer', label: 'I’ve accepted another offer' },
  { value: 'The pay isn’t right for me', label: 'The pay isn’t right for me' },
  { value: 'The location doesn’t work', label: 'The location doesn’t work' },
  { value: 'Something else', label: 'Something else' },
]
export function DeclineOffer() {
  const { r, w, o, name, seen } = useCandOffer()
  const nav = useNavigate()
  const [why, setWhy] = useState(w === 'aminu' ? 'I’ve accepted another offer' : '')
  const [add, setAdd] = useState(w === 'aminu' ? 'I’ve accepted a counter-offer from Nestlé.' : '')
  const [keep, setKeep] = useState(false)
  if (!o || !seen || o.stage !== 'sent') return <Navigate to={`/careers/offer/${w}`} replace />
  const decline = () => {
    r.putOffer({ ...o, stage: 'declined', due: undefined, t: { ...o.t, declined: '12/12/2026, 13:10' } })
    r.put('declineWhy:' + w, add.trim() || why || 'No reason given')
    if (keep) r.put('declineKeep:' + w, true)
    nav(`/careers/offer/${w}`, { replace: true })
  }
  return (
    <CareersShell bar={<><Btn block v="danger" onClick={decline}>Decline the offer</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back to the offer</Btn></>}>
      <Head title="Decline the offer" sub={`${name} · McGeorge Consulting Ltd, Kano`} />
      <p className="small c2 num">Sales officer · Kano · ₦200,000 a month · reply by {o.terms.reply}</p>
      <div className="form-grid one">
        <Select label="Why are you saying no? (optional)" value={why} onChange={setWhy} title="Why are you saying no?" options={WHY_NO} />
        <Field label="Anything to add (optional)" multiline value={add} onChange={setAdd} maxLength={300} count />
      </div>
      <Check checked={keep} onChange={setKeep} sub="Until 12/06/2027">Keep my details for future jobs</Check>
    </CareersShell>
  )
}
function OfferDeclined({ o, w }: { o: Offer; w: Who }) {
  return (
    <CareersShell>
      <Head title="You’ve declined the offer" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      <Alert tone="info" icon={<InfoIcon />}>Thank you for telling us. We’ve let HR know. Your details will be deleted after 6 months.</Alert>
      <Details variant="stacked-boxed" rows={[['Declined', <span className="num">{o.t.declined ?? '12/12/2026, 13:10'}</span>], ['Letter', <span className="num">{OFFER_REF[w].letter} · now withdrawn</span>]]} />
    </CareersShell>
  )
}

/* ---------------- V1 · 05 The verifier ---------------- */
export function VerifyShell({ children }: { children: ReactNode }) {
  return (
    <div className="careers">
      <header className="careers-top"><Logo width={150} version="auto" /><span className="label c2">Verify a document</span></header>
      <main className="careers-main">{children}</main>
    </div>
  )
}
export function VerifyDoc() {
  const { code } = useParams()
  const r = useRec()
  const w = (Object.keys(OFFER_REF) as Who[]).find((k) => OFFER_REF[k].code === (code ?? '').toUpperCase())
  const o = w ? r.offer(w) : undefined
  const again = <Btn block v="secondary" icon={<ScanIcon />} to="/verify">Check another document</Btn>
  if (!w || !o || !VISIBLE.includes(o.stage)) return <LetterResult code={(code ?? '').toUpperCase()} />
  const withdrawn = o.stage === 'declined' || o.stage === 'closed'
  const [first, last] = NAME[w].split(' ')
  return (
    <VerifyShell>
      <div className="card stack gmd">
        <div className="stack gsm center careers-done">
          <span className={withdrawn ? 'ring warning' : 'ring success'}>{withdrawn ? <CertificateIcon /> : <ShieldCheckIcon weight="fill" />}</span>
          <h1 className="h3">{withdrawn ? 'This letter was withdrawn' : 'This document is genuine'}</h1>
          <p className="body c2">{withdrawn ? 'McGeorge Consulting Ltd issued it through WorkMerate HR, but it no longer stands.' : 'It matches the record WorkMerate HR holds for McGeorge Consulting Ltd.'}</p>
        </div>
        <Details variant="stacked" rows={[
          ['Document', 'Offer letter'], ['Issued to', `${first} ${last[0]}••• (name partly hidden)`], ['Issued by', 'McGeorge Consulting Ltd, Lagos'],
          ['Date issued', <span className="num">{(o.t.sent ?? '10/12/2026').split(', ')[0]}</span>], ['Reference', <span className="num">{OFFER_REF[w].letter}</span>],
        ]} />
        <p className="small c2 center num">Checked 11/12/2026, 11:02 WAT · verify.workmerate.com</p>
      </div>
      <Alert tone="info">This page confirms the letter is real. It doesn’t show what it says. Compare the reference and date with the paper, and call the issuer to confirm figures such as salary.</Alert>
      {again}
    </VerifyShell>
  )
}
