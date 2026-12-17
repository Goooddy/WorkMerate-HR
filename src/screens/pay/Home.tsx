// Payroll and finance · Home for Ibrahim (F7 · 01/04) and Chidi (F7 · 05/06), Me (F13 · 11/12), the phone's
// Accounting tab, and My space Home (F13 · 15/16).
import type { ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  MoneyIcon, WarningIcon, BankIcon, HandCoinsIcon, PercentIcon, UserPlusIcon, TrayIcon, LockIcon, ArrowsLeftRightIcon,
  BellIcon, GearIcon, SignOutIcon, UserCircleIcon, ReceiptIcon, CalendarBlankIcon, CertificateIcon, FlowArrowIcon, BookOpenTextIcon,
  ScalesIcon, PackageIcon, ClipboardTextIcon, PackageIcon as AuditIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { greeting } from '../home/Home'
import { usePay } from './state'
import { Stepper, runSteps } from './parts'

const runBtn: Record<string, [string, string]> = {
  none: ['Start a pay run', '/payroll/runs/start'], notstarted: ['Start December pay run', '/payroll/runs/start'], checking: ['Continue December pay run', '/payroll/runs/dec'],
  failed: ['Continue December pay run', '/payroll/runs/dec'], checks: ['Continue December pay run', '/payroll/runs/dec'], review: ['Open December pay run', '/payroll/runs/dec'],
  sentback: ['Fix December pay run', '/payroll/runs/dec'], second: ['Open December pay run', '/payroll/runs/dec'], rejected: ['Fix December pay run', '/payroll/runs/dec'],
  payout: ['Send the bank file', '/payroll/runs/dec'], complete: ['Open December pay run', '/payroll/runs/dec'],
}

export function PayHome() {
  const p = usePay()
  if (p.md) return <Navigate to="/payroll/approvals" replace />
  return p.chidi ? <ChidiHome /> : <IbrahimHome />
}

function HomeHead({ sub, action }: { sub: string; action?: ReactNode }) {
  const p = usePay()
  return (
    <div className="row gmd wrap-row">
      <div className="stack g2xs grow">
        <h1 className="h2 only-mobile">{greeting()}, {p.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {p.person.first}</h1>
        <p className="body c2 num">{sub}</p>
      </div>
      <span className="only-desktop">{action}</span>
    </div>
  )
}

function IbrahimHome() {
  const p = usePay()
  const loading = useLoading()
  const mobile = useIsMobile()
  const [btn, to] = runBtn[p.stage]
  const waiting = p.waiting
  return (
    <Page title="Home" tab noHeading>
      <HomeHead sub="Monday 21/12/2026 · December pay day is Thursday 24/12/2026" action={<Btn to={to}>{btn}</Btn>} />
      {loading ? (
        <div className="stack gmd"><p className="body c2">Loading your pay runs, approvals and deadlines…</p><Skeleton lines={4} kpis={4} /></div>
      ) : (
        <>
          <div className="kpi-grid four pay-kpis">
            <Kpi label="Net pay · December (draft)" value={<span className="num">₦59,062,476.89</span>} meta={p.stage === 'complete' ? '207 staff · paid 24/12/2026' : p.left ? '207 staff · checks not finished' : '207 staff · checks passed'} icon={<MoneyIcon />} />
            <Kpi label="Issues to fix" value={<span className="num">{p.left}</span>} meta={p.left ? 'Must be fixed before you submit' : 'Nothing left to fix'} icon={<WarningIcon />} />
            <Kpi label="Next remittance" value={<span className="num">₦640,500.00</span>} meta="National Housing Fund (NHF) · due 25/12/2026" icon={<BankIcon />} />
            <Kpi label="Loans to pay out" value={<span className="num">{p.loanCount}</span>} meta={p.loanCount ? '₦150,000.00 · Emeka Obi' : 'Nothing to pay out'} icon={<HandCoinsIcon />} />
          </div>
          {!mobile && (
            <section className="stack gmd">
              <h2 className="label c2">December 2026 pay run</h2>
              <Stepper steps={runSteps(p.f, p.stage, true)} />
            </section>
          )}
          <div className="pay-home-grid">
            <div className="stack glg">
              <section className="stack gsm">
                <h2 className="label c2">Waiting on you</h2>
                {waiting.length === 0 ? <div className="card"><p className="body c2">Nothing is waiting on you.</p></div> : (
                  <div className="list card flush">
                    {waiting.slice(0, 4).map((w) => <Row key={w.key} title={w.what} sub={<span className="num">{w.homeSub ?? w.sub}</span>} end={<Badge tone="warning">{w.status}</Badge>} to={w.to} />)}
                  </div>
                )}
                <div><Btn v="secondary" block={mobile} to="/payroll/approvals">See all {waiting.length} in Approvals</Btn></div>
              </section>
              {mobile && (
                <section className="stack gsm">
                  <h2 className="label c2">December 2026 pay run</h2>
                  <div className="list card flush"><Row lead={<MoneyIcon />} title={btn} sub="Prepare, checks, finance review, second approval, journal, bank file, payslips" to={to} /></div>
                </section>
              )}
            </div>
            <div className="stack glg">
              <section className="stack gsm">
                <h2 className="label c2">Deadlines this month</h2>
                <div className="list card flush">
                  {p.state('nhf') !== 'approved' && <Row lead={<BankIcon />} leadPlain title={<span className="num">NHF for November · ₦640,500.00</span>} sub={<span className="num">Due 25/12/2026 · ready to pay</span>} end={<Badge tone="info">4 days</Badge>} to="/payroll/statutory/nhf" />}
                  <Row lead={<MoneyIcon />} leadPlain title="December pay day" sub={<span className="num">Thursday 24/12/2026 · bank file by 23/12, 15:00</span>} end={<Badge tone="info">3 days</Badge>} to="/payroll/runs/dec" />
                  <Row lead={<BankIcon />} leadPlain title={<span className="num">Pension for December · about ₦9,289,084.09</span>} sub={<span className="num">Due 06/01/2027 · after pay day</span>} end={<Badge tone="info">January</Badge>} to="/payroll/statutory" />
                  <Row lead={<PercentIcon />} leadPlain title="Form H1 returns for 2026" sub={<span className="num">Due 31/01/2027 · Kano has 3 to fix</span>} end={<Badge>January</Badge>} to="/payroll/statutory/returns" />
                </div>
              </section>
              <section className="stack gsm">
                <h2 className="label c2">For you to note</h2>
                <div className="list card flush">
                  <Row lead={<BankIcon />} leadPlain title="Bank change approved · Halima Bello" sub={<span className="num">GTBank ••••4412 to Access Bank ••••7781 · used from December pay</span>} to="/payroll/runs/dec/register" />
                  <Row lead={<UserPlusIcon />} leadPlain title="2 new staff in December pay" sub={<span className="num">Hauwa Sani and Bello Sule joined 01/12/2026 · HR’s checks passed</span>} to="/payroll/runs/dec/register" />
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </Page>
  )
}

function ChidiHome() {
  const p = usePay()
  const loading = useLoading()
  const mobile = useIsMobile()
  const w = p.waiting
  const run = w.find((x) => x.key === 'run')
  return (
    <Page title="Home" tab noHeading>
      <HomeHead sub="Monday 21/12/2026 · finance controller · McGeorge Consulting Ltd" action={run ? <Btn to={run.to}>Review December pay run</Btn> : <Btn to="/payroll/approvals">Open Approvals</Btn>} />
      {loading ? <Skeleton lines={4} kpis={4} /> : (
        <>
          <div className="kpi-grid four pay-kpis">
            <Kpi label="Waiting on you" value={<span className="num">{w.length}</span>} meta={w.length ? `Oldest from ${w.map((x) => x.since).sort()[0]?.slice(0, 5)}` : 'Nothing waiting'} icon={<TrayIcon />} />
            <Kpi label="December net pay" value={<span className="num">₦59,062,476.89</span>} meta={p.sent('run') ? `Submitted ${p.sent('run')!.at}` : 'Not submitted yet'} icon={<MoneyIcon />} />
            <Kpi label="Last closed period" value="October 2026" meta={<span className="num">Closed 13/11/2026 · audit pack ready</span>} icon={<LockIcon />} />
            <Kpi label="Statutory due this month" value={<span className="num">₦640,500.00</span>} meta="National Housing Fund (NHF) for November" icon={<BankIcon />} />
          </div>
          <div className="pay-home-grid">
            <section className="stack gsm">
              <h2 className="label c2">Waiting on you</h2>
              {w.length === 0 ? <div className="card"><p className="body c2">Nothing is waiting on you.</p></div> : (
                <div className="list card flush">
                  {w.map((x) => <Row key={x.key} title={x.home ?? x.what} sub={<span className="num">{x.homeSub ?? x.sub}</span>} end={<Badge tone="warning">{x.status}</Badge>} to={x.to} />)}
                </div>
              )}
              <div><Btn v="secondary" block={mobile} to="/payroll/approvals">See all {w.length} in Approvals</Btn></div>
            </section>
            <section className="stack gsm">
              <h2 className="label c2">Coming up</h2>
              <div className="list card flush">
                <Row lead={<ScalesIcon />} leadPlain title="Close November" sub="After NHF is paid (due 25/12) · reconcile PAYE (income tax), pension, NHF and NSITF" end={<Badge tone="info">January</Badge>} to="/payroll/reconciliation" />
                <Row lead={<AuditIcon />} leadPlain title="Audit pack · October 2026" sub={<span className="num">Ready to download since 13/11/2026</span>} to="/payroll/audit" />
                <Row lead={<PercentIcon />} leadPlain title="Form H1 returns for 2026" sub={<span className="num">Due 31/01/2027 · Lagos and Kano</span>} end={<Badge>January</Badge>} to="/payroll/statutory/returns" />
              </div>
            </section>
          </div>
        </>
      )}
    </Page>
  )
}

/* ---------------- Phone: Accounting tab ---------------- */
export function PayAccounting() {
  return (
    <Page title="Accounting" tab>
      <div className="list card flush">
        <Row lead={<FlowArrowIcon />} title="Account mapping" sub="Where each pay item posts in Workmerate ERP" to="/payroll/mapping" />
        <Row lead={<BookOpenTextIcon />} title="Journals" sub="Pay run journals and payment entries" to="/payroll/journals" />
        <Row lead={<ScalesIcon />} title="Reconciliation" sub="Statutory payables and closing the period" to="/payroll/reconciliation" />
        <Row lead={<PackageIcon />} title="Audit pack" sub="Everything for the auditor, by month" to="/payroll/audit" />
      </div>
    </Page>
  )
}

/* ---------------- Me (F13 · 11/12) ---------------- */
export function PayMe() {
  const p = usePay()
  const go = useSwitchSpace()
  const nav = useNavigate()
  const work: { icon: ReactNode; title: string; sub: string; to: string }[] = [
    { icon: <UserCircleIcon />, title: 'My profile', sub: 'Details, bank, next of kin', to: '/me' },
    { icon: <ReceiptIcon />, title: 'Payslips', sub: 'November paid 25/11', to: '/payslips' },
    { icon: <CalendarBlankIcon />, title: 'Leave', sub: '14 days of annual leave left', to: '/leave' },
    { icon: <CertificateIcon />, title: 'Letters', sub: 'Request or download', to: '/letters' },
  ]
  return (
    <Page title="Me" dTitle="Your account" tab noHeading>
      <div className="row gmd person-head">
        <Avatar initials={p.person.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{p.person.first} {p.person.last}</span><span className="small c2 num">{p.person.title} · {p.person.location} · {p.person.staffId}</span></div>
      </div>
      {!p.md && (
        <section className="stack gsm">
          <h2 className="label c2">My work</h2>
          <div className="list">{work.map((w) => <Row key={w.title} lead={w.icon} title={w.title} sub={w.sub} onClick={() => go('me', w.to)} />)}</div>
        </section>
      )}
      <section className="stack gsm">
        <h2 className="label c2">App</h2>
        <div className="list">
          {!p.md && <Row lead={<ArrowsLeftRightIcon />} title="Switch to My space" sub="See only your own things" onClick={() => go('me')} />}
          {!p.md && <Row lead={<GearIcon />} title="Payroll settings" sub={p.chidi ? 'Pay day, approvals and limits' : 'Pay day, approvals and limits · view only'} to="/payroll/settings" />}
          <Row lead={<BellIcon />} title="Notifications" sub="App, email and SMS" to="/me/notifications" />
          <Row lead={<GearIcon />} title="Your settings" sub="Appearance, password and devices" to="/me/settings" />
          <Row className="danger" lead={<SignOutIcon />} title="Sign out" onClick={() => nav('/me/sign-out')} chevron={false} />
        </div>
      </section>
    </Page>
  )
}

/* ---------------- My space Home (F13 · 15/16) ---------------- */
export function PayMySpaceHome() {
  const p = usePay()
  const nav = useNavigate()
  const loading = useLoading()
  const go = useSwitchSpace()
  const open = p.s.requests.filter((x) => x.persona === p.s.persona && x.status === 'waiting')
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {p.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {p.person.first}</h1>
      </div>
      {loading ? <Skeleton lines={3} kpis={3} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Leave balance" value={<span className="num">14 days</span>} meta="Annual leave · resets 01/01/2027" icon={<CalendarBlankIcon />} link="See leave" to="/leave" />
            <Kpi label="Last net pay" value={<span className="num">₦268,410.00</span>} meta="November · paid 25/11/2026" icon={<MoneyIcon />} link="See payslips" to="/payslips" />
            <Kpi label="Requests open" value={<span className="num">{open.length}</span>} meta={open.length ? `${open[0].title} · ${String(open[0].waitingOn ?? 'waiting').replace(/^With /, 'with ')}` : 'Nothing waiting'} icon={<ClipboardTextIcon />} link="See requests" to="/requests" />
          </div>
          <div className="list">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub="Goes to Chidi Nwosu (finance manager), not to you" onClick={() => nav('/leave/new')} />
            <Row lead={<ArrowsLeftRightIcon />} title="Switch back to Payroll and finance" sub="Pay runs, approvals and journals" onClick={() => go('payroll')} />
          </div>
        </>
      )}
    </Page>
  )
}

/** Payroll pages not built yet. */
export function PayComingSoon() {
  return (
    <Page title="Coming in the next batch" back="/payroll" backLabel="Home" width="narrow">
      <Alert tone="info" title="Coming in the next batch">This part of Payroll and finance is being built now. Home, Approvals and pay runs already work.</Alert>
      <Btn to="/payroll">Back to Home</Btn>
    </Page>
  )
}
