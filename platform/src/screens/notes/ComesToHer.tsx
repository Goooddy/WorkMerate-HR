// Page 5 · things that come to her from a notification or Memos:
// query reply (E10 · 01, 07), hearing outcomes (E10 · 02, 08, 19, 20) and appeal (E10 · 13 – 16) for Kunle,
// guarantor requests for Zainab (E4 · 29, 30 car loan; E5 · 17, 18 cooperative loan),
// appraisal result (E12 · 02, 06), staff survey (E12 · 04, 08) and transfer (E16 · 01, 02) for Halima.
import { PEOPLE, type PersonaId } from '../../data/people'
import { decideStep, fullName, guaranteesFor } from '../../data/live'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, XCircleIcon, DownloadSimpleIcon, FileTextIcon, HourglassMediumIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Field, Row, Sheet, Upload } from '../../components/ui'
import { useApp } from '../../store/app'
import { DECIDE_AFTER, outcomeFor, type Req } from '../../data/requests'
import { naira } from '../../data/dates'
import { ResultHead } from '../common'
import { hrDecision, mdState } from '../hr/state'
import { useIsMobile } from '../../components/useIsMobile'
import { review } from '../../docs'

const FileRow = ({ name, sub, onClick }: { name: string; sub: string; onClick: () => void }) => (
  <div className="list card flush"><Row lead={<FileTextIcon />} title={name} sub={sub} onClick={onClick} end={<DownloadSimpleIcon />} chevron={false} /></div>
)

