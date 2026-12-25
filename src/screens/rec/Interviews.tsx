// Recruitment · Interviews (R9): the day, propose the shortlist, schedule, Joy's new time, scorecards, panel scores and the hire choice.
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, HourglassMediumIcon, ArrowUUpLeftIcon, BriefcaseIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Field, Kpi, Row, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { Who } from '../hr/parts'
import { CRITERIA_AVG, HIRE_WHY, INTERVIEW_ROWS, LENGTHS, MOVES, PLACES, SCORES, SHORTLIST_NOTE, SHORTLIST_POOL, type Mover } from '../../data/rec'
import { RecLocked } from './Jobs'
import { REC_DECIDE_AFTER, type Hire, type Invites, type Shortlist } from './story'
import { useRec } from './state'

const NAME: Record<string, string> = Object.fromEntries(SHORTLIST_POOL.map((x) => [x.id, x.name]))

/* ---------------- Interviews (R9 · 01, 10) ---------------- */
export function InterviewsPage() {
  const r = useRec()
  const nav = useNavigate()
  const loading = useLoading()
  if (r.locked) return <RecLocked title="Interviews" />
  const inv = r.get<Invites>('invites')
  const scores = r.get<number>('scoresIn') ?? 0
  const grace = r.checks('grace')
  const graceNo = grace.some((c) => c.ok === 'no')
  const graceDone = grace.filter((c) => c.ok !== 'pending').length
  const kDone = r.checks('khadija').filter((c) => c.ok !== 'pending').length
  const today = r.day === '09/12'
  const sub = (id: string) => {
    if (id === 'joy' || id === 'khadija') {
      const { st, time } = r.move(id)
      const row = MOVES[id].row
      if (st === 'moved') return `${row} · moved from ${MOVES[id].booked} at her request`
      if (st === 'asked') return `${row} · ${time.endsWith('the same day') ? `asked to move to ${time.slice(0, 5)}` : 'requested another time'}`
      if (st === 'kept') return `${row} · keeps ${MOVES[id].booked}`
      if (id === 'joy') return INTERVIEW_ROWS.joy
    }
    if (id === 'khadija') return `Van sales rep, Nigerian Bottling Company · checks ${kDone} of 3 done`
    if (id === 'grace') return graceNo ? 'Shop manager, Shoprite · 1 check not confirmed' : `Shop manager, Shoprite · checks ${graceDone} of 3 done`
    return INTERVIEW_ROWS[id] ?? ''
  }
  const end = (id: string): ReactNode => {
    if (!today) return undefined
    if ((id === 'joy' || id === 'khadija') && r.move(id).st === 'asked') return <Badge tone="warning">New time requested</Badge>
    if (id === 'aminu') return <Badge tone="info">Next</Badge>
    if (id === 'grace' && graceNo) return <Badge tone="warning">Check</Badge>
    return undefined
  }
  const list = [...r.interviewees].sort((a, b) => (r.time(a) ?? '').localeCompare(r.time(b) ?? ''))
  let head: ReactNode
  if (!inv) {
    const sl = r.get<Shortlist>('shortlist')
    head = !sl ? (
      <div className="card stack gsm"><h2 className="h4">Sales officer · Kano (MCG/SAL/2026/021)</h2><p className="body c2">8 people are in Screened. Choose who to interview; Ngozi Eze agrees the shortlist before anyone is invited.</p><Btn to="/rec/interviews/shortlist">Propose the shortlist</Btn></div>
    ) : !r.shortlistDec ? (
      <Alert tone="info" icon={<HourglassMediumIcon />} title="Waiting for Ngozi Eze"><span className="num">You sent the shortlist on {sl.at}. You can invite them once she agrees.</span></Alert>
    ) : (
      <div className="card stack gsm"><h2 className="h4">Shortlist agreed</h2><p className="body c2 num">Ngozi Eze agreed the shortlist on {r.shortlistDec.at.split(', ')[0]}{r.shortlistDec.status === 'swapped' ? ' (she swapped Musa Lawan for Ibrahim Yakubu)' : ''}.</p><Btn to="/rec/interviews/schedule">Schedule interviews</Btn></div>
    )
  }
  return (
    <Page title="Interviews" tab top boxed>
      {loading ? <Skeleton lines={6} /> : !inv ? head : (
        <>
          <p className="body c2 num">{inv.date === '09/12/2026' ? 'Wednesday 09/12/2026' : inv.date} · {inv.where} · Sales officer · Kano (MCG/SAL/2026/021)</p>
          <Details variant="stacked-boxed" rows={[
            ['Panel', 'Ngozi Eze (hiring manager, chairs) · Musa Bello (senior sales officer, Kano) · Tolulope Ade (HR)'],
            r.day === '02/12' || r.day === '03/12' ? null : ['Scorecards in', <button className="link num" onClick={() => nav(scores >= 15 ? '/rec/interviews/scores' : '/rec/interviews/scorecards')}>{scores} of 15 · each panel member scores after each interview</button>],
          ]} />
          <section className="stack gsm">
            <h2 className="label c2 num">{today ? 'Today' : r.day === '03/12' || r.day === '02/12' ? 'Wednesday 09/12/2026' : 'Interviewed 09/12/2026'} · {list.length}</h2>
            <div className="list">
              {list.map((id) => <Row key={id} title={<span className="num">{r.time(id)} · {NAME[id]}</span>} sub={sub(id)} end={end(id)}
                onClick={() => nav((id === 'joy' || id === 'khadija') && r.move(id).st === 'asked' ? `/rec/interviews/${id}` : `/rec/candidates/${id}`)} />)}
            </div>
          </section>
          {today && (
            <div className="row gsm wrap-row">
              <Btn v="secondary" onClick={() => nav(scores >= 15 ? '/rec/interviews/scores' : '/rec/interviews/scorecards')}>{scores >= 15 ? 'View panel scores' : 'View scorecards'}</Btn>
            </div>
          )}
          {!today && scores >= 15 && <Btn v="secondary" to="/rec/interviews/scores">View panel scores</Btn>}
        </>
      )}
      <section className="stack gsm">
        <h2 className="label c2">Coming up</h2>
        <div className="list"><Row lead={<BriefcaseIcon />} leadPlain title="Store keeper · Kano" sub="Not scheduled yet · Bala Usman is the hiring manager" to="/rec/jobs/093" /></div>
      </section>
    </Page>
  )
}

