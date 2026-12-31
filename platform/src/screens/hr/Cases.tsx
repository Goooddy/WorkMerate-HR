// Joy Eke's and Musa Lawal's case files. Figma draws only Kunle's (H6 · 03 – 05), so these follow the same steps:
// the history, the panel hearing, then the decision and its letter.
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CalendarCheckIcon, CheckCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, RadioCards, Select } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { CASES, STAFF_CASES, type StaffCaseId } from '../../data/hrCases'
import { Event, TIMES, dayDate } from './Relations'
import { InfoCard } from './parts'
import { useHr } from './state'

const P = '/hr/relations'
export interface StaffCaseState { stage: 'hearing' | 'closed'; when?: string; where?: string; outcome?: string; found?: string }

/** The case's row on the list, following what HR has done. */
export function caseStep(x: (typeof CASES)[number], st?: StaffCaseState): { next: string; status: string; tone: (typeof CASES)[number]['tone'] } {
  if (st?.stage === 'closed') return { next: '—', status: 'Closed', tone: 'neutral' }
  if (st?.stage === 'hearing') return { next: `Hearing ${st.when!.slice(4, 9)}, ${st.when!.slice(-5)}`, status: 'Hearing booked', tone: 'info' }
  return { next: x.next, status: x.status, tone: x.tone }
}
const OUTCOMES = [
  { value: 'No action', label: 'No action', sub: 'The case is closed and nothing goes on the record' },
  { value: 'Written warning', label: 'Written warning', sub: 'Stays on the record for 12 months' },
  { value: 'Final written warning', label: 'Final written warning', sub: 'Stays on the record for 12 months' },
]

export function StaffCase() {
  const { id = '' } = useParams()
  const c = CASES.find((x) => x.id === id), d = STAFF_CASES[id as StaffCaseId]
  const h = useHr()
  const mobile = useIsMobile()
  if (!c || !d) return <Navigate to={P} replace />
  const saved = h.get<StaffCaseState>(`case:${id}`)
  const st = saved ?? (d.hearing ? { stage: 'hearing' as const, ...d.hearing } : undefined)
  const step = caseStep(c, saved)
  const first = c.who.split(' ')[0]
  return (
    <Page title={`${c.who} · ${d.title}`} back={P} backLabel="Employee relations" sub={<span className="num">Query issued {d.sent.slice(0, 10)} · memo {d.memo}</span>} actions={!mobile ? <Badge tone={step.tone}>{step.status}</Badge> : undefined}>
      <div className="hr-profile-grid">
        <div className="stack glg">
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Case history</h2>
            <ul className="stack glg" role="list">
              <Event initials="FA" who="Funke Adeyemi issued the query" at={d.sent}>{d.query}</Event>
              <Event initials={c.initials} who={`${c.who} replied`} at={d.replied} file={d.file}>{d.reply}</Event>
              <Event initials="BU" who="Bala Usman added a minute" at={d.minuted}>{d.minute}</Event>
              {st?.stage === 'closed' && <Event initials="FA" who={`Funke Adeyemi closed the case: ${st.outcome!.toLowerCase()}`} at="07/12/2026, 16:20">{st.found}</Event>}
            </ul>
          </section>
          <InfoCard title="Facts on record" rows={d.facts} />
        </div>
        {st?.stage === 'closed' ? (
          <section className="card pad-xl stack gmd">
            <h2 className="h3">Outcome</h2>
            <Details rows={[['Decision', st.outcome!], ['Reason', st.found!], ['Record', st.outcome === 'No action' ? 'Nothing on file' : 'On file for 12 months']]} />
            <Alert tone="info">{first} was notified by app, email and SMS (text message){st.outcome === 'No action' ? '.' : ', and can appeal to the Managing Director within 5 working days.'}</Alert>
          </section>
        ) : st ? <Decide id={id} first={first} st={st} /> : <NextStep id={id} first={first} />}
      </div>
    </Page>
  )
}

