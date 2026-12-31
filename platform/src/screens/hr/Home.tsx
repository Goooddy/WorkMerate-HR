// HR manager · Home (H8 · 01 computer, H8 · 02 phone), My tasks (H8 · 18) and Me (H17 · 01).
import { lastPay } from '../../data/myPay'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  StampIcon, CalendarBlankIcon, ClockIcon, UsersIcon, UserCheckIcon, UserMinusIcon, StarIcon, UserCircleIcon, ReceiptIcon,
  CertificateIcon, HandCoinsIcon, BankIcon, UserSwitchIcon, ArrowsLeftRightIcon, BellIcon, GearIcon, SignOutIcon, MoneyIcon, ClipboardTextIcon,
  BriefcaseIcon, UserPlusIcon, GavelIcon, ChartBarIcon, CaretRightIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Avatar, Badge, Btn, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { HR_APPROVALS, HR_HOME, HR_HOME_TASKS, HR_MY, HR_TASKS } from '../../data/hr'
import { greeting } from '../home/Home'
import { useHr } from './state'

const tone = (t: string) => (t === 'neutral' ? '' : t)
const ICON: Record<string, ReactNode> = { UserCheck: <UserCheckIcon />, UserMinus: <UserMinusIcon />, Star: <StarIcon /> }

