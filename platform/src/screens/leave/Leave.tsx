// Leave (Figma E3): balances, request leave, the request's status and outcomes, and how annual leave adds up.
import { useMemo, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { CalendarBlankIcon, CalendarCheckIcon, CheckCircleIcon, XCircleIcon, InfoIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Row, Select, Skeleton, TextLink, Upload, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { useIsMobile } from '../../components/useIsMobile'
import { COVER_PEOPLE, HOD_COVER, LEAVE_KINDS, kindLabel, leaveFor } from '../../data/leave'
import { outcomeFor, type Req } from '../../data/requests'
import { contractOf } from '../../data/contracts'
import { leaveAllowance } from '../../data/mine'
import { fmtDate, holidaysBetween, isWorkingDay, parseDate, TODAY, workingDays } from '../../data/dates'
import { ResultHead, Timeline, useManager } from '../common'

const short = (d: string) => d.slice(0, 5)
/** "1 day", "5 working days" */
const dayCount = (n: unknown, unit = 'day') => `${String(n)} ${unit}${Number(n) === 1 ? '' : 's'}`
/** "22/12 – 31/12/2026", or the one date when leave is a single day */
const span = (from: unknown, to: unknown, full = true) => { const t = full ? String(to) : short(String(to)); return from === to ? t : `${short(String(from))} – ${t}` }

export function LeavePage() {
  const { s } = useApp()
  const mobile = useIsMobile()
  const loading = useLoading()
  const L = leaveFor(s)
  const upcoming = L.booked
  const approved = upcoming.find((r) => r.status === 'approved' && r.data?.kind === 'annual')
  const tiles = [
    ['Annual', L.annualShown, L.annualTotal],
    ['Sick', L.sickShown, L.sick[1]],
    ['Casual', L.casualShown, L.casual[1]],
  ] as const
  const upcomingRows = upcoming.map((r) => (
    <Row key={r.id} to={`/requests/${r.id}`} lead={r.status === 'approved' ? <CalendarCheckIcon /> : <CalendarBlankIcon />}
      title={kindLabel(String(r.data?.kind))}
      sub={<span className="num">{span(r.data?.from, r.data?.to, r.status === 'approved')} · {r.status === 'approved' ? dayCount(r.data?.days) : `waiting for ${r.waitingOn}`}</span>}
      end={r.status === 'approved' ? <Badge tone="success">Approved</Badge> : <span className="label num">{dayCount(r.data?.days)}</span>} />
  ))
  const balanceLink = L.note ? <Alert tone="info">{L.note}</Alert> : <TextLink to="/leave/balance" caret>View how your annual leave is calculated</TextLink>
  const allowance = approved && <Alert tone="success">Your leave allowance of ₦186,000 (10% of your annual basic) comes with your December pay.</Alert>

  if (!mobile) {
    return (
      <Page title="Leave" tab sub="Your balances, what is booked and what you have taken this year.">
        <div className="cols-main-side">
          <div className="stack gxl">
            {loading ? <Skeleton lines={6} /> : (
              <>
                <div className="bal-grid d">
                  {tiles.map(([k, n, t]) => (
                    <div key={k} className="card">
                      <span className="label-sm c2">{k} leave</span>
                      <span className="row gxs" style={{ alignItems: 'baseline' }}><span className="kv-md">{n}</span><span className="small c3 num">of {t} days left</span></span>
                    </div>
                  ))}
                </div>
                {balanceLink}
                {allowance}
                <section className="card pad-xl stack gmd">
                  <h2 className="h3">Coming up</h2>
                  {upcoming.length === 0 ? <p className="body c2">No leave booked yet. Requests show here until they are approved and taken.</p>
                    : <div className="stack gsm">{upcoming.map((r) => (
                        <p key={r.id} className="body c2 num">{kindLabel(String(r.data?.kind))} · {span(r.data?.from, r.data?.to, false)} · {dayCount(r.data?.days, 'working day')} — {r.status === 'approved' ? 'approved' : `waiting for ${r.waitingOn} to approve`}.</p>
                      ))}</div>}
                </section>
                <section className="card pad-xl stack gmd">
                  <h2 className="h3">Taken in 2026</h2>
                  {L.taken.length === 0 ? <p className="body c2">No leave taken yet. Leave you take this year shows here, with the dates and days used.</p> : (
                    <div className="table-card">
                      <table className="table">
                        <colgroup><col style={{ width: '30%' }} /><col style={{ width: '40%' }} /><col /></colgroup>
                        <thead><tr><th>Type</th><th>Dates</th><th className="r">Days</th></tr></thead>
                        <tbody>{L.taken.map((t, i) => <tr key={i}><td>{t.kind}</td><td className="num">{t.dates}</td><td className="r num">{String(t.days).replace(/\D/g, '')}</td></tr>)}</tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
          <RequestLeaveCard />
        </div>
      </Page>
    )
  }

  return (
    <Page title="Leave" tab>
      {loading ? <Skeleton lines={5} kpis={3} kind="table" /> : (
        <>
          <div className="bal-grid">
            {tiles.map(([k, n, t]) => (
              <div key={k} className="card">
                <span className="label c2">{k}</span>
                <span className="kv-big">{n}</span>
                <span className="small c2 num">of {t} · days left</span>
              </div>
            ))}
          </div>
          {balanceLink}
          <Btn block icon={<CalendarBlankIcon />} to="/leave/new">Request leave</Btn>
          {allowance}

          <div className="stack gsm">
            <h2 className="h4">Coming up</h2>
            {upcoming.length === 0 ? (
              <div className="card"><Empty icon={<CalendarBlankIcon />} title="No leave booked yet">Requests you send show here until they are approved and taken.</Empty></div>
            ) : <div className="list card flush">{upcomingRows}</div>}
          </div>

          <div className="stack gsm">
            <h2 className="h4">Taken in 2026</h2>
            {L.taken.length === 0 ? (
              <div className="card"><Empty icon={<CalendarCheckIcon />} title="No leave taken yet">Leave you take this year shows here, with the dates and days used.</Empty></div>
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

/** E3 · 02 / E3 · 06 Request leave form, with live working days and the balance check (E3 · 05). */
function useLeaveForm() {
  const { s, person, addRequest, account } = useApp()
  const m = useManager()
  const hod = account?.role === 'hod'
  const hr = account?.role === 'hr'
  const rec = account?.role === 'rec'
  const pay = account?.role === 'payroll'
  const md = account?.role === 'md'
  const coverOpts = md ? [{ value: 'Olumide Bankole', label: 'Olumide Bankole', sub: 'Executive Director' }] : pay ? [{ value: 'Ifeoma Chukwu', label: 'Ifeoma Chukwu', sub: 'Accountant · in that week' }] : rec ? HOD_COVER.tolulope : hr ? HOD_COVER.funke : hod ? (s.persona === 'bala' ? HOD_COVER.bala : HOD_COVER.ngozi) : COVER_PEOPLE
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
  // E3 · 17 (Figma 17/12): maternity leave asks for the start date, the expected date of delivery and a medical certificate.
  const mat = kind === 'maternity'
  const [edd, setEdd] = useState('')
  const [cert, setCert] = useState<string | undefined>()
  const matEnd = useMemo(() => {
    const st = parseDate(from); if (!st) return undefined
    const e = new Date(st); e.setDate(e.getDate() + 16 * 7 - 1)
    while (!isWorkingDay(e)) e.setDate(e.getDate() - 1)
    const bk = new Date(e); do bk.setDate(bk.getDate() + 1); while (!isWorkingDay(bk))
    return { end: e, back: bk }
  }, [from])

  // H17 · 06: the HR manager books January 2027, which comes out of her fresh 2027 allowance of 20 days.
  const y27 = (hr || rec || md) && kind === 'annual' && !!parseDate(from) && parseDate(from)!.getFullYear() >= 2027
  const used27 = L.booked.filter((r) => r.data?.kind === 'annual' && String(r.data?.from).endsWith('2027')).reduce((n, r) => n + Number(r.data?.days), 0)
  const free = y27 ? (md ? 24 : 20) - used27 : kind === 'annual' ? L.annualFree : kind === 'sick' ? L.sickFree : kind === 'casual' ? L.casualFree : undefined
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
    from: tried && !from ? 'Select the first day.' : undefined,
    to: tried && !to ? 'Select the last day.' : backward ? 'The last day is before the first.' : over ? true : undefined,
    cover: tried && !cover ? 'Choose who covers your work.' : undefined,
  }

  const send = () => {
    setTried(true)
    if (mat) {
      if (!from || !edd || !cert || !matEnd) return
      const end = fmtDate(matEnd.end)
      addRequest({
        id: 'ML-0101', persona: s.persona, type: 'leave', title: 'Maternity leave · 16 weeks', sub: `${short(from)} – ${short(end)} · waiting for ${m.name}`,
        status: 'waiting', waitingOn: m.name, to: '/requests/ML-0101',
        data: { kind, from, to: end, days: workingDays(parseDate(from), matEnd.end), weeks: 16, edd, cert, back: `${matEnd.back.toLocaleDateString('en-GB', { weekday: 'short' })} ${fmtDate(matEnd.back)}`, sentAt: '01/12/2026, 10:20', stage: 'manager', autoDecide: 'approved' },
      })
      nav('/requests/ML-0101', { replace: true })
      return
    }
    if (!from || !to || !cover || over || backward || days === 0) return
    const id = 'LV-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'leave', title: `${kindLabel(kind)} · ${days} day${days === 1 ? '' : 's'}`, sub: `${short(from)} – ${short(to)} · waiting for ${m.name}`,
      status: 'waiting', waitingOn: m.name, to: `/requests/${id}`,
      rejectReason: md ? 'The board meets on 27/01. Please move it to the week after.' : pay ? 'Year-end close requires your attention on 29–31/12 for the December remittances and the audit pack. Could you take 04/01 – 07/01 instead?' : rec ? 'Khadija Umar starts on 04/01 and you are running her onboarding. Please select dates after 15/01/2027.' : hr ? 'The year-end audit runs from 18/01 to 22/01. Please select dates in February.' : s.persona === 'kunle' ? 'Year-end is the busiest week for the sales team. Can you take 05/01 – 09/01 instead?' : 'Year-end close needs the full team on 28–31/12. Could you take 04/01 – 13/01 instead?',
      data: { kind, from, to, days, cover, phone, sentAt: md ? '22/12/2026, 10:30' : pay ? "21/12/2026, 10:05" : `${fmtDate(TODAY)}, 10:05`, autoDecide: md ? account?.mdOut?.leave ?? 'approved' : pay ? account?.payOut?.chidi ?? 'approved' : rec ? account?.recOut?.leave ?? 'approved' : hr ? account?.md ?? 'approved' : outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }

  const kindOpts = LEAVE_KINDS.map((k) => ({
    ...k,
    sub: k.value === 'annual' ? `${L.annualFree} days left` : k.value === 'sick' ? `${L.sickFree} days left · a doctor’s note after 2 days` : k.value === 'casual' ? `${L.casualFree} days left`
      : k.value === 'maternity' ? '16 weeks on full pay' : k.value === 'exam' ? '5 days · with your timetable' : 'Up to 5 days · HR decides',
  }))

  const fields = (
    <>
      <div className="form-grid">
        <Select className="full" label="Leave type" required value={kind} onChange={setKind} options={kindOpts} title="Leave type"
          display={y27 ? `Annual leave 2027 · ${free} days` : free !== undefined ? `${kindLabel(kind)} · ${free} days left` : undefined}
          help={free !== undefined ? undefined : kindOpts.find((k) => k.value === kind)?.sub} />
      </div>
      {mat ? (
        <>
          <div className="form-grid pair">
            <DateField label="Start date" required value={from} onChange={setFrom} min={TODAY} error={tried && !from ? 'Select the first day.' : undefined} title="Start date" />
            <DateField label="Expected date of delivery" required value={edd} onChange={setEdd} min={TODAY} error={tried && !edd ? 'Select the expected date.' : undefined} title="Expected date of delivery" />
          </div>
          <Details variant="stacked-boxed" rows={[
            ['Ends', <span className="num">{matEnd ? `${fmtDate(matEnd.end)} · back at work ${matEnd.back.toLocaleDateString('en-GB', { weekday: 'short' })} ${fmtDate(matEnd.back)}` : 'Select a start date'}</span>],
            ['Pay', 'Full pay for 16 weeks'],
            ['Annual leave', 'Not used · your days stay as they are'],
          ]} />
          <Upload label="Medical certificate" required file={cert} onFile={setCert} hint="Only HR can open it" />
          {tried && !cert && <span className="small ce">Add your medical certificate.</span>}
        </>
      ) : (<>
      <div className="form-grid pair">
        <DateField counting label="From" required value={from} onChange={setFrom} min={TODAY} error={err.from} title="Choose your dates" />
        <DateField counting label="To" required value={to} onChange={setTo} min={a ?? TODAY} error={err.to} title="Choose your dates" />
      </div>
      {over && free !== undefined && (
        <Alert tone="error" title={`That is ${days} working days`}>
          You have {free} days of {kindLabel(kind).toLowerCase()} left. {lastOk ? `Select an end date on or before ${fmtDate(lastOk)}, or ask` : 'Ask'} HR about unpaid leave for the extra days.
        </Alert>
      )}
      {days > 0 && !over && (
        <div className="leave-sum">
          <div className="row gsm" style={{ alignItems: 'baseline' }}><span className="kv-md">{days}</span><span className="label num">working day{days === 1 ? '' : 's'}<span className="only-desktop">{free !== undefined && ` · balance ${free} → ${free - days}`}</span></span></div>
          {free !== undefined && <span className="body num only-mobile">{y27 && rec ? '2027' : kindLabel(kind).split(' ')[0]} balance: {free} → {free - days} days</span>}
          <span className="small c2 num">
            {hols.length > 0 && `${hols.map((h) => fmtDate(h.date).slice(0, 5)).join(' and ')} ${hols.length > 1 ? 'are public holidays, so they are not' : 'is a public holiday, so it is not'} counted. `}
            {back && `Back at work ${back.toLocaleDateString('en-GB', { weekday: 'short' })} ${fmtDate(back)}.`}
          </span>
        </div>
      )}
      <div className="form-grid one">
        <Select label="Who covers your work?" required value={cover} onChange={setCover} options={coverOpts} title="Who covers your work?" error={err.cover}
          help={cover ? 'They will be notified if your leave is approved' : undefined} />
        <Field label="Phone while you are away" value={phone} onChange={setPhone} inputMode="tel" />
      </div>
      </>)}
    </>
  )
  // D8 · 02: a head of department's own leave goes to the MD, and their team's approvals need an acting officer.
  const hrNote = hr && (
    <>
      <p className="small c2">You are the HR manager, so this goes to {m.name} ({m.title}), not to you. Hauwa Sani (HR officer) records it once he approves.</p>
      {s.plan === 'full' && (
        <Alert tone="warning" action={<Btn v="secondary" size="sm" onClick={() => nav('/hr/delegate')}>Choose an acting officer</Btn>}>
          Approvals waiting for HR will wait while you are away. Hand them over to an acting officer{from && to ? ` for ${short(from)} – ${short(to)}` : ''}.
        </Alert>
      )}
    </>
  )
  // R15 · 08: the recruiter's own leave goes to Funke Adeyemi, and her booked interviews need someone else.
  const recNote = rec && (
    <>
      <p className="small c2">Your manager is {m.name} ({m.title}), so it goes to her. Hauwa Sani (HR officer) records it once she approves.</p>
      {s.plan !== 'essentials' && (
        <Alert tone="warning" action={<Btn v="secondary" size="sm" onClick={() => nav('/rec/interviews')}>Choose an acting officer</Btn>}>
          Interviews booked for {from && to ? `${short(from)} – ${short(to)}` : 'those days'} need someone else. Choose who runs them.
        </Alert>
      )}
    </>
  )
  // F13 · 18: the payroll officer's own leave goes to Chidi Nwosu, never to himself.
  const payNote = pay && (
    <Details variant="stacked-boxed" rows={[['Goes to', `${m.name} · your manager`], ['Pay run', <span className="num">December is paid on 24/12, before you go</span>]]} />
  )
  // M30 · 04: the MD's own leave goes to Olumide Bankole, the other super admin.
  const mdNote = md && <Alert tone="info" icon={<InfoIcon />}>You are the MD, so this goes to Olumide Bankole (Executive Director), the other super admin, not to you. HR records it once he approves.</Alert>
  const hodNote = mdNote || payNote || recNote || hrNote || hod && (
    <>
      <p className="small c2">You head {person.dept}, so this goes to {m.name} ({m.title}), not to you. HR is notified once he approves.</p>
      {s.plan === 'full' && (
        <Alert tone="warning" action={<Btn v="secondary" size="sm" onClick={() => nav('/hod/delegate')}>Choose an acting officer</Btn>}>
          Approvals for your team will wait while you are away. Hand them over to an acting officer{from && to ? ` for ${short(from)} – ${short(to)}` : ''}.
        </Alert>
      )}
    </>
  )
  const matNote = mat && !hodNote ? <p className="small c2">It goes to {m.name} ({m.title}). Then Funke Adeyemi in HR records it and notifies payroll.</p> : undefined
  return { fields, send, blocked: !mat && (over || backward), m, hodNote: hodNote || matNote }
}

/** Phone: its own screen (E3 · 02). Computer: the form sits on the Leave page (E3 · 06). */
export function RequestLeave() {
  const mobile = useIsMobile()
  const loc = useLocation()
  if (!mobile) return <Navigate to="/leave" replace state={loc.state} />
  return <RequestLeavePhone />
}
function RequestLeavePhone() {
  const f = useLeaveForm()
  return (
    <Page title="Request leave" back="/leave" backLabel="Leave" width="form" bar={<Btn block onClick={f.send} disabled={f.blocked}>Send request</Btn>}>
      {f.fields}
      {f.hodNote || <Alert tone="info" icon={<InfoIcon />}>Goes to {f.m.name} ({f.m.title}) to approve. HR is notified once {f.m.first} does.</Alert>}
    </Page>
  )
}
function RequestLeaveCard() {
  const f = useLeaveForm()
  return (
    <section className="card pad-xl stack glg leave-form" aria-labelledby="rl-h">
      <h2 className="h3" id="rl-h">Request leave</h2>
      {f.fields}
      {f.hodNote || <p className="small c2">Goes to {f.m.name} ({f.m.title}). HR is notified once {f.m.first} approves.</p>}
      <Btn block onClick={f.send} disabled={f.blocked}>Send request</Btn>
    </section>
  )
}

export function LeaveStatus({ r }: { r: Req }) {
  const mobile = useIsMobile()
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
  if ((r.persona === 'funke' || r.persona === 'tolulope' || r.persona === 'ibrahim') && r.status !== 'cancelled') return <HrOwnLeave r={r} cancel={cancel} />
  if (d.kind === 'maternity' && r.status !== 'cancelled') return <MaternityStatus r={r} />
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Leave not approved">{m.name} did not approve {short(String(d.from))} – {short(String(d.to))}. Your {free} days are untouched.</ResultHead>
        <Details variant="stacked-boxed" rows={[[`${m.first}’s reason`, r.rejectReason], ['Days requested', <span className="num">{String(d.days)} working days</span>], ['Annual leave left', <span className="num">{free} days</span>]]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/leave/new', { state: { kind: d.kind } })}>Change dates and resubmit</Btn>
          <Btn block v="secondary" to="/leave">Back to Leave</Btn>
        </div>
      </Page>
    )
  }
  if (r.status === 'approved') {
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Leave approved">{m.name} approved your leave. We wish you a pleasant leave.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Leave', `${kindLabel(String(d.kind))} · ${dayCount(d.days, 'working day')}`], [d.from === d.to ? 'Date' : 'Dates', <span className="num">{d.from === d.to ? String(d.to) : `${d.from} – ${d.to}`}</span>],
          ['Covering', String(d.cover)], ['Phone while away', <span className="num">{String(d.phone)}</span>],
        ]} />
        {d.kind === 'annual' && <Alert tone="success">Your leave allowance of ₦186,000 (10% of your annual basic) comes with your December pay.</Alert>}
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
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[['Covering', String(d.cover)], ['Phone while away', <span className="num">{String(d.phone)}</span>]]} />
      <div className="stack gsm">
        <Btn block to="/leave">Back to Leave</Btn>
        <Btn block v="secondary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}

/** H17 · 07 – 09: the HR manager's own leave goes to the MD, and Hauwa Sani (HR officer) records it. */
function HrOwnLeave({ r, cancel }: { r: Req; cancel: () => void }) {
  const mobile = useIsMobile()
  const nav = useNavigate()
  const d = r.data ?? {}
  const y27 = String(d.from).endsWith('2027') && d.kind === 'annual'
  const days = Number(d.days)
  const bal = y27 ? `${20 - days} days` : undefined
  const rec = r.persona === 'tolulope'
  const O = r.persona === 'ibrahim'
    ? { name: 'Chidi Nwosu', role: 'finance manager', title: 'Finance manager', rec: 'Tolulope Ade', her: 'Chidi’s', at: String(d.decidedAt ?? '21/12/2026, 17:45'), recAt: '21/12/2026, 18:00', cover: String(d.minute ?? 'Ifeoma covers the bank confirmations.') }
    : rec
    ? { name: 'Funke Adeyemi', role: 'HR manager', title: 'HR manager', rec: 'Hauwa Sani', her: 'Her', at: '10/12/2026, 08:30', recAt: '10/12/2026, 08:45', cover: 'Hauwa runs your interviews while you are away.' }
    : { name: 'Adebayo Okafor', role: 'MD', title: 'Managing Director', rec: 'Hauwa Sani', her: 'His', at: '08/12/2026, 09:00', recAt: '08/12/2026, 09:20', cover: 'Tolulope covers your approvals while you are away.' }
  if (r.status === 'approved') {
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Your leave is approved">{O.name} approved it and {O.rec} (HR officer) recorded it. {O.cover}</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Leave', <span className="num">{kindLabel(String(d.kind))} · {short(String(d.from))} – {String(d.to)} · {days} working days</span>],
          ['Approved by', <span className="num">{O.name} ({O.role}) · {O.at}</span>],
          ['Recorded by', <span className="num">{O.rec} (HR officer) · {O.recAt}</span>],
          ...(bal ? [['2027 balance', <span className="num">{bal}</span>] as [string, ReactNode]] : []),
        ]} />
        <Btn block to="/leave">Back to Leave</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Your leave was not approved">{O.name} gave a reason. Your balance has not changed.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          [`${O.her} reason`, r.rejectReason],
          ['Decided by', <span className="num">{O.name} ({O.role}) · {O.at}</span>],
          ...(y27 ? [['2027 balance', <span className="num">20 days</span>] as [string, ReactNode]] : []),
        ]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/leave/new', { state: { kind: d.kind } })}>Request different dates</Btn>
          <Btn block v="secondary" to="/leave">Back to Leave</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="warning">Waiting for {O.name}</Badge>
        <h1 className="h2">{kindLabel(String(d.kind))} · {days} working days</h1>
        <p className="body c2 num">{String(d.from)} – {String(d.to)}</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: String(d.sentAt ?? 'Today'), state: 'done' },
        { title: `${O.name} approves`, sub: `${O.title} · usually within a day`, state: 'now' },
        { title: 'HR records it', sub: O.rec, state: 'todo' },
        { title: 'Approved', sub: bal ? `Your 2027 balance drops to ${bal}` : undefined, state: 'todo' },
      ]} />
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[['Covering', String(d.cover)], ['Phone while away', <span className="num">{String(d.phone)}</span>]]} />
      <div className="stack gsm">
        <Btn block to="/leave">Back to Leave</Btn>
        <Btn block v="secondary" onClick={cancel}>Cancel request</Btn>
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
  const c = contractOf(s.flags, s.persona)
  // Leave builds up each month: from January, or from the month someone joined in 2026.
  const joined = c?.start.endsWith('2026') ? Number(c.start.slice(3, 5)) : 1
  const rate = joined > 1 ? 20 / 12 : L.annualTotal / 12, months = 12 - joined
  const left = L.annualLeft - booked
  const lost = Math.max(0, left - 5)
  return (
    <Page title="Annual leave" back="/leave" backLabel="Leave" width="narrow" dTitle="Annual leave balance">
      <div className="stack gsm">
        <h2 className="label c2">2026</h2>
        <Details variant="stacked-boxed" rows={[
          ['Your annual leave', <span className="num">{L.annualTotal} days · {c?.grade.split(' · ')[0]}</span>],
          ['Carried from 2025', <span className="num">0 days</span>],
          ['Earned so far', <span className="num">{(rate * months).toFixed(1)} days · {rate.toFixed(2)} a month. You can book all {L.annualTotal} now.</span>],
          ['Taken', <span className="num">{taken} days</span>],
          ['Booked', booked ? <span className="num">{booked} days</span> : 'None'],
          ['Left', <span className="num">{left} days</span>, 'total'],
        ]} />
      </div>
      <div className="stack gsm">
        <h2 className="label c2">Into 2027</h2>
        <Details variant="stacked-boxed" rows={[
          ['You can carry', <span className="num">Up to 5 days · use them by 31/03/2027</span>],
          ['Lost on 31/12/2026', <span className="num">{lost} days{lost ? ', unless you book them' : ''}</span>],
        ]} />
        {lost > 0 && <Alert tone="warning">Book {lost} days before 31/12/2026 or they will be forfeited.</Alert>}
      </div>
      <div className="stack gsm">
        <h2 className="label c2">Leave allowance</h2>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">{leaveAllowance(c)} · 10% of your annual basic</span>], ['Paid', 'With your December 2026 pay']]} />
      </div>
      <Btn block to="/leave/new">Request leave</Btn>
    </Page>
  )
}

/** E3 · 18 maternity request sent, E3 · 19 recorded by HR (Figma 17/12, shown for Aisha Lawal). */
function MaternityStatus({ r }: { r: Req }) {
  const m = useManager()
  const d = r.data ?? {}
  const leave = <span className="num">Maternity · {String(d.from)} – {String(d.to)} · 16 weeks</span>
  if (r.status === 'approved') {
    const hr = d.hr as { at?: string } | undefined
    return (
      <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Your maternity leave is recorded"><span className="num">Payroll keeps you on full pay from {String(d.from)} to {String(d.to)}. Your annual leave days stay as they are.</span></ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Leave', leave],
          ['Approved by', <span className="num">{m.name} ({m.title}) · 03/12/2026</span>],
          [`${m.first}’s minute`, String(d.minute ?? 'Congratulations, Aisha. Musa Bello will manage your Kano accounts while you are away.')],
          ['Recorded by', <span className="num">Funke Adeyemi (HR) · {hr?.at ?? '07/12/2026, 09:25'}</span>],
          ['Back at work', <span className="num">{String(d.back ?? 'Mon 26/04/2027')}</span>],
        ]} />
        <Btn block to="/leave">Back to Leave</Btn>
      </Page>
    )
  }
  const hrNow = !!d.managerApproved
  return (
    <Page title="Leave request" back="/leave" backLabel="Leave" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title={hrNow ? `Approved by ${m.name}` : `Sent to ${m.name}`}>{hrNow ? 'Funke Adeyemi in HR records it and notifies payroll. You will be notified.' : `${m.first} approves it, then Funke Adeyemi in HR records it and notifies payroll. You will be notified.`}</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Leave', leave],
        ['Sent', <span className="num">{String(d.sentAt ?? '01/12/2026, 10:20')}</span>],
        ['Next', hrNow ? 'Funke Adeyemi (HR) records it' : `${m.name} (${m.title}), then HR`],
      ]} />
      <Btn block to="/leave">Back to Leave</Btn>
    </Page>
  )
}
