// Clock in and out (Figma E7, E14 · 02, S8 · 06). The clock screens are dated Thursday 03/12/2026, as in Figma.
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  FingerprintIcon, CheckCircleIcon, CheckIcon, ArrowClockwiseIcon, MapPinIcon, SignOutIcon, CloudSlashIcon, XCircleIcon, HourglassMediumIcon, InfoIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, cx, Details, Field, RadioCards, Row, Select, Skeleton, TextLink, Toggle, Upload, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { outcomeFor } from '../../data/requests'
import { homeFor } from '../../data/story'
import { LAST_WEEK, THIS_WEEK, dayOf, earlierMonths, lateIn, type DayRow } from '../../data/attendance'
import { ResultHead, useManager } from '../common'

export interface ClockState { in?: string; out?: string; ot?: string; locAsked?: boolean; tries?: number; queued?: boolean }

const IN_AT = '07:52'
const OUT_AT = '19:10'
const CLOCK_DATE = 'Thursday, 03/12/2026'

/** Clock state for the signed-in person. Halima and Tunde start the day not clocked in; others are already in. */
export function useClock() {
  const { s, pflag, setPflag } = useApp()
  const saved = pflag<ClockState>('clock')
  const startIn = s.persona === 'halima' || s.persona === 'tunde' || s.persona === 'aisha' ? undefined : homeFor(s.persona, s).clockIn
  const c: ClockState = saved ?? { in: startIn }
  return { c, save: (p: Partial<ClockState>) => setPflag('clock', { ...c, ...p }) }
}

function siteFor(location: string) {
  return location === 'Kano branch' ? 'Kano branch, Bompai Road' : location
}

function useCorrection(key: string) {
  const { s } = useApp()
  return s.requests.find((r) => r.persona === s.persona && r.type === 'correction' && r.data?.day === key)
}

interface Today { label: string; sub: string; badge: React.ReactNode; status: string; tone: string; in: string; out: string; worked: string }
/** This week: list on the phone (E7 · 01 phone), table on the computer (E7 · 01 computer). */
function WeekRows({ rows, today, table }: { rows: DayRow[]; today?: Today; table?: boolean }) {
  const { s } = useApp()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const items: { key: string; day: string; in: string; out: string; worked: string; status: string; tone: string; to?: string; off?: boolean }[] = rows.map((r) => {
    if (r.off) return { key: r.key, day: r.day, in: '—', out: '—', worked: '—', status: r.off, tone: r.holiday ? '' : 'info', off: true }
    const corr = s.requests.find((x) => x.persona === s.persona && x.type === 'correction' && x.data?.day === r.key)
    const fixed = corr?.status === 'approved'
    const late = r.late && !fixed
    const [status, tone] = corr?.status === 'waiting' ? ['Correction requested', 'warning'] : late ? ['Late', 'error'] : ['On time', 'success']
    return { key: r.key, day: r.day, in: fixed ? '08:00' : r.in, out: r.out, worked: fixed ? '8 h 30 min' : r.worked, status, tone, to: `/clock/times/${r.key}` }
  })
  if (table && !mobile) {
    return (
      <div className="table-card">
        <table className="table">
          <thead><tr><th>Day</th><th>Shift</th><th>In</th><th>Out</th><th>Worked</th><th>Status</th></tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.key} className="click" tabIndex={0} onClick={() => r.to && nav(r.to)} onKeyDown={(e) => { if (e.key === 'Enter' && r.to) nav(r.to) }}>
                <td className="num">{r.day}</td><td className="num">08:00 – 17:00</td><td className="num">{r.in}</td><td className="num">{r.out}</td><td className="num">{r.worked}</td><td><Badge tone={r.tone}>{r.status}</Badge></td>
              </tr>
            ))}
            {today && <tr><td className="num">{today.label}</td><td className="num">08:00 – 17:00</td><td className="num">{today.in}</td><td className="num">{today.out}</td><td className="num">{today.worked}</td><td>{today.badge}</td></tr>}
          </tbody>
        </table>
      </div>
    )
  }
  return (
    <div className="list card flush">
      {items.map((r) => (
        <Row key={r.key} to={r.to} title={<span className="num">{r.day}</span>}
          sub={r.off ? 'No clock-in needed' : <span className="num">{r.in} – {r.out} · {r.worked}</span>}
          end={<Badge tone={r.tone}>{r.status}</Badge>} />
      ))}
      {today && <Row title={<span className="num">{today.label}</span>} sub={<span className="num">{today.sub}</span>} end={<Badge tone={today.tone}>{today.status}</Badge>} />}
    </div>
  )
}

