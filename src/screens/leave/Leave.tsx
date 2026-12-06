// Leave (Figma E3): balances, request leave, the request's status and outcomes, and how annual leave adds up.
import { useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CalendarBlankIcon, CalendarCheckIcon, CheckCircleIcon, XCircleIcon, InfoIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Row, Select, Skeleton, TextLink, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { COVER_PEOPLE, LEAVE_KINDS, kindLabel, leaveFor } from '../../data/leave'
import { outcomeFor, type Req } from '../../data/requests'
import { fmtDate, holidaysBetween, isWorkingDay, parseDate, TODAY, workingDays } from '../../data/dates'
import { ResultHead, Timeline, useManager } from '../common'

const short = (d: string) => d.slice(0, 5)

export function LeavePage() {
  const { s } = useApp()
  const loading = useLoading()
  const L = leaveFor(s)
  const upcoming = L.booked
  const approved = upcoming.find((r) => r.status === 'approved' && r.data?.kind === 'annual')
  return (
    <Page title="Leave" tab actions={<Btn icon={<CalendarBlankIcon />} to="/leave/new" className="only-desktop">Request leave</Btn>}>
      {loading ? <Skeleton lines={5} /> : (
        <>
          <div className="bal-grid">
            {[
              ['Annual', L.annualShown, L.annualTotal],
              ['Sick', L.sickShown, L.sick[1]],
              ['Casual', L.casualShown, L.casual[1]],
            ].map(([k, n, t]) => (
              <div key={k} className="card">
                <span className="label c2">{k}</span>
                <span className="kv-big">{n}</span>
                <span className="small c2 num">of {t} · days left</span>
              </div>
            ))}
          </div>
          {L.note ? <Alert tone="info">{L.note}</Alert> : <TextLink to="/leave/balance" caret>See how your annual leave adds up</TextLink>}
          <Btn block icon={<CalendarBlankIcon />} to="/leave/new" className="only-mobile">Request leave</Btn>
          {approved && <Alert tone="success">Your leave allowance of ₦186,000 (10% of your yearly basic) comes with your December pay.</Alert>}

          <div className="stack gsm">
            <h2 className="h4">Coming up</h2>
            {upcoming.length === 0 ? (
              <div className="card"><Empty icon={<CalendarBlankIcon />} title="Nothing booked yet">Requests you send show here until they’re approved and taken.</Empty></div>
            ) : (
              <div className="list card flush">
                {upcoming.map((r) => (
                  <Row key={r.id} to={`/requests/${r.id}`} lead={r.status === 'approved' ? <CalendarCheckIcon /> : <CalendarBlankIcon />}
                    title={kindLabel(String(r.data?.kind))}
                    sub={<span className="num">{short(String(r.data?.from))} – {r.status === 'approved' ? String(r.data?.to) : short(String(r.data?.to))} · {r.status === 'approved' ? `${r.data?.days} days` : `waiting for ${r.waitingOn}`}</span>}
                    end={r.status === 'approved' ? <Badge tone="success">Approved</Badge> : <span className="label num">{String(r.data?.days)} days</span>} />
                ))}
              </div>
            )}
          </div>

          <div className="stack gsm">
            <h2 className="h4">Taken in 2026</h2>
            {L.taken.length === 0 ? (
              <div className="card"><Empty icon={<CalendarCheckIcon />} title="Nothing taken yet">Leave you take this year shows here, with the dates and days used.</Empty></div>
            ) : (
              <div className="list card flush">
                {L.taken.map((t, i) => <Row key={i} title={t.kind} sub={<span className="num">{t.dates}</span>} end={<span className="label num">{t.days}</span>} />)}
              </div>
            )}
          </div>
        </>
      )}
    </Page>
  )
}

/** E3 · 02 Request leave, with live working days and the balance check (E3 · 05). */
export function RequestLeave() {
  const { s, person, addRequest } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const loc = useLocation()
  const L = leaveFor(s)
  const again = (loc.state as { kind?: string } | null)?.kind
  const [kind, setKind] = useState(again ?? 'annual')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [cover, setCover] = useState('')
  const [phone, setPhone] = useState(person.phone ?? '+234 803 555 0199')
  const [tried, setTried] = useState(false)

  const free = kind === 'annual' ? L.annualFree : kind === 'sick' ? L.sickFree : kind === 'casual' ? L.casualFree : undefined
  const a = parseDate(from), b = parseDate(to)
  const days = workingDays(a, b)
  const hols = holidaysBetween(a, b)
  const back = useMemo(() => { if (!b) return undefined; const d = new Date(b); do d.setDate(d.getDate() + 1); while (!isWorkingDay(d)); return d }, [b])
  const lastOk = useMemo(() => {
    if (!a || free === undefined || free <= 0) return undefined
    let n = 0; const d = new Date(a)
    for (let i = 0; i < 400; i++) { if (isWorkingDay(d)) { n++; if (n === free) return d } d.setDate(d.getDate() + 1) }
    return undefined
  }, [a, free])
  const over = free !== undefined && days > free
  const backward = !!(a && b && b < a)

  const err = {
    from: tried && !from ? 'Pick the first day.' : undefined,
    to: tried && !to ? 'Pick the last day.' : backward ? 'The last day is before the first.' : over ? `That’s ${days} working days` : undefined,
    cover: tried && !cover ? 'Choose who covers your work.' : undefined,
  }

  const send = () => {
    setTried(true)
    if (!from || !to || !cover || over || backward || days === 0) return
    const id = 'LV-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'leave', title: `${kindLabel(kind)} · ${days} day${days === 1 ? '' : 's'}`, sub: `${short(from)} – ${short(to)} · waiting for ${m.name}`,
      status: 'waiting', waitingOn: m.name, to: `/requests/${id}`,
      rejectReason: s.persona === 'kunle' ? 'Year-end is the busiest week for the sales team. Can you take 05/01 – 09/01 instead?' : 'Year-end is the busiest week at the Kano desk. Can you take 05/01 – 09/01 instead?',
      data: { kind, from, to, days, cover, phone, sentAt: `${fmtDate(TODAY)}, 10:05`, autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }

  const kindOpts = LEAVE_KINDS.map((k) => ({
    ...k,
    sub: k.value === 'annual' ? `${L.annualFree} days left` : k.value === 'sick' ? `${L.sickFree} days left · a doctor’s note after 2 days` : k.value === 'casual' ? `${L.casualFree} days left`
      : k.value === 'maternity' ? '16 weeks on full pay' : k.value === 'exam' ? '5 days · with your timetable' : 'Up to 5 days · HR decides',
  }))

  return (
    <Page title="Request leave" back="/leave" backLabel="Leave" width="form" bar={<Btn block onClick={send} disabled={over || backward}>Send request</Btn>}>
      <div className="form-grid">
        <Select className="full" label="Leave type" required value={kind} onChange={setKind} options={kindOpts} title="Leave type"
          help={free !== undefined ? `${kindLabel(kind)} · ${free} days left` : kindOpts.find((k) => k.value === kind)?.sub} />
        <DateField counting label="From" required value={from} onChange={setFrom} min={TODAY} error={err.from} title="Choose your dates" />
        <DateField counting label="To" required value={to} onChange={setTo} min={a ?? TODAY} error={err.to} title="Choose your dates" />
      </div>
      {over && free !== undefined && (
        <Alert tone="error">
          You have {free} days of {kindLabel(kind).toLowerCase()} left. {lastOk ? `Pick an end date on or before ${fmtDate(lastOk)}, or ask` : 'Ask'} HR about unpaid leave for the extra days.
        </Alert>
      )}
      {days > 0 && !over && (
        <div className="card stack gsm">
          <div className="row gsm" style={{ alignItems: 'baseline' }}><span className="kv-big">{days}</span><span className="body c2">working day{days === 1 ? '' : 's'}</span></div>
          {free !== undefined && <span className="label num">{kindLabel(kind).split(' ')[0]} balance: {free} → {free - days} days</span>}
          <span className="small c2 num">
            {hols.length > 0 && `${hols.map((h) => fmtDate(h.date).slice(0, 5)).join(' and ')} ${hols.length > 1 ? 'are public holidays, so they aren’t' : 'is a public holiday, so it isn’t'} counted. `}
            {back && `Back at work ${back.toLocaleDateString('en-GB', { weekday: 'short' })} ${fmtDate(back)}.`}
          </span>
        </div>
      )}
      <div className="form-grid">
        <Select label="Who covers your work?" required value={cover} onChange={setCover} options={COVER_PEOPLE} title="Who covers your work?" error={err.cover}
          help={cover ? 'They’ll be told if your leave is approved' : undefined} />
        <Field label="Phone while you’re away" value={phone} onChange={setPhone} inputMode="tel" />
      </div>
      <Alert tone="info" icon={<InfoIcon />}>Goes to {m.name} ({m.title}) to approve. HR is told once {m.first} does.</Alert>
    </Page>
  )
}

/** E3 · 03 sent and waiting, E3 · 04 approved, E3 · 14 not approved. */
export function LeaveStatus({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const L = leaveFor(useApp().s)
  const d = r.data ?? {}
  const free = L.annualFree
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Leave request cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: { ...d } }) })
    nav('/leave')
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Leave not approved">{m.name} didn’t approve {short(String(d.from))} – {short(String(d.to))}. Your {free} days are untouched.</ResultHead>
        <Details variant="stacked-boxed" rows={[[`${m.first}’s reason`, r.rejectReason], ['Days asked for', <span className="num">{String(d.days)} working days</span>], ['Annual leave left', <span className="num">{free} days</span>]]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/leave/new', { state: { kind: d.kind } })}>Change dates and ask again</Btn>
          <Btn block v="secondary" to="/leave">Back to Leave</Btn>
        </div>
      </Page>
    )
  }
  if (r.status === 'approved') {
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Leave approved">{m.name} approved your leave. Enjoy your break!</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Leave', `${kindLabel(String(d.kind))} · ${d.days} working days`], ['Dates', <span className="num">{String(d.from)} – {String(d.to)}</span>],
          ['Covering', String(d.cover)], ['Phone while away', <span className="num">{String(d.phone)}</span>],
        ]} />
        {d.kind === 'annual' && <Alert tone="success">Your leave allowance of ₦186,000 (10% of your yearly basic) comes with your December pay.</Alert>}
        <Btn block to="/leave">Back to Leave</Btn>
      </Page>
    )
  }
  if (r.status === 'cancelled') {
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<CalendarBlankIcon />} title="Request cancelled">{kindLabel(String(d.kind))} · {short(String(d.from))} – {short(String(d.to))}. No days were used.</ResultHead>
        <Btn block to="/leave">Back to Leave</Btn>
      </Page>
    )
  }
  return (
    <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="warning">Waiting for {m.name}</Badge>
        <h1 className="h2">{kindLabel(String(d.kind))} · {String(d.days)} working days</h1>
        <p className="body c2 num">{String(d.from)} – {String(d.to)}</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: String(d.sentAt ?? 'Today'), state: 'done' },
        { title: `${m.name} approves`, sub: `${m.title} · usually within a day`, state: 'now' },
        { title: 'HR records it', sub: 'Funke Adeyemi', state: 'todo' },
        { title: 'Approved', sub: d.kind === 'annual' ? `Your balance drops to ${L.annualLeft - L.booked.filter((x) => x.status === 'approved' && x.data?.kind === 'annual').reduce((n, x) => n + Number(x.data?.days), 0) - Number(d.days)} days` : undefined, state: 'todo' },
      ]} />
      <Details variant="stacked-boxed" rows={[['Covering', String(d.cover)], ['Phone while away', <span className="num">{String(d.phone)}</span>]]} />
      <div className="stack gsm">
        <Btn block v="secondary" to="/leave">Back to Leave</Btn>
        <Btn block v="tertiary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}

