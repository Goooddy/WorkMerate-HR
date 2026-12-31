// The candidate's side (X4 · 01 – 13) and the verifier's check of an offer letter (V1 · 05). No sign-in.
// These pages read and write the same shared recruitment flags as Tolulope and Ngozi, so what a candidate does shows
// on the recruiter's screens in the same demo room. An offer being approved stays hidden until the MD says yes. If nobody has
// prepared one, the page shows the sample offer, so a link in the tester guide works on its own.
import { Again } from '../../components/Again'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  MapPinIcon, ClockIcon, MoneyIcon, CalendarBlankIcon, FileTextIcon, CaretRightIcon, CheckCircleIcon,
  QrCodeIcon, ShieldCheckIcon, ScanIcon, InfoIcon, CertificateIcon,
} from '@phosphor-icons/react'
import { Alert, Badge, Btn, Check, DateField, Details, Field, Select, TextLink, cx } from '../../components/ui'
import { Logo } from '../../components/Logo'
import { useIsMobile } from '../../components/useIsMobile'
import { COMPANY } from '../../data/people'
import { packState, packsOf } from '../../data/packs'
import { KEEP_UNTIL, OFFER_REF, payFor } from '../../data/rec'
import { LetterResult } from './Verify'
import { JOBS, jobFacts, type JobId } from './Apply'
import { DeleteDetails, StatusPage } from './Status'
import { useRec } from './state'
import { sampleOffer, type Offer } from './story'
import { download } from '../../docs'

export type Who = 'khadija' | 'aminu'
export const NAME: Record<Who, string> = { khadija: 'Khadija Umar', aminu: 'Aminu Bello' }
/** Stages a candidate can see: only after the MD approves (brief section 5). */
export const VISIBLE: Offer['stage'][] = ['sent', 'accepted', 'declined', 'noreply', 'closed']