function TodayRow(): Today {
  const { c } = useClock()
  const { s } = useApp()
  const ot = s.requests.find((r) => r.id === c.ot)
  if (c.out) {
    const st = ot ? (ot.status === 'approved' ? 'Overtime approved' : ot.status === 'rejected' ? 'Overtime not approved' : 'Overtime requested') : 'Clocked out'
    const tone = ot ? (ot.status === 'approved' ? 'success' : ot.status === 'rejected' ? 'error' : 'warning') : ''
    return { label: 'Thu 03/12', sub: `${c.in} – ${c.out} · 10 h 18 min`, status: st, tone, badge: <Badge tone={tone}>{st}</Badge>, in: c.in ?? '—', out: c.out, worked: '10 h 18 min' }
  }
  if (c.in) {
    const st = c.queued ? 'Waiting to send' : 'Clocked in'
    return { label: 'Thu 03/12', sub: `${c.in} – still in`, status: st, tone: c.queued ? 'warning' : 'success', badge: <Badge tone={c.queued ? 'warning' : 'success'}>{st}</Badge>, in: c.in, out: '—', worked: '—' }
  }
  return { label: 'Thu 03/12', sub: 'Shift 08:00 – 17:00', status: 'Not in yet', tone: '', badge: <Badge>Not in yet</Badge>, in: '—', out: '—', worked: '—' }
}

/** The clock face used by every clock state (E7 · 01–09). */
function ClockFace({ time, label, icon, look, onTap, date = CLOCK_DATE, badge, note }: {
  time: string; label: string; icon: React.ReactNode; look: 'go' | 'done' | 'off' | 'out'; onTap?: () => void; date?: string; badge?: React.ReactNode; note?: React.ReactNode
}) {
  const inner = <>{icon}<span className="h2 num">{time}</span><span className="small">{label}</span></>
  return (
    <div className="card clock-face">
      <span className="small c2 num">{date}</span>
      {onTap ? <button className={cx('clock-circle', look)} onClick={onTap} aria-label={label}>{inner}</button> : <div className={cx('clock-circle', look)} role="status">{inner}</div>}
      {badge}
      {note && <p className="small c2 center">{note}</p>}
    </div>
  )
}

/** Computer: the clock card beside "This week". Phone: one column. */
function ClockLayout({ left, sub }: { left: React.ReactNode; sub?: boolean }) {
  const mobile = useIsMobile()
  const loading = useLoading()
  const today = TodayRow()
  const { person } = useApp()
  const week = (
    <div className="stack gsm">
      <h2 className={mobile ? 'label c2' : 'h3'}>This week</h2>
      <WeekRows rows={THIS_WEEK} today={today} table />
      {!mobile && <p className="small c2">On a computer we use your browser’s location, once, when you clock in. If your browser blocks location, clock in on the app instead.</p>}
      <div className={mobile ? 'center' : ''}><TextLink to="/clock/times">View all my times</TextLink></div>
    </div>
  )
  if (!mobile) {
    return (
      <Page title="Clock in" sub={sub ? <span className="num">{CLOCK_DATE} · Day shift 08:00 – 17:00 · {siteFor(person.location)}</span> : undefined}>
        {loading ? <Skeleton lines={4} /> : <div className="cols-clock"><div className="card pad-xl stack glg">{left}</div>{week}</div>}
      </Page>
    )
  }
  return (
    <Page title="Clock in" back="/" backLabel="Home">
      {loading ? <Skeleton lines={4} /> : <>{left}{week}</>}
    </Page>
  )
}

