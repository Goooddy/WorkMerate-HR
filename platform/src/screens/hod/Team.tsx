// Head of department · My team (Figma "Role · Head of department · 3"): team list (D1 · 05 / D1 · 10), a team member
// (D1 · 79), team leave (D1 · 06, D1 · 82), attendance (D1 · 07), Kunle's improvement plan (D5 · 18 – 20),
// Peace's probation review (D5 · 03, 06, 13, 14) and Tunde's clearance (D7 · 03 – 05).
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  MagnifyingGlassIcon, DownloadSimpleIcon, CalendarBlankIcon, ClockIcon, StarIcon, BriefcaseIcon, UsersThreeIcon, CheckCircleIcon,
  ArrowUUpLeftIcon, ListIcon, CalendarCheckIcon, FingerprintIcon, UserMinusIcon, WarningIcon, HourglassMediumIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Details, Empty, Field, FilterChip, Kpi, RadioCards, Row, Sheet, Skeleton, Tabs, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import {
  CLEARANCE, KUNLE_PLAN, MEMBER_DETAIL, PROBATION_CRITERIA, STATUS_TONE,
} from '../../data/hod'
import { HOD_TEAM } from '../../data/hodOps'
import type { TeamMember } from '../../data/hodRoster'
import { ResultHead } from '../common'
import { PersonHead, Scale } from './parts'
import { useHod } from './state'
import { useTeam } from './useTeam'
import { TableFoot, usePages } from '../../components/pages'
import { download } from '../../docs'

const count = (n: number) => <span className="count-pill num">{n}</span>

