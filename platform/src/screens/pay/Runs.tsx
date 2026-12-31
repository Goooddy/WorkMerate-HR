// Payroll and finance · Pay runs (Figma "Role · Payroll and finance · 2"): the list (F7 · 02), starting the December
// run (F1 · 01), pre-run checks and fixes (F1 · 02–24), the register (F1 · 26), submitting (F1 · 04), the run's status
// while Chidi and the MD decide (F1 · 05, 42, 44), paying out (F1 · 06, 47, 07), the locked run and corrections
// (F7 · 19, F1 · 50–62), November and January (F1 · 66, 64), one-off payments (F3) and leavers (F7 · 03, F4).
import { loanLedger } from './LoanBook'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon, MoneyIcon, DownloadSimpleIcon, ArrowCounterClockwiseIcon, WarningCircleIcon, CheckCircleIcon, PaperclipIcon, LockIcon, UserMinusIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, FilterChip, Row, Select, Skeleton, Tabs, Upload, pickFile, useLoading } from '../../components/ui'
import { AccountToPay } from '../../components/AccountToPay'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { BANKS, LEAVERS, LOOK_AT, ONE_OFFS, PAST_RUNS, PFAS, REGISTER, RUN_NOTE, RUN_TOTALS } from '../../data/pay'
import { liveKeys, onceOf, onceTax, usePay, type Once } from './state'
import { OnceRows } from './Rules'
import { contractsOf } from '../../data/contracts'
import { stampOn } from '../../data/dates'
import { slipName, slipState, slipsOf } from '../../data/payroll'
import { Issue, PayTable, ResultPage, Section, Stepper, Totals, Two, TwoCol, runSteps } from './parts'
import { usePayLists } from './usePayLists'
import { CORR_ROWS, SettleRows } from './Approvals'
import { download, review } from '../../docs'

/* ---------------- Tabs shared by the three lists ---------------- */
export function RunTabs({ value }: { value: 'runs' | 'payslips' | 'oneoff' | 'acting' | 'leavers' }) {
  const nav = useNavigate()
  return <Tabs value={value} onChange={(v) => nav(v === 'runs' ? '/payroll/runs' : `/payroll/runs/${v}`)} tabs={[{ value: 'runs', label: 'Pay runs' }, { value: 'payslips', label: 'Single payslips' }, { value: 'oneoff', label: 'One-off payments' }, { value: 'acting', label: 'Acting allowances' }, { value: 'leavers', label: 'Leavers' }]} />
}

const STATUS: Record<string, [string, string]> = {
  none: ['Not started', ''], notstarted: ['Not started', ''], checking: ['Checking', 'info'], failed: ['Checks not completed', 'error'],
  review: ['With Chidi Nwosu', 'info'], sentback: ['Returned', 'warning'], second: ['With the MD', 'info'], rejected: ['Not approved', 'error'],
  payout: ['Approved · to pay', 'success'], complete: ['Paid · locked', 'success'],
}

