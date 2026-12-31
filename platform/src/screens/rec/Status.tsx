// Where a candidate's application is (X4 · 04 – 07, X5 · 09): the same linked steps and the same stage names for everyone,
// with whatever they can do now sitting right under the step they are on.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckIcon, HourglassMediumIcon } from '@phosphor-icons/react'
import { Alert, Btn, Field, Select, Sheet, TextLink, cx } from '../../components/ui'
import { MOVES, type Mover } from '../../data/rec'
import { Again, CareersShell, Head, VISIBLE } from './Careers'
import { useRec } from './state'
import { saveToCalendar } from '../../data/calendarFile'

/* ---------------- The linked steps ---------------- */
export interface Step { t: string; s?: ReactNode; st: 'done' | 'now' | 'todo'; children?: ReactNode }
export const Track = ({ items }: { items: Step[] }) => (
  <ol className="careers-steps card" aria-label="Your application, step by step">
    {items.map(({ t, s, st, children }, i) => (
      <li key={t} className={cx('careers-step pay-step', st)} aria-current={st === 'now' ? 'step' : undefined}>
        <span className="pay-dot">{st === 'done' ? <CheckIcon weight="bold" /> : <span className="num">{i + 1}</span>}</span>
        <div className="stack g2xs"><span className="label">{t}</span>{s && <span className="small c2 num">{s}</span>}{children && <div className="careers-act">{children}</div>}</div>
      </li>
    ))}
  </ol>
)

const DATES = {
  khadija: { applied: '18/11/2026, 20:14', screened: '02/12/2026', time: '09:00' },
  aminu: { applied: '19/11/2026', screened: '02/12/2026', time: '10:00' },
  joy: { applied: '20/11/2026', screened: '01/12/2026', time: '13:00' },
}
type Person = keyof typeof DATES
const WHERE = 'McGeorge office, 12 Bompai Road, Kano'
const SUB = 'Sales officer · McGeorge Consulting Ltd, Kano · MCG/SAL/2026/021'

/** What someone can do while the interview is ahead of them: calendar, or ask for another time. */
function InterviewActions({ who }: { who: Mover }) {
  const r = useRec()
  const { st, at } = r.move(who)
  const time = st === 'moved' && at ? at : DATES[who].time
  return (
    <>
      <p className="small c2">Bring your original certificates.</p>
      <Btn v="secondary" onClick={() => { saveToCalendar({ title: 'Interview with McGeorge Consulting Ltd', date: '09/12/2026', from: time, to: `${String(Number(time.slice(0, 2)) + 1).padStart(2, '0')}${time.slice(2)}`, where: WHERE, note: 'Bring your original certificates.' }); r.toast('Calendar file downloaded. Open it to add the interview to your calendar.') }}>Add to calendar</Btn>
      {!st && <TextLink to={`/careers/status/${who}/move`}>Unable to attend? Request another time</TextLink>}
    </>
  )
}

/** What happened to a request for another time, at the top of the page. */
function MoveNote({ who }: { who: Mover }) {
  const { st, time, at, msg } = useRec().move(who)
  const booked = MOVES[who].booked
  return (
    <>
      {st === 'moved' && <Alert tone="success">Your interview is moved to {at}. See you at Bompai Road.</Alert>}
      {st === 'asked' && <Alert tone="info" icon={<HourglassMediumIcon />}>You requested another time: {time}. HR will reply by text and email. Your {booked} time stays until they do.</Alert>}
      {st === 'kept' && <Alert tone="warning" title={time.endsWith('the same day') ? 'HR could not move your interview' : 'HR replied'}>{msg ?? `Your interview stays at ${booked}.`}</Alert>}
    </>
  )
}