/* ---------------- Team list ---------------- */
export function TeamPage() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q, setQ] = useState('')
  const [branch, setBranch] = useState('all')
  const [status, setStatus] = useState('all')
  const D = HOD_TEAM[h.me], ngozi = h.me === 'ngozi'
  const up = useTeamLeave().rows, wait = up.filter((r) => r.when === 'waiting').length
  const confirmed = ngozi && h.stateOf('probation') === 'approved'
  const full = useTeam()?.fullTeam(h.me) ?? (D.team as TeamMember[])
  const team = full.map((m) => (m.id === 'peace' && confirmed ? { ...m, status: 'Active' as const } : m))
  const rows = team
    .filter((m) => !q.trim() || `${m.name} ${m.title} ${m.staffId ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((m) => branch === 'all' || m.branch === branch)
    .filter((m) => status === 'all' || (status === 'Leaving' ? m.status.startsWith('Leaving') : m.status === status))
  const pg = usePages(rows, 12, `${q}|${branch}|${status}`)
  const foot = rows.length > 12 && <TableFoot left={`Showing ${pg.range} of ${rows.length}`} {...pg.foot} />
  const intro = `${D.dept} · ${D.staff.all} staff · ${D.order}. Pay and bank details are not shown to heads of department.`
  const filters = (
    <div className="filter-bar">
      <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder={mobile ? 'Search your team' : 'Search by name or staff ID'} aria-label="Search your team" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <FilterChip label="Branch" value={branch} onChange={setBranch} options={[{ value: 'all', label: 'All branches', sub: `${D.staff.all} staff` }, ...(['Lagos HQ', 'Kano'] as const).map((b) => ({ value: b, label: b, sub: D.staff[b] ? `${D.staff[b]} staff` : undefined }))]} />
      <FilterChip label="Status" value={status} onChange={setStatus} options={[
        { value: 'all', label: 'All', sub: `${D.staff.all} people` }, { value: 'Active', label: 'Active', sub: `${D.active + (confirmed ? 1 : 0)} people` },
        ...(confirmed || !ngozi ? [] : [{ value: 'On probation', label: 'On probation', sub: '1 person' }]),
        { value: 'On leave today', label: 'On leave today', sub: D.onLeave === 1 ? '1 person' : `${D.onLeave} people` }, ...(ngozi ? [{ value: 'Leaving', label: 'Leaving', sub: '1 person' }] : [])]} />
    </div>
  )
  const empty = <div className="card"><Empty icon={<UsersThreeIcon />} title="No one matches">Try another name or clear the filters.</Empty></div>
  if (mobile) {
    return (
      <Page title="Team" tab noHeading>
        {filters}
        <p className="small c2">{intro}</p>
        {loading ? <Skeleton lines={6} /> : rows.length === 0 ? empty : (
          <div className="list">{pg.shown.map((m) => <Row key={m.id} lead={<Avatar initials={m.initials} size="sm" />} leadPlain title={m.name} sub={`${m.title} · ${m.branch}`} end={<Badge tone={STATUS_TONE[m.status]}>{m.status}</Badge>} to={`/hod/team/${m.id}`} />)}{foot}</div>
        )}
        <section className="stack gsm">
          <h2 className="label c2">More for your team</h2>
          <div className="list">
            <Row lead={<CalendarBlankIcon />} title="Team Leave" sub={`${up.length} upcoming · ${wait} awaiting your action`} to="/hod/team-leave" />
            <Row lead={<ClockIcon />} title="Attendance" sub={ngozi ? '2 late and 3 not in yet today' : '1 late today'} to="/hod/attendance" />
            <Row lead={<BriefcaseIcon />} title="Hiring" sub={ngozi ? '4 requisitions · 1 with HR, 1 with the MD' : '1 requisition · posted'} to="/hod/hiring" />
            <Row lead={<StarIcon />} title="Performance" sub="2026 appraisals, transfers and acting appointments" to="/hod/performance" />
          </div>
        </section>
      </Page>
    )
  }
  return (
    <Page title="Your team" sub={intro} actions={<Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('team-list', h.me, 'Pay and bank details are left out.')}>Export</Btn>}>
      {filters}
      {loading ? <Skeleton lines={6} kind="table" /> : rows.length === 0 ? empty : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '32%' }} /><col style={{ width: '16%' }} /><col style={{ width: '16%' }} /><col style={{ width: '14%' }} /><col /></colgroup>
            <thead><tr><th>Name</th><th>Branch</th><th>Joined</th><th>Leave left</th><th>Status</th></tr></thead>
            <tbody>
              {pg.shown.map((m) => (
                <tr key={m.id} className="click" tabIndex={0} onClick={() => nav(`/hod/team/${m.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') nav(`/hod/team/${m.id}`) }}>
                  <td><div className="row gsm"><Avatar initials={m.initials} size="sm" /><div className="stack" style={{ minWidth: 0 }}><span className="label ellipsis">{m.name}</span><span className="small c2">{m.title}</span></div></div></td>
                  <td>{m.branch}</td>
                  <td className="num">{m.joined}</td>
                  <td className="num">{m.left}</td>
                  <td><Badge tone={STATUS_TONE[m.status]}>{m.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
          {foot}
        </div>
      )}
    </Page>
  )
}