export function PayRuns() {
  const p = usePay()
  const loading = useLoading()
  const mobile = useIsMobile()
  if (p.account?.payNew && p.stage === 'none') {
    return (
      <Page title="Pay runs" tab>
        <div className="card"><Empty icon={<MoneyIcon />} title="No pay runs yet" action={<Btn to="/payroll/runs/start">Start a pay run</Btn>}>Your first run uses the salary structures and staff records already set up. Check them first, then start.</Empty></div>
      </Page>
    )
  }
  const st = p.stage === 'checks' ? [p.left ? `Checks · ${p.left} to correct` : 'Checks passed · submit', 'warning'] : STATUS[p.stage]
  const dec = { key: 'dec', to: p.stage === 'notstarted' ? '/payroll/runs/start' : '/payroll/runs/dec', name: 'December 2026', sub: 'Monthly · pay date 24/12/2026', gross: p.stage === 'notstarted' ? '—' : '₦74,060,224.07', staff: '207', net: p.stage === 'notstarted' ? '—' : '₦59,062,476.89', paid: p.stage === 'complete' ? '24/12/2026' : '—', status: st }
  const rows = [
    ...(p.stage === 'complete' ? [{ key: 'jan', to: '/payroll/runs/jan', name: 'January 2027', sub: 'Monthly · pay date 25/01/2027', gross: '—', staff: '207', net: '—', paid: '—', status: ['Checks · 0 to correct', 'info'] }] : []),
    dec,
    ...PAST_RUNS.map((r) => ({ key: r.id, to: r.id === 'nov' ? '/payroll/runs/nov' : undefined, name: r.name, sub: r.ref, gross: r.gross, staff: r.staff, net: r.net, paid: r.paid, status: ['Paid · locked', 'success'] })),
  ]
  return (
    <Page title="Pay runs" tab sub="Monthly pay runs. A run locks once it is approved; corrections go through a reversal, never an edit."
      actions={p.stage === 'notstarted' && !mobile ? <Btn to="/payroll/runs/start">Start December pay run</Btn> : undefined}>
      <RunTabs value="runs" />
      {mobile && p.stage === 'notstarted' && <Btn block to="/payroll/runs/start">Start December pay run</Btn>}
      {loading ? <Skeleton kind="table" lines={4} /> : (
        <PayTable cols={[{ label: 'Pay run', w: '24%' }, { label: 'Gross', right: true }, { label: 'Staff', right: true, w: '8%' }, { label: 'Net', right: true }, { label: 'Paid on', w: '13%' }, { label: 'Status', w: '20%' }]}
          rows={rows.map((r) => ({
            key: r.key, to: r.to, title: r.name, sub: r.net !== '—' ? `${r.net} net · ${r.staff} staff` : `${r.staff} staff · ${r.sub}`, end: <Badge tone={r.status[1]}>{r.status[0]}</Badge>,
            cells: [<Two a={r.name} b={r.sub} />, r.gross, r.staff, r.net, r.paid, <Badge tone={r.status[1]}>{r.status[0]}</Badge>],
          }))} />
      )}
      {mobile && (
        <section className="stack gsm">
          <h2 className="label c2">More in Payroll</h2>
          <div className="list card flush">
            {[['Salary Structures', '/payroll/structures'], ['Loans and Advances', '/payroll/loans'], ['Cooperative', '/payroll/cooperative'], ['Expenses', '/payroll/expenses'], ['Statutory', '/payroll/statutory'], ['Reports', '/payroll/reports'], ['Memos', '/payroll/memos']].map(([t, to]) => (
              <Row key={to} title={t} to={to} />
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}

/* ---------------- Start a pay run (F1 · 01, 10, 12) ---------------- */
export function StartRun() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [period, setPeriod] = useState('dec')
  const [date, setDate] = useState('24/12/2026')
  if (!['notstarted', 'none'].includes(p.stage)) return <Navigate to="/payroll/runs/dec" replace />
  const start = () => {
    if (period === 'off') { nav('/payroll/runs/oneoff/new'); return }
    p.put('started', true)
    p.put('checkFailed', !p.s.online || undefined)
    p.put('checking', Date.now() + 2500)
    nav('/payroll/runs/dec', { replace: true })
  }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs">Cancel</Btn><Btn block={mobile} onClick={start}>Start run and check</Btn></>
  return (
    <Page title="Start a pay run" back="/payroll/runs" backLabel="Pay runs" sub="Select the month and pay date. Inputs are locked when the run starts, so late changes go to next month or an off-cycle run." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="pay-minis">
        <div className="card stack g2xs pay-mini"><span className="small c2">Last run</span><span className="h3 num">₦54,427,550.00</span><span className="small c2 num">November 2026 · paid 25/11/2026</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Staff now</span><span className="h3 num">207</span><span className="small c2">2 joined, none left since November</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Next pay date</span><span className="h3 num">24/12/2026</span><span className="small c2">Set in Settings › Payroll</span></div>
      </div>
      <div className="card stack glg">
        <div className="form-grid">
          <Select label="Period" required value={period} onChange={setPeriod} options={[
            { value: 'dec', label: 'December 2026 (01/12 – 31/12)', sub: '01/12 – 31/12/2026 · not started' },
            { value: 'jan', label: 'January 2027', sub: 'Opens after December is paid', disabled: true },
            { value: 'off', label: 'Off-cycle run', sub: 'One-off payments outside the month' },
          ]} />
          <DateField label="Pay date" required value={date} onChange={setDate} min={new Date(2026, 11, 21)} help="Thursday. Staff are paid and get payslips on this date." />
        </div>
        <Details variant="stacked" rows={[
          ['Staff included', '207 active staff'],
          ['Changes since November', '2 new starters (Hauwa Sani, Bello Sule) · 1 leaving on 31/12 (Tunde Bakare)'],
          ['Timesheet', <span className="num">21/11 – 20/12/2026 · locked by Funke Adeyemi 20/12, 18:05</span>],
          ['Approved extras', <span className="num">Overtime ₦412,860.43 (23 staff) · leave allowance ₦4,836,000.00 (31 staff on annual leave this month)</span>],
          ['Pay effects from HR', <span className="num">Unpaid suspension −₦63,636.36 (1 staff)</span>],
        ]} />
        {!mobile && <div className="row gsm">{btns}</div>}
      </div>
    </Page>
  )
}

/* ---------------- The December run ---------------- */
function RunHead({ sub }: { sub: ReactNode }) {
  return <p className="body c2 num">{sub}</p>
}

export function RunPage() {
  const p = usePay()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const st = p.stage
  if (st === 'notstarted' || st === 'none') return <Navigate to="/payroll/runs/start" replace />
  const steps = <Stepper steps={runSteps(p.f, st)} />
  const page = (sub: ReactNode, body: ReactNode, actions?: ReactNode, bar?: ReactNode) => (
    <Page title="Pay run · December 2026" back="/payroll/runs" backLabel="Pay runs" actions={!mobile ? actions : undefined} bar={mobile ? bar : undefined}>
      <RunHead sub={sub} />
      {!mobile && steps}
      {body}
    </Page>
  )
  if (st === 'checking') {
    return page('Checking 207 staff', <div className="card stack gmd"><Skeleton lines={3} card={false} /><p className="body"><b>Checking 207 staff</b></p><p className="body c2">This takes about a minute. You can leave this page; you will be notified when the checks are ready.</p></div>)
  }
  if (st === 'failed') {
    return page('Checks stopped', <div className="card"><Empty icon={<WarningCircleIcon />} title="The checks could not be completed" action={<Btn icon={<ArrowCounterClockwiseIcon />} onClick={() => { p.put('checkFailed', !p.s.online || undefined); p.put('checking', Date.now() + 2500) }}>Try again</Btn>}>The tax tables for 2027 could not be loaded. Nothing was changed. Try again; if it keeps failing, contact WorkMerate support.</Empty></div>)
  }
  if (st === 'checks') return <ChecksView />
  const c = p.dec('run', 'chidi'), m = p.dec('run', 'md')
  if (st === 'review' || st === 'second') {
    const who = st === 'review' ? 'Chidi Nwosu’s finance review' : 'Adebayo Okafor’s second approval'
    return page(`Submitted by you on ${p.sent('run')?.at}`, <>
      <Alert tone="info" title={`Waiting for ${who}`}>{st === 'review' ? `Submitted ${p.sent('run')?.at}. Nothing goes out until the Managing Director (MD) gives second approval.` : `Chidi Nwosu approved the finance review on ${c?.at}. Nothing goes out until the Managing Director (MD) approves.`}</Alert>
      <Totals title="December 2026" rows={[['PAYE (income tax)', '₦7,011,077.86'], ['Pension (8% + 10%)', '₦9,289,084.09']]} total={['Net pay · 207 staff', '₦59,062,476.89']} />
      <p className="small c2">You can view the run but not edit it. Payslips, the bank file and the journal are made after second approval.</p>
      {!mobile && <div><Btn v="secondary" onClick={() => p.toast(`Reminder sent to ${st === 'review' ? 'Chidi Nwosu' : 'Adebayo Okafor'}.`)}>Send reminder</Btn></div>}
    </>, <Btn v="secondary" to="/payroll/runs/dec/register">View register</Btn>, <Btn block v="secondary" onClick={() => p.toast(`Reminder sent to ${st === 'review' ? 'Chidi Nwosu' : 'Adebayo Okafor'}.`)}>Send reminder</Btn>)
  }
  if (st === 'sentback') {
    const att = !!p.get('run:attached')
    const btns = <><Btn block={mobile} disabled={!att} onClick={() => nav('/payroll/runs/dec/submit')}>Submit again</Btn><Btn block={mobile} v="secondary" icon={<PaperclipIcon />} onClick={() => pickFile((name) => { p.put('run:attached', name); p.toast(`Overtime list attached: ${name}`) })} disabled={att}>{att ? 'Overtime list attached' : 'Attach the overtime list'}</Btn></>
    return page(`Returned by Chidi Nwosu on ${c?.at.replace('17:20', '17:05')}`, <>
      <Alert tone="warning" title="Chidi Nwosu returned the run"><span className="num">“{c?.text}” · {c?.at.replace('17:20', '17:05')}</span></Alert>
      <p className="body c2">The run is open again. Attach the overtime list, then submit. Totals have not changed.</p>
      <Totals title="December 2026" rows={[['Overtime · 23 staff', '₦412,860.43']]} total={['Net pay · 207 staff', '₦59,062,476.89']} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </>, undefined, <div className="stack gsm">{btns}</div>)
  }
  if (st === 'rejected') {
    const removed = !!p.get('run:nobank')
    const btns = <><Btn block={mobile} v={removed ? 'primary' : 'secondary'} onClick={() => (removed ? nav('/payroll/runs/dec/submit') : nav('/payroll/runs'))}>{removed ? 'Submit again' : 'Back to pay runs'}</Btn>{!removed && <Btn block={mobile} onClick={() => { p.put('run:nobank', true); p.toast('Hauwa Sani’s bank change is out of this run. Her pay waits as an off-cycle payment.') }}>Remove the bank change</Btn>}</>
    return page(`Rejected by Adebayo Okafor on ${m?.at}`, <>
      <Alert tone="error" title="Adebayo Okafor (Managing Director) did not approve the run"><span className="num">“{m?.text}” · {m?.at}</span></Alert>
      <Details variant="stacked-boxed" rows={[
        ['Next steps', removed ? 'Hauwa’s bank change is out of the run. Submit again; Chidi Nwosu reviews it again before the Managing Director.' : 'Take Hauwa’s bank change out of the run, then submit again. Chidi Nwosu reviews it again before the Managing Director.'],
        ['Hauwa Sani’s pay', <span className="num">₦221,862.25 waits as an off-cycle payment until HR confirms her account</span>],
        ['Pay date', <span className="num">Still 24/12/2026 if approved by 23/12, 15:00</span>],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </>, undefined, <div className="stack gsm">{btns}</div>)
  }
  if (st === 'payout') {
    const btns = <><Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('bank-file')}>Download bank file</Btn><Btn block={mobile} onClick={() => nav('/payroll/runs/dec/paid')}>Mark bank file as paid</Btn></>
    return page(`Approved ${m?.at.slice(0, 10)} · pay date Thursday 24/12/2026`, <>
      <Alert tone="success" title={`Approved by Adebayo Okafor on ${m?.at.replace(', ', ' at ')}`}>Registry number MCG/FIN/2026/471. The journal posted itself; finish the bank file and payslips.</Alert>
      <div className="list card flush">
        <div className="lrow"><span className="t"><span className="n">Journal posted to Workmerate ERP</span><span className="s num">JV-2026-0347 · {m?.at} · debits = credits ₦80,702,030.82</span></span><span className="end"><Badge tone="success">Posted</Badge></span></div>
        <div className="lrow"><span className="t"><span className="n">Bank payment file</span><span className="s num">NIBSS file · 207 payments · ₦59,062,476.89 · send by 23/12, 15:00</span></span><span className="end"><Badge tone="warning">To send</Badge></span></div>
        <div className="lrow"><span className="t"><span className="n">Publish payslips</span><span className="s num">On pay day, 24/12/2026, 06:00 · app and email; 4 staff without email get a text</span></span><span className="end"><Badge>Waiting</Badge></span></div>
      </div>
      {!mobile && <div className="row gsm">{btns}</div>}
    </>, undefined, <div className="stack gsm">{btns}</div>)
  }
  // complete: the locked run (F7 · 19)
  const btns = <><Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('run-summary', 'dec')}>Download summary</Btn><Btn block={mobile} onClick={() => nav('/payroll/runs/dec/reverse')}>Reverse a payslip</Btn></>
  return page('Complete · locked 24/12/2026', <>
    <Alert tone="info" icon={<LockIcon />} title="This pay period is locked">Approved 22/12/2026 and paid 24/12/2026. To correct someone’s pay, reverse their payslip and pay the right amount in a correction run. Nothing is edited.</Alert>
    <div className="pay-minis">
      <div className="card stack g2xs pay-mini"><span className="small c2">Net pay · 207 staff</span><span className="h3 num">₦59,062,476.89</span><span className="small c2 num">Paid 24/12/2026</span></div>
      <div className="card stack g2xs pay-mini"><span className="small c2">Registry number</span><span className="h3 num">MCG/FIN/2026/471</span><span className="small c2">Signed by Adebayo Okafor</span></div>
      <div className="card stack g2xs pay-mini"><span className="small c2">Journals</span><span className="h3 num">JV-2026-0347 · 0352</span><span className="small c2">Pay run and payment entry</span></div>
    </div>
    {p.sent('corr') && <CorrNote />}
    {!mobile && <div className="row gsm">{btns}</div>}
  </>, undefined, <div className="stack gsm">{btns}</div>)
}

function CorrNote() {
  const p = usePay()
  const st = p.state('corr')
  const tone = st === 'approved' ? 'success' : st === 'rejected' ? 'error' : 'info'
  const text = st === 'approved' ? 'Bello Sule’s correction was approved: ₦7,990.00 on 30/12/2026.' : st === 'rejected' ? 'Chidi Nwosu did not approve Bello Sule’s correction.' : 'Bello Sule’s correction is waiting for Chidi Nwosu’s second approval.'
  return <Alert tone={tone} title="Correction · Bello Sule">{text} <Link className="link" to="/payroll/runs/dec/reverse/sent">Open it</Link></Alert>
}

/* ---------------- Pre-run checks (F1 · 02, 18, 24) ---------------- */
function ChecksView() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const bello = !!p.get('fix:bello'), hauwa = !!p.get('fix:hauwa')
  const left = p.left
  const sub = left === 4 ? '207 staff checked on 21/12/2026, 08:10 · 4 to correct · 6 to review' : left ? 'Checked again 21/12/2026, 09:02 · 2 to correct · 6 to review' : 'Checked again 21/12/2026, 09:20 · 0 to correct · 6 reviewed'
  const again = () => { p.put('checkFailed', !p.s.online || undefined); p.put('checking', Date.now() + 2500) }
  const submit = <Btn block disabled={left > 0} onClick={() => nav('/payroll/runs/dec/submit')}>{left ? 'Submit for review' : 'Submit for finance review'}</Btn>
  const must = (
    <Section title={`Required corrections before you submit · ${left}`}>
      <div className="stack gxs">
        {!bello && <Issue tone="error" title="Missing tax ID · Bello Sule" sub="PAYE (income tax) cannot go to Kano State without it. Add it from his tax office letter." count="1 staff" to="/payroll/runs/dec/fix/bello" />}
        {!bello && <Issue tone="error" title="Missing RSA PIN · Bello Sule" sub="His pension cannot go to a pension fund administrator (PFA) without his Retirement Savings Account (RSA) PIN." count="1 staff" to="/payroll/runs/dec/fix/bello" />}
        {!hauwa && <Issue tone="error" title="PFA does not match RSA PIN · Hauwa Sani" sub="The PFA will reject this pension payment." count="1 staff" to="/payroll/runs/dec/fix/hauwa" />}
        {!hauwa && <Issue tone="error" title="Two staff share one bank account · Hauwa Sani and Fatima Bako" sub="Possible typing mistake or ghost worker. Check Hauwa’s new account." count="2 staff" to="/payroll/runs/dec/fix/hauwa" />}
      </div>
    </Section>
  )
  const look = left === 4 ? (
    <Section title="Items for review · 6">
      <div className="stack gxs">{LOOK_AT.map((x, i) => <Issue key={x.title} tone="warning" title={x.title} sub={x.sub} count={x.count} to={i === 5 || i === 1 || i === 2 ? '/payroll/runs/dec/register' : undefined} />)}</div>
    </Section>
  ) : left ? (
    <Section title="Items for review · 6"><Issue tone="warning" title="6 to review" sub="Disciplinary pay effect, bank change, new staff, leaving, overtime, pay changed by more than 20%." count="6" to="/payroll/runs/dec/register" /></Section>
  ) : null
  const passed = left === 4 ? (
    <Section title="Passed · 9">
      <div className="stack gxs">
        <Issue tone="success" title="Tax rules up to date" sub="Nigeria Tax Act 2025, effective 01/01/2026." count="207 staff" />
        <Issue tone="success" title="Deductions within one-third of pay" sub="Loans and cooperative stay under one-third for everyone." count="207 staff" />
        <Issue tone="success" title="No one is paid below the national minimum wage" sub="₦70,000.00 a month." count="207 staff" />
        <Issue tone="success" title="Timesheet locked" sub="21/11 – 20/12/2026, locked by HR." count="207 staff" />
        <Issue tone="success" title="Pension rates correct" sub="8% from staff and 10% from McGeorge." count="207 staff" />
        <Issue tone="success" title="NHF taken only from staff who joined it" sub="National Housing Fund (NHF), 2.5% of basic pay." count="199 staff" />
        <Issue tone="success" title="Loan repayments match the loan schedules" sub="Staff loans and salary advances." count="34 loans" />
        <Issue tone="success" title="Leave allowance paid once in 2026" sub="No one receives it twice." count="31 staff" />
        <Issue tone="success" title="No one is paid after their last day" sub="Everyone who left before December is off the run." count="207 staff" />
      </div>
    </Section>
  ) : null
  const totals = <Totals title="Totals for this run" rows={RUN_TOTALS} total={[left ? 'Net pay' : 'Net pay · 207 staff', '₦59,062,476.89']} />
  const aside = <>
    {totals}
    {left === 4 && <Totals title="Employer costs" rows={[['Employer pension (10%)', '₦5,160,602.27'], ['Employee compensation (NSITF, 1%)', '₦740,602.24']]} />}
    {!mobile && submit}
    {left > 0 && <p className="small c2">Correct the {left} issues first. The others require review but do not prevent submission.</p>}
    {!left && !mobile && <Btn block v="secondary" to="/payroll/runs/dec/register">View register</Btn>}
  </>
  return (
    <Page title="Pay run · December 2026" back="/payroll/runs" backLabel="Pay runs"
      actions={!mobile ? <div className="row gsm"><Btn v="secondary" to="/payroll/runs/dec/register">View register</Btn><Btn v="secondary" onClick={again}>Run checks again</Btn></div> : undefined}
      bar={mobile ? <div className="stack gsm">{submit}</div> : undefined}>
      <p className="body c2 num">{sub}</p>
      {!mobile && <Stepper steps={runSteps(p.f, 'checks')} />}
      {left === 2 && bello && !hauwa && <Alert tone="success" title="Bello Sule’s details are saved">His tax ID and RSA PIN passed the checks. 2 issues are left, both for Hauwa Sani.</Alert>}
      {left === 2 && hauwa && !bello && <Alert tone="success" title="Hauwa Sani’s details are saved">Her PFA and bank account passed the checks. 2 issues are left, both for Bello Sule.</Alert>}
      {!left && <Alert tone="success" title="All checks passed">No corrections outstanding. You have opened the 6 to review. Hauwa’s bank change goes to the Managing Director (MD) with the run.</Alert>}
      {mobile && <div className="row gsm"><Btn v="secondary" block to="/payroll/runs/dec/register">View register</Btn><Btn v="secondary" block onClick={again}>Run checks again</Btn></div>}
      <TwoCol main={<>{left > 0 && must}{look}{passed}</>} aside={aside} />
    </Page>
  )
}

/* ---------------- Fix Bello Sule (F1 · 03) and Hauwa Sani (F1 · 20) ---------------- */
export function FixBello() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [tin, setTin] = useState('23845571-0001')
  const [office, setOffice] = useState('kano')
  const [pfa, setPfa] = useState(PFAS[0])
  const [pin, setPin] = useState('PEN100459382716')
  const [tried, setTried] = useState(false)
  const bad = !tin.trim() || !/^PEN\d{12}$/.test(pin.trim())
  const save = () => { setTried(true); if (bad) return; p.put('fix:bello', true); p.toast('Saved. Bello Sule’s tax ID and RSA PIN passed the checks.'); nav('/payroll/runs/dec', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/dec">Cancel</Btn><Btn block={mobile} onClick={save}>Save and check again</Btn></>
  return (
    <Page title="Fix · Bello Sule" back="/payroll/runs/dec" backLabel="Pre-run checks" width="form" sub={<span className="num">Driver · Operations, Kano · MCG-0265 · joined 01/12/2026</span>} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Alert tone="error" title="Missing tax ID">PAYE (income tax) cannot go to Kano State without it.</Alert>
      <Alert tone="error" title="Missing RSA PIN">His pension cannot go to a pension fund administrator (PFA) without his Retirement Savings Account (RSA) PIN.</Alert>
      <div className="form-grid">
        <Field label="Tax ID (TIN)" required value={tin} onChange={setTin} help="From his Kano State tax office letter" error={tried && !tin.trim() ? 'Enter his tax ID.' : undefined} />
        <Select label="State tax office" required value={office} onChange={setOffice} options={[{ value: 'kano', label: 'Kano State Internal Revenue Service' }, { value: 'lagos', label: 'Lagos State Internal Revenue Service' }]} />
        <Select label="Pension fund administrator (PFA)" required value={pfa} onChange={setPfa} options={PFAS.map((x, i) => ({ value: x, label: x, sub: i === 0 ? 'PenCom says his RSA PIN is here' : undefined }))} />
        <Field label="RSA PIN" required value={pin} onChange={setPin} help={pfa === PFAS[0] ? 'Checked with PenCom: it belongs to Stanbic IBTC' : undefined} error={(tried && !/^PEN\d{12}$/.test(pin.trim())) ? 'An RSA PIN is PEN and 12 digits.' : pfa !== PFAS[0] ? 'PenCom says this RSA PIN is with Stanbic IBTC Pension Managers.' : undefined} />
      </div>
      <p className="small c2">Saved to his staff record and the audit log. HR is notified, because they normally collect these at onboarding.</p>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function FixHauwa() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [pfa, setPfa] = useState('ARM Pension Managers')
  const [bank, setBank] = useState('Zenith Bank')
  const [acct, setAcct] = useState('2214598830')
  const [tried, setTried] = useState(false)
  const bad = !/^\d{10}$/.test(acct) || pfa !== 'ARM Pension Managers'
  const save = () => { setTried(true); if (bad) return; p.put('fix:hauwa', true); p.toast('Saved. Hauwa Sani’s PFA and bank account passed the checks.'); nav('/payroll/runs/dec', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/dec">Cancel</Btn><Btn block={mobile} onClick={save}>Save and check again</Btn></>
  return (
    <Page title="Fix · Hauwa Sani" back="/payroll/runs/dec" backLabel="Pre-run checks" width="form" sub={<span className="num">HR officer · Kano · MCG-0264 · joined 01/12/2026</span>} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Alert tone="error" title="PFA does not match RSA PIN">PenCom says PEN••••••7713 is with ARM Pension Managers, not Leadway Pensure.</Alert>
      <Alert tone="error" title="Same bank account as Fatima Bako">Zenith Bank ••••4419 is already Fatima’s salary account.</Alert>
      <div className="form-grid">
        <Select label="Pension fund administrator (PFA)" required value={pfa} onChange={setPfa} options={PFAS.map((x) => ({ value: x, label: x }))} error={tried && pfa !== 'ARM Pension Managers' ? 'PenCom says her RSA PIN is with ARM Pension Managers.' : undefined} />
        <Select label="Bank" required value={bank} onChange={setBank} options={BANKS.map((x) => ({ value: x, label: x }))} />
        <Field label="Account number (NUBAN)" required inputMode="numeric" maxLength={10} value={acct} onChange={(v) => setAcct(v.replace(/\D/g, ''))} error={tried && !/^\d{10}$/.test(acct) ? 'Enter the 10-digit account number.' : undefined}
          help={/^\d{10}$/.test(acct) ? 'Bank name check: HAUWA SANI · matches her record' : undefined} />
        <Field label="Name on the account" value={/^\d{10}$/.test(acct) ? 'HAUWA SANI' : ''} readOnly />
      </div>
      <Alert tone="info">A change to bank details needs a second approval. It goes to Adebayo Okafor (Managing Director) with this pay run, and Hauwa receives a text.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Register (F1 · 26, 28) ---------------- */
export function Register() {
  const p = usePay()
  const mobile = useIsMobile()
  const [show, setShow] = useState('all')
  const [term, setTerm] = useState('')
  const lists = usePayLists()
  const all = lists ? lists.registerRows() : REGISTER
  const rows = all.filter((r) => (show === 'all' || r.groups.includes(show)) && `${r.name} ${r.dept}`.toLowerCase().includes(term.trim().toLowerCase()))
  return (
    <Page title="Register · December 2026" back="/payroll/runs/dec" backLabel={p.stage === 'checks' ? 'Pre-run checks' : 'Pay run · December 2026'} sub="Every employee’s pay, coloured by change from November."
      actions={!mobile ? <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('register', 'dec')}>Download Excel</Btn> : undefined}>
      <div className="row gmd wrap-row">
        <FilterChip label="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All staff · 207' }, { value: 'more20', label: 'Changed by more than 20% · 33' }, { value: 'new', label: 'New staff · 2' }, { value: 'leaving', label: 'Leaving · 1' }, { value: 'hr', label: 'Pay effects from HR · 1' }]} />
        <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search by name or department" aria-label="Search the register" value={term} onChange={(e) => setTerm(e.target.value)} /></label>
      </div>
      <div className="pay-minis">
        <div className="card stack g2xs pay-mini"><span className="small c2">November net</span><span className="h3 num">₦54,427,550.00</span><span className="small c2">205 staff</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">December net</span><span className="h3 num">₦59,062,476.89</span><span className="small c2">207 staff</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Change</span><span className="h3 num">+₦4,634,926.89</span><span className="small c2">+8.5% · mostly leave allowance</span></div>
      </div>
      <PayTable cols={[{ label: 'Staff', w: '17%' }, { label: 'Department', w: '15%' }, { label: 'November net', right: true, w: '13%' }, { label: 'December net', right: true, w: '13%' }, { label: 'Change', w: '11%' }, { label: 'Reason' }]}
        reset={`${show}|${term}`} empty={<Empty icon={<MagnifyingGlassIcon />} title="Nothing matches">Try another name, or show all staff.</Empty>}
        rows={rows.map((r) => ({ key: r.name, title: r.name, sub: `${r.dept} · ${r.nov} → ${r.dec} · ${r.why}`, end: <Badge tone={r.tone}>{r.change}</Badge>,
          cells: [r.name, r.dept, r.nov, r.dec, <Badge tone={r.tone}>{r.change}</Badge>, <span className="small c2">{r.why}</span>] }))} />
      <p className="small c2">Blue is a rise, amber a fall of more than 20%, grey no significant change. Download the full register as Excel.</p>
      {mobile && <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('register', 'dec')}>Download Excel</Btn>}
    </Page>
  )
}

/* ---------------- Submit for finance review (F1 · 04) ---------------- */
export function SubmitRun() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [note, setNote] = useState(RUN_NOTE)
  if (!['checks', 'sentback', 'rejected'].includes(p.stage) || p.left) return <Navigate to="/payroll/runs/dec" replace />
  const go = () => {
    const at = p.sent('run') ? '21/12/2026, 17:45' : '21/12/2026, 16:10'
    p.send('run', at, { note: note.trim() })
    nav('/payroll/runs/dec', { replace: true })
    p.toast({ text: 'Submitted. Chidi Nwosu has been notified.', tone: 'success' })
  }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/dec">Cancel</Btn><Btn block={mobile} onClick={go}>Submit</Btn></>
  return (
    <Page title="Submit for finance review" back="/payroll/runs/dec" backLabel="Pay run · December 2026" width="form" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <p className="body">Chidi Nwosu (finance controller) checks the run first. Then Adebayo Okafor (Managing Director) gives the second approval. You cannot change the run after you submit; to change it, ask them to return it.</p>
      <Details variant="stacked-boxed" rows={[['Net pay', <span className="num">₦59,062,476.89 · 207 staff</span>], ['Pay date', <span className="num">Thursday 24/12/2026</span>], ['Bank changes going with it', p.get('run:nobank') ? 'None (Hauwa Sani’s is paid separately once HR confirms it)' : <span className="num">Hauwa Sani (Zenith Bank ••••8830)</span>]]} />
      <Field label="Note for Chidi and the Managing Director" optional multiline value={note} onChange={setNote} maxLength={500} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Mark the bank file as paid (F1 · 47) and complete (F1 · 07) ---------------- */
export function MarkPaid() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [date, setDate] = useState('23/12/2026')
  const [ref, setRef] = useState('GTB/NIBSS/231226/00471')
  const [amt, setAmt] = useState('₦59,062,476.89')
  const [file, setFile] = useState<string | undefined>('GTBank_NIBSS_confirmation_23-12-2026.pdf')
  const [tried, setTried] = useState(false)
  if (p.stage !== 'payout') return <Navigate to="/payroll/runs/dec" replace />
  const ok = !!ref.trim() && amt === '₦59,062,476.89' && !!file
  const go = () => { setTried(true); if (!ok) return; p.put('run:paid', { at: '23/12/2026' }); nav('/payroll/runs/dec/complete', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/dec">Cancel</Btn><Btn block={mobile} onClick={go}>Mark as paid</Btn></>
  return (
    <Page title="Mark the bank file as paid" back="/payroll/runs/dec" backLabel="Pay run · December 2026" width="form" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <p className="body">When the bank confirms the transfer, record it here. The payment entry then posts to Workmerate ERP (net pay payable against the salaries bank account).</p>
      <div className="form-grid">
        <DateField label="Paid on" required value={date} onChange={setDate} />
        <Select label="From account" required value="gtb" onChange={() => {}} options={[{ value: 'gtb', label: 'GTBank ••••0917 · salaries' }]} />
        <Field label="Bank reference" required value={ref} onChange={setRef} error={tried && !ref.trim() ? 'Enter the bank reference.' : undefined} />
        <Field label="Amount" required value={amt} onChange={setAmt} error={amt !== '₦59,062,476.89' ? 'This does not match the bank file (₦59,062,476.89).' : undefined} help={amt === '₦59,062,476.89' ? 'Amount matches the bank file · ₦59,062,476.89 · 207 payments' : undefined} />
      </div>
      <Upload label="Bank confirmation" required file={file} onFile={setFile} hint="PDF or image" />
      {tried && !file && <p className="small ce">Attach the bank’s confirmation.</p>}
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function RunComplete() {
  const p = usePay()
  const mobile = useIsMobile()
  if (p.stage !== 'complete') return <Navigate to="/payroll/runs/dec" replace />
  return (
    <Page title="Pay run · December 2026" back="/payroll/runs" backLabel="Pay runs" bar={mobile ? <Btn block to="/payroll/statutory">Open statutory</Btn> : undefined}>
      <p className="body c2 num">Complete · locked 24/12/2026</p>
      {!mobile && <Stepper steps={runSteps(p.f, 'complete')} />}
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="December 2026 pay run is complete"><span className="num">207 staff paid ₦59,062,476.89 on 24/12/2026. Payslips sent 24/12, 06:00. The pay period is now locked.</span></ResultHead>
      <div className="pay-minis">
        <div className="card stack g2xs pay-mini"><span className="small c2">Payslips opened</span><span className="h3 num">118 of 207</span><span className="small c2 num">Sent 24/12/2026, 06:00</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Payment entry</span><span className="h3 num">JV-2026-0352</span><span className="small c2 num">Posted when marked paid, 23/12</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Period</span><span className="h3">Locked</span><span className="small c2">Changes go through a reversal</span></div>
      </div>
      <Section title="Next: remittances from this run">
        <div className="list card flush">
          <div className="lrow"><span className="t"><span className="n num">Pension · ₦9,289,084.09 · 6 PFAs</span><span className="s num">Due 06/01/2027 · within 7 working days of pay day</span></span><span className="end"><Badge tone="info">Due</Badge></span></div>
          <div className="lrow"><span className="t"><span className="n num">PAYE (income tax) · ₦7,011,077.86</span><span className="s num">Lagos ₦4,384,516.10 · Kano ₦2,626,561.76 · due 10/01/2027</span></span><span className="end"><Badge tone="info">Due</Badge></span></div>
          <div className="lrow"><span className="t"><span className="n num">NHF ₦644,187.50 · NSITF ₦740,602.24</span><span className="s num">Due 25/01/2027 and 31/01/2027</span></span><span className="end"><Badge tone="info">Due</Badge></span></div>
        </div>
      </Section>
      {!mobile && <div className="row gsm"><Btn to="/payroll/statutory">Open statutory</Btn><Btn v="secondary" to="/payroll/runs">Back to pay runs</Btn></div>}
    </Page>
  )
}

/* ---------------- Reverse and correct (F1 · 50, 52, 62) ---------------- */
export function Reverse() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [staff, setStaff] = useState('bello')
  const [date, setDate] = useState('30/12/2026')
  const [why, setWhy] = useState('Paid at Grade 3 · Step 2. His offer letter MCG/HR/2026/0172 says Step 3 (₦140,000.00 a month).')
  const [tried, setTried] = useState(false)
  if (p.stage !== 'complete') return <Navigate to="/payroll/runs/dec" replace />
  const go = () => { setTried(true); if (!why.trim()) return; p.send('corr', '28/12/2026, 10:15', { why }); nav('/payroll/runs/dec/reverse/sent', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/dec">Cancel</Btn><Btn block={mobile} onClick={go}>Send for second approval</Btn></>
  return (
    <Page title="Reverse and correct a payslip" back="/payroll/runs/dec" backLabel="Pay run · December 2026" width="form" sub="December 2026 is locked, so the old payslip is reversed and a correction run pays the right amount." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        <Select label="Staff" required value={staff} onChange={setStaff} options={[{ value: 'bello', label: 'Bello Sule · MCG-0265 · Driver' }]} />
        <DateField label="Pay the difference on" required value={date} onChange={setDate} min={new Date(2026, 11, 28)} />
      </div>
      <Field label="Issue" required multiline value={why} onChange={setWhy} error={tried && !why.trim() ? 'Describe the error.' : undefined} />
      <Section title="December payslip · was → will be">
        <Details variant="stacked-boxed" rows={[...CORR_ROWS.map(([k, v]) => [k, <span className="num">{v}</span>] as [ReactNode, ReactNode]), [<b>To pay him now</b>, <b className="num">₦7,990.00</b>]]} />
      </Section>
      <Details variant="stacked" rows={[['What happens', 'His December payslip is reversed (journal reversed too) and a correction run pays the right amount. He sees both payslips.'], ['Second approval', 'Chidi Nwosu · under ₦250,000.00, so the Managing Director (MD) is not needed']]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function ReverseSent() {
  const p = usePay()
  const st = p.state('corr')
  const d = p.dec('corr', 'chidi')
  if (st === 'none') return <Navigate to="/payroll/runs/dec" replace />
  if (st === 'rejected') {
    return (
      <Page title="Pay run · December 2026" back="/payroll/runs" backLabel="Pay runs" width="narrow">
        <Alert tone="error" title="Chidi Nwosu did not approve the correction"><span className="num">“{d?.text}” · {d?.at}</span></Alert>
        <p className="body c2">Bello Sule’s December payslip stays as it is. If you think it is still wrong, contact HR for his signed offer letter.</p>
        <div><Btn to="/payroll/runs">Back to pay runs</Btn></div>
      </Page>
    )
  }
  if (st === 'approved') return <ResultPage title="Correction approved" head="Reversed and corrected" text="Bello Sule receives ₦7,990.00 on 30/12/2026 and sees both payslips." back="/payroll/runs" backLabel="Pay runs" button="Back to pay runs"
    rows={[['Reversal journal', 'JV-2026-0361'], ['Correction run', 'CR-2026-12-01 · journal JV-2026-0362'], ['Approved', `Chidi Nwosu · ${d?.at}`]]} />
  return <ResultPage title="Correction sent" tone="info" head="Waiting for Chidi Nwosu’s second approval" text="Sent 28/12/2026, 10:15. Nothing changes until he approves." back="/payroll/runs" backLabel="Pay runs" button="Back to pay runs"
    rows={[['Staff', 'Bello Sule · Driver · Operations, Kano'], ['Correction', '₦7,990.00 net, paid 30/12/2026'], ['Reason', 'Paid at Step 2; offer letter says Step 3']]} />
}

/* ---------------- November (F1 · 66) and January (F1 · 64) ---------------- */
export function NovRun() {
  const p = usePay()
  const mobile = useIsMobile()
  const steps = ['Done 20/11', '0 to correct', 'Ibrahim · 20/11', 'Chidi · 23/11', 'Adebayo · 24/11', 'JV-2026-0318', 'Sent 24/11', 'Sent 24/11']
  return (
    <Page title="Pay run · November 2026" back="/payroll/runs" backLabel="Pay runs" actions={!mobile ? <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('run-summary', 'nov')}>Download summary</Btn> : undefined}>
      <p className="body c2 num">Complete · paid 25/11/2026 · locked</p>
      <Alert tone="success" title="November 2026 pay run is complete"><span className="num">205 staff paid ₦54,427,550.00 on 25/11/2026. Locked since 24/11/2026.</span></Alert>
      {!mobile && <Stepper steps={['Prepare', 'Checks', 'Submit', 'Finance review', 'Second approval', 'Journal', 'Bank file', 'Payslips'].map((l, i) => ({ label: l, sub: steps[i], state: 'done' }))} />}
      <TwoCol
        main={<Totals title="November 2026" rows={[['Gross pay', '₦68,450,000.00'], ['PAYE (income tax)', '₦6,061,150.00'], ['Pension (8% + 10%)', '₦9,240,300.00'], ['National Housing Fund (NHF)', '₦640,500.00'], ['Employee compensation (NSITF)', '₦684,500.00']]} total={['Net pay · 205 staff', '₦54,427,550.00']} />}
        aside={<Details variant="stacked-boxed" rows={[['Signed approval · MCG/FIN/2026/412', <span className="num">Adebayo Okafor · 24/11/2026, 08:52</span>], ['Journal JV-2026-0318', <span className="num">Posted 24/11/2026 · balanced</span>], ['Payslips · 205', <span className="num">Sent 24/11/2026, 10:15 · 131 opened in the first week</span>]]} />} />
      {mobile && <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('run-summary', 'nov')}>Download summary</Btn>}
    </Page>
  )
}

export function JanRun() {
  const p = usePay()
  const out = slipsOf(p.f).filter((x) => x.month === '2027-01' && ['Done', 'Waiting', 'Reversal waiting'].includes(slipState(p.f, x)))
  const look: [string, string][] = [
    ['Rent relief starts · Halima Bello', 'Rent ₦900,000.00 a year, tenancy agreement checked 08/12/2026. Relief ₦180,000.00 a year.'],
    ['National Housing Fund (NHF) stopped · Halima Bello', 'She chose to stop from January (recorded 05/12/2026). −₦3,875.00 a month.'],
    ['Loan repayments start · Halima Bello', 'Staff loan ₦600,000.00 · repayment 1 of 12 · ₦50,000.00.'],
    ['One-off allowance · Fatima Bako', 'Relocation allowance ₦150,000.00 for her move to Lagos HQ on 01/02/2027 (letter MCG/HR/2026/0176).'],
    ['New staff, part month · Khadija Umar', 'Starts 04/01/2027 · paid for 28 of 31 days: ₦180,645.16 of ₦200,000.00.'],
    ['Leaver no longer paid · Tunde Bakare', 'Last paid in December; final settlement ₦212,290.91 paid 14/01/2027.'],
  ]
  return (
    <Page title="Pay run · January 2027" back="/payroll/runs" backLabel="Pay runs">
      <p className="body c2 num">Checked 21/01/2027, 08:05 · 0 to correct · 6 to review</p>
      {out.length > 0 && <Alert tone="info" title="Paid by a single payslip">{out.map((x) => slipName(p.f, x)).join(', ')} {out.length === 1 ? 'is not' : 'are not'} paid again in this run.</Alert>}
      <Alert tone="success" title="No issues to correct"><span className="num">207 staff checked on 21/01/2027, 08:05. Pay date Monday 25/01/2027.</span></Alert>
      <TwoCol
        main={<Section title="Items for review · 6"><div className="stack gxs">{look.map(([t, s]) => <Issue key={t} tone="warning" title={t} sub={s} count="1 staff" />)}</div></Section>}
        aside={<Totals title="Halima Bello · December → January" rows={[['PAYE (income tax)', '₦68,764.90 → ₦32,252.00'], ['NHF', '₦3,875.00 → none'], ['Staff loan repayment', 'none → ₦50,000.00']]} total={['Net pay into Access Bank ••••7781', '₦390,484.53 → ₦189,148.00']} />} />
    </Page>
  )
}

/* ---------------- One-off payments (F3 · 02, 01, 03, 20) ---------------- */
export function OneOffs() {
  const p = usePay()
  const mobile = useIsMobile()
  const loading = useLoading()
  const st = p.state('oneoff')
  const musa = st === 'none' ? [] : [{ key: 'musa', name: 'Musa Danjuma', dept: 'Operations · Kano', what: 'Arrears · acting allowance October–November', amount: '₦80,000.00', on: '09/12/2026', status: st === 'approved' ? 'Approved · to pay' : st === 'rejected' ? 'Not approved' : 'Waiting for second approval', to: '/payroll/runs/oneoff/sent' }]
  const own = liveKeys(p.f).filter((k) => onceOf(p.f, k)).sort().reverse().map((k) => { const o = onceOf(p.f, k)!, x = p.state(k); return { name: o.name, key: k, dept: o.dept, what: `${o.type === 'arrears' ? 'Arrears' : 'Allowance or bonus'} · ${o.why}`, amount: fmtNaira(o.amount), on: o.date, status: x === 'approved' ? 'Approved · to pay' : x === 'rejected' ? 'Not approved' : x === 'md' ? 'Waiting for the MD' : 'Waiting for second approval', to: `/payroll/runs/oneoff/p/${k}` } })
  const tone = (s: string) => s.startsWith('Paid') || s.startsWith('Approved') ? 'success' : s === 'Not approved' ? 'error' : 'info'
  return (
    <Page title="One-off payments" tab sub="Arrears, corrections and allowances paid outside the monthly run. Each receives its own payslip and a second approval."
      actions={!mobile ? <Btn to="/payroll/runs/oneoff/new">New one-off payment</Btn> : undefined}>
      <RunTabs value="oneoff" />
      {mobile && <Btn block to="/payroll/runs/oneoff/new">New one-off payment</Btn>}
      {loading ? <Skeleton kind="table" lines={3} /> : (
        <PayTable cols={[{ label: 'Staff', w: '20%' }, { label: 'Description', w: '32%' }, { label: 'Amount', right: true }, { label: 'Pay on' }, { label: 'Status', w: '22%' }]}
          rows={[...own, ...musa, ...ONE_OFFS.map((x) => ({ ...x, key: undefined as string | undefined, to: undefined as string | undefined }))].map((x) => ({ key: x.key ?? x.name, to: x.to, title: x.name, sub: `${x.what} · ${x.amount} · ${x.on}`, end: <Badge tone={tone(x.status)}>{x.status}</Badge>,
            cells: [<Two a={x.name} b={x.dept} />, x.what, x.amount, x.on, <Badge tone={tone(x.status)}>{x.status}</Badge>] }))} />
      )}
    </Page>
  )
}

const fmtNaira = (x: number) => '₦' + x.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export function NewOneOff() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  // A new payment starts empty. One that was not approved opens with what was sent, to amend it.
  const [q] = useSearchParams()
  const edit = q.get('edit') ?? ''
  const again = p.state(edit) === 'rejected'
  const was = again ? (edit === 'oneoff' ? MUSA_ONCE : onceOf(p.f, edit)) : undefined
  const [type, setType] = useState(was?.type ?? '')
  const [staff, setStaff] = useState(was?.who ?? '')
  const [amount, setAmount] = useState(was ? (edit === 'oneoff' ? '61,333.33' : was.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })) : '')
  const [date, setDate] = useState(was?.date ?? '')
  const [why, setWhy] = useState(was?.why ?? '')
  const [tried, setTried] = useState(false)
  if (p.chidi || p.md) return <Navigate to="/payroll/runs/oneoff" replace />
  const people = contractsOf(p.f).filter((c) => c.pay && c.status === 'Running')
  const c = people.find((x) => x.id === staff)
  const n = Number(amount.replace(/[^\d.]/g, '')) || 0
  const tax = onceTax(n), fmt = fmtNaira
  const over = n >= 250000
  const correction = type === 'correction'
  const go = () => {
    setTried(true)
    if (correction) { nav('/payroll/runs/dec/reverse'); return }
    if (!type || !c || !n || !date || !why.trim()) return
    // Musa Danjuma's two months of arrears are the designed example, with its own screens.
    if (edit === 'oneoff' || (c.id === 'musa' && n === 80000 && type === 'arrears' && date === '09/12/2026' && p.state('oneoff') === 'none')) { p.send('oneoff', '08/12/2026, 15:40', { amount: fmt(n), why: why.trim() }); nav('/payroll/runs/oneoff/sent', { replace: true }); return }
    const key = was ? edit : `once-${Date.now()}`
    p.send(key, stampOn('08/12/2026'), { who: c.id, name: c.name, staffId: c.staffId, dept: `${c.dept}, ${c.branch.replace(' HQ', '')}`, type, amount: n, date, why: why.trim(), net: n } satisfies Once)
    nav(`/payroll/runs/oneoff/p/${key}`, { replace: true })
  }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/runs/oneoff">Cancel</Btn><Btn block={mobile} onClick={go}>{correction ? 'Continue to the correction' : 'Send for second approval'}</Btn></>
  return (
    <Page title={was ? 'Amend the one-off payment' : 'New one-off payment'} back="/payroll/runs/oneoff" backLabel="One-off payments" width="form" sub="Paid outside the monthly run. Tax works the same way." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        <Select label="Payment type" required value={type} onChange={setType} options={[
          { value: 'arrears', label: 'Arrears · pay owed for past months', sub: 'Pay owed for past months' },
          { value: 'correction', label: 'Correction', sub: 'Correct a past payslip (more or less) · reversal and correction run' },
          { value: 'allowance', label: 'One-off allowance or bonus', sub: 'Taxed in the month it is paid' },
        ]} error={tried && !type ? 'Select the payment type.' : undefined} />
        <Select label="Staff" required search value={staff} onChange={setStaff} options={people.map((x) => ({ value: x.id, label: x.name, sub: `${x.staffId} · ${x.dept}, ${x.branch.replace(' HQ', '')}` }))} error={tried && !correction && !c ? 'Select a person.' : undefined} />
        <Field label="Amount" required prefix="₦" inputMode="decimal" value={amount} onChange={setAmount} error={tried && !correction && !n ? 'Enter the amount.' : undefined} />
        <DateField label="Pay on" required value={date} onChange={setDate} error={tried && !correction && !date ? 'Select the pay day.' : undefined} />
      </div>
      <Field label="Reason (on the payslip and in the audit log)" required multiline value={why} onChange={setWhy} maxLength={300} count error={tried && !correction && !why.trim() ? 'Enter a reason.' : undefined} />
      {n > 0 && <Section title={staff === 'musa' ? 'Into Zenith Bank ••••3318' : 'Into the salary account on file'}>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">{fmt(n)}</span>], ['PAYE (income tax)', <span className="num">−{fmt(tax)}</span>], [<b>Net payment</b>, <b className="num">{fmt(n - tax)}</b>]]} />
      </Section>}
      {n > 0 && <p className="small c2">{over ? '₦250,000.00 or more, so it also goes to the Managing Director (MD) after Chidi Nwosu.' : 'Under ₦250,000.00, so the Managing Director (MD) does not need to see it. Second approver: Chidi Nwosu.'}</p>}
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

const MUSA_ONCE: Pick<Once, 'who' | 'type' | 'date' | 'why' | 'amount'> = { who: 'musa', type: 'arrears', amount: 80000, date: '09/12/2026', why: 'Acting supervisor in Operations, Kano, until Grace Adamu was promoted to the vacant position. Approved by HR and the MD (memo MCG/HRM/2026/398).' }
/** A one-off payment Ibrahim typed in: where it is, and what was sent. */
export function OncePage() {
  const { key = '' } = useParams()
  const p = usePay()
  const o = onceOf(p.f, key)
  if (!o) return <Navigate to="/payroll/runs/oneoff" replace />
  const st = p.state(key), md = p.dec(key, 'md'), ch = p.dec(key, 'chidi'), last = md ?? ch
  const by = md ? 'Adebayo Okafor (Managing Director)' : 'Chidi Nwosu'
  return (
    <Page title={`One-off payment · ${o.name}`} back="/payroll/runs/oneoff" backLabel="One-off payments" width="form" sub={<span className="num">Sent {p.sent(key)?.at}</span>}>
      {st === 'approved' ? <Alert tone="success" title="Approved"><span className="num">{by} · {last?.at}. {o.name} is paid on {o.date} with a separate payslip.</span></Alert>
        : st === 'rejected' ? <Alert tone="error" title={`${by} did not approve this payment`}><span className="num">“{last?.text}” · {last?.at}</span></Alert>
        : <Alert tone="info" title={st === 'md' ? 'With Adebayo Okafor (Managing Director) for second approval' : 'With Chidi Nwosu for second approval'}>Nothing is paid until it is approved.</Alert>}
      <OnceRows o={o} />
      {st === 'rejected' && !p.chidi && !p.md && <div><Btn to={`/payroll/runs/oneoff/new?edit=${key}`}>Amend and resubmit</Btn></div>}
    </Page>
  )
}
export function OneOffSent() {
  const p = usePay()
  const st = p.state('oneoff')
  const d = p.dec('oneoff', 'chidi')
  const amt = String(p.sent('oneoff')?.data?.amount ?? '₦80,000.00')
  if (st === 'none') return <Navigate to="/payroll/runs/oneoff" replace />
  if (st === 'rejected') {
    return (
      <Page title="One-off payments" back="/payroll/runs/oneoff" backLabel="One-off payments" width="narrow">
        <Alert tone="error" title="Chidi Nwosu did not approve Musa Danjuma’s arrears"><span className="num">“{d?.text}” · {d?.at}</span></Alert>
        <p className="body c2">Change the amount to cover the memo dates and resubmit it.</p>
        <div><Btn to="/payroll/runs/oneoff/new?edit=oneoff">Amend and resubmit</Btn></div>
      </Page>
    )
  }
  if (st === 'approved') return <ResultPage title="One-off payment approved" head="One-off payment approved" text={`Musa Danjuma is paid on 09/12/2026 with its own payslip.`} back="/payroll/runs/oneoff" backLabel="One-off payments" button="Back to one-off payments"
    rows={[['Pay into', <AccountToPay id="oneoff" />], ['Registry number', 'MCG/FIN/2026/429'], ['Journal', 'JV-2026-0331'], ['Approved', `Chidi Nwosu · ${d?.at}`]]} />
  return <ResultPage title="One-off payment sent" tone="info" head="Sent to Chidi Nwosu for second approval" text={`${p.sent('oneoff')?.at}. Nothing is paid until he approves.`} back="/payroll/runs/oneoff" backLabel="One-off payments" button="Back to one-off payments"
    rows={[['Staff', 'Musa Danjuma'], ['Amount', amt === '₦80,000.00' ? '₦80,000.00 · he receives ₦65,600.00' : amt], ['Pay on', '09/12/2026']]} />
}

/* ---------------- Leavers (F7 · 03) and Tunde's settlement (F4 · 05, 11, 13) ---------------- */
export function Leavers() {
  const p = usePay()
  const loading = useLoading()
  const st = p.state('settle')
  const tunde = st === 'none' ? 'To prepare · clearance 6 of 6' : st === 'md' ? 'With the MD' : st === 'approved' ? 'Approved · pay 14/01/2027' : 'Not approved'
  const tone = st === 'none' ? 'warning' : st === 'md' ? 'info' : st === 'approved' ? 'success' : 'error'
  return (
    <Page title="Leavers" tab sub="Final settlements: unused leave, gratuity, loan balances. Each needs the Managing Director’s (MD’s) second approval.">
      <RunTabs value="leavers" />
      {loading ? <Skeleton kind="table" lines={3} /> : (
        <PayTable cols={[{ label: 'Leaver', w: '24%' }, { label: 'Last day' }, { label: 'Final settlement', right: true }, { label: 'Loan taken', right: true }, { label: 'Status', w: '24%' }]}
          rows={[
            { key: 'tunde', to: st === 'none' ? '/payroll/runs/leavers/tunde' : '/payroll/runs/leavers/tunde/sent', title: 'Tunde Bakare', sub: `Last day 31/12/2026 · ₦212,290.91`, end: <Badge tone={tone}>{tunde}</Badge>, cells: [<Two a="Tunde Bakare" b="Sales officer · Kano" />, '31/12/2026', '₦212,290.91', '₦60,000.00', <Badge tone={tone}>{tunde}</Badge>] },
            ...LEAVERS.map((x) => {
              // Sunday Okon left owing more than his final pay: the loan page has the refund.
              const owes = x.name === 'Sunday Okon'
              const back = owes && loanLedger(p.s, 'sunday').status === 'Completed'
              const badge = owes && !back ? <Badge tone="warning">Refund due</Badge> : <Badge tone="success">{owes ? 'Refund received' : x.status}</Badge>
              return { key: x.name, to: owes ? '/payroll/loans/sunday' : undefined, title: x.name, sub: `Last day ${x.last} · ${x.settle}`, end: badge, cells: [<Two a={x.name} b={x.role} />, x.last, x.settle, x.loan, badge] }
            }),
          ]} />
      )}
    </Page>
  )
}

export function TundeSettlement() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const st = p.state('settle')
  if (st === 'md' || st === 'approved') return <Navigate to="/payroll/runs/leavers/tunde/sent" replace />
  const btns = <><Btn v="secondary" block={mobile} icon={<DownloadSimpleIcon />} onClick={() => review('settlement', 'payroll')}>Download breakdown (PDF)</Btn><Btn block={mobile} onClick={() => { p.send('settle', '21/12/2026, 14:30'); nav('/payroll/runs/leavers/tunde/sent', { replace: true }) }}>{st === 'rejected' ? 'Resend' : 'Send to the MD for approval'}</Btn></>
  return (
    <Page title="Final settlement · Tunde Bakare" back="/payroll/runs/leavers" backLabel="Leavers" sub={<span className="num">Sales officer · Kano · last working day 31/12/2026 · exit clearance done 18/12/2026</span>} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <TwoCol
        main={<>
          <Section title="Settlement due"><SettleRows /></Section>
        </>}
        aside={<>
          <div className="card stack g2xs"><span className="small c2">Within one-third of his final pay</span><span className="h3 num">₦60,000.00 of ₦106,363.64</span></div>
          <Details variant="stacked-boxed" rows={[
            ['Exit clearance complete', <span className="num">6 of 6 · done 18/12/2026</span>],
            ['December salary', <span className="num">Paid in the December run as usual (₦207,740.00)</span>],
            ['Cooperative savings', <span className="num">₦145,000.00 is paid by McGeorge Staff Cooperative, not payroll</span>],
            ['Pension', 'Notice to ARM Pension Managers (PEN••••••3390) after his last contribution'],
            ['Staff loan', <span className="num">Borrowed ₦240,000.00 in 03/2026 · repaid ₦180,000.00 · closes when this is paid</span>],
          ]} />
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>} />
    </Page>
  )
}

export function TundeSent() {
  const p = usePay()
  const st = p.state('settle')
  const d = p.dec('settle', 'md')
  if (st === 'none') return <Navigate to="/payroll/runs/leavers/tunde" replace />
  if (st === 'rejected') {
    return (
      <Page title="Final settlement · Tunde Bakare" back="/payroll/runs/leavers" backLabel="Leavers" width="narrow">
        <Alert tone="error" title="Adebayo Okafor (Managing Director) did not approve Tunde Bakare’s settlement"><span className="num">“{d?.text}” · {d?.at}</span></Alert>
        <p className="body c2 num">Contact HR to get IT’s confirmation, then resubmit it. It must be paid by 15/01/2027.</p>
        <div><Btn to="/payroll/runs/leavers/tunde">Resend</Btn></div>
      </Page>
    )
  }
  if (st === 'approved') return <ResultPage title="Final settlement approved" head="Final settlement approved" text="You pay ₦212,290.91 to Tunde Bakare on 14/01/2027. Tunde sees it on his phone." back="/payroll/runs/leavers" backLabel="Leavers" button="Back to leavers"
    rows={[['Registry number', 'MCG/FIN/2026/478'], ['Signed', `Adebayo Okafor · ${d?.at}`], ['Into', <AccountToPay id="settle" note="his salary account" />]]} />
  return <ResultPage title="Sent for second approval" tone="info" head="Waiting for Adebayo Okafor’s second approval" text={`Sent ${p.sent('settle')?.at}. Tunde sees “Waiting for second approval” on his phone.`} back="/payroll/runs/leavers" backLabel="Leavers" button="Back to leavers"
    rows={[['Net to pay', '₦212,290.91 by 15/01/2027'], ['Into', 'Zenith Bank ••••6620 · his salary account']]} />
}