export function StatusPage({ who, end }: { who: Person; end?: ReactNode }) {
  const r = useRec()
  const d = DATES[who]
  const o = who === 'joy' ? undefined : r.offer(who)
  const offer = !!o && VISIBLE.includes(o.stage)
  // Once HR is choosing or preparing offers the interview is behind them. They aren't told an offer is being approved.
  const waiting = who === 'khadija' && (!!o || !!r.hire)
  const over = o?.stage === 'accepted' ? 'You accepted' : o?.stage === 'declined' ? 'You declined' : o?.stage === 'noreply' || o?.stage === 'closed' ? 'The reply date passed' : undefined
  const time = who === 'aminu' ? d.time : r.move(who).st === 'moved' ? r.move(who).at : d.time
  const see = (label: string) => <Btn to={`/careers/offer/${who}`}>{label}</Btn>
  return (
    <CareersShell page>
      <Head title="Your application" sub={SUB} />
      {who !== 'aminu' && !offer && !waiting && <MoveNote who={who} />}
      <Track items={[
        { t: 'Applied', s: d.applied, st: 'done' },
        { t: 'Screened', s: d.screened, st: 'done' },
        { t: 'Interview', s: `Wednesday 09/12/2026, ${time} · ${WHERE}`, st: offer ? 'done' : 'now',
          children: offer ? undefined : who === 'aminu' || waiting ? <p className="small c2">Thank you for coming. HR will text and email you as soon as there is news.</p> : <InterviewActions who={who} /> },
        { t: 'Offer', s: offer ? `Sent · reply by ${o!.terms.reply}` : undefined, st: !offer ? 'todo' : over ? 'done' : 'now', children: offer && !over ? see('View your offer') : undefined },
        { t: 'Decision', s: over, st: over ? 'done' : 'todo', children: over ? see(o?.stage === 'accepted' ? 'View next steps' : 'View the details') : undefined },
      ]} />
      {end}
      {who !== 'aminu' && !offer && !waiting && r.move(who).st && <Again onClick={() => r.clearMove(who)} />}
    </CareersShell>
  )
}

/* ---------------- Ask for another time ---------------- */
export function MovePage({ who }: { who: Mover }) {
  const r = useRec()
  const nav = useNavigate()
  const m = MOVES[who]
  const { st, free } = r.move(who)
  const same = free && `${free} the same day`
  const [time, setTime] = useState(same ?? 'Another day')
  const [why, setWhy] = useState(m.reason)
  const back = `/careers/status/${who}`
  if (st || (who === 'khadija' && (r.offer('khadija') || r.hire))) return <Navigate to={back} replace />
  const send = () => {
    r.act('09/12', { [who]: 'asked', [who + 'Ask']: { time, why: why.trim() } })
    r.toast('Request sent. HR will reply by text and email.')
    nav(back, { replace: true })
  }
  return (
    <CareersShell page bar={<><Btn block onClick={send}>Send request</Btn><Btn block v="secondary" to={back}>Back to your application</Btn></>}>
      <Head title="Request another time" sub={`Booked: Wednesday 09/12/2026, ${m.booked}`} />
      <section className="careers-sec">
        <Select label="Time you can make" required value={time} onChange={setTime} title="Time you can make" options={[
          ...(same ? [{ value: same, label: same, sub: 'The panel is free' }] : []),
          { value: 'Another day', label: 'Another day', sub: 'HR will suggest a day' },
          { value: 'I am unable to attend', label: 'I am unable to attend', sub: 'You can withdraw your application' },
        ]} />
        <Field label="Reason (optional)" multiline value={why} onChange={setWhy} maxLength={300} count />
        <p className="small c2">HR will reply by text and email. Your {m.booked} time stays until they do.</p>
      </section>
    </CareersShell>
  )
}

/* ---------------- Delete my details ---------------- */
export function DeleteDetails({ onClose, onDelete }: { onClose: () => void; onDelete: () => void }) {
  return (
    <Sheet title="Delete your details?" onClose={onClose}>
      <p className="body">Your CV, certificates and answers are deleted now. They cannot be recovered.</p>
      <Btn block v="danger" onClick={onDelete}>Delete my details</Btn>
      <Btn block v="secondary" onClick={onClose}>Cancel</Btn>
    </Sheet>
  )
}