/* ---------------- Query (Kunle) ---------------- */
export function QueryPage() {
  const { s, pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const saved = pflag<string>('queryDraft') ?? ''
  const [reply, setReply] = useState(saved)
  const [file, setFile] = useState<string>()
  const [tried, setTried] = useState(false)
  const mobile = useIsMobile()
  useEffect(() => {
    if (reply === saved) return
    const t = setTimeout(() => setPflag('queryDraft', reply), 500)
    return () => clearTimeout(t)
  }, [reply, saved, setPflag])
  if (s.persona !== 'kunle') return <Navigate to="/memos" replace />
  if (pflag('queryReplied')) return <Navigate to="/memos/query/sent" replace />
  // HR's case file (H6 · 03) shows his words and the date.
  const send = () => { setTried(true); if (!reply.trim()) return; setPflag('queryReplied', '04/12/2026, 15:20'); setPflag('queryReplyText', reply.trim()); nav('/memos/query/sent', { replace: true }) }
  const banner = <Alert tone="warning" title="Reply by Fri 04/12/2026, 17:00">1 day left. If you do not reply, HR can decide without hearing from you.</Alert>
  const replyField = <Field label={mobile ? 'Your reply' : 'Your explanation'} required multiline maxLength={2000} count value={reply} onChange={setReply}
    placeholder="I travelled to Ibadan for a family emergency on 23/11 and had no network to call. I am sorry I did not request leave before going." error={tried && !reply.trim() ? 'Enter your reply.' : undefined} />
  if (!mobile) {
    return (
      <Page title="Query" section="Memos" width="full" bare noHeading top>
        {banner}
        <div className="cols-even">
          <section className="card stack gsm">
            <h2 className="h3">Query: absent without permission on 24/11 and 25/11/2026</h2>
            <p className="small c2 num">From Funke Adeyemi (HR) · 02/12/2026 · memo MCG/HRM/2026/402 · copied to Ngozi Eze</p>
            <p className="body">Our records show you did not clock in on Tuesday 24/11 or Wednesday 25/11/2026, and no leave was requested or approved. Please explain in writing why you were absent.</p>
            <FileRow name="Attendance 24–25 Nov 2026.pdf" sub="Evidence · PDF" onClick={() => review('attendance')} />
          </section>
          <section className="card stack gmd">
            <h2 className="h3">Your reply</h2>
            {replyField}
            <Upload label="Supporting documents (optional)" hint="PDF or photo" file={file} onFile={setFile} />
            <p className="small c2">Goes to HR and Ngozi Eze. You cannot change it after sending. Saved as a draft as you type.</p>
            <Btn block onClick={send}>Send reply</Btn>
          </section>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Query" back="/memos" backLabel="Memos" width="form" heading="Absent without permission on 24/11 and 25/11/2026" bar={<Btn block onClick={send}>Send reply</Btn>}>
      {banner}
      <p className="small c2 num">From Funke Adeyemi (HR) · 02/12/2026 · memo MCG/HRM/2026/402</p>
      <div className="doc"><p className="body">Our records show you did not clock in on Tuesday 24/11 or Wednesday 25/11/2026, and no leave was requested or approved. Please explain in writing why you were absent.</p></div>
      <FileRow name="Attendance 24–25 Nov 2026.pdf" sub="Evidence · PDF" onClick={() => review('attendance')} />
      {replyField}
      <Upload label="Supporting documents (optional)" hint="PDF or photo" file={file} onFile={setFile} />
      <Alert tone="info">Your reply goes to HR and Ngozi Eze and is filed with the query. You cannot change it after sending.</Alert>
    </Page>
  )
}
export function QuerySent() {
  const { pflag } = useApp()
  const at = pflag<string>('queryReplied')
  if (!at) return <Navigate to="/memos/query" replace />
  return (
    <Page title="Reply to query" back="/memos" backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Reply sent">Funke Adeyemi (HR) has your reply. It is filed with the query and you cannot change it now.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Query', 'Absent without permission, 24/11 and 25/11'], ['Sent', <span className="num">{at} · before the 17:00 deadline</span>]]} />
      <Btn block to="/memos">Back to memos</Btn>
    </Page>
  )
}

/* ---------------- Hearing outcomes (Kunle) ---------------- */
export const OUTCOMES = {
  warning: {
    title: 'Written warning', ref: 'MCG/HR/2026/0151', file: 'Written warning.pdf',
    text: 'After the hearing on 09/12/2026, the panel gave you a written warning for being absent without permission.',
    rows: [['Stays on your file', '12 months, until 10/12/2027']], by: 'Thu 17/12/2026', stays: 'The written warning stays on your file until 10/12/2027.', removed: 'The written warning has been removed from your file.',
  },
  suspension: {
    title: 'Suspension without pay', ref: 'MCG/HR/2026/0152', file: 'Suspension letter.pdf',
    text: 'After the hearing on 09/12/2026, the panel suspended you for 5 working days without pay, for being absent without permission on 24 and 25/11/2026.',
    rows: [['Suspension days', 'Mon 14/12 – Fri 18/12/2026 · do not come to work or clock in'], ['Pay effect', '₦63,636.36 less in your December pay (5 of 22 working days)']], by: 'Fri 11/12/2026, before the suspension starts', stays: 'The suspension goes ahead from 14/12/2026.', removed: 'The suspension is cancelled and your December pay is paid in full.',
  },
  demotion: {
    title: 'Demotion', ref: 'MCG/HR/2026/0153', file: 'Demotion letter.pdf',
    text: 'After the hearing on 09/12/2026, the panel moved you down two steps, to Grade 4 · Step 2, for repeated absence without permission. Your job stays the same.',
    rows: [['From', '01/01/2027'], ['Pay effect', `${naira(280000, 0)} → ${naira(220000, 0)} a month, from your January 2027 pay`]], by: 'Thu 17/12/2026', stays: 'The demotion goes ahead from 01/01/2027.', removed: 'The demotion is cancelled. Your grade and pay stay the same.',
  },
} as const
type OutcomeKind = keyof typeof OUTCOMES

function useAppeal(kind: string) {
  const { s } = useApp()
  const r = s.requests.find((x) => x.persona === s.persona && x.data?.kind === 'appeal' && x.data?.outcome === kind && x.status !== 'cancelled')
  // Once HR has sent the case file and the MD has decided (H6 · 18 – 20), his decision is the one Kunle sees.
  const m = kind === 'warning' ? mdState(hrDecision(s, 'appeal-kunle')) : 'none'
  if (r && (m === 'approved' || m === 'rejected')) return { ...r, status: m } as Req
  return r
}

export function OutcomePage() {
  const { kind = 'warning' } = useParams()
  const { s, pflag, setPflag, toast } = useApp()
  const [read, setRead] = useState(false)
  const appeal = useAppeal(kind)
  if (s.persona !== 'kunle' || !(kind in OUTCOMES)) return <Navigate to="/memos" replace />
  const o = OUTCOMES[kind as OutcomeKind]
  const confirmed = pflag<boolean>('outcome-' + kind)
  return (
    <Page title="Outcome" back="/memos" backLabel="Memos" width="narrow">
      {confirmed && !appeal && <Alert tone="success">Confirmed. You can still appeal to the MD until {o.by.split(',')[0]}.</Alert>}
      {appeal && <Alert tone={appeal.status === 'approved' ? 'success' : appeal.status === 'rejected' ? 'error' : 'info'} icon={appeal.status === 'waiting' ? <HourglassMediumIcon /> : undefined}
>
        {appeal.status === 'waiting' ? 'Appeal sent to Adebayo Okafor. You will receive a decision by 24/12/2026.' : appeal.status === 'approved' ? 'Your appeal was upheld.' : 'Your appeal was not upheld.'}
      </Alert>}
      <div className="stack gxs">
        <div><Badge tone="warning">{o.title}</Badge></div>
        <h2 className="h3">The panel’s decision</h2>
        <p className="body c2">{o.text}</p>
      </div>
      <FileRow name={o.file} sub={`Signed by Funke Adeyemi · ${o.ref}`} onClick={() => review('outcome', kind)} />
      <Details variant="stacked-boxed" rows={[...o.rows.map((r) => [r[0], <span className="num">{r[1]}</span>] as [string, React.ReactNode]), ['You can appeal', <span className="num">By {o.by}</span>], ['Appeal goes to', 'Adebayo Okafor (MD)']]} />
      {kind === 'suspension' && <Btn block v="secondary" to="/payslips/kunle-2026-12">View how it shows on your December payslip</Btn>}
      {!confirmed && (
        <Check checked={read} onChange={setRead} sub="Confirming you have received it does not stop you appealing.">I confirm I have received and read this letter.</Check>
      )}
      <div className="stack gsm">
        {!confirmed ? <Btn block disabled={!read} onClick={() => { setPflag('outcome-' + kind, true); toast({ text: 'Confirmed.', tone: 'success' }) }}>Confirm</Btn> : <Btn block to="/memos">Back to memos</Btn>}
        {!appeal && <Btn block v="secondary" to={`/memos/outcome/${kind}/appeal`}>Appeal</Btn>}
        {appeal && appeal.status !== 'waiting' && <Btn block v="secondary" to={`/memos/outcome/${kind}/appeal`}>View the MD’s decision</Btn>}
      </div>
    </Page>
  )
}

export function AppealPage() {
  const { kind = 'warning' } = useParams()
  const { s, addRequest, toast } = useApp()
  const nav = useNavigate()
  const appeal = useAppeal(kind)
  const [why, setWhy] = useState('')
  const [file, setFile] = useState<string>()
  const [tried, setTried] = useState(false)
  if (s.persona !== 'kunle' || !(kind in OUTCOMES)) return <Navigate to="/memos" replace />
  const o = OUTCOMES[kind as OutcomeKind]
  if (appeal?.status === 'approved') return (
    <Page title="Appeal" back="/memos" backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title={kind === 'warning' ? 'Warning removed' : `${o.title} cancelled`}>Adebayo Okafor agreed with your appeal. {o.removed}</ResultHead>
      <Details variant="stacked-boxed" rows={[['His minute', String(appeal.data?.mdMinute || 'The hospital note confirms the emergency and Ngozi was notified that morning.')]]} />
      <Btn block to="/memos">Back to memos</Btn>
    </Page>
  )
  if (appeal?.status === 'rejected') return (
    <Page title="Appeal" back="/memos" backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title={kind === 'warning' ? 'Warning stays' : `${o.title} stays`}>Adebayo Okafor kept the panel’s decision. {o.stays}</ResultHead>
      <Details variant="stacked-boxed" rows={[['His minute', String(appeal.data?.decidedBy === 'md' && appeal.rejectReason ? appeal.rejectReason : 'The note covers 24/11 but not 25/11, when you did not call in.')], ['Next steps', 'This decision is final inside McGeorge.']]} />
      <Btn block to="/memos">Back to memos</Btn>
    </Page>
  )
  const send = () => {
    setTried(true)
    if (!why.trim()) return
    const id = 'AP-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'other', title: `Appeal: ${o.title.toLowerCase()}`, sub: 'With Adebayo Okafor (MD)', status: 'waiting', waitingOn: 'Adebayo Okafor', to: `/memos/outcome/${kind}/appeal`,
      // On his own, the MD's answer comes ~20 s later; when Funke (HR) sends the case file, the MD's decision there wins.
      data: { kind: 'appeal', outcome: kind, why, sentAt: '11/12/2026, 14:10', autoDecide: outcomeFor(s.persona) },
    })
    toast({ text: 'Appeal sent to Adebayo Okafor. You will receive a decision by 24/12/2026.', tone: 'success' })
    nav(`/memos/outcome/${kind}`, { replace: true })
  }
  return (
    <Page title="Appeal" back={`/memos/outcome/${kind}`} backLabel="Outcome" width="form" bar={appeal ? undefined : <Btn block onClick={send}>Send appeal</Btn>}>
      {appeal && <Alert tone="info" icon={<HourglassMediumIcon />}>Appeal sent to Adebayo Okafor. You will receive a decision by 24/12/2026.</Alert>}
      <div className="stack gsm">
        <h2 className="h4">What you are appealing</h2>
        <Details variant="stacked-boxed" rows={[['Outcome', <span className="num">{o.title} · {o.ref}</span>], ['Appeal by', <span className="num">{o.by}</span>], ['Decided by', 'Adebayo Okafor (MD)']]} />
      </div>
      {!appeal && (
        <>
          <Field label="Grounds for appeal" required multiline maxLength={200} count value={why} onChange={setWhy}
            placeholder="I was absent on 24/11 and 25/11 because my mother was admitted to hospital in Ibadan. I called Ngozi on 24/11 and have the hospital note." error={tried && !why.trim() ? 'State the grounds for your appeal.' : undefined} />
          <Upload label="Attach the hospital note" hint="PDF or photo · optional" file={file} onFile={setFile} />
          <Alert tone="info">The MD reads your appeal, the panel’s minutes and your evidence. The {o.title.toLowerCase()} stays in place until the MD decides.</Alert>
        </>
      )}
    </Page>
  )
}

