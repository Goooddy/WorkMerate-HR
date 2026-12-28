// Recruitment · Offers (R11): the list, make an offer, its approval route, sent back, not approved, accepted, declined and no reply.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CertificateIcon, CheckCircleIcon, HourglassMediumIcon, ArrowUUpLeftIcon, XCircleIcon, WarningCircleIcon, FileTextIcon, QrCodeIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Row, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { EARLIER_OFFERS, JOB_GRADE, KEEP_UNTIL, OFFER_REF, PROBATION, REPORTS_TO, STEPS, TEMPLATES, AMINU_REASON, askedFor, payFor, type EarlierOffer } from '../../data/rec'
import { RecLocked } from './Jobs'
import { REC_DECIDE_AFTER, TERMS, type Offer, type OfferStage, type OfferTerms } from './story'
import { useRec } from './state'
import { review } from '../../docs'

type Who = 'khadija' | 'aminu'
export const OFFER_NAME: Record<Who, string> = { khadija: 'Khadija Umar', aminu: 'Aminu Bello' }
const naira = (n: number) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const time = (t?: string) => (t ?? '').split(', ')[1] ?? ''
export const STAGE_PILL: Record<OfferStage, [string, string]> = {
  ngozi: ['With Ngozi', 'info'], funke: ['With HR', 'info'], md: ['With the MD', 'info'], sent: ['Sent', 'info'], accepted: ['Accepted', 'success'], declined: ['Declined', 'error'],
  noreply: ['No reply', 'warning'], 'back-ngozi': ['Returned', 'warning'], 'back-funke': ['Returned', 'warning'], notapproved: ['Not approved', 'error'], closed: ['Closed', ''],
}
/** The offer memo as Ngozi, Funke and the MD read it (R10 · 10). */
export function OfferMemo({ o }: { o: Offer }) {
  const ref = OFFER_REF[o.who as Who]
  const name = OFFER_NAME[o.who as Who]
  const pay = payFor(o.terms.grade)
  const r = useRec()
  return (
    <div className="stack gmd">
      <p className="small c2 num">Memo {ref.memo} · {o.t.prep}</p>
      <Details variant="stacked-boxed" rows={[
        ['From', 'Tolulope Ade, HR officer'],
        ['Through', 'Ngozi Eze, Head of Sales (you) · Funke Adeyemi, HR manager'],
        ['To', 'Adebayo Okafor, Managing Director (MD)'],
        ['Subject', `Offer of employment: ${name}, Sales officer, Kano`],
      ]} />
      <h3 className="label c2">The offer</h3>
      <Details variant="stacked-boxed" rows={[
        ['Start date', <span className="num">Monday {o.terms.start}</span>],
        ['Grade and step', o.terms.grade],
        ['Reports to', o.terms.reportsTo.replace(' · ', ', ')],
        ['Probation', o.terms.probation],
        o.terms.route ? ['Sales route', o.terms.route] : null,
        ['Pay a month', <span className="num">{pay.lines.map(([k, v], i) => `${i ? k.toLowerCase() : k} ${v.replace('.00', '')}`).join(' · ')} · gross {naira(pay.gross)}</span>],
        ['Reply by', <span className="num">{o.terms.reply}</span>],
      ]} />
      <div className="list">
        <Row lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title={<span className="num">Inside the Grade 4 band (₦200,000 – ₦280,000)</span>} sub={<span className="num">{askedFor(o.terms.grade, o.who === 'khadija' ? 'she' : 'he')}</span>} chevron={false} />
        <Row lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title="Credential checks · 3 of 3 confirmed" sub="Degree, National Youth Service Corps (NYSC) certificate and reference" chevron={false} />
      </div>
      {o.note && <Alert><span className="num">Tolulope’s note: {o.note}</span></Alert>}
      <div className="list"><Row lead={<FileTextIcon />} title={`Offer letter · ${name}.pdf`} sub="Draft · receives its QR code when the MD approves" onClick={() => review('offer', `${o.who}|draft`)} /></div>
    </div>
  )
}