/* ---------------- A person on your team (D1 · 79) ---------------- */
export function MemberPage() {
  const { id = '' } = useParams()
  const h = useHod()
  const all = useTeam()
  const m: TeamMember | undefined = HOD_TEAM[h.me].team.find((x) => x.id === id) ?? all?.fullTeam(h.me).find((x) => x.id === id)
  if (!m && !all) return <Page title="" back="/hod/team" backLabel="Team"><Skeleton lines={4} /></Page>
  if (!m) return <Navigate to="/hod/team" replace />
  const d = MEMBER_DETAIL[id] ?? {
    manager: h.me === 'bala' ? 'Bala Usman, Head of Operations' : m.title === 'Sales supervisor' ? 'Ngozi Eze, Head of Sales' : m.branch === 'Kano' ? 'Ngozi Eze, Head of Sales' : 'Bisi Alade, Sales supervisor',
    grade: h.me === 'bala' ? ({ halima: 'Grade 5 · Step 2', fatima: 'Grade 5 · Step 1', zainab: 'Grade 5 · Step 1', musa: 'Grade 4 · Step 4' } as Record<string, string>)[id] ?? (m.title === 'Driver' ? 'Grade 3' : 'Grade 4') : m.title === 'Sales supervisor' ? 'Grade 8' : 'Grade 5',
    email: `${m.name.toLowerCase().replace(' ', '.')}@mcgeorgeconsulting.com`,
    phone: '+234 80' + (3 + m.initials.charCodeAt(0) % 5) + ' 412 ' + String(1000 + m.joined.split('/').reduce((a, b) => a + Number(b), 0)).slice(-4),
    leave: `${m.left} of annual leave left`,
    time: 'On time 19 of 20 days',
    expenses: 'None waiting',
    appraisal: m.status === 'On probation' ? 'Probation review due 18/12' : 'Self-review sent · your review due 18/12',
  }
  const confirmed = id === 'peace' && h.stateOf('probation') === 'approved'
  const status = confirmed ? 'Active' : m.status
  return (
    <Page title={m.name} back="/hod/team" backLabel="Team" width="narrow" noHeading>
      <div className="stack gsm">
        <div className="row gsm wrap-row"><h1 className="h2">{m.name}</h1><Badge tone={STATUS_TONE[status]}>{status}</Badge></div>
        <p className="body c2 num">{m.title} · {m.branch} · joined {m.joined}</p>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Work details</h2>
        <Details variant="boxed" rows={[['Line manager', d.manager], ['Grade', d.grade], ['Work email', <span className="ellipsis">{d.email}</span>], ['Work phone', <span className="num">{d.phone}</span>]]} />
      </section>
      <section className="stack gsm">
        <h2 className="label c2">This year</h2>
        <Details variant="boxed" rows={[['Leave', <span className="num">{d.leave}</span>], ['Attendance', <span className="num">{d.time}</span>], ['Expense claims', <span className="num">{d.expenses}</span>], ['Appraisal', <span className="num">{d.appraisal}</span>]]} />
      </section>
      {(d.plan || id === 'peace' || id === 'tunde' || id === 'kunle') && (
        <div className="list">
          {d.plan && <Row lead={<StarIcon />} title="Improvement plan" sub="04/01/2027 – 31/03/2027 · from his 2026 appraisal" to="/hod/plan" />}
          {id === 'kunle' && !h.decided['ex-kunle'] && <Row lead={<HourglassMediumIcon />} title="Expense claim awaiting your action" sub="₦120,000.00 · hotel in Abuja" to="/hod/approvals/ex-kunle" />}
          {id === 'peace' && !confirmed && <Row lead={<StarIcon />} title="Probation review" sub="Probation ends 18/12/2026" to={h.stateOf('probation') === 'none' ? '/hod/probation' : '/hod/probation/outcome'} />}
          {id === 'tunde' && <Row lead={<UserMinusIcon />} title="Leaving · clearance" sub="Last working day 31/12/2026" to="/hod/leaving" />}
        </div>
      )}
      <Alert tone="info">Pay, bank and medical details are not shown to heads of department. HR can see them.</Alert>
    </Page>
  )
}

/* ---------------- Team leave (D1 · 06) and calendar (D1 · 82) ---------------- */
function useTeamLeave() {
  const h = useHod()
  const D = HOD_TEAM[h.me]
  const of = (to?: string) => (to ? h.decided[to.split('/').pop()!] : undefined)
  const rows = D.leave
    .filter((r) => of(r.to)?.status !== 'rejected')
    .map((r) => (of(r.to)?.status === 'approved' ? { ...r, status: 'Approved', tone: 'success', when: 'upcoming', to: undefined } : r))
  return { rows, of, D, waiting: !h.decided[D.waitLeave] }
}
const LeaveAlert = ({ text }: { text: string }) => <Alert tone="warning"><span className="num">{text}</span></Alert>