/* ---------------- Guarantor requests (Zainab) ---------------- */
function halimaLoan(rs: Req[], type: 'car' | 'coop') {
  return rs.find((r) => r.persona === 'halima' && (type === 'car'
    ? (r.type === 'loan' && r.data?.stage === 'guarantor' && ((r.data?.guarantors as string[]) ?? []).includes('Zainab Ibrahim'))
    : (r.type === 'cooperative' && r.data?.kind === 'loan' && (r.data?.g1 === 'Zainab Ibrahim' || r.data?.g2 === 'Zainab Ibrahim'))))
}

export function GuaranteePage({ type }: { type: 'car' | 'coop' }) {
  const { s, pflag, setPflag, updateRequest, toast } = useApp()
  const [params] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const [note, setNote] = useState('')
  if (s.persona !== 'zainab') return <Navigate to="/" replace />
  const id = params.get('req')
  // The request she was sent, or Halima's from the story.
  const r = (id ? s.requests.find((x) => x.id === id) : undefined) ?? guaranteesFor(s).find((x) => (type === 'car') === (x.type === 'loan')) ?? halimaLoan(s.requests, type)
  const who = r ? fullName(r.persona) : 'Halima Bello', first = who.split(' ')[0]
  const he = !!r && ['kunle', 'tunde', 'ibrahim', 'chidi', 'bala'].includes(r.persona)
  const [her, hers, she] = he ? ['his', 'him', 'he'] : ['her', 'her', 'she']
  const m = r ? PEOPLE[r.persona].manager : 'Bala Usman'
  const loan = r?.type === 'loan' ? r.title.replace(/^./, (c) => c.toLowerCase()) : type === 'car' ? 'car loan' : 'cooperative loan'
  const d = r?.data ?? {}
  const answer = r ? (r.data?.zainab as string | undefined) : pflag<string>(`guarantee-${type}`)
  const car = type === 'car'
  const amount = Number(d.amount ?? (car ? 2400000 : 200000))
  const months = Number(d.months ?? (car ? 36 : 10))
  const monthly = Number(d.monthly ?? (car ? 2400000 / 36 : 21000))
  const decideTo = car ? m : 'the secretary'
  const accept = () => {
    if (r && r.status === 'waiting') {
      const answered = { ...r, data: { ...d, zainab: 'accepted', guarantorAccepted: 'Zainab Ibrahim' } }
      // In the story Fatima Bako is the other guarantor and says no, so the loan waits for her answer first.
      if (d.autoDecide === 'returned') updateRequest(r.id, { data: { ...answered.data, decideAt: Date.now() + DECIDE_AFTER } })
      else {
        const p = decideStep(answered, 'approved', 'zainab')
        updateRequest(r.id, d.kind === 'car' && r.persona === 'halima'
          ? { ...p, rejectReason: 'Please choose the staff loan or the car loan. Together they go over the one-third limit.', data: { ...p.data, autoDecide: 'rejected' } }
          : r.persona === 'kunle' ? { ...p, data: { ...p.data, autoDecide: 'rejected' } } : p)
      }
    } else setPflag(`guarantee-${type}`, 'accepted')
    toast({ text: `You have accepted. ${first} and ${decideTo} have been notified.`, tone: 'success' })
  }
  const decline = () => {
    const text = note.trim() || 'I am already a guarantor for another staff loan this year.'
    if (r && r.status === 'waiting') {
      const data = { ...d, zainab: 'declined', autoDecide: undefined, decideAt: undefined, stage: 'guarantor' }
      if (car) updateRequest(r.id, { status: 'rejected', rejectReason: text, decidedAt: 'Just now', data })
      // The society's loan page names the one who said no second.
      else updateRequest(r.id, { status: 'returned', returnReason: text, decidedAt: 'Just now', data: { ...data, ...(d.g1 === 'Zainab Ibrahim' ? { g1: d.g2, g2: d.g1 } : {}) } })
    } else setPflag(`guarantee-${type}`, 'declined')
    setSheet(false)
    toast({ text: `You have declined. ${first} has been notified.` })
  }
  return (
    <Page title="Guarantee a loan" back="/notifications" backLabel="Notifications" width="narrow" heading={`${who} asked you to guarantee ${her} ${loan}`} dTitle="Guarantee a loan">
      <p className="body c2 only-desktop">{who} asked you to guarantee {her} {loan}</p>
      {answer && <Alert tone={answer === 'accepted' ? 'success' : 'info'}>{answer === 'accepted' ? `You have accepted. ${first} and ${decideTo} have been notified.` : `You have declined. ${first} has been notified.`}</Alert>}
      <Details variant="stacked-boxed" rows={[
        ['Loan', <span className="num">{naira(amount, 0)} over {months} months{car ? ' · staff loan from McGeorge' : ''}</span>],
        ['Repayment', <span className="num">{naira(monthly, 2).replace('.00', '')} a month from {her} pay</span>],
        [`If ${she} cannot pay`, car ? `If ${she} leaves McGeorge still owing, the rest can come from your pay, within your one-third limit` : `The society can take up to ${naira(amount / 2, 0)} (your half) from your savings`],
      ]} />
      <Alert tone="info">Accept only if you know {first} and are willing to act as guarantor for {hers}. Your answer goes to {hers} and {car ? 'to ' : ''}{decideTo}.</Alert>
      {!answer && (
        <div className="stack gsm">
          <Btn block onClick={accept}>Accept</Btn>
          <Btn block v="secondary" onClick={() => setSheet(true)}>Decline</Btn>
        </div>
      )}
      {answer && <Btn block v="secondary" to="/notifications">Back to notifications</Btn>}
      {sheet && (
        <Sheet title="Decline to guarantee" onClose={() => setSheet(false)} footer={<div className="stack gsm" style={{ width: '100%' }}><Btn block v="danger" onClick={decline}>Decline</Btn><Btn block v="secondary" onClick={() => setSheet(false)}>Cancel</Btn></div>}>
          <Field label={`A note for ${first} (optional)`} multiline maxLength={200} count value={note} onChange={setNote} placeholder="I am already a guarantor for another staff loan this year." />
          <p className="small c2">{first} can select another person. {car ? `${m} is not notified.` : 'The cooperative secretary is not notified.'}</p>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- Appraisal result (Halima) ---------------- */
export function AppraisalResult() {
  const { pflag, setPflag, toast } = useApp()
  const read = pflag<boolean>('appraisalRead')
  return (
    <Page title="2026 appraisal" back="/appraisals" backLabel="Appraisals" section="Appraisals" width="narrow">
      {read && <Alert tone="success">Thank you. Request a review within 10 working days if you disagree.</Alert>}
      <div className="card brand stack gxs">
        <span className="label c2">Overall</span>
        <span className="kv-big">4 · Exceeds expectations</span>
        <span className="small c2 num">Shared 12/01/2027 after the MD approved</span>
      </div>
      <Details variant="stacked-boxed" rows={[
        ['Outcome', 'Step increase · Grade 5, Step 3'],
        ['New monthly pay', <span className="num">₦351,000.00 from 01/01/2027 (includes the 2027 pay rise)</span>],
        ['Training', 'CRM admin course · in the 2027 plan'],
      ]} />
      <div className="stack g2xs"><span className="small c2">Bala Usman said</span><p className="body">Reliable and calm with difficult customers. Ready for more responsibility.</p></div>
      <FileRow name="Step increase letter · MCG/HR/2027/0007.pdf" sub="PDF · 245 KB" onClick={() => review('step-letter')} />
      <div className="stack gsm">
        {!read ? <Btn block onClick={() => setPflag('appraisalRead', true)}>I have read my appraisal</Btn> : <Btn block to="/appraisals">Back to Appraisals</Btn>}
        <Btn block v="tertiary" to="/me/ask/sent" state={{ q: 'I disagree with my 2026 appraisal and would like a review.', a: '' }}>I disagree · contact HR for a review</Btn>
      </div>
      <p className="small c2">You can request a review within 10 working days.</p>
    </Page>
  )
}

/* ---------------- Staff survey ---------------- */
const SURVEY = [
  ['My workload is manageable', 'However busy the month becomes'],
  ['I have the tools I need', 'Computers, CRM, phone'],
  ['I would recommend McGeorge as a place to work', 'To a friend looking for work'],
]
/** `base` is the memos page it came from: My Space, or the Recruitment workspace. */
export function StaffSurvey({ base = '/memos' }: { base?: string }) {
  const done = base === '/memos' ? '/notifications/survey/done' : `${base}/survey/done`
  const { pflag, setPflag } = useApp()
  const nav = useNavigate()
  const [a, setA] = useState<Record<number, number>>({})
  const [more, setMore] = useState('')
  if (pflag('surveyDone')) return <Navigate to={done} replace />
  const all = SURVEY.every((_, i) => a[i])
  return (
    <Page title="Staff engagement survey" back={base} backLabel="Memos" width="narrow" heading="Staff engagement survey" sub="December 2026" dTitle="Staff engagement survey" dSub=""
      bar={<Btn block disabled={!all} onClick={() => { setPflag('surveyDone', true); nav(done, { replace: true }) }}>Send anonymously</Btn>}>
      <div className="stack g2xs only-desktop"><h2 className="h3">Staff engagement survey · December 2026</h2><p className="small c2">Anonymous. Your name is not stored with your answers, and HR only sees results for groups of 5 or more.</p></div>
      <div className="only-mobile stack"><Alert tone="info">Anonymous. Your name is not stored with your answers, and HR only sees results for groups of 5 or more.</Alert></div>
      {SURVEY.map(([q, sub], i) => (
        <fieldset key={q} className="plain stack gsm">
          <legend className="sr-only">{q}</legend>
          <div className="stack g2xs"><span className="label">{q}</span><span className="small c2">{sub}</span></div>
          <div className="scale" role="radiogroup" aria-label={q}>
            {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={a[i] === n} className={a[i] === n ? 'on' : undefined} onClick={() => setA({ ...a, [i]: n })}>{n}</button>)}
          </div>
          <div className="row small c2" style={{ justifyContent: 'space-between' }}><span>Disagree</span><span>Agree</span></div>
        </fieldset>
      ))}
      <Field label="Any other comments?" optional multiline maxLength={500} count value={more} onChange={setMore} placeholder="The Kano generator goes off in the afternoons and the CRM stops." />
    </Page>
  )
}
export function SurveyDone({ base = '/memos' }: { base?: string }) {
  return (
    <Page title="Staff survey" back={base} backLabel="Memos" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Thank you">Your answers are anonymous. HR shares what changes in January.</ResultHead>
      <Btn block to={base}>Back to memos</Btn>
    </Page>
  )
}

/* ---------------- Transfer (Halima) ---------------- */
export function TransferPage() {
  return (
    <Page title="Transfer" back="/notifications" backLabel="Notifications" width="narrow" heading="From 01/02/2027 you move to Lagos HQ" dTitle="Transfer">
      <p className="body c2 num only-desktop">From 01/02/2027 you move to Lagos HQ</p>
      <Details variant="stacked-boxed" rows={[
        ['From', 'Kano branch · Operations · customer service'],
        ['To', 'Lagos HQ, Victoria Island · customer service'],
        ['New manager', 'Kemi Adebayo, Customer service supervisor'],
        ['Clock in at', 'Lagos HQ'],
        ['Tax (PAYE)', 'Goes to the state you live in. It stays with Kano State Internal Revenue Service until you update your home address to Lagos.'],
        ['Leave', 'Leave you have booked moves to Kemi to approve'],
        ['Pay', 'No change · Grade 5 · Step 2'],
      ]} />
      <Alert tone="info">Approved by the MD on 15/01/2027 (MCG/HR/2027/0012). For enquiries, contact Funke Adeyemi in HR.</Alert>
      <div className="stack gsm">
        <Btn block to="/transfer/letter">Read the transfer letter</Btn>
        <Btn block v="secondary" to="/me/details">Update my home address</Btn>
      </div>
    </Page>
  )
}
export function TransferLetter() {
  const { toast } = useApp()
  return (
    <Page title="Letters" back="/transfer" backLabel="Transfer" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Your transfer letter is ready">Signed by Funke Adeyemi · MCG/HR/2027/0012, with a QR code anyone can scan to check it.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Filed in', 'My letters and Documents']]} />
      <div className="stack gsm">
        <Btn block icon={<DownloadSimpleIcon />} onClick={() => review('transfer-letter')}>Download PDF</Btn>
        <Btn block v="secondary" to="/letters">Go to Letters</Btn>
      </div>
    </Page>
  )
}

/** E20 · 01 for Peace Uche and E20 · 02 for Aisha Lawal: probation confirmed. */
const PROBATION_OK: Partial<Record<PersonaId, { from: string; letter: string; comments: string; ratings: string; signed: string }>> = {
  peace: { from: '18/12/2026', letter: 'MCG/HR/2026/0181', comments: 'Strong start: opened 14 new retail accounts in Lekki.', ratings: 'Does the job well 4 of 5 · Reliable 4 of 5 · Works well with others 5 of 5', signed: '07/12/2026, 09:50' },
  aisha: { from: '04/11/2026', letter: 'MCG/HR/2026/0149', comments: 'Knows the Kano markets well and keeps her visit records up to date.', ratings: 'Does the job well 4 of 5 · Reliable 5 of 5 · Works well with others 4 of 5', signed: '04/11/2026, 10:20' },
}
export function ProbationConfirmed() {
  const { s } = useApp()
  const c = PROBATION_OK[s.persona]
  if (!c) return <Navigate to="/" replace />
  return (
    <Page title="Probation" back="/" backLabel="Home" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Your probation is confirmed"><span className="num">You are permanent from {c.from}. Your confirmation letter is in Me › Letters.</span></ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Confirmation letter', <span className="num">{c.letter} · with a QR code</span>],
        ['Ngozi’s comments', c.comments],
        ['Ratings', <span className="num">{c.ratings}</span>],
        ['Signed by', <span className="num">Funke Adeyemi (HR) · {c.signed}</span>],
      ]} />
      <div className="stack gsm">
        <Btn block icon={<DownloadSimpleIcon />} onClick={() => review('probation-letter', s.persona)}>View the letter</Btn>
        <Btn block v="secondary" to="/">Back to Home</Btn>
      </div>
    </Page>
  )
}