/* ---------------- Offers (R11 · 01) ---------------- */
export function OffersPage() {
  const r = useRec()
  const nav = useNavigate()
  const loading = useLoading()
  if (r.locked) return <RecLocked title="Offers" />
  const pooled = (x: EarlierOffer) => !!x.keepUntil && r.get('pool:' + x.id) !== 'removed'
  const offers = (['khadija', 'aminu'] as Who[]).map((w) => r.offer(w)).filter(Boolean) as Offer[]
  const line = (o: Offer) => {
    const ref = OFFER_REF[o.who as Who]
    switch (o.stage) {
      case 'sent': return `Letter ${ref.letter} · sent ${o.t.sent?.replace('/2026', '')} · reply by ${o.terms.reply}`
      case 'ngozi': return `Memo ${ref.memo} · with Ngozi Eze since ${time(o.t.again ?? o.t.prep)}`
      case 'funke': return `Memo ${ref.memo} · Ngozi approved · with Funke Adeyemi (HR) since ${time(o.t.ngozi)}`
      case 'md': return `Memo ${ref.memo} · Ngozi and Funke approved · with the MD since ${time(o.t.funke)}`
      case 'back-ngozi': return `Memo ${ref.memo} · returned by Ngozi Eze · ${o.t.back}`
      case 'back-funke': return `Memo ${ref.memo} · returned by Funke Adeyemi · ${o.t.back}`
      case 'notapproved': return `Memo ${ref.memo} · not approved by the MD · ${o.t.md}`
      case 'accepted': return `Letter ${ref.letter} · accepted ${o.t.accepted} · starts ${o.terms.start}`
      case 'declined': return `Letter ${ref.letter} · declined ${o.t.declined}`
      case 'noreply': return `Letter ${ref.letter} · no reply by ${o.terms.reply}`
      default: return `Letter ${ref.letter} · closed`
    }
  }
  const groups: [string, OfferStage[]][] = [
    ['Requires your attention', ['back-ngozi', 'back-funke', 'noreply']], ['Sent · waiting for a reply', ['sent']], ['Waiting for approval', ['ngozi', 'funke', 'md']],
    ['Accepted', ['accepted']], ['Not approved', ['notapproved']], ['Declined or closed', ['declined', 'closed']],
  ]
  const hireOk = r.hireDec?.status === 'agreed'
  return (
    <Page title="Offers" back="/rec/jobs" backLabel="Jobs" top boxed>
      <p className="small c2 num">{r.dayLabel}{r.day === '10/12' ? ', 16:00' : ''}</p>
      {loading ? <Skeleton lines={5} kind="list" card={false} /> : (
        <>
          {hireOk && !r.offer('khadija') && (
            <div className="card stack gsm"><h2 className="h4">Hire choice agreed</h2><p className="body c2 num">Ngozi Eze agreed on {r.hireDec!.at.split(', ')[0]}. Prepare each offer; it goes to Ngozi, Funke and the MD before the candidate sees anything.</p><Btn to="/rec/offers/khadija/new">Make Khadija Umar’s offer</Btn></div>
          )}
          {!offers.length && !hireOk && <div className="card"><Empty icon={<CertificateIcon />} title="No offers yet">After the interviews, Ngozi agrees who receives an offer.</Empty></div>}
          {groups.map(([label, stages]) => {
            const l = offers.filter((o) => stages.includes(o.stage))
            if (!l.length) return null
            return (
              <section key={label} className="stack gsm">
                <h2 className="label c2 num">{label} · {l.length}</h2>
                <div className="list">{l.map((o) => <Row key={o.who} title={`${OFFER_NAME[o.who as Who]} · Sales officer, Kano`} sub={<span className="num">{line(o)}</span>} end={<Badge tone={STAGE_PILL[o.stage][1]}>{STAGE_PILL[o.stage][0]}</Badge>} onClick={() => nav(`/rec/offers/${o.who}`)} />)}</div>
              </section>
            )
          })}
          <section className="stack gsm">
            <h2 className="label c2">Earlier this year</h2>
            <div className="list">{EARLIER_OFFERS.map((x) => <Row key={x.id} title={`${x.name} · ${x.job}`} sub={<span className="num">{x.status} {x.on}{x.started ? ` · started ${x.started}` : pooled(x) ? ' · in the talent pool' : ''}</span>} end={<Badge tone={x.status === 'Accepted' ? 'success' : 'error'}>{x.status}</Badge>} onClick={() => nav(`/rec/offers/${x.id}`)} />)}</div>
          </section>
        </>
      )}
    </Page>
  )
}