export function TeamLeave() {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const { rows, waiting, D } = useTeamLeave()
  const [tab, setTab] = useState<'upcoming' | 'waiting' | 'taken'>('upcoming')
  const [period, setPeriod] = useState('all')
  const upcoming = rows
  const wait = rows.filter((r) => r.when === 'waiting')
  let list: typeof rows = tab === 'upcoming' ? upcoming : tab === 'waiting' ? wait : D.taken
  if (tab !== 'taken' && period === 'month') list = list.filter((r) => r.dates.includes('/12'))
  const head = (
    <div className="row gsm wrap-row">
      <FilterChip label="All upcoming" value={period} onChange={setPeriod} options={[{ value: 'all', label: 'All upcoming' }, { value: 'month', label: 'This month' }]} />
      <Btn v="secondary" size="sm" icon={<CalendarCheckIcon />} onClick={() => nav('/hod/team-leave/calendar')}>Calendar view</Btn>
    </div>
  )
  const tabs = (
    <Tabs value={tab} onChange={setTab} tabs={[
      { value: 'upcoming', label: <span className="row gsm">Upcoming{count(upcoming.length)}</span> },
      { value: 'waiting', label: <span className="row gsm">{mobile ? 'Waiting' : 'Awaiting your action'}{count(wait.length)}</span> },
      { value: 'taken', label: mobile ? 'Taken' : 'Taken this year' },
    ]} />
  )
  const go = (to?: string) => { if (to) nav(to) }
  const empty = <div className="card"><Empty icon={<CalendarBlankIcon />} title={tab === 'waiting' ? 'No items awaiting your action' : 'No leave to show'}>{tab === 'waiting' ? 'New leave requests show here and in Approvals.' : 'Try All upcoming.'}</Empty></div>
  return (
    <Page title="Team leave" back={mobile ? '/hod/team' : undefined} backLabel="Team" sub="Team leave dates. Approve requests from Approvals.">
      {head}
      {waiting && <LeaveAlert text={D.leaveAlert} />}
      {tabs}
      {loading ? <Skeleton lines={5} kind={mobile ? 'list' : 'table'} /> : list.length === 0 ? empty : mobile ? (
        <div className="list">
          {list.map((r) => <Row key={r.who + r.dates} title={r.who} sub={<span className="num">{r.kind} · {r.dates} · {r.daysLong} · {r.branch}</span>} end={r.status !== 'Taken' ? <Badge tone={r.tone}>{r.status}</Badge> : undefined} onClick={r.to ? () => go(r.to) : undefined} />)}
        </div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '30%' }} /><col style={{ width: '17%' }} /><col style={{ width: '22%' }} /><col style={{ width: '11%' }} /><col /></colgroup>
            <thead><tr><th>Name</th><th>Leave</th><th>Dates</th><th>Days</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.who + r.dates} className={r.to ? 'click' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => go(r.to)} onKeyDown={(e) => { if (e.key === 'Enter') go(r.to) }}>
                  <td><div className="row gsm"><Avatar initials={r.who.split(' ').map((x) => x[0]).join('')} size="sm" /><div className="stack" style={{ minWidth: 0 }}><span className="label">{r.who}</span><span className="small c2">{r.role}</span></div></div></td>
                  <td>{r.kind}</td>
                  <td className="num">{r.dates}</td>
                  <td className="num">{r.days}</td>
                  <td>{r.status === 'Taken' ? <Badge>Taken</Badge> : <Badge tone={r.tone}>{r.status}</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  )
}

export function TeamLeaveCalendar() {
  const nav = useNavigate()
  const { waiting, of, D } = useTeamLeave()
  const [month, setMonth] = useState('dec')
  const items = D.calendar
    .filter((c) => of(c.to)?.status !== 'rejected')
    .map((c) => (of(c.to)?.status === 'approved' ? { ...c, status: 'Approved', tone: 'success', to: undefined } : c))
    .filter((c) => month === 'all' || (month === 'dec' ? !c.when.includes('2027') : c.when.includes('2027')))
  return (
    <Page title="Team leave · calendar" back="/hod/team-leave" backLabel="Team leave" sub="Daily team leave, with public holidays. Approve requests from Approvals.">
      <div className="row gsm wrap-row">
        <FilterChip label="December 2026" value={month} onChange={setMonth} options={[{ value: 'dec', label: 'December 2026' }, { value: 'jan', label: 'January 2027' }, { value: 'all', label: 'December and January' }]} />
        <Btn v="secondary" size="sm" icon={<ListIcon />} onClick={() => nav('/hod/team-leave')}>List view</Btn>
      </div>
      {waiting && <LeaveAlert text={D.leaveAlert} />}
      <div className="list">
        {items.map((c) => <Row key={c.when} lead={<CalendarBlankIcon />} title={<span className="num">{c.when}</span>} sub={c.what} end={<Badge tone={c.tone}>{c.status}</Badge>} onClick={c.to ? () => nav(c.to!) : undefined} />)}
      </div>
      <Alert tone="info">If a public holiday is announced at short notice, HR adds it and it shows here immediately.</Alert>
    </Page>
  )
}