/* ---------------- Propose the shortlist (R9 · 02 – 03) ---------------- */
export function ShortlistPage() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [picked, setPicked] = useState(['khadija', 'aminu', 'musa-lawan', 'grace', 'joy'])
  const [note, setNote] = useState(SHORTLIST_NOTE)
  if (r.locked) return <RecLocked title="Interviews" />
  if (r.shortlist) return <ShortlistSent />
  const send = () => {
    r.put('shortlist', { at: '02/12/2026, 15:10', names: picked, note, out: r.out.shortlist, due: Date.now() + REC_DECIDE_AFTER, round: 1 } satisfies Shortlist)
    nav('/rec/interviews/shortlist/sent', { replace: true })
  }
  const btn = <Btn block={mobile} disabled={picked.length < 2} onClick={send}>Send to Ngozi</Btn>
  return (
    <Page title="Shortlist" dTitle="Shortlist for Sales officer · Kano" back="/rec/jobs/021" backLabel="Sales officer · Kano pipeline" width="form" bar={mobile ? btn : undefined}
      sub="Sales officer · Kano (MCG/SAL/2026/021) · 2 places · 8 in Screened">
      <p className="body c2">Choose who to interview. Ngozi Eze agrees the shortlist before anyone is invited.</p>
      <div className="list">
        {SHORTLIST_POOL.map((c) => (
          <label key={c.id} className="lrow"><Check checked={picked.includes(c.id)} onChange={(v) => setPicked(v ? [...picked, c.id] : picked.filter((x) => x !== c.id))} sub={c.sub}>{c.name}</Check></label>
        ))}
      </div>
      <p className="small c2 num">{picked.length} chosen for 2 places</p>
      <Field label="Note for Ngozi" multiline value={note} onChange={setNote} maxLength={300} count />
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

export function ShortlistSent() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const sl = r.shortlist
  if (!sl) return <Navigate to="/rec/interviews/shortlist" replace />
  const d = r.shortlistDec
  const btns = <>{d && !r.invited && <Btn block={mobile} onClick={() => nav('/rec/interviews/schedule')}>Schedule interviews</Btn>}<Btn block={mobile} v={d && !r.invited ? 'secondary' : 'primary'} onClick={() => nav('/rec/interviews')}>Back to Interviews</Btn></>
  return (
    <Page title="Shortlist sent" back="/rec/interviews" backLabel="Interviews" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Shortlist sent to Ngozi"><span className="num">{sl.names.length} people for 2 places. You can invite them once she agrees.</span></ResultHead>
      {d ? (
        <Alert tone="success" title={d.status === 'swapped' ? 'Ngozi agreed, with one change' : 'Ngozi agreed the shortlist'}>
          <span className="num">{d.status === 'swapped' ? `She swapped Musa Lawan for Ibrahim Yakubu on ${d.at}: “${d.why}”` : `On ${d.at}.`}</span>
        </Alert>
      ) : <Alert icon={<HourglassMediumIcon />}>Waiting for Ngozi Eze. You will receive a notification when she decides.</Alert>}
      <Details variant="stacked-boxed" rows={[
        ['Sent', <span className="num">{sl.at}</span>],
        [d ? 'Agreed by' : 'Waiting for', 'Ngozi Eze, Head of Sales'],
        ['Shortlist', sl.names.map((x) => NAME[x]).join(', ')],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Schedule interviews (R9 · 04 – 08) ---------------- */
const addMin = (t: string, m: number) => { const [h, mm] = t.split(':').map(Number); const x = h * 60 + mm + m; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` }
const FIRSTS = ['08:00', '08:30', '09:00', '09:30', '10:00'].map((x) => ({ value: x, label: x }))
export function SchedulePage() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [date, setDate] = useState('09/12/2026')
  const [where, setWhere] = useState('Kano office, Bompai Road')
  const [len, setLen] = useState('45 minutes')
  const [first, setFirst] = useState('09:00')
  if (r.locked) return <RecLocked title="Interviews" />
  if (r.invited) return <InvitesSent />
  if (!r.shortlistDec) return <Navigate to="/rec/interviews" replace />
  const slot = len === '30 minutes' ? 45 : len === '1 hour' ? 75 : 60
  const order = ['khadija', 'aminu', 'ibrahim', 'grace', 'joy'].filter((x) => r.interviewees.includes(x)).concat(r.interviewees.filter((x) => !['khadija', 'aminu', 'ibrahim', 'grace', 'joy'].includes(x)))
  const send = () => {
    r.put('invites', { at: '03/12/2026, 11:30', date, where, length: len, first } satisfies Invites)
    nav('/rec/interviews/schedule/sent', { replace: true })
  }
  const btn = <Btn block={mobile} onClick={send}>Send invites</Btn>
  const d = r.shortlistDec
  return (
    <Page title="Schedule interviews" dTitle="Schedule interviews · Sales officer · Kano" back="/rec/interviews" backLabel="Interviews" width="form" bar={mobile ? btn : undefined}>
      <Alert tone="success"><span className="num">Shortlist agreed by Ngozi Eze on {d.at.split(', ')[0]}{d.status === 'swapped' ? ' (she swapped Musa Lawan for Ibrahim Yakubu)' : ''}.</span></Alert>
      <div className="form-grid">
        <DateField label="Date" required value={date} onChange={setDate} min={new Date(2026, 11, 4)} />
        <Select label="Where" required value={where} onChange={setWhere} options={PLACES} />
        <Select label="Each interview" required value={len} onChange={setLen} options={LENGTHS} />
        <Select label="First interview" required value={first} onChange={setFirst} options={FIRSTS} />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Panel</h2>
        <div className="list">
          <div className="lrow"><Who initials="NE" name="Ngozi Eze" sub="Head of Sales · chairs · free all day" /></div>
          <div className="lrow"><Who initials="MB" name="Musa Bello" sub="Senior sales officer, Kano · free all day" /></div>
          <div className="lrow"><Who initials="TA" name="Tolulope Ade" sub="HR · you" /></div>
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Times</h2>
        <Details variant="stacked-boxed" rows={order.map((id, i) => [<span className="num">{addMin(first, i * slot)}</span>, NAME[id]])} />
      </section>
      <Alert>Each candidate receives an email and text with the time, the address and a link to request another time. The panel receives a calendar invite.</Alert>
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

export function InvitesSent() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const inv = r.get<Invites>('invites')
  if (!inv) return <Navigate to="/rec/interviews" replace />
  const btn = <Btn block={mobile} onClick={() => nav('/rec/interviews')}>Back to Interviews</Btn>
  return (
    <Page title="Invites sent" back="/rec/interviews" backLabel="Interviews" width="narrow" noHeading bar={mobile ? btn : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Invites sent"><span className="num">{r.interviewees.length} candidates and the panel have the times for {inv.date === '09/12/2026' ? 'Wednesday 09/12/2026' : inv.date}.</span></ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Sent', <span className="num">{inv.at}</span>], ['Where', inv.where], ['Candidates notified by', 'Email and text, with a link to request another time'],
      ]} />
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

/* ---------------- A candidate asks for another time (R9 · 09 – 12) ---------------- */
export function MoveRequest({ who }: { who: Mover }) {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const m = MOVES[who]
  const { st, time, why, free } = r.move(who)
  const sameDay = time.endsWith('the same day')
  const [keep, setKeep] = useState(false)
  const [msg, setMsg] = useState(sameDay ? m.keep : time === 'Another day'
    ? `We regret that the panel is only in Kano on Wednesday 09/12/2026. Please come at ${m.booked} as planned, or let us know if you cannot attend at all.`
    : `Thank you for telling us, ${m.first}. We will keep your ${m.booked} time open in case your plans change.`)
  if (r.locked) return <RecLocked title="Interviews" />
  if (st === 'kept') return <TimeKept who={who} />
  if (st !== 'asked') return <Navigate to={st === 'moved' ? '/rec/interviews' : `/rec/candidates/${who}`} replace />
  const canMove = sameDay && !!free
  const move = () => { r.put(who + 'At', free); r.put(who, 'moved'); nav('/rec/interviews', { replace: true }); r.toast(`${m.name} moved to ${free}. She and the panel have been notified.`) }
  const btns = <><Btn block={mobile} v={canMove ? 'secondary' : undefined} onClick={() => setKeep(true)}>{sameDay ? 'Unable to reschedule' : `Reply to ${m.first}`}</Btn>{canMove && <Btn block={mobile} onClick={move}>Move to {free}</Btn>}</>
  return (
    <Page title="New time requested" dTitle={`${m.name} requests another time`} back="/rec/interviews" backLabel="Interviews" width="form" sub={<span className="num">{m.name} · Sales officer · Kano · asked today at {m.asked}</span>}
      bar={mobile ? <div className="row gsm ap-bar">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['Booked', <span className="num">Wednesday 09/12/2026, {m.booked}</span>], [sameDay ? 'Requested change' : 'Her answer', <span className="num">{time}</span>], ['Her reason', why || 'No reason given']]} />
      {canMove && <Alert tone="success" title={`${free} is free for the whole panel`}>Ngozi Eze, Musa Bello and you</Alert>}
      {sameDay && !free && <Alert tone="warning" title="No other time is free that day">Notify {m.first} her {m.booked} time stays.</Alert>}
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btns}</div>}
      {keep && (
        <Sheet title={sameDay ? `Keep ${m.booked}?` : `Reply to ${m.first}`} onClose={() => setKeep(false)}>
          <Field label={`Message to ${m.first}`} required multiline value={msg} onChange={setMsg} maxLength={300} count />
          <div className="stack gsm">
            <Btn block disabled={!msg.trim()} onClick={() => { r.put(who, 'kept'); r.put(who + 'Msg', msg.trim()); setKeep(false) }}>Send</Btn>
            <Btn block v="tertiary" onClick={() => setKeep(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

function TimeKept({ who }: { who: Mover }) {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const m = MOVES[who]
  const btn = <Btn block={mobile} onClick={() => nav('/rec/interviews')}>Back to Interviews</Btn>
  return (
    <Page title="Time kept" back="/rec/interviews" backLabel="Interviews" width="narrow" noHeading bar={mobile ? btn : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`${m.first} keeps ${m.booked}`}>She has been notified by email and text, with your message.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Interview', <span className="num">Wednesday 09/12/2026, {m.booked}</span>], ['Your message', r.move(who).msg ?? m.keep]]} />
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

/* ---------------- Scorecards (R9 · 13 – 14) ---------------- */
export function ScorecardsPage() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const n = r.get<number>('scoresIn')
  // The interviews are done by the time Tolulope opens the scorecards (16:30): 13 of 15 are in.
  useEffect(() => { if (r.invited && n === undefined) r.put('scoresIn', 13) }, [r, n])
  if (r.locked) return <RecLocked title="Interviews" />
  if (!r.invited) return <Navigate to="/rec/interviews" replace />
  const all = (n ?? 13) >= 15
  const reminded = !!r.get('reminded')
  const missing = all ? [] : ['grace', 'joy']
  const btn = all ? <Btn block={mobile} onClick={() => nav('/rec/interviews/scores')}>View panel scores</Btn>
    : <Btn block={mobile} disabled={reminded} onClick={() => { r.put('reminded', { due: Date.now() + REC_DECIDE_AFTER }); r.toast('Reminder sent to Musa Bello by app and email.') }}>{reminded ? 'Reminder sent' : 'Remind Musa Bello'}</Btn>
  return (
    <Page title="Scorecards" dTitle="Scorecards · Sales officer · Kano" back="/rec/interviews" backLabel="Interviews" width="form" sub={<span className="num">Sales officer · Kano · interviews done 09/12/2026 · 16:30</span>} bar={mobile ? btn : undefined}>
      <Kpi label="Scorecards in" value={<span className="num">{n ?? 13} of 15</span>} icon={<CheckCircleIcon />} />
      <div className="list">
        {['khadija', 'aminu', 'ibrahim', 'grace', 'joy'].map((id) => missing.includes(id)
          ? <Row key={id} title={NAME[id]} sub="2 of 3 in · Musa Bello has not sent his" end={<Badge tone="warning">Missing 1</Badge>} chevron={false} />
          : <Row key={id} title={NAME[id]} sub="3 of 3 in" end={<Badge tone="success">Done</Badge>} chevron={false} />)}
      </div>
      <p className="small c2">Scores stay hidden from each panel member until they send their own. You see who has sent, not what they gave.</p>
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

/* ---------------- Panel scores (R9 · 15) ---------------- */
export function ScoresPage() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  if (r.locked) return <RecLocked title="Interviews" />
  if ((r.get<number>('scoresIn') ?? 0) < 15) return <Navigate to="/rec/interviews/scorecards" replace />
  const btn = r.hire ? <Btn block={mobile} onClick={() => nav('/rec/interviews/hire/sent')}>View the hire choice</Btn> : <Btn block={mobile} onClick={() => nav('/rec/interviews/hire')}>Send the hire choice to Ngozi</Btn>
  return (
    <Page title="Panel scores" dTitle="Panel scores · Sales officer · Kano" back="/rec/interviews" backLabel="Interviews" width="form" sub={<span className="num">Sales officer · Kano · 2 places · all 15 scorecards in (09/12/2026, 16:55)</span>} bar={mobile ? btn : undefined}>
      <div className="list">
        {SCORES.map((x, i) => <Row key={x.id} title={<span className="num">{i + 1} · {x.name} · {x.avg}</span>} sub={x.why ? `${x.votes} · ${x.why}` : x.votes} to={`/rec/candidates/${x.id}`} />)}
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Each criterion (panel average)</h2>
        <Details variant="stacked-boxed" rows={CRITERIA_AVG.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      </section>
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

/* ---------------- Hire choice (R9 · 16 – 17) ---------------- */
const PICKS = [
  { value: 'offer1', label: 'Offer for place 1' }, { value: 'offer2', label: 'Offer for place 2' },
  { value: 'pool', label: 'Keep in the talent pool (he agreed)' }, { value: 'no', label: 'Not taken forward' },
]
export function HireChoice() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const prev = r.hire
  const [picks, setPicks] = useState<Record<string, string>>(prev?.picks ?? { khadija: 'offer1', aminu: 'offer2', ibrahim: 'pool' })
  const [why, setWhy] = useState(prev?.why ?? HIRE_WHY)
  const [tried, setTried] = useState(false)
  if (r.locked) return <RecLocked title="Interviews" />
  if (prev && r.hireDec?.status !== 'changes') return <HireSent />
  const twice = picks.khadija === picks.aminu && picks.khadija.startsWith('offer') || picks.khadija === picks.ibrahim && picks.khadija.startsWith('offer') || picks.aminu === picks.ibrahim && picks.aminu.startsWith('offer')
  const send = () => {
    setTried(true)
    if (!why.trim() || twice) return
    r.put('hireDec', undefined)
    r.put('hire', { at: prev ? '11/12/2026, 16:00' : '09/12/2026, 17:05', why: why.trim(), out: r.out.hire, due: Date.now() + REC_DECIDE_AFTER, round: (prev?.round ?? 0) + 1, picks } satisfies Hire)
    nav('/rec/interviews/hire/sent', { replace: true })
  }
  const btn = <Btn block={mobile} onClick={send}>Send to Ngozi</Btn>
  return (
    <Page title="Hire choice" dTitle="Hire choice · Sales officer · Kano" back="/rec/interviews/scores" backLabel="Panel scores" width="form" bar={mobile ? btn : undefined}>
      <p className="body c2">Choose who receives an offer. Ngozi agrees before you prepare any offer.</p>
      {r.hireDec?.status === 'changes' && <Alert tone="warning" title="Ngozi requested changes" icon={<ArrowUUpLeftIcon />}>{r.hireDec.text}</Alert>}
      <div className="form-grid">
        {(['khadija', 'aminu', 'ibrahim'] as const).map((id) => {
          const sc = SCORES.find((x) => x.id === id)!
          return <div className="full" key={id}><Select label={<span className="num">{sc.name} · {sc.avg}</span>} value={picks[id]} onChange={(v) => setPicks({ ...picks, [id]: v })} options={PICKS} /></div>
        })}
        <div className="full"><Field label="Reason (visible to Ngozi)" required multiline value={why} onChange={setWhy} maxLength={500} count error={tried && !why.trim() ? 'Notify Ngozi why.' : undefined} /></div>
      </div>
      {tried && twice && <Alert tone="error">Each place goes to one person. Change one of the offers.</Alert>}
      {!mobile && <div className="row gsm">{btn}</div>}
    </Page>
  )
}

export function HireSent() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const h = r.hire
  if (!h) return <Navigate to="/rec/interviews/hire" replace />
  const d = r.hireDec
  const who = (v: string) => Object.entries(h.picks).filter(([, p]) => p === v).map(([id]) => NAME[id])
  const offers = [...who('offer1'), ...who('offer2')]
  const pool = who('pool')
  let btns: ReactNode = <Btn block={mobile} v={d ? 'secondary' : 'primary'} onClick={() => nav('/rec/interviews')}>Back to Interviews</Btn>
  if (d?.status === 'changes') btns = <><Btn block={mobile} onClick={() => nav('/rec/interviews/hire')}>Change the hire choice</Btn>{btns}</>
  if (d?.status === 'agreed') btns = <><Btn block={mobile} onClick={() => nav(r.offer('khadija') ? '/rec/offers/khadija' : '/rec/offers/khadija/new')}>{r.offer('khadija') ? 'Open Khadija Umar’s offer' : 'Make Khadija Umar’s offer'}</Btn>{btns}</>
  return (
    <Page title="Hire choice sent" back="/rec/interviews" backLabel="Interviews" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Hire choice sent to Ngozi">Once she agrees, you can prepare the offers.</ResultHead>
      {d?.status === 'agreed' && <Alert tone="success" title="Ngozi agreed the hire choice"><span className="num">On {d.at}. You can prepare the offers now.</span></Alert>}
      {d?.status === 'changes' && <Alert tone="warning" title="Ngozi requested changes" icon={<ArrowUUpLeftIcon />}><span className="num">{d.text} ({d.at})</span></Alert>}
      {!d && <Alert icon={<HourglassMediumIcon />}>Waiting for Ngozi Eze. You will receive a notification when she decides.</Alert>}
      <Details variant="stacked-boxed" rows={[
        ['Sent', <span className="num">{h.at}</span>],
        ['Offer for', offers.join(' and ')],
        pool.length ? ['Talent pool', pool.join(', ')] : null,
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
