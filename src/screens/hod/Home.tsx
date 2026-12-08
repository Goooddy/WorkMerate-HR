// Head of department · Home (D1 · 03 computer, D1 · 09 phone), Me (D1 · 12), My space Home (D8 · 01)
// and the Cooperative officer stand-in.
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  StampIcon, CalendarBlankIcon, ClockIcon, BriefcaseIcon, UserCheckIcon, UserMinusIcon, CaretRightIcon, UserCircleIcon, ReceiptIcon,
  CertificateIcon, HandCoinsIcon, BankIcon, UserSwitchIcon, ArrowsLeftRightIcon, BellIcon, GearIcon, SignOutIcon, MoneyIcon, ClipboardTextIcon,
  PiggyBankIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { HOD_HOME, type ApItem } from '../../data/hod'
import { greeting } from '../home/Home'
import { useHod } from './state'

/** What sits under "Coming up in your team". Lines change once the head of department acts. */
function useComingUp() {
  const h = useHod()
  const prob = h.stateOf('probation')
  const signed = !!h.get('handoverSigned')
  if (h.me === 'bala') {
    return [
      { icon: <ClockIcon />, title: 'Halima Bello’s appraisal: your review is due 18/12', sub: 'Her self-review came in on 04/12', to: '/hod/performance/halima' },
      { icon: <CalendarBlankIcon />, title: 'Fatima Bako is on leave 14/12 – 18/12', sub: 'If you approve it · Aminat covers', to: '/hod/approvals/lv-fatima' },
    ]
  }
  return [
    { icon: <UserCheckIcon />, title: 'Peace Uche’s probation ends 18/12', to: prob === 'none' ? '/hod/probation' : '/hod/probation/outcome',
      sub: prob === 'none' ? 'Send your review to HR by 11/12' : prob === 'waiting' ? 'Your review went to HR on 04/12' : prob === 'approved' ? 'Confirmed by HR' : 'HR sent your review back' },
    { icon: <UserMinusIcon />, title: 'Tunde Bakare leaves on 31/12', sub: `Clearance ${signed ? 4 : 3} of 6 done`, to: '/hod/leaving' },
    { icon: <CalendarBlankIcon />, title: 'Aisha Lawal starts maternity leave 04/01', sub: '16 weeks · cover to be agreed', to: '/hod/team-leave', desktopOnly: true },
    { icon: <BriefcaseIcon />, title: 'Interviews for 2 Kano sales officers', titleM: 'Kano interviews on 09/12', sub: 'Panel on 09/12 · 5 shortlisted', subM: '5 shortlisted for 2 places', to: '/hod/scorecard' },
  ]
}

const homeLine = (it: ApItem) => it.home ?? { req: it.group, reqSub: it.line, mobileTitle: `${it.topTitle} · ${it.who}`, mobileSub: it.line, waiting: it.date, waitingShort: it.date }