/** E3 · 16 How annual leave adds up. */
export function LeaveBalance() {
  const { s } = useApp()
  const L = leaveFor(s)
  const booked = L.booked.filter((r) => r.data?.kind === 'annual').reduce((n, r) => n + Number(r.data?.days), 0)
  const taken = L.annualTotal - L.annualLeft
  const left = L.annualLeft - booked
  const lost = Math.max(0, left - 5)
  return (
    <Page title="Annual leave" back="/leave" backLabel="Leave" width="narrow" sub="2026">
      <div className="stack gsm">
        <h2 className="h4">Your yearly leave</h2>
        <Details variant="stacked-boxed" rows={[
          ['Your yearly leave', <span className="num">{L.annualTotal} days · Grade 5</span>],
          ['Carried from 2025', <span className="num">0 days</span>],
          ['Earned so far', <span className="num">18.3 days · 1.67 a month. You can book all {L.annualTotal} now.</span>],
          ['Taken', <span className="num">{taken} days</span>],
          ['Booked', booked ? <span className="num">{booked} days</span> : 'None'],
          ['Left', <span className="num">{left} days</span>, 'total'],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Into 2027</h2>
        <Details variant="stacked-boxed" rows={[
          ['You can carry', <span className="num">Up to 5 days · use them by 31/03/2027</span>],
          ['Lost on 31/12/2026', <span className="num">{lost} days{lost ? ', unless you book them' : ''}</span>],
        ]} />
        {lost > 0 && <Alert tone="warning">Book {lost} days before 31/12/2026 or you lose them.</Alert>}
      </div>
      <div className="stack gsm">
        <h2 className="h4">Leave allowance</h2>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">₦186,000.00 · 10% of your yearly basic</span>], ['Paid', 'With your December 2026 pay']]} />
      </div>
      <Btn block to="/leave/new">Request leave</Btn>
    </Page>
  )
}
