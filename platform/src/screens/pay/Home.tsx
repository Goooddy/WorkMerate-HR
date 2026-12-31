// Payroll and finance · Home for Ibrahim (F7 · 01/04) and Chidi (F7 · 05/06), Me (F13 · 11/12), the phone's
// Accounting tab, and My space Home (F13 · 15/16).
import type { ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  MoneyIcon, WarningIcon, BankIcon, HandCoinsIcon, PercentIcon, UserPlusIcon, TrayIcon, LockIcon, ArrowsLeftRightIcon,
  BellIcon, GearIcon, SignOutIcon, UserCircleIcon, ReceiptIcon, CalendarBlankIcon, CertificateIcon, FlowArrowIcon, BookOpenTextIcon,
  ScalesIcon, PackageIcon, ClipboardTextIcon, WalletIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { greeting } from '../home/Home'
import { usePay } from './state'
import { payReady } from '../../data/loans'
import { Stepper, runSteps } from './parts'
import { leaveFor } from '../../data/leave'

const runBtn: Record<string, [string, string]> = {
  none: ['Start a pay run', '/payroll/runs/start'], notstarted: ['Start December pay run', '/payroll/runs/start'], checking: ['Continue December pay run', '/payroll/runs/dec'],
  failed: ['Continue December pay run', '/payroll/runs/dec'], checks: ['Continue December pay run', '/payroll/runs/dec'], review: ['Open December pay run', '/payroll/runs/dec'],
  sentback: ['Correct December pay run', '/payroll/runs/dec'], second: ['Open December pay run', '/payroll/runs/dec'], rejected: ['Correct December pay run', '/payroll/runs/dec'],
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
            <Kpi label="Issues to correct" value={<span className="num">{p.left}</span>} meta={p.left ? 'Must be corrected before you submit' : 'No corrections outstanding'} icon={<WarningIcon />} />
            <Kpi label="Next remittance" value={<span className="num">₦640,500.00</span>} meta="National Housing Fund (NHF) · due 25/12/2026" icon={<BankIcon />} />
            <Kpi label="Loans to pay out" value={<span className="num">{p.loanCount}</span>} meta={[p.state('emeka') === 'none' && payReady(p.s, 'emeka') && '₦150,000.00 · Emeka Obi', p.state('loan') === 'none' && payReady(p.s, 'loan') && '₦600,000.00 · Halima Bello'].filter(Boolean).join(', ') || 'Nothing to pay out'} icon={<HandCoinsIcon />} />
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
                <h2 className="label c2">Awaiting your action</h2>
                {waiting.length === 0 ? <div className="card"><p className="body c2">No items are awaiting your action.</p></div> : (
                  <div className="list card flush">
                    {waiting.slice(0, 4).map((w) => <Row key={w.key} title={w.what} sub={<span className="num">{w.homeSub ?? w.sub}</span>} end={<Badge tone="warning">{w.status}</Badge>} to={w.to} />)}
                  </div>
                )}
                <div><Btn v="secondary" block={mobile} to="/payroll/approvals">View all {waiting.length} in Approvals</Btn></div>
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
                  <Row lead={<PercentIcon />} leadPlain title="Form H1 returns for 2026" sub={<span className="num">Due 31/01/2027 · Kano has 3 to correct</span>} end={<Badge>January</Badge>} to="/payroll/statutory/returns" />
                </div>
              </section>
              <section className="stack gsm">
                <h2 className="label c2">For your information</h2>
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
            <Kpi label="Awaiting your action" value={<span className="num">{w.length}</span>} meta={w.length ? `Oldest from ${w.map((x) => x.since).sort()[0]?.slice(0, 5)}` : 'No pending items'} icon={<TrayIcon />} />
            <Kpi label="December net pay" value={<span className="num">₦59,062,476.89</span>} meta={p.sent('run') ? `Submitted ${p.sent('run')!.at}` : 'Not submitted yet'} icon={<MoneyIcon />} />
            <Kpi label="Last closed period" value="October 2026" meta={<span className="num">Closed 13/11/2026 · audit pack ready</span>} icon={<LockIcon />} />
            <Kpi label="Statutory due this month" value={<span className="num">₦640,500.00</span>} meta="National Housing Fund (NHF) for November" icon={<BankIcon />} />
          </div>
          <div className="pay-home-grid">
            <section className="stack gsm">
              <h2 className="label c2">Awaiting your action</h2>
              {w.length === 0 ? <div className="card"><p className="body c2">No items are awaiting your action.</p></div> : (
                <div className="list card flush">
                  {w.map((x) => <Row key={x.key} title={x.home ?? x.what} sub={<span className="num">{x.homeSub ?? x.sub}</span>} end={<Badge tone="warning">{x.status}</Badge>} to={x.to} />)}
                </div>
              )}
              <div><Btn v="secondary" block={mobile} to="/payroll/approvals">View all {w.length} in Approvals</Btn></div>
            </section>
            <section className="stack gsm">
              <h2 className="label c2">Coming up</h2>
              <div className="list card flush">
                <Row lead={<ScalesIcon />} leadPlain title="Close November" sub="After NHF is paid (due 25/12) · reconcile PAYE (income tax), pension, NHF and NSITF" end={<Badge tone="info">January</Badge>} to="/payroll/reconciliation" />
                <Row lead={<PackageIcon />} leadPlain title="Audit pack · October 2026" sub={<span className="num">Ready to download since 13/11/2026</span>} to="/payroll/audit" />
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
        <Row lead={<FlowArrowIcon />} title="Account Mapping" sub="Where each pay item posts in Workmerate ERP" to="/payroll/mapping" />
        <Row lead={<BookOpenTextIcon />} title="Journals" sub="Pay run journals and payment entries" to="/payroll/journals" />
        <Row lead={<ScalesIcon />} title="Reconciliation" sub="Statutory payables and closing the period" to="/payroll/reconciliation" />
        <Row lead={<PackageIcon />} title="Audit Pack" sub="Everything for the auditor, by month" to="/payroll/audit" />
      </div>
    </Page>
  )
}