export function HrHome() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  // New requests from people's own logins come first.
  const live = h.waiting.filter((x) => !HR_APPROVALS.includes(x)).map((x) => ({ id: x.id, title: `${x.topTitle} · ${x.who}`, sub: x.line, age: 'New' }))
  const waiting = [...live, ...HR_HOME.waiting.filter((w) => h.waiting.some((x) => x.id === w.id) || (!h.decided[w.id] && w.id !== 'memo-087' && HR_APPROVALS.every((x) => x.id !== w.id)))].slice(0, 4)
  const tasks = HR_TASKS.filter((t) => HR_HOME_TASKS.includes(t.id))
  const open = (id: string) => {
    const it = HR_APPROVALS.find((x) => x.id === id)
    nav(it?.opens ?? `/hr/approvals/${id}`, { state: { from: 'home' } })
  }
  const up = HR_HOME.comingUp.filter((u) => u.key !== 'peace' || !h.decided['prob-peace'])
  return (
    <Page title="Home" dTitle="Dashboard" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {h.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {h.person.first}</h1>
        <p className="small c2 num only-mobile">{HR_HOME.meta}</p>
      </div>
      {loading ? <Skeleton lines={4} kpis={4} /> : (
        <>
          <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>
            <Kpi label="Awaiting your action" value={<span className="num">{h.waiting.length}</span>} icon={<StampIcon />} />
            <Kpi label="On leave today" value={<span className="num">{HR_HOME.kpis.leave}</span>} icon={<CalendarBlankIcon />} />
            <Kpi label="Staff" value={<span className="num">{HR_HOME.kpis.staff}</span>} icon={<UsersIcon />} />
            <Kpi label="Late arrivals today" value={<span className="num">{HR_HOME.kpis.late}</span>} icon={<ClockIcon />} />
          </div>
          <div className={mobile ? 'stack glg' : 'hr-home-grid'}>
            <section className="stack gsm">
              <h2 className="label c2">Awaiting your action</h2>
              {waiting.length === 0 ? <div className="card"><p className="body c2">No items are awaiting your action.</p></div> : (
                <div className="list">
                  {waiting.map((w) => <Row key={w.id} title={w.title} sub={<span className="num">{w.sub}</span>} end={<Badge tone="warning">{w.age}</Badge>} onClick={() => open(w.id)} />)}
                </div>
              )}
              <div><Btn block={mobile} v="secondary" to="/hr/approvals">{h.waiting.length ? `View all ${h.waiting.length} in Approvals` : 'Open Approvals'}</Btn></div>
            </section>
            <div className="stack glg">
              <section className="stack gsm">
                <h2 className="label c2">My tasks</h2>
                <div className="list">
                  {tasks.map((t) => <Row key={t.id} title={t.title} sub={<span className="num">{t.homeSub ?? t.sub}</span>} end={<Badge tone={tone(t.tone)}>{t.badge}</Badge>} to={t.to} />)}
                </div>
                <div><Btn block={mobile} v="secondary" to="/hr/tasks">View all my tasks</Btn></div>
              </section>
              <section className="stack gsm">
                <h2 className="label c2">Coming up</h2>
                <div className="list">
                  {up.map((u) => <Row key={u.key} lead={ICON[u.icon]} leadPlain title={u.title} sub={<span className="num">{u.sub}</span>} to={u.to} />)}
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </Page>
  )
}

/* ---------------- My tasks (H8 · 18) ---------------- */
export function HrTasks() {
  const loading = useLoading()
  const groups = [...new Set(HR_TASKS.map((t) => t.group))]
  return (
    <Page title="My tasks" back="/hr" backLabel="Dashboard" width="form" bare sub="Tasks assigned to you, sorted by due date. Approvals stay in the Approvals tab.">
      {loading ? <Skeleton lines={6} /> : groups.map((g) => (
        <section key={g} className="stack gsm">
          <h2 className="label c2">{g}</h2>
          <div className="list">
            {HR_TASKS.filter((t) => t.group === g).map((t) => <Row key={t.id} title={t.title} sub={<span className="num">{t.sub}</span>} end={<Badge tone={tone(t.tone)}>{t.badge}</Badge>} to={t.to} />)}
          </div>
        </section>
      ))}
    </Page>
  )
}

/* ---------------- More HR work (phone: top of the Staff tab) ---------------- */
export const MORE_HR = [
  { icon: <BriefcaseIcon />, title: 'Recruitment', to: '/hr/recruitment' },
  { icon: <UserPlusIcon />, title: 'Onboarding', to: '/hr/onboarding' },
  { icon: <CalendarBlankIcon />, title: 'Leave', to: '/hr/leave' },
  { icon: <ClockIcon />, title: 'Attendance', to: '/hr/attendance' },
  { icon: <StarIcon />, title: 'Performance and Learning', to: '/hr/performance' },
  { icon: <GavelIcon />, title: 'Employee Relations', to: '/hr/relations' },
  { icon: <UserMinusIcon />, title: 'Exit', to: '/hr/exit' },
  { icon: <CertificateIcon />, title: 'Letters', to: '/hr/letters' },
  { icon: <ChartBarIcon />, title: 'Reports', to: '/hr/reports' },
]

const SUBS: Record<string, string> = {
  '/hr/recruitment': 'Jobs, requisitions, offers', '/hr/onboarding': 'New starters and their checks', '/hr/leave': 'Calendar, requests, balances',
  '/hr/attendance': 'Today, timesheets, rosters', '/hr/performance': 'Probation, appraisals, training', '/hr/relations': 'Queries, cases, circulars',
  '/hr/exit': 'Leavers and settlements', '/hr/letters': 'Requests and issued letters', '/hr/reports': 'Headcount, turnover, leave',
}
/** Phone Staff tab (H2 · 01 phone): "More HR work" with a line under each. */
export const MORE_HR_SUBS = MORE_HR.map((m) => ({ ...m, sub: SUBS[m.to] }))

export function MoreHrCard() {
  const nav = useNavigate()
  return (
    <section className="card stack gsm">
      <h2 className="label">More HR work</h2>
      <div className="more-hr">
        {MORE_HR.map((m) => (
          <button key={m.to} className="more-hr-item" onClick={() => nav(m.to)}>
            <span className="more-hr-ic">{m.icon}</span><span className="small grow">{m.title}</span><CaretRightIcon className="chev" />
          </button>
        ))}
      </div>
    </section>
  )
}

/* ---------------- Me (H17 · 01, phone) ---------------- */
export function HrMe() {
  const h = useHr()
  const go = useSwitchSpace()
  const nav = useNavigate()
  const work: { icon: ReactNode; title: string; sub?: string; to: string }[] = [
    { icon: <UserCircleIcon />, title: 'My Profile', sub: 'Details, bank, next of kin', to: '/me' },
    { icon: <ReceiptIcon />, title: 'Payslips', sub: 'November paid 25/11', to: '/payslips' },
    { icon: <CalendarBlankIcon />, title: 'Leave', sub: 'Annual leave left', to: '/leave' },
    { icon: <CertificateIcon />, title: 'Letters', sub: 'Request or download', to: '/letters' },
    ...(h.s.plan === 'essentials' ? [] : [{ icon: <HandCoinsIcon />, title: 'Loans and Cooperative', to: '/loans' }]),
    { icon: <BankIcon />, title: 'Pension', to: '/me/pension' },
  ]
  return (
    <Page title="Me" tab noHeading>
      <div className="row gmd person-head">
        <Avatar initials={h.person.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{h.person.first} {h.person.last}</span><span className="small c2">{h.person.title} · {h.person.location}</span></div>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Company settings</h2>
        <div className="list"><Row lead={<GearIcon />} title="Company Settings" sub="Users, roles, approval rules, templates, employer profile and more" to="/hr/settings" /></div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">My work</h2>
        <div className="list">{work.map((w) => <Row key={w.title} lead={w.icon} title={w.title} sub={w.sub} onClick={() => go('me', w.to)} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">App</h2>
        <div className="list">
          {h.s.plan === 'full' && <Row lead={<UserSwitchIcon />} title="Delegate Approvals" sub="Before you go on leave" to="/hr/delegate" />}
          <Row lead={<ArrowsLeftRightIcon />} title="Switch to My Space" sub="View only your own records" onClick={() => go('me')} />
          <Row lead={<BellIcon />} title="Notifications" to="/me/notifications" />
          <Row lead={<GearIcon />} title="Your Settings" sub="Password and devices" to="/me/settings" />
          <Row className="danger" lead={<SignOutIcon />} title="Sign Out" onClick={() => nav('/me/sign-out')} chevron={false} />
        </div>
      </section>
    </Page>
  )
}

/* ---------------- My space Home for the HR manager (H17 · 05) ---------------- */
export function HrMySpaceHome() {
  const h = useHr()
  const last = lastPay(h.s)
  const nav = useNavigate()
  const loading = useLoading()
  const go = useSwitchSpace()
  const open = h.s.requests.filter((r) => r.persona === h.s.persona && r.status === 'waiting')
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {h.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {h.person.first}</h1>
      </div>
      {loading ? <Skeleton lines={3} kpis={3} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Leave balance" value={<span className="num">{HR_MY.leave}</span>} meta="Annual leave · resets 01/01/2027" icon={<CalendarBlankIcon />} link="View leave" to="/leave" />
            <Kpi label="Last net pay" value={<span className="num">{last.net}</span>} meta={last.paid} icon={<MoneyIcon />} link="View payslips" to="/payslips" />
            <Kpi label="Requests open" value={<span className="num">{open.length}</span>} meta={open.length ? `${open[0].title} · ${String(open[0].waitingOn ?? 'waiting').replace(/^With /, 'with ')}` : 'No pending items'} icon={<ClipboardTextIcon />} link="View requests" to="/requests" />
          </div>
          <div className="list">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub="Goes to Adebayo Okafor (Managing Director)" onClick={() => nav('/leave/new')} />
            <Row lead={<ArrowsLeftRightIcon />} title="Switch back to HR manager" sub="Approvals, staff and HR memos" onClick={() => go('hr')} />
          </div>
        </>
      )}
    </Page>
  )
}