export function ClockPage() {
  const app = useApp()
  const { s, person, toast } = app
  const nav = useNavigate()
  const m = useManager()
  const mobile = useIsMobile()
  const { c, save } = useClock()
  const site = siteFor(person.location)
  const ot = s.requests.find((r) => r.id === c.ot)
  const [outForm, setOutForm] = useState(false)

  // A clock-in saved offline sends itself when the connection comes back.
  useEffect(() => {
    if (s.online && c.queued) { save({ queued: false }); toast({ text: `Your clock-in at ${c.in} was sent.`, tone: 'success' }) }
  }, [s.online, c.queued]) // eslint-disable-line react-hooks/exhaustive-deps

  const tooFar = s.persona === 'tunde' && !c.in && (c.tries ?? 0) === 1

  const clockIn = () => {
    if (!c.locAsked) { nav('/clock/location'); return }
    // Tunde is out on the road: his first try is too far from the office.
    if (s.persona === 'tunde' && !c.tries) { save({ tries: 1 }); return }
    save({ in: IN_AT, queued: !s.online, tries: 2 })
  }
  const siteRows: [string, React.ReactNode][] = [['Site', site], ['Shift', <span className="num">08:00 – 17:00</span>]]
  const box = (rows: [string, React.ReactNode][]) => <Details variant="stacked" className="card pad-md" rows={rows} />

  let left: React.ReactNode
  if (tooFar) {
    left = (
      <>
        <ClockFace look="off" icon={<MapPinIcon />} time="07:55" label="Clock-in is not available at this location"
          badge={<Badge tone="error" dot={false} icon={<MapPinIcon />}>2.4 km from {person.location}</Badge>}
          note={<>You need to be within 150 m of {site}. Working somewhere else today? Ask {m.name} to record your time.</>} />
        {box(siteRows)}
        <div className="stack gsm">
          <Btn v="secondary" block onClick={() => toast(`Request sent to ${m.name} to record your time for 03/12.`)}>Ask {m.first} to record it</Btn>
          <Btn v="tertiary" block icon={<ArrowClockwiseIcon />} onClick={clockIn}>Try again</Btn>
        </div>
      </>
    )
  } else if (c.out) {
    left = (
      <>
        <ClockFace look="out" icon={<SignOutIcon />} time={c.out} label="Clocked out"
          badge={ot ? <Badge tone={ot.status === 'approved' ? 'success' : ot.status === 'rejected' ? 'error' : 'warning'}>{ot.status === 'approved' ? 'Overtime approved' : ot.status === 'rejected' ? 'Overtime not approved' : `Overtime sent to ${m.first}`}</Badge> : undefined}
          note={ot ? undefined : 'Have a pleasant evening.'} />
        {box([['In', <span className="num">{c.in}</span>], ['Out', <span className="num">{c.out}</span>], ['Worked', <span className="num">10 h 18 min</span>]])}
        {ot && ot.status !== 'waiting' && <Btn v="secondary" block to={`/clock/overtime/${ot.id}`}>View {m.first}’s decision</Btn>}
        <Btn block v={ot && ot.status !== 'waiting' ? 'tertiary' : 'secondary'} to="/">Back to Home</Btn>
      </>
    )
  } else if (c.in && outForm && !mobile) {
    left = <ClockOutForm onDone={() => setOutForm(false)} />
  } else if (c.in) {
    left = (
      <>
        <ClockFace look="done" icon={c.queued ? <CloudSlashIcon /> : <CheckIcon />} time={c.in} label="Clocked in"
          badge={c.queued ? <Badge tone="warning">Waiting to send</Badge> : <Badge tone="success">Sent</Badge>}
          note={c.queued
            ? 'Saved on this phone with your location. It sends when you are back online. On Android that happens automatically; on iPhone, open the app again once you have internet.'
            : 'You are 8 minutes early. Clock out when you leave — your manager sees your hours at the end of the week.'} />
        {mobile && box([...siteRows, ['This week', <span className="num">4 days on time · 0 late</span>]])}
        <Btn v="secondary" block icon={<FingerprintIcon />} onClick={() => (mobile ? nav('/clock/out') : setOutForm(true))}>Clock out</Btn>
      </>
    )
  } else if (!s.online && !mobile) {
    left = (
      <ClockFace look="off" icon={<CloudSlashIcon />} time="07:55" label="You are offline"
        note="On a computer, clocking in needs internet. On your phone, the WorkMerate HR app on your home screen saves your clock-in and sends it when you are back online. On iPhone, open the app again once you have internet." />
    )
  } else {
    left = (
      <>
        <ClockFace look="go" icon={<FingerprintIcon />} time={s.persona === 'tunde' ? '07:55' : IN_AT} label="Clock in for today" onTap={clockIn}
          badge={s.online ? <Badge tone="success" dot={false} icon={<MapPinIcon />}>At {person.location}</Badge> : <Badge tone="warning">Offline · it sends later</Badge>}
          note="Your location is checked once, when you clock in. You are not tracked during the day." />
        {box(siteRows)}
      </>
    )
  }
  return <ClockLayout left={left} sub={!!c.in && !c.out} />
}