/* ---------------- Make an offer (R11 · 02 – 08) and edit it after a send-back (R11 · 12) ---------------- */
export function MakeOffer() {
  const { who = 'khadija' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const w = who as Who
  const prev = r.offer(w)
  const draft = r.get<OfferTerms>('draft:' + w)
  const [t, setT] = useState<OfferTerms>(draft ?? TERMS)
  if (r.locked) return <RecLocked title="Offers" />
  if (!OFFER_NAME[w]) return <Navigate to="/rec/offers" replace />
  if (prev) return <Navigate to={`/rec/offers/${w}`} replace />
  if (r.hireDec?.status !== 'agreed') return <Navigate to="/rec/offers" replace />
  const name = OFFER_NAME[w]
  const first = name.split(' ')[0]
  const pay = payFor(t.grade)
  const send = () => {
    r.put('draft:' + w, undefined)
    if (r.day === '09/12') r.put('day', '10/12')
    r.putOffer({ who: w, stage: 'ngozi', due: Date.now() + REC_DECIDE_AFTER, round: 1, terms: t, out: r.out, t: { prep: '10/12/2026, 09:40' } })
    nav(`/rec/offers/${w}`, { replace: true })
  }
  const btns = <><Btn block={mobile} onClick={send}>Send for approval</Btn><Btn block={mobile} v="secondary" onClick={() => { r.put('draft:' + w, t); r.toast('Draft saved. Only you can see it.'); nav('/rec/offers') }}>Save draft</Btn></>
  const set = (k: keyof OfferTerms) => (v: string) => setT({ ...t, [k]: v })
  return (
    <Page title="Make an offer" dTitle={`Offer for ${name}`} back={`/rec/candidates/${w}`} backLabel={name} width="form" bar={mobile ? btns : undefined}
      sub={<span className="num">Sales officer · Kano · MCG/SAL/2026/021 · hire choice agreed by Ngozi Eze on {r.hireDec.at.split(', ')[0]}</span>}>
      <div className="form-grid">
        <DateField label="Start date" required value={t.start} onChange={set('start')} min={new Date(2026, 11, 14)} />
        <Select label="Reports to" required value={t.reportsTo} onChange={set('reportsTo')} options={REPORTS_TO} />
        <Field className="locked" label="Grade" value={JOB_GRADE.label} onChange={() => {}} readOnly help="The level of the job. It comes from the approved job." />
        <Select label="Step" required value={t.grade} onChange={set('grade')} options={STEPS} help="The pay point inside the grade. New staff normally start at Step 1." />
        <Select className="full" label="Probation" required value={t.probation} onChange={set('probation')} options={PROBATION} />
      </div>
      <section className="stack gsm">
        <div className="stack g2xs">
          <h2 className="label c2">Pay a month</h2>
          <p className="small c2">These amounts come from Payroll’s salary structure for this grade and step. They cannot be edited here.</p>
        </div>
        <Details variant="boxed" rows={[...pay.lines.map(([k, v]) => [k, <span className="num">{v}</span>] as [string, ReactNode]), ['Gross a month', <span className="num">{naira(pay.gross)}</span>, 'total']]} />
        <div className="list">
          <Row lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title={<span className="num">Inside the Grade 4 band (₦200,000 – ₦280,000)</span>} chevron={false} />
          <Row lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title={<span className="num">{askedFor(t.grade, w === 'khadija' ? 'she' : 'he')}</span>} chevron={false} />
        </div>
      </section>
      <div className="form-grid">
        <DateField label="Reply by" required value={t.reply} onChange={set('reply')} min={new Date(2026, 11, 11)} help="The link stops working after this date" />
        <Select label="Letter template" required value={t.tpl} onChange={set('tpl')} options={TEMPLATES} />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Approval route</h2>
        <ol className="list rec-route">
          <li className="lrow"><span className="rec-step num">1</span><span className="t"><span className="n">Ngozi Eze, Head of Sales</span><span className="s">Hiring manager</span></span></li>
          <li className="lrow"><span className="rec-step num">2</span><span className="t"><span className="n">Funke Adeyemi, HR manager</span></span></li>
          <li className="lrow"><span className="rec-step num">3</span><span className="t"><span className="n">Adebayo Okafor, Managing Director (MD)</span><span className="s">Signs the letter</span></span></li>
        </ol>
      </section>
      <Alert>{first} sees nothing until the MD approves. Then she receives the letter with a QR code by email and text.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function EditOffer() {
  const { who = 'khadija' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const w = who as Who
  const o = r.offer(w)
  const [route, setRoute] = useState(o?.terms.route ?? 'Sabon Gari and Kantin Kwari markets')
  const [clause, setClause] = useState(o?.terms.route ? '' : 'The motorbike allowance stops if she moves off a field route.')
  const [note, setNote] = useState(o?.stage === 'back-funke' ? 'Allowance clause added to the letter, paragraph 4.' : 'Route added to the letter, paragraph 2.')
  if (!o || (o.stage !== 'back-ngozi' && o.stage !== 'back-funke')) return <Navigate to={`/rec/offers/${w}`} replace />
  const byFunke = o.stage === 'back-funke'
  const send = () => {
    r.putOffer({ ...o, stage: 'ngozi', due: Date.now() + REC_DECIDE_AFTER, round: o.round + 1, terms: byFunke ? { ...o.terms } : { ...o.terms, route }, note: note.trim(), backText: undefined, t: { ...o.t, again: '10/12/2026, 10:40' } })
    nav(`/rec/offers/${w}`, { replace: true })
    r.toast('Resubmitted to Ngozi.')
  }
  const btn = <Btn block={mobile} onClick={send} disabled={byFunke ? !clause.trim() : !route.trim()}>Resend</Btn>
  return (
    <Page title="Edit the offer" dTitle={`Offer for ${OFFER_NAME[w]}`} back={`/rec/offers/${w}`} backLabel="Offer" width="form" bar={mobile ? btn : undefined}>
      <Alert tone="warning" icon={<ArrowUUpLeftIcon />}>{byFunke ? 'Funke' : 'Ngozi'} asked: {o.backText}</Alert>
      {byFunke
        ? <Field label="Clause added to the letter" required multiline value={clause} onChange={setClause} maxLength={300} count />
        : <Field label="Sales route (shown in the letter)" required value={route} onChange={setRoute} />}
      <Details variant="stacked-boxed" rows={[['Start date', <span className="num">{o.terms.start}</span>], ['Grade and step', <span className="num">{o.terms.grade} · {naira(payFor(o.terms.grade).gross)} a month</span>], ['Reply by', <span className="num">{o.terms.reply}</span>]]} />
      <Field label="Note for Ngozi" multiline value={note} onChange={setNote} maxLength={300} count />
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

/* ---------------- One offer, by stage (R11 · 09 – 17) ---------------- */
export function OfferPage() {
  const { who = 'khadija' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [memo, setMemo] = useState(false)
  const [letter, setLetter] = useState(false)
  const [msg, setMsg] = useState(false)
  const w = who as Who
  const o = r.offer(w)
  if (r.locked) return <RecLocked title="Offers" />
  const earlier = EARLIER_OFFERS.find((x) => x.id === who)
  if (earlier) return <EarlierOfferPage x={earlier} />
  if (!OFFER_NAME[w]) return <Navigate to="/rec/offers" replace />
  if (!o) return <Navigate to={r.hireDec?.status === 'agreed' ? `/rec/offers/${w}/new` : '/rec/offers'} replace />
  const name = OFFER_NAME[w]
  const first = name.split(' ')[0]
  const he = w === 'khadija' ? 'she' : 'he'
  const ref = OFFER_REF[w]
  const back = <Btn block={mobile} v="secondary" onClick={() => nav('/rec/offers')}>Back to Offers</Btn>
  let head: ReactNode, rows: ([ReactNode, ReactNode] | null)[] = [], btns: ReactNode = back, extra: ReactNode = null
  const pageTitle = { sent: 'Offer sent', accepted: 'Offer accepted', declined: 'Offer declined', noreply: 'No reply', notapproved: 'Not approved', 'back-ngozi': 'Returned', 'back-funke': 'Returned', closed: 'Offer closed' }[o.stage as string] ?? 'Offer'
  switch (o.stage) {
    case 'ngozi': case 'funke': case 'md': {
      const withWho = o.stage === 'ngozi' ? 'Ngozi Eze' : o.stage === 'funke' ? 'Funke Adeyemi (HR)' : 'Adebayo Okafor (MD)'
      const since = o.stage === 'ngozi' ? time(o.t.again ?? o.t.prep) : o.stage === 'funke' ? time(o.t.ngozi) : time(o.t.funke)
      head = (
        <>
          <div className="stack g2xs"><p className="small c2 num">{name} · Sales officer, Kano · memo {ref.memo}</p></div>
          <Alert tone="info" icon={<HourglassMediumIcon />} title={o.round > 1 && o.stage === 'ngozi' ? 'With Ngozi Eze again' : 'Waiting for approval'}><span className="num">{o.round > 1 && o.stage === 'ngozi' ? `Sent ${o.t.again}. ` : `With ${withWho} since ${since}. `}{first} has not been notified.</span></Alert>
        </>
      )
      const step = (done: boolean, now: boolean, title: string, sub: ReactNode) => <Row key={title} lead={done ? <CheckCircleIcon weight="fill" className="cs" /> : <HourglassMediumIcon className={now ? 'cw' : 'c2'} />} leadPlain title={title} sub={<span className="num">{sub}</span>} chevron={false} />
      extra = (
        <div className="list">
          {step(true, false, 'You prepared it', o.round > 1 ? `${o.t.prep} · resubmitted ${o.t.again}` : o.t.prep)}
          {step(o.stage !== 'ngozi', o.stage === 'ngozi', o.stage === 'ngozi' ? 'Ngozi Eze (hiring manager) · waiting' : 'Ngozi Eze (hiring manager) approved', o.stage === 'ngozi' ? 'She approves first' : `${o.t.ngozi}${o.minute ? ` · “${o.minute}”` : ''}`)}
          {step(o.stage === 'md', o.stage === 'funke', o.stage === 'md' ? 'Funke Adeyemi (HR) approved' : 'Funke Adeyemi (HR) · waiting', o.stage === 'md' ? o.t.funke ?? '' : 'Checks the pay and the letter')}
          {step(false, o.stage === 'md', 'Adebayo Okafor (MD) · waiting', 'Signs the letter. We remind him after 2 working days.')}
        </div>
      )
      btns = <><Btn block={mobile} v="secondary" onClick={() => setMemo(true)}>View the memo</Btn>{back}</>
      break
    }
    case 'sent':
      head = <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`Offer approved and sent to ${first}`}>Adebayo Okafor (MD) signed it. {first} has the letter with its QR code by email and text.</ResultHead>
      rows = [['Letter', <span className="num">{ref.letter} · check code {ref.code}</span>], ['Approved', <span className="num">{o.t.md} by Adebayo Okafor (MD)</span>], [`Sent to ${first}`, <span className="num">{o.t.sent} · {ref.email} and {ref.phone}</span>], ['Reply by', <span className="num">{o.terms.reply}</span>]]
      btns = <><Btn block={mobile} onClick={() => setLetter(true)}>View the letter</Btn>{back}</>
      break
    case 'back-ngozi': case 'back-funke': {
      const byF = o.stage === 'back-funke'
      head = <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title={byF ? 'Funke returned the offer' : 'Ngozi returned the offer'}>{byF ? `Amend it and resubmit. It goes back to Ngozi, then Funke. ${first} has not been notified.` : 'Amend it and resubmit. It goes back to Ngozi first.'}</ResultHead>
      rows = [['Memo', <span className="num">{ref.memo}</span>], ['Returned', <span className="num">{o.t.back} by {byF ? 'Funke Adeyemi (HR manager)' : 'Ngozi Eze'}</span>], ['Changes required', o.backText]]
      btns = <><Btn block={mobile} onClick={() => nav(`/rec/offers/${w}/edit`)}>Edit the offer</Btn>{back}</>
      break
    }
    case 'notapproved':
      head = <ResultHead tone="error" icon={<XCircleIcon weight="fill" />} title="The MD did not approve the offer">Nothing was sent to {first}. {he === 'she' ? 'She is' : 'He is'} still at Interview in the pipeline.</ResultHead>
      rows = [['Memo', <span className="num">{ref.memo}</span>], ['Decided', <span className="num">{o.t.md} by Adebayo Okafor (MD)</span>], ['His reason', o.backText], ['Options available', `Notify ${first} there is a short delay, then send the offer again after 15/01/2027`]]
      btns = <><Btn block={mobile} onClick={() => setMsg(true)} disabled={!!r.get('msg:' + w)}>{r.get('msg:' + w) ? 'Message sent' : `Message ${first}`}</Btn>{back}</>
      break
    case 'accepted':
      head = <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`${first} accepted the offer`}>{he === 'she' ? 'She' : 'He'} signed by typing {he === 'she' ? 'her' : 'his'} full name. {he === 'she' ? 'Her' : 'His'} details move to onboarding with nothing retyped.</ResultHead>
      rows = [['Accepted', <span className="num">{o.t.accepted}</span>], ['Starts', <span className="num">Monday {o.terms.start}</span>], ['Letter', <span className="num">{ref.letter}</span>], ['Pipeline', 'Moved to Hired']]
      btns = <><Btn block={mobile} onClick={() => nav(`/rec/onboarding/${w}`)}>{r.get('onb:' + w) ? 'Open onboarding' : 'Start onboarding'}</Btn>{back}</>
      break
    case 'declined':
      head = <ResultHead tone="error" icon={<XCircleIcon weight="fill" />} title={`${name} declined the offer`}>Place 2 is open again. Ibrahim Yakubu, from the talent pool, was next.</ResultHead>
      rows = [['Letter', <span className="num">{ref.letter} · now withdrawn</span>], ['Declined', <span className="num">{o.t.declined}</span>], ['Reason for declining', r.get<string>('declineWhy:' + w) ?? AMINU_REASON],
        [w === 'aminu' ? 'His details' : 'Her details', <span className="num">{r.kept(w) ? `In the talent pool until ${KEEP_UNTIL}, as ${he} asked` : `Deleted. ${he === 'she' ? 'She' : 'He'} did not ask us to keep them`}</span>]]
      btns = <><Btn block={mobile} disabled={!!r.get('askIbrahim')} onClick={() => { r.put('askIbrahim', true); r.toast('Message sent to Ngozi Eze about Ibrahim Yakubu.') }}>{r.get('askIbrahim') ? 'Request sent to Ngozi' : 'Ask Ngozi about Ibrahim Yakubu'}</Btn>{back}</>
      break
    case 'noreply':
      head = <ResultHead tone="warning" icon={<WarningCircleIcon weight="fill" />} title={`No reply from ${name}`}>The reply-by date passed, so the link stopped working. You can give {w === 'aminu' ? 'him' : 'her'} more time or close the offer.</ResultHead>
      rows = [['Letter', <span className="num">{ref.letter}</span>], ['Reply was due', <span className="num">{o.terms.reply}</span>], ['Reminders sent', <span className="num">15/12 and 17/12, by email and text</span>]]
      btns = <>
        <Btn block={mobile} onClick={() => { r.putOffer({ ...o, stage: 'sent', terms: { ...o.terms, reply: '23/12/2026' } }); r.toast(`${first} has until 23/12/2026. The link works again.`) }}>Give {w === 'aminu' ? 'him' : 'her'} until 23/12/2026</Btn>
        <Btn block={mobile} v="danger-outline" onClick={() => { r.putOffer({ ...o, stage: 'closed' }); r.toast(`The offer to ${name} is closed. Place 2 is open again.`) }}>Close the offer</Btn>
      </>
      break
    default:
      head = <ResultHead tone="neutral" icon={<CertificateIcon />} title="Offer closed">The link no longer works. Place 2 is open again.</ResultHead>
      rows = [['Letter', <span className="num">{ref.letter} · withdrawn</span>]]
  }
  return (
    <Page title={pageTitle} dTitle={o.stage === 'ngozi' || o.stage === 'funke' || o.stage === 'md' ? `Offer for ${name}` : undefined} back="/rec/offers" backLabel="Offers" width="narrow"
      noHeading={!(o.stage === 'ngozi' || o.stage === 'funke' || o.stage === 'md')} bar={mobile ? btns : undefined}>
      {head}
      {extra}
      {rows.length > 0 && <Details variant="stacked-boxed" rows={rows} />}
      {!mobile && <div className="row gsm">{btns}</div>}
      {memo && <Sheet title="Offer memo" wide onClose={() => setMemo(false)}><OfferMemo o={o} /><Btn block v="secondary" onClick={() => setMemo(false)}>Close</Btn></Sheet>}
      {letter && (
        <Sheet title={`Offer letter · ${name}`} onClose={() => setLetter(false)}>
          <Details variant="stacked-boxed" rows={[['Letter', <span className="num">{ref.letter}</span>], ['Signed by', 'Adebayo Okafor, Managing Director (MD)'], ['Start', <span className="num">Monday {o.terms.start}</span>], ['Pay', <span className="num">{naira(payFor(o.terms.grade).gross)} a month · {o.terms.grade}</span>], o.terms.route ? ['Sales route', o.terms.route] : null]} />
          <div className="row gsm"><QrCodeIcon size={40} /><p className="small c2 num">Anyone can check it is real at verify.workmerate.com with code {ref.code}.</p></div>
          <Btn block v="secondary" to={`/rec/offers/${w}/preview`}>View {first}’s offer page</Btn>
          <Btn block v="tertiary" onClick={() => setLetter(false)}>Close</Btn>
        </Sheet>
      )}
      {msg && <MessageSheet first={first} onClose={() => setMsg(false)} onSend={() => { r.put('msg:' + w, true); setMsg(false); r.toast(`Message sent to ${first} by email and text.`) }} />}
    </Page>
  )
}

/** An offer from earlier in the year: how it ended and, if they said no, why. */
function EarlierOfferPage({ x }: { x: EarlierOffer }) {
  const r = useRec()
  const mobile = useIsMobile()
  const yes = x.status === 'Accepted'
  const His = x.he === 'she' ? 'Her' : 'His'
  const pooled = !!x.keepUntil && r.get('pool:' + x.id) !== 'removed'
  const btns = <>{pooled && <Btn block={mobile} to={`/rec/talent-pool/${x.id}`}>View {x.he === 'she' ? 'her' : 'him'} in the talent pool</Btn>}<Btn block={mobile} v="secondary" to="/rec/offers">Back to Offers</Btn></>
  return (
    <Page title={yes ? 'Offer accepted' : 'Offer declined'} back="/rec/offers" backLabel="Offers" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone={yes ? 'success' : 'error'} icon={yes ? <CheckCircleIcon weight="fill" /> : <XCircleIcon weight="fill" />} title={`${x.name} ${yes ? 'accepted' : 'declined'} the offer`}>{x.job}</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Letter', <span className="num">{x.letter}{yes ? '' : ' · now withdrawn'}</span>],
        [x.status, <span className="num">{x.on}</span>],
        x.started ? ['Started', <span className="num">{x.started}</span>] : null,
        x.probation ? ['Probation', <span className="num">{x.probation}</span>] : null,
        x.why ? ['Reason for declining', x.why] : null,
        x.keepUntil ? [`${His} details`, <span className="num">{pooled ? `In the talent pool until ${x.keepUntil}, as ${x.he} agreed` : 'Removed from the talent pool'}</span>] : null,
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

function MessageSheet({ first, onClose, onSend }: { first: string; onClose: () => void; onSend: () => void }) {
  const [t, setT] = useState(`Dear ${first}, thank you for your patience. There is a short delay with your offer while we finish our January planning. We will contact you after 15/01/2027.`)
  return (
    <Sheet title={`Message ${first}`} onClose={onClose}>
      <Field label="Message" required multiline value={t} onChange={setT} maxLength={500} count />
      <p className="small c2">Sent by email and text. It does not state why the offer is on hold.</p>
      <div className="stack gsm"><Btn block disabled={!t.trim()} onClick={onSend}>Send</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}