export function HodHome() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const d = HOD_HOME[h.me]
  const up = useComingUp()
  const open = (it: ApItem) => nav(`/hod/approvals/${it.id}`, { state: { from: 'home' } })
  const oldest = h.waiting.length ? homeLine(h.waiting[0]).waiting : ''
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {h.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {h.person.first}</h1>
        <p className="body c2 num only-desktop">{d.meta}</p>
      </div>
      {loading ? <Skeleton lines={4} kpis={mobile ? 2 : 4} /> : (
        <>
          <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>
            <Kpi label="Waiting on you" value={<span className="num">{h.waiting.length}</span>} meta={mobile ? undefined : h.waiting.length ? `Oldest: ${oldest}` : 'Nothing waiting'} icon={<StampIcon />} />
            <Kpi label="Off today" value={<span className="num">{d.off[0]}</span>} meta={mobile ? undefined : d.off[1]} icon={<CalendarBlankIcon />} />
            {!mobile && <Kpi label="Late today" value={<span className="num">{d.late[0]}</span>} meta={d.late[1]} icon={<ClockIcon />} />}
            {!mobile && <Kpi label="Open roles" value={<span className="num">{d.roles[0]}</span>} meta={d.roles[1]} icon={<BriefcaseIcon />} />}
          </div>
          {mobile ? (
            <>
              <section className="stack gsm">
                <h2 className="label c2">Waiting on you</h2>
                {h.waiting.length === 0 ? <div className="card"><p className="body c2">Nothing is waiting on you.</p></div> : (
                  <div className="list">
                    {h.waiting.slice(0, 4).map((it) => {
                      const l = homeLine(it)
                      return <Row key={it.id} title={l.mobileTitle} sub={<span className="num">{l.mobileSub}</span>} end={<Badge tone="warning">{l.waitingShort}</Badge>} onClick={() => open(it)} />
                    })}
                  </div>
                )}
                {h.waiting.length > 4 && <Btn block v="secondary" to="/hod/approvals">See all {h.waiting.length} in Approvals</Btn>}
              </section>
              <section className="stack gsm">
                <h2 className="label c2">Coming up</h2>
                <div className="list">
                  {up.filter((u) => !('desktopOnly' in u)).map((u) => <Row key={u.title} lead={u.icon} title={u.titleM ?? u.title} sub={<span className="num">{u.subM ?? u.sub}</span>} to={u.to} />)}
                </div>
              </section>
            </>
          ) : (
            <div className="hod-home-grid">
              <div className="card stack gmd">
                <div className="row gsm"><h2 className="h3 grow">Waiting on you</h2><Btn v="tertiary" size="sm" to="/hod/approvals">Open Approvals</Btn></div>
                {h.waiting.length === 0 ? <p className="body c2">Nothing is waiting on you. New requests show here and in Approvals.</p> : (
                  <div className="table-card">
                    <table className="table">
                      <colgroup><col style={{ width: '36%' }} /><col style={{ width: '40%' }} /><col /></colgroup>
                      <thead><tr><th>Request</th><th>From</th><th>Waiting</th></tr></thead>
                      <tbody>
                        {h.waiting.slice(0, 5).map((it) => {
                          const l = homeLine(it)
                          return (
                            <tr key={it.id} className="click" tabIndex={0} onClick={() => open(it)} onKeyDown={(e) => { if (e.key === 'Enter') open(it) }}>
                              <td><div className="stack"><span className="body num">{l.req}</span><span className="small c2 num">{l.reqSub}</span></div></td>
                              <td><div className="row gsm"><Avatar initials={it.initials} size="sm" /><div className="stack" style={{ minWidth: 0 }}><span className="label">{it.who}</span><span className="small c2">{it.role.replace(', ', ' · ')}</span></div></div></td>
                              <td className="num">{l.waiting}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
                {h.waiting.length > 5 && <p className="small c2">{h.waiting.length - 5} more in Approvals.</p>}
              </div>
              <div className="card stack gmd">
                <h2 className="h3">Coming up in your team</h2>
                <ul className="up-list" role="list">
                  {up.map((u) => (
                    <li key={u.title}>
                      <button className="up-item" onClick={() => nav(u.to)}>
                        <span className="up-ic">{u.icon}</span>
                        <span className="stack g2xs grow" style={{ minWidth: 0 }}><span className="label">{u.title}</span><span className="small c2 num">{u.sub}</span></span>
                        <CaretRightIcon className="chev" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </Page>
  )
}

/* ---------------- My space Home (D8 · 01) ---------------- */
const MY = {
  ngozi: { leave: '12 days', pay: '₦412,000.00', paid: 'Paid 25/11/2026' },
  bala: { leave: '10 days', pay: '₦398,500.00', paid: 'Paid 25/11/2026' },
}
export function MySpaceHome() {
  const h = useHod()
  const nav = useNavigate()
  const loading = useLoading()
  const m = MY[h.me]
  const go = useSwitchSpace()
  // Requests open: what this login has actually sent from My space (Figma shows a loan with HR; this demo starts with none).
  const open = h.s.requests.filter((r) => r.persona === h.s.persona && r.status === 'waiting')
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {h.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {h.person.first}</h1>
        <p className="small c2">My space · your own leave and requests</p>
      </div>
      {loading ? <Skeleton lines={3} kpis={3} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Leave balance" value={<span className="num">{m.leave}</span>} meta="Annual leave · resets 01/01/2027" icon={<CalendarBlankIcon />} link="See leave" to="/leave" />
            <Kpi label="Last net pay" value={<span className="num">{m.pay}</span>} meta={m.paid} icon={<MoneyIcon />} />
            <Kpi label="Requests open" value={<span className="num">{open.length}</span>} meta={open.length ? `${open[0].title} · ${String(open[0].waitingOn ?? 'waiting').replace(/^With /, 'with ')}` : 'Nothing open'} icon={<ClipboardTextIcon />} link="See requests" to="/requests" />
          </div>
          <div className="list">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub="Goes to Adebayo Okafor (Managing Director)" onClick={() => nav('/leave/new')} />
            <Row lead={<ArrowsLeftRightIcon />} title="Switch back to Head of department" sub="Approvals, your team and memos" onClick={() => go('hod')} />
          </div>
        </>
      )}
    </Page>
  )
}

/* ---------------- Me (D1 · 12, phone) ---------------- */
export function HodMe() {
  const h = useHod()
  const go = useSwitchSpace()
  const nav = useNavigate()
  const work: { icon: ReactNode; title: string; sub?: string; to: string }[] = [
    { icon: <UserCircleIcon />, title: 'My profile', sub: 'Details, bank, next of kin', to: '/me' },
    { icon: <ReceiptIcon />, title: 'Payslips', sub: 'November paid 25/11', to: '/payslips' },
    { icon: <CalendarBlankIcon />, title: 'Leave', sub: 'Annual leave left', to: '/leave' },
    { icon: <CertificateIcon />, title: 'Letters', sub: 'Request or download', to: '/letters' },
    ...(h.plan === 'essentials' ? [] : [{ icon: <HandCoinsIcon />, title: 'Loans and cooperative', to: '/loans' }]),
    { icon: <BankIcon />, title: 'Pension', to: '/me/pension' },
  ]
  return (
    <Page title="Me" tab noHeading>
      <div className="row gmd person-head">
        <Avatar initials={h.person.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{h.person.first} {h.person.last}</span><span className="small c2">{h.person.title} · {h.person.location}</span></div>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">My work</h2>
        <div className="list">{work.map((w) => <Row key={w.title} lead={w.icon} title={w.title} sub={w.sub} onClick={() => go('me', w.to)} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">App</h2>
        <div className="list">
          {h.plan === 'full' && <Row lead={<UserSwitchIcon />} title="Delegate approvals" sub="Before you go on leave" to="/hod/delegate" />}
          <Row lead={<ArrowsLeftRightIcon />} title="Switch to My space" sub="See only your own things" onClick={() => go('me')} />
          <Row lead={<BellIcon />} title="Notifications" to="/me/notifications" />
          <Row lead={<GearIcon />} title="Your settings" sub="Password and devices" to="/me/settings" />
          <Row className="danger" lead={<SignOutIcon />} title="Sign out" onClick={() => nav('/me/sign-out')} chevron={false} />
        </div>
      </section>
    </Page>
  )
}

/* ---------------- Cooperative officer (not designed yet) ---------------- */
export function CoopOfficer() {
  const go = useSwitchSpace()
  return (
    <Page title="Cooperative officer" back="/hod" backLabel="Home" width="narrow">
      <Alert tone="info" title="Not available in this prototype yet" icon={<PiggyBankIcon />}>The Cooperative officer workspace (McGeorge Staff Cooperative) is designed in a later round.</Alert>
      <Btn onClick={() => go('hod')}>Back to Head of department</Btn>
    </Page>
  )
}

/* ---------------- My space pages not designed for heads of department ---------------- */
export function NotInMySpace({ title }: { title: string }) {
  return (
    <Page title={title} back="/" backLabel="Home" width="narrow">
      <Alert tone="info" title="Not available in this prototype yet">For heads of department, My space covers Home, Leave and Requests in this prototype. The rest of My space works the same as the employee portal.</Alert>
      <Btn to="/">Back to Home</Btn>
    </Page>
  )
}