export function ClockLocation() {
  const { save } = useClock()
  const { s, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const allow = () => {
    save({ locAsked: true, ...(s.persona === 'tunde' ? { tries: 1 } : { in: IN_AT, queued: !s.online, tries: 2 }) })
    try { navigator.geolocation?.getCurrentPosition(() => {}, () => {}) } catch { /* the prototype doesn't use the result */ }
    nav('/clock', { replace: true })
  }
  return (
    <Page title="Clock in" back="/clock" backLabel="Clock in" width="narrow" noHeading>
      <ResultHead tone="info" icon={<MapPinIcon />} title="Allow location when you clock in?" />
      <Details variant="stacked-boxed" rows={[
        ['When', 'Only at the moment you select Clock in or Clock out'],
        ['What we check', 'That you are within 150 m of your branch'],
        ['What we do not do', 'Track you during the day or keep a history of your movements'],
      ]} />
      <Alert tone="info">If you do not allow it, {m.first} can record your time for you.</Alert>
      <div className="stack gsm">
        <Btn block onClick={allow}>Allow when I clock in</Btn>
        <Btn block v="secondary" onClick={() => { toast(`Location is turned off. Please ask ${m.first} to record your time today.`); nav('/clock') }}>Not at this time</Btn>
      </div>
    </Page>
  )
}

/** E7 · 04 Clock out, with the option to ask for overtime. */
/** E7 · 04 Clock out and ask for overtime. Phone: its own screen. Computer: inside the clock card. */
function ClockOutForm({ onDone }: { onDone?: () => void }) {
  const { s, toast, addRequest } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const { c, save } = useClock()
  const [ask, setAsk] = useState(true)
  const [why, setWhy] = useState('')
  const [err, setErr] = useState('')
  const send = () => {
    if (ask && !why.trim()) { setErr('State the reason for the overtime.'); return }
    let ot: string | undefined
    if (ask) {
      const id = 'OT-' + Date.now().toString().slice(-4)
      addRequest({
        persona: s.persona, type: 'overtime', title: 'Overtime · 2 h 10 min', sub: `03/12 · waiting for ${m.name}`, status: 'waiting',
        waitingOn: m.name, data: { autoDecide: outcomeFor(s.persona), why }, id, to: `/clock/overtime/${id}`,
        rejectReason: 'Overtime must be approved by your manager before the shift.',
      })
      ot = id
      toast(`2 extra hours sent to ${m.name} for approval.`)
    } else toast(`Clocked out at ${OUT_AT}.`)
    save({ out: OUT_AT, ot })
    onDone?.()
    nav('/clock')
  }
  return (
    <>
      <ClockFace look="out" icon={<SignOutIcon />} time={OUT_AT} label="Clocked out"
        badge={<Badge tone="info">2 h 10 min past your shift</Badge>}
        note="Your shift ended at 17:00. Extra time only counts as overtime if your manager approves it." />
      <Details variant="stacked" className="card pad-md" rows={[['In', <span className="num">{c.in}</span>], ['Out', <span className="num">{OUT_AT}</span>], ['Worked', <span className="num">10 h 18 min</span>]]} />
      <Toggle checked={ask} onChange={setAsk} label={`Ask ${m.first} to approve 2 h 10 min as overtime`} sub="Paid at 1.5× in your next pay if approved" />
      {ask && <Field label="Reason for the overtime" required multiline maxLength={200} count value={why} onChange={(v) => { setWhy(v); setErr('') }} placeholder="Month-end customer calls backlog." error={err} />}
      <Btn block onClick={send}>{ask ? 'Send' : 'Done'}</Btn>
    </>
  )
}
export function ClockOut() {
  const mobile = useIsMobile()
  const nav = useNavigate()
  const { c } = useClock()
  useEffect(() => { if (!c.in || !mobile) nav('/clock', { replace: true }) }, [c.in, mobile, nav])
  return (
    <Page title="Clock out" back="/clock" backLabel="Clock in">
      <ClockOutForm />
    </Page>
  )
}

/** E7 · 08 / E7 · 07 Overtime decided. */
export function OvertimeOutcome() {
  const { id } = useParams()
  const { s } = useApp()
  const m = useManager()
  const mobile = useIsMobile()
  const r = s.requests.find((x) => x.id === id)
  if (!r) return <Page title="Request" back="/clock" backLabel="Clock in"><Alert tone="error">We could not find this request.</Alert><Btn to="/clock">Back to Clock In</Btn></Page>
  const body = (
    <>
      {r.status === 'waiting' ? (
        <ResultHead tone="warning" icon={<HourglassMediumIcon />} title={`Waiting for ${m.name}`}>You requested 2 h 10 min of overtime for 03/12. You will be notified when {m.first} decides.</ResultHead>
      ) : r.status === 'approved' ? (
        <>
          <ResultHead tone="success" icon={<CheckCircleIcon />} title="Overtime approved">{m.name} approved 2 h 10 min of overtime for 03/12. It is paid at 1.5× with your December pay.</ResultHead>
          <Details variant="stacked-boxed" rows={[[`${m.first}’s minute`, 'Thank you for clearing the month-end backlog.']]} />
        </>
      ) : (
        <>
          <ResultHead tone="error" icon={<XCircleIcon />} title="Overtime not approved">{m.name} did not approve 2 extra hours on 03/12. They are still on your timesheet but are not paid.</ResultHead>
          <Details variant="stacked-boxed" rows={[[`${m.first}’s reason`, r.rejectReason]]} />
        </>
      )}
      <Btn block to="/clock">Back to Clock In</Btn>
    </>
  )
  if (!mobile) return <ClockLayout left={body} sub />
  return <Page title="Request" back="/clock" backLabel="Clock in" width="narrow" noHeading>{body}</Page>
}

/** E7 · 10 My times */
export function MyTimes() {
  const mobile = useIsMobile()
  const m = useManager()
  const { s } = useApp()
  const loading = useLoading()
  const today = TodayRow()
  const corr = useCorrection('24-11')
  const lateDays = lateIn(s, 11) - (corr?.status === 'approved' ? 1 : 0)
  return (
    <Page title="My times" back="/clock" backLabel="Clock in" width="narrow">
      {loading ? <Skeleton lines={6} /> : (
        <div className={mobile ? 'stack gxl' : 'card pad-xl stack gxl'}>
          <Details variant="stacked" className="card pad-md" rows={[
            ['November', <span className="num">{lateDays} late day{lateDays === 1 ? '' : 's'} · 0 absent</span>],
            ['Rules', `15 minutes’ grace · 3 late days in a month alerts ${m.first} · lateness is not deducted from your pay`],
          ]} />
          <div className="stack gsm">
            <h2 className="label c2 num">This week · 30/11 – 04/12</h2>
            <WeekRows rows={THIS_WEEK} today={today} />
          </div>
          <div className="stack gsm">
            <h2 className="label c2 num">Last week · 23/11 – 27/11</h2>
            <WeekRows rows={LAST_WEEK} />
          </div>
          <Btn v="secondary" block to="/clock/times/earlier">Earlier weeks</Btn>
        </div>
      )}
    </Page>
  )
}

/** Weeks before the last two, one month at a time. No Figma frame: it follows My times (RESERVATIONS #446). */
export function EarlierTimes() {
  const { s } = useApp()
  const loading = useLoading()
  const [params, setParams] = useSearchParams()
  const months = earlierMonths(s)
  const m = months.find((x) => x.value === params.get('month')) ?? months[0]
  const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
  const days = m.weeks.flatMap((w) => w.rows)
  const late = days.filter((d) => d.late).length, worked = days.filter((d) => !d.off).length
  const leave = days.filter((d) => d.off && !d.holiday).length, holidays = days.filter((d) => d.holiday).length
  return (
    <Page title="Earlier weeks" back="/clock/times" backLabel="My times" width="narrow">
      <Select label="Month" value={m.value} onChange={(v) => setParams({ month: v }, { replace: true })} options={months.map((x) => ({ value: x.value, label: x.label }))} />
      {loading ? <Skeleton lines={6} /> : (
        <div className="stack gxl">
          <Details variant="stacked" className="card pad-md" rows={[
            [m.part ? `${m.label}, ${m.part}` : m.label, <span className="num">{count(worked, 'day')} worked · {count(late, 'late day')} · 0 absent</span>],
            ...(leave || holidays ? [['Days off', <span className="num">{[leave && `${count(leave, 'day')} of leave`, holidays && count(holidays, 'public holiday')].filter(Boolean).join(' · ')}</span>] as [string, React.ReactNode]] : []),
          ]} />
          {m.weeks.map((w) => (
            <div key={w.label} className="stack gsm">
              <h2 className="label c2 num">{w.label}</h2>
              <WeekRows rows={w.rows} />
            </div>
          ))}
        </div>
      )}
    </Page>
  )
}

/** E7 · 11 a day; E7 · 12 / 13 / 14 after asking for a correction. */
export function DayTimes() {
  const { day = '' } = useParams()
  const { s, person } = useApp()
  const m = useManager()
  const d = dayOf(s, day)
  const corr = useCorrection(day)
  if (!d || d.off) return <Page title="My times" back="/clock/times" backLabel="My times"><Alert tone="error">No record for this day.</Alert></Page>
  const old = !!d.month
  const fixed = corr?.status === 'approved'
  return (
    <Page title={d.day} back={old ? `/clock/times/earlier?month=${d.month}` : '/clock/times'} backLabel={old ? 'Earlier weeks' : 'My times'} width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Shift', <span className="num">08:00 – 17:00 · 15 minutes’ grace</span>],
        ['Clocked in', <span className="num">{fixed ? `08:00 · corrected by ${m.name} on 25/11` : `${d.in}${d.lateBy ? ' · ' + d.lateBy : ''}`}</span>],
        ['Clocked out', <span className="num">{d.out}</span>],
        ['Worked', <span className="num">{fixed ? '8 h 30 min' : d.worked}</span>],
        ['Recorded', `From the app at ${siteFor(person.location)}`],
      ]} />
      {old && <Alert tone="info">Corrections can be requested for this week and last week only. For an older day, <TextLink to="/me/ask">contact HR</TextLink>.</Alert>}
      {!corr && !old && (
        <>
          <Alert tone="info">If this time is incorrect, request a correction from {m.first}. {m.first} sees your note next to the app’s record.</Alert>
          <Btn block v="secondary" to={`/clock/times/${day}/correct`}>Ask {m.first} to correct it</Btn>
        </>
      )}
      {corr?.status === 'waiting' && (
        <Alert tone="info" icon={<HourglassMediumIcon />}>
          You requested that {m.first} change your clock-in from {d.in} to {String(corr.data?.to)}: “{String(corr.data?.why)}”{corr.data?.photo ? ' Photo of the register attached.' : ''} Waiting for {m.first}.
        </Alert>
      )}
      {corr?.status === 'approved' && <Alert tone="success">{m.first} approved your correction: “Reader was down that morning, register confirms 07:58.” This day now counts as on time.</Alert>}
      {corr?.status === 'rejected' && (
        <>
          <Alert tone="error">{m.first} kept {d.in}: “The reader was working that morning and the register shows 08:19.” The day stays late. It is not deducted from your pay.</Alert>
          <Btn block v="secondary" to="/clock/times">Back to My times</Btn>
        </>
      )}
    </Page>
  )
}