/* ---------------- Attendance (D1 · 07) ---------------- */
export function Attendance() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [tab, setTab] = useState<'look' | 'all' | 'ot'>('look')
  const [mark, setMark] = useState<string>()
  const D = HOD_TEAM[h.me], ngozi = h.me === 'ngozi'
  const dec = h.decided[ngozi ? 'ot-yusuf' : 'ot-halima']
  const ot = D.ot.map((o) => (dec ? { ...o, status: dec.status === 'approved' ? 'Approved' : 'Rejected', tone: dec.status === 'approved' ? 'success' : 'error', what: o.what.split(' · ')[0], to: undefined } : o))
  const recorded = h.get<string[]>('recorded') ?? []
  const att = D.late.map((a) => (recorded.includes(a.who) ? { ...a, time: '09:30', what: 'Recorded by you · phone had no data', status: 'Recorded by manager', tone: 'info', kind: 'manual' } : a))
  const more = useTeam(), named = [...att, ...D.onTime]
  const every = [...named, ...(more?.restToday(h.me, named.map((x) => x.who)) ?? [])]
  const rows = tab === 'look' ? att : tab === 'all' ? every : ot
  const pg = usePages<(typeof rows)[number]>(rows, 12, tab), list = pg.shown
  const foot = rows.length > 12 && <TableFoot left={`Showing ${pg.range} of ${rows.length}`} {...pg.foot} />
  const jobOf = (who: string) => (more?.fullTeam(h.me) ?? D.team).find((m) => m.name === who)?.title
  const open = (r: (typeof list)[number]) => {
    if ('to' in r && r.to) nav(r.to)
    else if (r.kind === 'missing') setMark(r.who)
  }
  const label = (r: (typeof list)[number]) => (mobile && r.status === 'Recorded by manager' ? 'By manager' : r.status)
  return (
    <Page title="Attendance" dTitle="Team attendance today" heading="Team attendance today" back={mobile ? '/hod/team' : undefined} backLabel="Team" sub="Friday 04/12/2026 · shift 08:00 – 17:00 · grace 15 minutes">
      {loading ? <Skeleton lines={5} kpis={4} kind={mobile ? 'list' : 'table'} /> : (
        <>
          <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>
            <Kpi label="Clocked in" value={<span className="num">{D.att.in + recorded.length}</span>} meta={`of ${D.att.expected} expected`} icon={<FingerprintIcon />} />
            <Kpi label="Late" value={<span className="num">{ngozi ? 2 : 1}</span>} meta={D.att.late} icon={<ClockIcon />} />
            <Kpi label="Not in yet" value={<span className="num">{ngozi ? 3 - recorded.length : 0}</span>} meta="No leave booked" icon={<WarningIcon />} />
            <Kpi label="On leave or sick" value={<span className="num">{D.att.off[0]}</span>} meta={D.att.off[1]} icon={<CalendarBlankIcon />} />
          </div>
          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'look', label: <span className="row gsm">Needs a look{count(att.length)}</span> },
            { value: 'all', label: mobile ? 'All' : 'Everyone' },
            { value: 'ot', label: <span className="row gsm">{mobile ? 'Overtime' : 'Overtime claims'}{count(dec ? 0 : 1)}</span> },
          ]} />
          {mobile ? (
            <div className="list">
              {list.map((r) => <Row key={r.who} title={r.who} sub={<span className="num">{r.kind === 'missing' ? `${r.branch} · ${r.what.toLowerCase()}` : r.kind === 'manual' ? `${r.branch} · ${r.time} · ${r.what.replace('Recorded by you · phone', 'recorded by you, his phone')}` : `${r.branch} · clocked in ${r.time} · ${r.what.charAt(0).toLowerCase() + r.what.slice(1)}`}</span>}
                end={<Badge tone={r.tone}>{label(r)}</Badge>} onClick={('to' in r && r.to) || r.kind === 'missing' ? () => open(r) : undefined} />)}
              {foot}
            </div>
          ) : (
            <div className="table-card">
              <table className="table">
                <colgroup><col style={{ width: '26%' }} /><col style={{ width: '13%' }} /><col style={{ width: '12%' }} /><col style={{ width: '29%' }} /><col /></colgroup>
                <thead><tr><th>Name</th><th>Branch</th><th>Clock-in</th><th>Details</th><th>Status</th></tr></thead>
                <tbody>
                  {list.map((r) => {
                    const click = ('to' in r && r.to) || r.kind === 'missing'
                    return (
                      <tr key={r.who} className={click ? 'click' : undefined} tabIndex={click ? 0 : undefined} onClick={() => click && open(r)} onKeyDown={(e) => { if (e.key === 'Enter' && click) open(r) }}>
                        <td><div className="row gsm"><Avatar initials={r.initials} size="sm" /><div className="stack" style={{ minWidth: 0 }}><span className="label">{r.who}</span><span className="small c2">{jobOf(r.who) ?? 'Sales officer'}</span></div></div></td>
                        <td>{r.branch}</td>
                        <td className="num">{r.time}</td>
                        <td>{r.what}</td>
                        <td><Badge tone={r.tone}>{r.status}</Badge></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {foot}
            </div>
          )}
        </>
      )}
      {mark && (
        <Sheet title={`${mark} · not in yet`} onClose={() => setMark(undefined)}>
          <p className="body c2">No clock-in and no leave booked today. If {mark.split(' ')[0]} is at work but could not clock in, you can record it. HR sees that you recorded it.</p>
          <div className="stack gsm">
            <Btn block onClick={() => { h.put('recorded', [...recorded, mark]); h.toast(`Clock-in recorded for ${mark} at 09:30. HR can see you recorded it.`); setMark(undefined) }}>Record clock-in for today</Btn>
            <Btn block v="tertiary" onClick={() => setMark(undefined)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- Kunle's improvement plan (D5 · 18 – 20) ---------------- */
function PlanTargets() {
  return (
    <div className="list">
      {KUNLE_PLAN.map((t) => <Row key={t.title} title={t.title} sub={<span className="num">{t.sub}</span>} end={<Badge tone={t.tone}>{t.status}</Badge>} />)}
    </div>
  )
}
export function ImprovementPlan() {
  const h = useHod()
  const nav = useNavigate()
  const sent = !!h.get('planNote')
  return (
    <Page title="Improvement plan" back="/hod/team/kunle" backLabel="Kunle Adebisi" width="narrow" noHeading>
      <div className="stack gsm">
        <div className="row gsm wrap-row"><h1 className="h2">Kunle Adebisi · improvement plan</h1><Badge tone="info">In progress</Badge></div>
        <p className="body c2 num">3 months · 04/01/2027 – 31/03/2027 · from his 2026 appraisal (2 · Below expectations)</p>
      </div>
      <section className="stack gsm"><h2 className="label c2">Targets</h2><PlanTargets /></section>
      <section className="stack gsm">
        <h2 className="label c2">Check-ins</h2>
        <div className="list">
          <Row title={<span className="num">31/01/2027</span>} sub={sent ? 'Your note sent · Kunle can reply' : 'With you · write your note'} end={<Badge tone={sent ? 'success' : 'warning'}>{sent ? 'Sent' : 'Due today'}</Badge>} onClick={sent ? undefined : () => nav('/hod/plan/note')} />
          <Row title={<span className="num">28/02/2027</span>} sub="With you" end={<Badge>Later</Badge>} />
          <Row title={<span className="num">31/03/2027</span>} sub="Final review with HR · Funke Adeyemi" end={<Badge>Later</Badge>} />
        </div>
      </section>
      <Alert tone="info">Kunle sees your notes and can reply. HR closes the plan with you at the final review.</Alert>
      {!sent && <Btn block onClick={() => nav('/hod/plan/note')}>Write the 31/01 check-in note</Btn>}
    </Page>
  )
}
export function PlanNote() {
  const h = useHod()
  const nav = useNavigate()
  const [text, setText] = useState('Good start on time-keeping. CRM logging is at 70%; aim for every call.')
  const [tried, setTried] = useState(false)
  if (h.get('planNote')) return <Navigate to="/hod/plan" replace />
  const send = () => {
    setTried(true)
    if (!text.trim()) return
    h.put('planNote', text.trim())
    h.toast('Check-in note sent. Kunle can reply before the next check-in.')
    nav('/hod/plan', { replace: true })
  }
  return (
    <Page title="Check-in note" back="/hod/plan" backLabel="Improvement plan" width="narrow" bar={<Btn block onClick={send}>Send to Kunle</Btn>} noHeading>
      <div className="stack g2xs"><h1 className="h2 num">Check-in · 31/01/2027</h1><p className="body c2">Kunle Adebisi · improvement plan, month 1 of 3</p></div>
      <PlanTargets />
      <Field label="Your note (Kunle sees this)" multiline required value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter a note for Kunle.' : undefined} />
    </Page>
  )
}

/* ---------------- Peace's probation review (D5 · 03, 06, 13, 14) ---------------- */
export function ProbationReview() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const again = h.stateOf('probation') === 'returned'
  const prev = h.sent('probation')?.data as { scores?: Record<string, number>; decision?: string; text?: string } | undefined
  const [scores, setScores] = useState<Record<string, number>>(prev?.scores ?? {})
  const [decision, setDecision] = useState(prev?.decision ?? '')
  const [text, setText] = useState(prev?.text ?? 'Strong start: opened 14 new retail accounts in Lekki.')
  const [tried, setTried] = useState(false)
  const [st] = useState(h.stateOf('probation'))
  if (st === 'waiting' || st === 'approved') return <Navigate to="/hod/probation/outcome" replace />
  const missing = PROBATION_CRITERIA.some((c) => !scores[c.key]) || !decision || !text.trim()
  const send = () => {
    setTried(true)
    if (missing) return
    h.send('probation', { scores, decision, text: text.trim() })
    nav('/hod/probation/sent', { replace: true })
  }
  return (
    <Page title="Probation review" back="/hod" backLabel="Home" width="narrow" bar={<Btn block={mobile} onClick={send}>{again ? 'Resubmit to HR' : 'Send to HR'}</Btn>}>
      {again && <Alert tone="warning" title="HR returned this">Add one area for Peace to develop next, so her first appraisal has a goal.</Alert>}
      <PersonHead initials="PU" name="Peace Uche" role={<span className="num">Sales officer · Lagos · probation ends 18/12/2026</span>} />
      {PROBATION_CRITERIA.map((c) => <Scale key={c.key} label={c.title} sub={c.sub} value={scores[c.key]} onChange={(n) => setScores({ ...scores, [c.key]: n })} />)}
      {tried && PROBATION_CRITERIA.some((c) => !scores[c.key]) && <span className="small ce">Give a score for each one.</span>}
      <fieldset className="plain stack gsm">
        <legend className="label">Your decision <span className="ce">*</span></legend>
        <RadioCards name="prob" value={decision} onChange={setDecision} options={[
          { value: 'confirm', label: 'Confirm', sub: 'She becomes permanent from 18/12/2026' },
          { value: 'extend', label: 'Extend by 3 months', sub: 'New end date 18/03/2027 · state what must improve' },
          { value: 'end', label: 'End employment', sub: 'HR reviews it first, with the notice in her contract' },
        ]} />
        {tried && !decision && <span className="small ce">Select a decision.</span>}
      </fieldset>
      <Field label="Comments (Peace sees these)" multiline required value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter your comments.' : undefined} />
    </Page>
  )
}
const DECISION_WORDS: Record<string, string> = { confirm: 'Confirm from 18/12/2026', extend: 'Extend to 18/03/2027', end: 'End employment' }
export function ProbationSent() {
  const h = useHod()
  const d = h.sent('probation')?.data as { decision?: string } | undefined
  if (!d) return <Navigate to="/hod/probation" replace />
  return (
    <Page title="Probation review sent" back="/hod" backLabel="Home" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Review sent to HR">Funke Adeyemi confirms it and issues Peace’s letter. Peace sees your comments then.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Your decision', DECISION_WORDS[d.decision ?? 'confirm']]]} />
      <Btn block to="/hod">Back to Home</Btn>
    </Page>
  )
}
export function ProbationOutcome() {
  const h = useHod()
  const nav = useNavigate()
  const st = h.stateOf('probation')
  const d = h.sent('probation')?.data as { decision?: string } | undefined
  if (st === 'none') return <Navigate to="/hod/probation" replace />
  if (st === 'waiting') {
    return (
      <Page title="Probation review" back="/hod/team" backLabel="Team" width="narrow" noHeading>
        <ResultHead tone="info" icon={<HourglassMediumIcon />} title="With HR">Funke Adeyemi (HR) is checking your review of Peace Uche. You will receive a notification when she decides.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Your decision', DECISION_WORDS[d?.decision ?? 'confirm']], ['Sent', 'Just now']]} />
        <Btn block to="/hod/team">Back to Team</Btn>
      </Page>
    )
  }
  if (st === 'approved') {
    return (
      <Page title="Probation confirmed" back="/hod/team" backLabel="Team" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Peace Uche is confirmed">Funke Adeyemi (HR) agreed with your review. Peace is permanent from 18/12/2026.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Confirmation letter', <span className="num">MCG/HR/2026/0181 · with a QR code, filed in her staff file</span>], ['What changes', '“On probation” is removed from her name in your team list.']]} />
        <Btn block to="/hod/team">Back to Team</Btn>
      </Page>
    )
  }
  return (
    <Page title="Returned for amendment" back="/hod/team" backLabel="Team" width="narrow" noHeading>
      <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="Returned for amendment">Funke Adeyemi (HR) requires one amendment before she confirms Peace.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Corrections required', 'Add one area for Peace to develop next, so her first appraisal has a goal.'], ['Review', <span className="num">Peace Uche · probation ends 18/12/2026 · you chose {d?.decision === 'extend' ? 'Extend' : d?.decision === 'end' ? 'End employment' : 'Confirm'}</span>]]} />
      <div className="stack gsm">
        <Btn block onClick={() => nav('/hod/probation')}>Edit and resubmit</Btn>
        <Btn block v="secondary" to="/hod/team">Back to Team</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Tunde's clearance (D7 · 03 – 05) ---------------- */
export function Leaving() {
  const h = useHod()
  const [open, setOpen] = useState(false)
  const signed = h.get<string>('handoverSigned')
  const [text, setText] = useState('Musa Bello will take over his 42 Kano accounts. List checked with him on 04/12.')
  const [tried, setTried] = useState(false)
  const items = CLEARANCE.map((c) => (c.yours && signed ? { ...c, sub: 'Sales · Ngozi Eze · 04/12', done: true } : c))
  const done = items.filter((c) => c.done).length
  const badge = (c: (typeof items)[number]): ReactNode => c.done ? <Badge tone="success">Done</Badge> : c.yours ? <Badge tone="warning">Your sign-off</Badge> : <Badge>Waiting</Badge>
  return (
    <Page title="Tunde Bakare · leaving" back="/hod" backLabel="Home" width="narrow" noHeading>
      <PersonHead initials="TB" name="Tunde Bakare · leaving 31/12/2026" role="Sales officer · Kano · you accepted his resignation on 02/12/2026" />
      <section className="stack gsm">
        <h2 className="label c2 num">Clearance · {done} of 6 done</h2>
        <div className="list">
          {items.map((c) => <Row key={c.title} title={c.title} sub={<span className="num">{c.sub}</span>} end={badge(c)} onClick={c.yours && !c.done ? () => setOpen(true) : undefined} />)}
        </div>
      </section>
      <Alert tone="info">HR and payroll calculate his final settlement. Heads of department do not see his pay.</Alert>
      {!signed && <Btn block onClick={() => setOpen(true)}>Sign off the customer list handover</Btn>}
      {open && (
        <Sheet title="Sign off the customer list handover" onClose={() => setOpen(false)}>
          <p className="body c2">Confirm Tunde has handed over his Kano customers. HR and Tunde see this.</p>
          <Field label="Who takes over" multiline required value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter who will take over his customers.' : undefined} />
          <div className="stack gsm">
            <Btn block onClick={() => { setTried(true); if (!text.trim()) return; h.put('handoverSigned', text.trim()); setOpen(false); h.toast(`Handover signed off. Clearance is ${done + 1} of 6 done.`) }}>Sign off handover</Btn>
            <Btn block v="tertiary" onClick={() => setOpen(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}