/** The reply is in: accept it, give a warning, or book a hearing. */
function NextStep({ id, first }: { id: string; first: string }) {
  const h = useHr()
  const nav = useNavigate()
  const [choice, setChoice] = useState('warn')
  const [date, setDate] = useState('10/12/2026')
  const [time, setTime] = useState('10:00')
  const [where, setWhere] = useState('Meeting room, Kano office')
  const [why, setWhy] = useState('')
  const [tried, setTried] = useState(false)
  const go = () => {
    setTried(true)
    if (choice === 'panel') {
      if (!date || !where.trim()) return
      h.put(`case:${id}`, { stage: 'hearing', when: `${dayDate(date)}, ${time}`, where: where.trim() } satisfies StaffCaseState)
      return nav(`${P}/${id}/done`)
    }
    if (!why.trim()) return
    h.put(`case:${id}`, { stage: 'closed', outcome: choice === 'warn' ? 'Written warning' : 'No action', found: why.trim() } satisfies StaffCaseState)
    nav(`${P}/${id}/done`)
  }
  return (
    <section className="card pad-xl stack gmd">
      <h2 className="h3">Decide the next steps</h2>
      <RadioCards name="case" value={choice} onChange={setChoice} options={[
        { value: 'close', label: 'Accept the reply and close', sub: 'Nothing goes on the record' },
        { value: 'warn', label: 'Give a warning without a hearing', sub: 'For a first, minor case' },
        { value: 'panel', label: 'Refer to a disciplinary panel', sub: `${first} can attend, bring a colleague and speak` },
      ]} />
      {choice === 'panel' ? (
        <div className="form-grid">
          <DateField label="Hearing date" required value={date} onChange={setDate} error={tried && !date ? 'Enter a date.' : undefined} />
          <Select label="Time" required value={time} onChange={setTime} options={TIMES} />
          <Field className="full" label="Where" required value={where} onChange={setWhere} error={tried && !where.trim() ? 'Enter where it takes place.' : undefined} />
        </div>
      ) : <Field label={`Reason (visible to ${first})`} required multiline maxLength={500} count value={why} onChange={setWhy} error={tried && !why.trim() ? 'Enter a reason.' : undefined} />}
      <Btn block disabled={!h.s.online} icon={choice === 'panel' ? <CalendarCheckIcon /> : undefined} onClick={go}>{choice === 'panel' ? `Book the hearing and notify ${first}` : choice === 'warn' ? 'Issue the warning' : 'Close the case'}</Btn>
    </section>
  )
}

/** After the hearing: what the panel found and decided. */
function Decide({ id, first, st }: { id: string; first: string; st: StaffCaseState }) {
  const h = useHr()
  const nav = useNavigate()
  const [outcome, setOutcome] = useState('Written warning')
  const [found, setFound] = useState('')
  const [tried, setTried] = useState(false)
  const go = () => {
    setTried(true)
    if (!found.trim()) return
    h.put(`case:${id}`, { stage: 'closed', outcome, found: found.trim() } satisfies StaffCaseState)
    nav(`${P}/${id}/done`)
  }
  return (
    <div className="stack glg">
      <InfoCard title="Panel hearing" rows={[['When', st.when], ['Where', st.where], ['Panel', 'Chidi Nwosu (chair), Ngozi Eze, Funke Adeyemi (secretary)']]} />
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Record the decision</h2>
        <p className="small c2">Complete this after the hearing.</p>
        <RadioCards name="outcome" value={outcome} onChange={setOutcome} options={OUTCOMES} />
        <Field label={`Findings of the panel (visible to ${first})`} required multiline maxLength={500} count value={found} onChange={setFound} error={tried && !found.trim() ? 'Enter the findings.' : undefined} />
        <Btn block disabled={!h.s.online} onClick={go}>Issue the decision</Btn>
      </section>
    </div>
  )
}

export function StaffCaseDone() {
  const { id = '' } = useParams()
  const h = useHr()
  const c = CASES.find((x) => x.id === id), st = h.get<StaffCaseState>(`case:${id}`)
  if (!c || !st || !(id in STAFF_CASES)) return <Navigate to={P} replace />
  const first = c.who.split(' ')[0]
  const hearing = st.stage === 'hearing'
  return (
    <Page title={c.who} back={`${P}/${id}`} backLabel="Case file" width="narrow" noHeading>
      <ResultHead tone="success" icon={hearing ? <CalendarCheckIcon /> : <CheckCircleIcon weight="fill" />} title={hearing ? 'Hearing booked' : 'Case closed'}>
        {first} has been notified by app, email and SMS (text message).{hearing ? ' They can bring a colleague and speak at the hearing.' : ''} Bala Usman receives a copy.
      </ResultHead>
      <Details variant="stacked-boxed" rows={hearing ? [['When', <span className="num">{st.when}</span>], ['Where', st.where], ['Panel', 'Chidi Nwosu (chair), Ngozi Eze, Funke Adeyemi (secretary)']] : [['Decision', st.outcome], ['Reason', st.found]]} />
      <div className="stack gsm"><Btn block to={`${P}/${id}`}>Open the case file</Btn><Btn block v="secondary" to={P}>Back to employee relations</Btn></div>
    </Page>
  )
}