/** E7 · 15 Ask the manager to correct a time. */
export function CorrectTime() {
  const { day = '' } = useParams()
  const { s, addRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const d = [...THIS_WEEK, ...LAST_WEEK].find((x) => x.key === day) ?? LAST_WEEK[1]
  const [what, setWhat] = useState('in')
  const [time, setTime] = useState('')
  const [why, setWhy] = useState('')
  const [photo, setPhoto] = useState<string>()
  const [err, setErr] = useState<{ time?: string; why?: string }>({})
  const send = () => {
    const e: typeof err = {}
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) e.time = 'Enter a time like 08:00.'
    if (!why.trim()) e.why = 'Describe what happened.'
    setErr(e)
    if (Object.keys(e).length) return
    addRequest({
      persona: s.persona, type: 'correction', title: `Time correction · ${d.day}`, sub: `${d.in} → ${time} · waiting for ${m.name}`, status: 'waiting',
      waitingOn: m.name, to: `/clock/times/${day}`, id: 'TC-' + Date.now().toString().slice(-4),
      data: { day, to: time, why, photo, what, autoDecide: outcomeFor(s.persona) },
      rejectReason: 'The reader was working that morning and the register shows 08:19.',
    })
    toast(`Sent to ${m.name}. You will be notified when ${m.first} decides.`)
    nav(`/clock/times/${day}`, { replace: true })
  }
  return (
    <Page title={`Correct ${d.day}`} back={`/clock/times/${day}`} backLabel={d.day} width="form" bar={<Btn block onClick={send}>Send to {m.first}</Btn>}>
      <div className="stack gsm">
        <h2 className="h4">What the app recorded</h2>
        <Details variant="stacked-boxed" rows={[['Clocked in', <span className="num">{d.in}{d.late ? ' · late' : ''}</span>], ['Clocked out', <span className="num">{d.out}</span>]]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Details of the error</h2>
        <RadioCards name="what" value={what} onChange={setWhat} options={[
          { value: 'in', label: 'My clock-in time', sub: `I arrived earlier than ${d.in}` },
          { value: 'out', label: 'My clock-out time', sub: 'I left at a different time' },
        ]} />
      </div>
      <div className="form-grid">
        <Field label={what === 'in' ? 'Correct clock-in time' : 'Correct clock-out time'} required inputMode="numeric" placeholder={what === 'in' ? '08:00' : '17:00'} value={time} onChange={(v) => { setTime(v); setErr({ ...err, time: undefined }) }} error={err.time} maxLength={5} />
        <Field className="full" label="Description of what happened" required multiline maxLength={200} count value={why} onChange={(v) => { setWhy(v); setErr({ ...err, why: undefined }) }} error={err.why}
          placeholder="The gate reader was down. I signed the paper register at 07:58 — Zainab was at the desk." />
        <div className="full"><Upload label="Add a photo of the register (optional)" file={photo} onFile={setPhoto} /></div>
      </div>
      <Alert tone="info" icon={<InfoIcon />}>
        {m.first} sees your note and photo next to the app’s record: {what === 'in' ? `in ${d.in}` : `out ${d.out}`}, requested {time || '…'}. If {m.first} approves, the day counts as on time. If not, it stays as it is — lateness is not deducted from your pay.
      </Alert>
    </Page>
  )
}