/* ---------------- Me (F13 · 12) ---------------- */
export function PayMe() {
  const p = usePay()
  const go = useSwitchSpace()
  const nav = useNavigate()
  return (
    <Page title="Me" sub="Your account and settings" tab>
      <div className="row gmd person-head">
        <Avatar initials={p.person.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{p.person.first} {p.person.last}</span><span className="small c2 num">{p.person.title} · {p.person.dept} · {p.person.location}</span></div>
      </div>
      <div className="list card flush">
        {!p.md && <Row lead={<ArrowsLeftRightIcon />} title="Switch to My Space" sub="Your own payslips, leave and requests" onClick={() => go('me')} />}
        {!p.md && <Row lead={<GearIcon />} title="Payroll Settings" sub="Pay day, cut-off, finance review, reminders" to="/payroll/settings" />}
        <Row lead={<BellIcon />} title="Notifications" sub="In the app, by email and by text" to="/notifications/settings" />
        <Row lead={<LockIcon />} title="Sign-In and Security" sub="Texted code on new devices" to="/me/security" />
        <Row className="danger" lead={<SignOutIcon />} title="Sign Out" sub="On this device" onClick={() => nav('/me/sign-out')} chevron={false} />
      </div>
    </Page>
  )
}

/* ---------------- My space Home (F13 · 16) ---------------- */
export function PayMySpaceHome() {
  const p = usePay()
  const nav = useNavigate()
  const loading = useLoading()
  const L = leaveFor(p.s)
  const booked = L.booked.filter((r) => r.data?.kind === 'annual' && r.status === 'approved').reduce((n, r) => n + Number(r.data?.days), 0)
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {p.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {p.person.first}</h1>
      </div>
      <Alert tone="info" title="You are in My Space">Your own payslips, leave and requests. Requests go to your manager, {p.person.manager}, never to you. Switch back from Me.</Alert>
      {loading ? <Skeleton lines={3} kpis={2} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Annual leave left" value={<span className="num">{L.annualLeft - booked} days</span>} meta={<span className="num">Of {L.annualTotal} for 2026</span>} icon={<CalendarBlankIcon />} link="Request leave" to="/leave/new" />
            <Kpi label="Next payslip" value={<span className="num">24/12/2026</span>} meta="December 2026" icon={<ReceiptIcon />} link="Payslips" to="/payslips" />
          </div>
          <div className="list card flush">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub={`Goes to ${p.person.manager}`} onClick={() => nav('/leave/new')} />
            <Row lead={<ReceiptIcon />} title="Payslips" sub="Your own pay only" to="/payslips" />
            {p.s.persona === 'ibrahim' && <Row lead={<WalletIcon />} title="Salary advance" sub={<span className="num">₦75,000.00 left · ends January 2027</span>} to="/loans" />}
          </div>
        </>
      )}
    </Page>
  )
}

/** Payroll pages not built yet. */