/* ---------------- Layout ---------------- */
/** `page` is the later, wider layout (X5 and V4), with buttons at their own width on a computer. */
export function CareersShell({ children, bar, careers = true, wide, page, pack, brandTo = '/careers' }: { brandTo?: string; children: ReactNode; bar?: ReactNode; careers?: boolean; wide?: boolean; page?: boolean; pack?: boolean }) {
  const mobile = useIsMobile()
  return (
    <div className="careers">
      <header className="careers-top">
        <Link to={brandTo} className="careers-brand"><span className="careers-mark" aria-hidden>M</span><span className="label">McGeorge Consulting Ltd</span></Link>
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

export { Again }

/* ---------------- Prototype index ---------------- */
export function CareersHub() {
  const r = useRec()
  const hint = (w: Who, open: string) => {
    const st = r.candOffer(w).stage
    return !VISIBLE.includes(st) ? 'Shows once the MD approves it' : st === 'sent' ? open : st === 'accepted' ? 'Accepted' : st === 'declined' ? 'Declined' : 'Expired'
  }
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)', display: 'flex', justifyContent: 'center', padding: 'var(--inset-xl) var(--grid-margin)' }}>
      <div className="stack gxl" style={{ width: '100%', maxWidth: 560 }}>
        <Logo width={190} version="auto" />
        <div className="card stack glg">
          <div className="stack g2xs"><h1 className="h3">Candidate and verifier pages</h1><p className="small c2">For the prototype: what candidates and a bank see, with no sign-in. They share the demo room with Tolulope, Ngozi and Amaka.</p></div>
          <div className="list">
            <Hub to="/careers/jobs/021" title="Sales officer · Kano (job page)" sub="Khadija applies from Yusuf Garba’s WhatsApp link" />
            <Hub to="/careers/track" title="Track your application" sub="Khadija requests a sign-in link by email" />
            <Hub to="/careers/status/khadija" title="Khadija Umar’s application" sub="Where it is now, and what she can do at that step" />
            <Hub to="/careers/status/ibrahim" title="Ibrahim Yakubu: not hired" sub="He says yes or no to the talent pool" />
            <Hub to="/careers/invite/029/zainab-y" title="Zainab Yusuf’s invitation to apply" sub="From the talent pool: she applies for Sales officer · Kano, or declines" />
            <Hub to="/careers/status/joy" title="Joy Eke’s application" sub="Her interview is booked; she requests another time" />
            <Hub to="/careers/offer/khadija" title="Khadija Umar’s offer" sub={hint('khadija', 'Accept the offer')} />
            <Hub to="/careers/offer/aminu" title="Aminu Bello’s offer" sub={hint('aminu', 'Decline the offer')} />
            <Hub to="/careers/offer/expired" title="Aminu Bello’s offer, after the reply date" sub="He never accepted or declined it, so it has closed" />
            <Hub to="/careers/jobs/029/apply" title="Apply when AI recruitment is on" sub="Hadiza Bello agrees, or not, to a computer suggesting a score" />
            <Hub to={`/verify/${OFFER_REF.khadija.code}`} title="Scan the QR on Khadija’s offer letter" sub="What her bank sees" />
            <Hub to="/verify" title="Check a letter" sub="Halima’s employment letter: code K7Q4PX. Withdrawn: H2W9LD. Any other code is not genuine" />
            <Hub to="/shared/fct" title="Open the FCT Water Board tender pack" sub="procurement@fctwaterboard.gov.ng opens it; any other email is stopped" />
            {packsOf(r.s.flags).filter((p) => packState(r.s.flags, p) === 'approved').map((p) => <Hub key={p.id} to={`/shared/${p.id}`} title={`Open the ${p.buyer} tender pack`} sub={`${p.to} opens it; any other email is stopped`} />)}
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
export function CareersJob({ job = '021' }: { job?: JobId }) {
  const mobile = useIsMobile()
  const apply = <Btn block to={`/careers/jobs/${job}/apply`}>Apply now</Btn>
  const body = (
    <div className="stack glg">
      <div className="stack gsm">
        <p className="small c2">McGeorge Consulting Ltd</p>
        <h1 className="h2">Sales officer</h1>
        <div className="row gxs wrap-row">
          <Badge dot={false} icon={<MapPinIcon />}>Kano</Badge>
          <Badge dot={false} icon={<ClockIcon />}>Full-time</Badge>
          <Badge dot={false} tone="success" icon={<MoneyIcon />}><span className="num">₦200k – ₦280k a month</span></Badge>
          <Badge dot={false} tone="warning" icon={<CalendarBlankIcon />}><span className="num">Closes {JOBS[job].closes}</span></Badge>
        </div>
      </div>
      <section className="stack gxs"><h2 className="h4">About the role</h2><p className="body c2">You will grow our sales to shops and distributors across Kano, working with a team of 12.</p></section>
      <section className="stack gxs"><h2 className="h4">Process</h2><ul className="careers-list body c2">{DO.map((x) => <li key={x}>{x}</li>)}</ul></section>
      <section className="stack gxs"><h2 className="h4">What you need</h2><ul className="careers-list body c2">{NEED.map((x) => <li key={x}>{x}</li>)}</ul></section>
      {mobile && <p className="small c2">Takes about 5 minutes. You will need your CV and certificates as PDF or photos.</p>}
    </div>
  )
  const track = <TextLink to="/careers/track" className="center">Already applied? Track your application</TextLink>
  if (mobile) return <CareersShell bar={apply}>{body}{track}</CareersShell>
  return (
    <CareersShell wide>
      <div className="careers-job">
        {body}
        <aside className="card stack gmd">
          <Details variant="stacked" rows={jobFacts(job)} />
          {apply}
          <p className="small c2">Takes about 5 minutes. You will need your CV and certificates as PDF or photos.</p>
          {track}
        </aside>
      </div>
    </CareersShell>
  )
}

/* ---------------- X4 · 08 – 13 The offer ---------------- */
function useCandOffer() {
  const { who } = useParams()
  const r = useRec()
  const w = (who === 'aminu' ? 'aminu' : 'khadija') as Who
  const o = r.candOffer(w)
  return { r, w, o, name: NAME[w], first: NAME[w].split(' ')[0], seen: VISIBLE.includes(o.stage) }
}
export function CandidateOffer() {
  const { r, w, o, first, seen } = useCandOffer()
  const { who } = useParams()
  if (who === 'expired') return <OfferExpired w="aminu" o={sampleOffer('aminu')} />
  const again = () => r.act('10/12', { ['offer:' + w]: sampleOffer(w), ['declineWhy:' + w]: undefined, ['declineKeep:' + w]: undefined, ['pool:' + w]: undefined, ...(w === 'khadija' ? { 'onb:khadija': undefined } : {}) })
  if (!seen) return <StatusPage who={w} end={<Again onClick={again}>Skip the approvals and see the offer (prototype)</Again>} />
  if (o.stage === 'accepted') return <OfferAccepted o={o} first={first} w={w} again={again} />
  if (o.stage === 'declined') return <OfferDeclined o={o} w={w} first={first} again={again} />
  if (o.stage === 'noreply' || o.stage === 'closed') return <OfferExpired w={w} o={o} again={again} />
  return <OfferView w={w} o={o} />
}
/** The offer as the candidate reads it. `preview` is the recruiter looking at it: the same page, but nothing can be answered. */
function OfferView({ w, o, preview }: { w: Who; o: Offer; preview?: boolean }) {
  const mobile = useIsMobile()
  const btns = <><Btn block disabled={preview} to={preview ? undefined : `/careers/offer/${w}/accept`}>Accept offer</Btn><Btn block v="secondary" disabled={preview} to={preview ? undefined : `/careers/offer/${w}/decline`}>Decline</Btn></>
  return (
    <CareersShell page careers={false} bar={btns} brandTo={preview ? `/rec/offers/${w}` : undefined}>
      {preview && <PreviewNote w={w} />}
      <Head title="You have received an offer" sub={`Sales officer at McGeorge Consulting Ltd, Kano. Please reply by ${o.terms.reply}.`} />
      <Details variant="stacked-boxed" rows={[
        ['Start date', <span className="num">Mon {o.terms.start}</span>], ['Pay', <span className="num">₦{payFor(o.terms.grade).gross.toLocaleString('en-NG')} a month (gross)</span>],
        ['Reports to', o.terms.reportsTo.replace(' · ', ', ')], ['Probation', o.terms.probation], ['Where', 'Kano sales team, Bompai Road'],
      ]} />
      <Link className="careers-file" to={preview ? `/rec/offers/${w}/preview/letter` : `/careers/offer/${w}/letter`} aria-label="Open Offer letter.pdf">
        <span className="careers-file-ic"><FileTextIcon /></span>
        <span className="t"><span className="n ellipsis">Offer letter.pdf</span><span className="small c2">PDF · 2 pages</span></span>
        <CaretRightIcon className="c2" />
      </Link>
      <div className="careers-qr"><QrCodeIcon size={mobile ? 48 : 40} aria-hidden /><p className="small c2">The QR on the letter proves it is genuine. Anyone can scan it to check.</p></div>
      <p className="small c2 center num">For enquiries, call Tolulope Ade (HR) on +234 700 626 4367.</p>
    </CareersShell>
  )
}
/** Sits on top of a candidate page when the recruiter is the one looking. */
export const PreviewNote = ({ w }: { w: Who }) => (
  <Alert tone="info" title="View only" action={<Link className="link" to={`/rec/offers/${w}`}>Back to {NAME[w].split(' ')[0]}’s offer</Link>}>This is the page {NAME[w].split(' ')[0]} received. Only the candidate can accept or decline.</Alert>
)
/** What the recruiter opens from “View Khadija’s offer page”. If the candidate answers meanwhile, it goes back to the offer. */
export function OfferPreview() {
  const { who } = useParams()
  const w = (who === 'aminu' ? 'aminu' : 'khadija') as Who
  const o = useRec().offer(w)
  if (o?.stage !== 'sent') return <Navigate to={`/rec/offers/${w}`} replace />
  return <OfferView w={w} o={o} preview />
}
/** X5 · 19 They got an offer but neither accepted nor declined it by the reply date, so it closed. */
function OfferExpired({ w, o, again }: { w: Who; o: Offer; again?: () => void }) {
  const first = NAME[w].split(' ')[0]
  return (
    <CareersShell page>
      <Head title={`${first}, your job offer has closed`} sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      <p className="body num">We offered you this job and asked you to accept or decline by {o.terms.reply}. We did not hear from you, so the offer has closed and you cannot accept it here any more.</p>
      <Details variant="stacked-boxed" rows={[['Offer for', `${NAME[w]} · Sales officer, Kano`], ['Offer sent', <span className="num">{(o.t.sent ?? '10/12/2026').split(', ')[0]}</span>], ['Reply needed by', <span className="num">{o.terms.reply}</span>], ['Your reply', 'None received']]} />
      <section className="card stack gsm">
        <h2 className="h4">Still interested in the position?</h2>
        <p className="body c2 num">Call HR on {COMPANY.hrPhone}. If the place is still open, they can give you more time to reply.</p>
        <a className="btn primary block" href={`tel:${COMPANY.hrPhone.replace(/\s/g, '')}`}>Call HR</a>
      </section>
      {again && <Again onClick={again} />}
    </CareersShell>
  )
}
export function AcceptOffer() {
  const { r, w, o, name, first } = useCandOffer()
  const nav = useNavigate()
  const [typed, setTyped] = useState(name)
  const [start, setStart] = useState(o.terms.start)
  const [ok, setOk] = useState(false)
  const [tried, setTried] = useState(false)
  if (o.stage !== 'sent') return <Navigate to={`/careers/offer/${w}`} replace />
  const match = typed.trim().toLowerCase() === name.toLowerCase()
  const sign = () => {
    setTried(true)
    if (!match || !ok || !start) return
    r.act('11/12', { ['offer:' + w]: { ...o, stage: 'accepted', due: undefined, terms: { ...o.terms, start }, t: { ...o.t, accepted: '11/12/2026, 08:45' } } })
    nav(`/careers/offer/${w}`, { replace: true })
  }
  return (
    <CareersShell page careers={false} bar={<><Btn block disabled={!ok} onClick={sign}>Sign and accept</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back to the offer</Btn></>}>
      <Head title="Accept the offer" sub="Enter your full name to sign. This has the same effect as signing the paper letter." />
      <section className="careers-sec">
        <Field label="Your full name" required value={typed} onChange={setTyped} help="Must match the name on your offer letter" autoComplete="name"
          error={tried && !match ? `Enter your name as it is on the letter: ${name}.` : undefined} />
        <DateField label="Date you can start" required value={start} onChange={setStart} help="Change it only if you agreed a new date with HR" title="Date you can start" />
        <Check checked={ok} onChange={setOk}>I accept the terms in the offer letter</Check>
      </section>
    </CareersShell>
  )
}
function OfferAccepted({ o, first, w, again }: { o: Offer; first: string; w: Who; again: () => void }) {
  const [d, t] = (o.t.accepted ?? '11/12/2026, 08:45').split(', ')
  return (
    <CareersShell page bar={<Btn block to={`/careers/offer/${w}/account`}>Set up my account</Btn>}>
      <Head title={`Welcome to McGeorge, ${first}`} sub={`Sales officer · Kano · starts Monday ${o.terms.start}`} />
      <Alert tone="success" icon={<CheckCircleIcon />}><span className="num">You accepted on {d} at {t}. A signed copy is in your email.</span></Alert>
      <h2 className="body c2">Next steps</h2>
      <div className="list card flush">
        {([['Set up your WorkMerate HR account', 'We have sent a text message to you a link · it works for 7 days'], ['Do your new starter steps in the app', 'Bank, tax ID, pension, guarantors, medical report · before 28/12/2026'], ['Your first day', `Monday ${o.terms.start}, 08:00 · Bompai Road · report to Ngozi Eze`]] as const).map(([a, b]) => (
          <div className="lrow" key={a}><span className="t"><span className="n">{a}</span><span className="s num">{b}</span></span></div>
        ))}
      </div>
      <Again onClick={again} />
    </CareersShell>
  )
}
const WHY_NO = [
  { value: 'I have accepted another offer', label: 'I have accepted another offer' },
  { value: 'The pay does not meet my expectations', label: 'The pay does not meet my expectations' },
  { value: 'The location is not suitable', label: 'The location is not suitable' },
  { value: 'Something else', label: 'Something else' },
]
export function DeclineOffer() {
  const { r, w, o, name } = useCandOffer()
  const nav = useNavigate()
  const [why, setWhy] = useState(w === 'aminu' ? 'I have accepted another offer' : '')
  const [add, setAdd] = useState(w === 'aminu' ? 'I have accepted a counter-offer from Nestlé.' : '')
  const [keep, setKeep] = useState(false)
  if (o.stage !== 'sent') return <Navigate to={`/careers/offer/${w}`} replace />
  const decline = () => {
    r.act('10/12', {
      ['offer:' + w]: { ...o, stage: 'declined', due: undefined, t: { ...o.t, declined: '12/12/2026, 13:10' } },
      ['declineWhy:' + w]: add.trim() || why || 'No reason given', ['declineKeep:' + w]: keep || undefined, ['pool:' + w]: undefined,
    })
    nav(`/careers/offer/${w}`, { replace: true })
  }
  return (
    <CareersShell page bar={<><Btn block v="danger" onClick={decline}>Decline the offer</Btn><Btn block v="secondary" to={`/careers/offer/${w}`}>Back to the offer</Btn></>}>
      <Head title="Decline the offer" sub={`${name} · McGeorge Consulting Ltd, Kano`} />
      <p className="small c2 num">Sales officer · Kano · ₦{payFor(o.terms.grade).gross.toLocaleString('en-NG')} a month · reply by {o.terms.reply}</p>
      <section className="careers-sec">
        <Select label="Reason for declining (optional)" value={why} onChange={setWhy} title="Reason for declining" options={WHY_NO} />
        <Field label="Anything to add (optional)" multiline value={add} onChange={setAdd} maxLength={300} count />
        <Check checked={keep} onChange={setKeep} sub={`Until ${KEEP_UNTIL}, so we can notify you about other jobs. If you leave this unticked, we delete them when you decline.`}>Keep my details for future jobs</Check>
      </section>
    </CareersShell>
  )
}
function OfferDeclined({ o, w, first, again }: { o: Offer; w: Who; first: string; again: () => void }) {
  const r = useRec()
  const kept = r.kept(w)
  const [sure, setSure] = useState(false)
  return (
    <CareersShell page>
      <Head title="You have declined the offer" sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      <p className="body">Thank you for telling us, {first}. We have let HR know, and we wish you all the best.</p>
      {kept
        ? <Alert tone="success" title="We will stay in touch"><span className="num">Your details stay in our talent pool until {KEEP_UNTIL}, only so our recruiters can notify you about other jobs. You can delete them at any time from this page.</span></Alert>
        : <Alert tone="info" icon={<InfoIcon />} title="Your details are deleted">Your CV, certificates and answers are gone, and we will not use them for anything. We only keep a record that the offer was made and declined.</Alert>}
      <Details variant="stacked-boxed" rows={[['Declined', <span className="num">{o.t.declined ?? '12/12/2026, 13:10'}</span>], ['Letter', <span className="num">{OFFER_REF[w].letter} · now withdrawn</span>]]} />
      {kept && <Btn block v="secondary" onClick={() => setSure(true)}>Delete my details</Btn>}
      <Again onClick={again} />
      {sure && <DeleteDetails onClose={() => setSure(false)} onDelete={() => { r.put('declineKeep:' + w, undefined); setSure(false) }} />}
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
  const o = w ? r.candOffer(w) : undefined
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
      <Alert tone="info">This page confirms the letter is real. It does not show what it says. Compare the reference and date with the paper, and call the issuer to confirm figures such as salary.</Alert>
      {again}
    </VerifyShell>
  )
}
