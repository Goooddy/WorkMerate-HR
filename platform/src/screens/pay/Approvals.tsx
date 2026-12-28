// Payroll and finance · Approvals (F7 · 07–10) and the decisions Chidi Nwosu and the MD make on what Ibrahim sends:
// the finance review (F1 · 31–40), a correction (F1 · 53–60), a one-off payment (F3 · 11–18), the MD's second
// approval of the pay run (M2 · 01–10) and of Tunde Bakare's final settlement (M7 · 01–08).
import { useSearchParams, useNavigate, useParams, Navigate } from 'react-router-dom'
import { CheckIcon, SignatureIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Empty, Field, Tabs, useLoading, Skeleton } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useState, type ReactNode } from 'react'
import { DEC_JOURNAL, DEC_JOURNAL_TOTAL, RUN_NOTE, TUNDE_SETTLE } from '../../data/pay'
import { decideStep, financeItem, holderOf } from '../../data/live'
import { DecideSheet } from '../md/parts'
import { DECIDE_TEXT, doneItems, sentWaiting, usePay, type Who } from './state'
import { DecisionPage, PayTable, ResultPage, Two, TwoCol } from './parts'

const COLS = [{ label: 'Description', w: '34%' }, { label: 'From', w: '22%' }, { label: 'Amount', w: '16%' }, { label: 'Waiting since', w: '14%' }, { label: 'Status' }]

export function PayApprovals() {
  const p = usePay()
  const [params, setParams] = useSearchParams()
  const loading = useLoading()
  const ibrahim = !p.chidi && !p.md
  const tab = params.get('tab') ?? 'waiting'
  const sent = ibrahim ? sentWaiting(p.s) : []
  const done = doneItems(p.s, p.md ? 'md' : p.chidi ? 'chidi' : 'ibrahim')
  const list = tab === 'sent' ? sent.map((x) => ({ ...x, tone: '' })) : tab === 'done' ? done : p.waiting.map((x) => ({ ...x, tone: 'warning' }))
  const sub = ibrahim ? 'Items awaiting your action, oldest first. Anything you send goes to Chidi Nwosu or the Managing Director (MD) for second approval.'
    : p.md ? 'Items awaiting your second approval, oldest first.' : 'Items awaiting your action, oldest first. You cannot approve anything you started yourself.'
  const tabs = [
    { value: 'waiting', label: <span className="row gsm">Awaiting your action<span className="count-pill num">{p.waiting.length}</span></span> },
    ...(ibrahim ? [{ value: 'sent', label: <span className="row gsm">Sent for approval<span className="count-pill num">{sent.length}</span></span> }] : []),
    { value: 'done', label: 'Done' },
  ]
  return (
    <Page title="Approvals" tab sub={sub}>
      <Tabs value={tab} onChange={(v) => setParams(v === 'waiting' ? {} : { tab: v }, { replace: true })} tabs={tabs} />
      {loading ? <Skeleton kind="table" lines={5} /> : (
        <PayTable cols={COLS} empty={<Empty icon={<CheckIcon />} title={tab === 'done' ? 'No decisions yet' : tab === 'sent' ? 'No items awaiting others' : 'No items are awaiting your action'}>{tab === 'waiting' ? 'New items show here as soon as they arrive.' : undefined}</Empty>}
          rows={list.map((x) => ({
            key: x.key, to: x.to || undefined,
            title: x.what, sub: [x.amount !== '—' ? x.amount : x.sub, tab === 'done' ? x.since : `since ${x.since}`].join(' · '),
            end: <Badge tone={x.tone}>{x.status}</Badge>,
            cells: [<Two a={x.what} b={x.sub} />, <Two a={x.from} b={x.fromSub} />, <span className="num">{x.amount}</span>, <span className="num">{x.since}</span>, <Badge tone={x.tone}>{x.status}</Badge>],
          }))} />
      )}
    </Page>
  )
}

/* ---------------- Journal preview ---------------- */
export function Journal({ title }: { title: ReactNode }) {
  const mobile = useIsMobile()
  return (
    <section className="stack gsm">
      <h2 className="label c2">{title}</h2>
      {mobile ? (
        <Details variant="stacked-boxed" rows={[...DEC_JOURNAL.map(([a, d, c]) => [a, <span className="num">{d ? `Debit ${d}` : `Credit ${c}`}</span>] as [ReactNode, ReactNode]), [<b>Total · balanced</b>, <b className="num">{DEC_JOURNAL_TOTAL} each side</b>]]} />
      ) : (
        <div className="table-card">
          <table className="table pay-table">
            <colgroup><col /><col style={{ width: '22%' }} /><col style={{ width: '22%' }} /></colgroup>
            <thead><tr><th>Account</th><th className="r">Debit</th><th className="r">Credit</th></tr></thead>
            <tbody>
              {DEC_JOURNAL.map(([a, d, c]) => <tr key={a}><td>{a}</td><td className="r">{d}</td><td className="r">{c}</td></tr>)}
              <tr className="total"><td><b>Total · balanced</b></td><td className="r"><b>{DEC_JOURNAL_TOTAL}</b></td><td className="r"><b>{DEC_JOURNAL_TOTAL}</b></td></tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function SmallKpi({ label, value, sub }: { label: string; value: ReactNode; sub: ReactNode }) {
  return <div className="card stack g2xs pay-mini"><span className="small c2">{label}</span><span className="h3 num">{value}</span><span className="small c2 num">{sub}</span></div>
}

/** Shows the right page when an item is no longer waiting on this person. */
function useGate(key: string, who: Who, done: string) {
  const p = usePay()
  const st = p.state(key)
  const decided = !!p.dec(key, who)
  return { p, redirect: decided ? <Navigate to={done} replace /> : st !== who ? <Navigate to={who === 'md' ? '/md/approvals' : '/payroll/approvals'} replace /> : null }
}

/* ---------------- Finance review (F1 · 32) ---------------- */
export function ReviewRun() {
  const { p, redirect } = useGate('run', 'chidi', '/payroll/approvals/run/done')
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (redirect) return redirect
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/payroll/approvals/run/back')}>Return</Btn><Btn block={mobile} onClick={() => nav('/payroll/approvals/run/approve')}>{mobile ? 'Approve and send' : 'Approve and send to the MD'}</Btn></>
  return (
    <Page title="Finance review · December 2026" back="/payroll/approvals" backLabel="Approvals" sub={<span className="num">From Ibrahim Musa · submitted {p.sent('run')?.at ?? '21/12/2026, 16:10'} · step 4 of 8. You check it before the second approval by the Managing Director (MD).</span>} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <div className="pay-minis">
        <SmallKpi label="Net pay · 207 staff" value="₦59,062,476.89" sub="+8.5% on November" />
        <SmallKpi label="Gross pay" value="₦74,060,224.07" sub="Leave allowance and overtime" />
        <SmallKpi label="Checks" value="All passed" sub="6 reviewed by Ibrahim" />
      </div>
      <TwoCol
        main={<Journal title="Journal preview · what posts to Workmerate ERP when the run is approved" />}
        aside={<>
          <div className="card stack gsm">
            <h2 className="label">Included in this pay run</h2>
            <Details rows={[['Leave allowance · 31 staff on annual leave', <span className="num">₦4,836,000.00</span>], ['Overtime · 23 staff', <span className="num">₦412,860.43</span>], ['2 new staff (full month)', <span className="num">₦425,000.00</span>], ['Unpaid suspension · 1 staff', <span className="num">−₦63,636.36</span>]]} />
          </div>
          <div className="card stack gsm">
            <Details variant="stacked" rows={[
              ['Net pay change since November', <span className="num">+₦4,634,926.89 (+8.5%)</span>],
              ['Bank changes going with it', p.get('run:nobank') ? 'Halima Bello (approved by the Managing Director 04/12)' : 'Halima Bello (approved by the Managing Director 04/12) · Hauwa Sani (new, goes to the Managing Director)'],
              ['Note from Ibrahim', `“${String(p.sent('run')?.data?.note ?? RUN_NOTE)}”`],
            ]} />
          </div>
          {!mobile && <div className="row gsm">{btns}</div>}
        </>} />
    </Page>
  )
}

export function ReviewRunApprove() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Approve the finance review" back="/payroll/approvals/run" backLabel="Finance review · December 2026" label="Minute"
    text="You are confirming the run agrees with the accounts, the timesheet and HR’s lists. Adebayo Okafor (Managing Director) gives the second approval next."
    value={DECIDE_TEXT.run.chidi![0]} button="Approve and send" onDone={(t) => { p.decide('run', 'chidi', 'approved', t); nav('/payroll/approvals/run/done', { replace: true }) }} />
}
export function ReviewRunBack() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Return the pay run" back="/payroll/approvals/run" backLabel="Finance review · December 2026" label="Reason for returning the pay run" required
    text="Ibrahim Musa sees your reason and can correct the run and resubmit it. Nothing is paid until it is approved."
    value={DECIDE_TEXT.run.chidi![1]} button="Return" danger onDone={(t) => { p.decide('run', 'chidi', 'returned', t); nav('/payroll/approvals/run/done', { replace: true }) }} />
}
export function ReviewRunDone() {
  const p = usePay()
  const d = p.dec('run', 'chidi')
  if (!d) return <Navigate to="/payroll/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Finance review done" head="Sent to the Managing Director" text="Adebayo Okafor gives the second approval next. Ibrahim Musa has been notified." back="/payroll/approvals" backLabel="Approvals" button="Back to Approvals"
    rows={[['Pay run', 'December 2026 · 207 staff'], ['Net pay', '₦59,062,476.89'], ['Your minute', d.text || 'No minute'], ['Reviewed', d.at]]} />
  return <ResultPage title="Returned" tone="warning" head="Returned to Ibrahim Musa" text="He has your reason and can submit again. The Managing Director (MD) has not been asked yet." back="/payroll/approvals" backLabel="Approvals" button="Back to Approvals"
    rows={[['Pay run', 'December 2026 · 207 staff'], ['Your reason', d.text ?? ''], ['Returned', d.at.replace('17:20', '17:05')]]} />
}

/* ---------------- Correction (F1 · 54) ---------------- */
export const CORR_ROWS: [string, string][] = [['Gross pay', '₦130,000.00 → ₦140,000.00'], ['PAYE (income tax)', '₦8,330.00 → ₦9,740.00'], ['Pension (8%)', '₦7,800.00 → ₦8,400.00'], ['Net pay', '₦113,870.00 → ₦121,860.00']]
export function CorrectionApproval() {
  const { p, redirect } = useGate('corr', 'chidi', '/payroll/approvals/corr/done')
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (redirect) return redirect
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/payroll/approvals/corr/no')}>Reject</Btn><Btn block={mobile} onClick={() => { p.decide('corr', 'chidi', 'approved'); nav('/payroll/approvals/corr/done', { replace: true }) }}>Approve</Btn></>
  return (
    <Page title="Correction · Bello Sule" back="/payroll/approvals" backLabel="Approvals" width="form" sub="Reversal and correction run · second approval" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['From', <span className="num">Ibrahim Musa · {p.sent('corr')?.at ?? '28/12/2026, 10:15'}</span>], ['Staff', 'Bello Sule · MCG-0265 · Driver'], ['Reason', 'Paid at Grade 3 · Step 2. His offer letter MCG/HR/2026/0172 says Step 3.']]} />
      <section className="stack gsm">
        <h2 className="label c2">December payslip · was → will be</h2>
        <Details variant="stacked-boxed" rows={[...CORR_ROWS.map(([k, v]) => [k, <span className="num">{v}</span>] as [ReactNode, ReactNode]), [<b>To pay him now</b>, <b className="num">₦7,990.00</b>]]} />
      </section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function CorrectionNo() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Reject the correction" back="/payroll/approvals/corr" backLabel="Correction · Bello Sule" label="Reason for rejection" required
    text="Ibrahim Musa sees your reason. Nothing is reversed or paid." value={DECIDE_TEXT.corr.chidi![1]} button="Reject" danger
    onDone={(t) => { p.decide('corr', 'chidi', 'rejected', t); nav('/payroll/approvals/corr/done', { replace: true }) }} />
}
export function CorrectionDone() {
  const p = usePay()
  const d = p.dec('corr', 'chidi')
  if (!d) return <Navigate to="/payroll/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Correction approved" head="Reversed and corrected" text="Bello Sule receives ₦7,990.00 on 30/12/2026 and sees both payslips. Ibrahim Musa has been notified." back="/payroll/approvals" backLabel="Approvals" button="Back to Approvals"
    rows={[['Reversal journal', 'JV-2026-0361'], ['Correction run', 'CR-2026-12-01 · journal JV-2026-0362'], ['Approved', `Chidi Nwosu · ${d.at}`]]} />
  return <ResultPage title="Correction not approved" tone="error" head="Correction not approved" text="Nothing was reversed or paid. Ibrahim Musa has your reason." back="/payroll/approvals" backLabel="Approvals" button="Back to Approvals"
    rows={[['Your reason', d.text ?? ''], ['Decided', d.at]]} />
}

/* ---------------- One-off payment (F3 · 12) ---------------- */
export function OneOffApproval() {
  const { p, redirect } = useGate('oneoff', 'chidi', '/payroll/approvals/oneoff/done')
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (redirect) return redirect
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/payroll/approvals/oneoff/no')}>Reject</Btn><Btn block={mobile} onClick={() => { p.decide('oneoff', 'chidi', 'approved'); nav('/payroll/approvals/oneoff/done', { replace: true }) }}>Approve</Btn></>
  return (
    <Page title="One-off payment · Musa Danjuma" back="/payroll/approvals" backLabel="Approvals" width="form" sub="Second approval · under ₦250,000.00" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['From', <span className="num">Ibrahim Musa · {p.sent('oneoff')?.at ?? '08/12/2026, 15:40'}</span>],
        ['Staff', 'Musa Danjuma · MCG-0207 · Operations, Kano'],
        ['Description', 'Arrears · acting allowance, ₦40,000.00 × October and November'],
        ['Reason', 'Acting supervisor in Operations, Kano, until Grace Adamu was promoted to the vacant position. Approved by HR and the MD (memo MCG/HRM/2026/398).'],
      ]} />
      <section className="stack gsm">
        <h2 className="label c2">Into Zenith Bank ••••3318</h2>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">₦80,000.00</span>], ['PAYE (income tax)', <span className="num">−₦14,400.00</span>], [<b>He receives on 09/12/2026</b>, <b className="num">₦65,600.00</b>]]} />
      </section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function OneOffNo() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Reject" back="/payroll/approvals/oneoff" backLabel="One-off payment · Musa Danjuma" label="Reason for rejection" required
    text="Ibrahim Musa sees your reason. Nothing is paid." value={DECIDE_TEXT.oneoff.chidi![1]} button="Reject" danger
    onDone={(t) => { p.decide('oneoff', 'chidi', 'rejected', t); nav('/payroll/approvals/oneoff/done', { replace: true }) }} />
}
export function OneOffDone() {
  const p = usePay()
  const d = p.dec('oneoff', 'chidi')
  if (!d) return <Navigate to="/payroll/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Approved" head="One-off payment approved" text="Musa Danjuma receives ₦65,600.00 on 09/12/2026 with its own payslip. Ibrahim Musa has been notified." back="/payroll/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Registry number', 'MCG/FIN/2026/429'], ['Journal', 'JV-2026-0331'], ['Approved', d.at]]} />
  return <ResultPage title="Not approved" tone="error" head="One-off payment not approved" text="Nothing was paid. Ibrahim Musa has your reason." back="/payroll/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Your reason', d.text ?? ''], ['Decided', d.at]]} />
}

/* ---------------- MD: pay run approval (M2 · 06) ---------------- */
export function MdRun() {
  const { p, redirect } = useGate('run', 'md', '/md/approvals/md-run/done')
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (redirect) return redirect
  const c = p.dec('run', 'chidi')
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/md/approvals/md-run/reject')}>Reject</Btn><Btn block={mobile} icon={<SignatureIcon />} onClick={() => nav('/md/approvals/md-run/sign')}>Approve and sign</Btn></>
  return (
    <Page title="Pay run approval · December 2026" back="/md/approvals" backLabel="Approvals" sub="Started by Ibrahim Musa on 21/12/2026 · finance review by Chidi Nwosu · you give the second approval" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <TwoCol asideFirst
        main={<Journal title="Journal preview · posts to Workmerate ERP when you approve" />}
        aside={<>
          <div className="card stack g2xs"><span className="body c2">Net pay · December 2026</span><span className="h2 num">₦59,062,476.89</span><span className="small c2 num">207 staff · paid on 24/12/2026</span></div>
          <div className="card stack gsm">
            <h2 className="label">What changed since November (gross pay)</h2>
            <Details rows={[
              [<b>Total gross pay (+8.2%)</b>, <b className="num">+₦5,610,224.07</b>],
              ['Leave allowance · 31 staff on annual leave', <span className="num">+₦4,836,000.00</span>],
              ['12 staff moved up a step on 01/12', <span className="num">+₦860,000.00</span>],
              ['2 new staff (full month)', <span className="num">+₦425,000.00</span>],
              ['Overtime · 23 staff (November ₦860,000.00)', <span className="num">−₦447,139.57</span>],
              ['Unpaid suspension · Kunle Adebisi', <span className="num">−₦63,636.36</span>],
            ]} />
          </div>
          <div className="card stack gsm">
            <Details variant="stacked" rows={[
              ['All checks passed', '207 staff · 6 warnings reviewed by Ibrahim Musa. Bello Sule’s and Hauwa Sani’s details were corrected.'],
              ['Finance review', <span className="num">Chidi Nwosu · {c?.at ?? '21/12/2026, 17:20'}{c?.text ? ` · “${c.text}”` : ''}</span>],
              ...(p.get('run:nobank') ? [] : [['Bank change in this run', 'Hauwa Sani · new account Zenith Bank ••••8830 · your approval covers it'] as [ReactNode, ReactNode]]),
              ['Note from Ibrahim', `“${String(p.sent('run')?.data?.note ?? RUN_NOTE)}”`],
            ]} />
          </div>
          {!mobile && <div className="row gsm">{btns}</div>}
        </>} />
    </Page>
  )
}
export function MdRunSign() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [t, setT] = useState(DECIDE_TEXT.run.md![0])
  const [ok, setOk] = useState(false)
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/md/approvals/md-run')}>Cancel</Btn><Btn block={mobile} disabled={!ok} onClick={() => { p.decide('run', 'md', 'approved', t.trim() || undefined); nav('/md/approvals/md-run/done', { replace: true }) }}>Approve and sign</Btn></>
  return (
    <Page title="Approve and sign" back="/md/approvals/md-run" backLabel="Pay run approval · December 2026" width="form" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <p className="body num">You are approving ₦59,062,476.89 for 207 staff, paid on Thursday 24/12/2026. The journal posts first, then the bank file and payslips are made.</p>
      <Details variant="stacked-boxed" rows={[['Your signature on file', <span className="pay-sig">Adebayo Okafor</span>], ['Registry number', 'Given when you sign']]} />
      <Field label="Minute" optional multiline value={t} onChange={setT} maxLength={500} />
      <Check checked={ok} onChange={setOk}>I have checked what changed and the journal, and I approve paying ₦59,062,476.89 to 207 staff</Check>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function MdRunReject() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Reject the pay run" back="/md/approvals/md-run" backLabel="Pay run approval · December 2026" label="Reason for rejection" required
    text="Ibrahim Musa and Chidi Nwosu see your reason. Nothing is paid. The run goes back to Ibrahim to change and submit again."
    value={DECIDE_TEXT.run.md![1]} button="Reject the run" danger onDone={(t) => { p.decide('run', 'md', 'rejected', t); nav('/md/approvals/md-run/done', { replace: true }) }} />
}
export function MdRunDone() {
  const p = usePay()
  const d = p.dec('run', 'md')
  if (!d) return <Navigate to="/md/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Pay run approved" head="Pay run approved" text="The journal is posted now. Ibrahim Musa can send the bank file, and staff are paid on 24/12/2026." back="/md/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Registry number', 'MCG/FIN/2026/471'], ['Signed', d.at], ['Net pay', '₦59,062,476.89 · 207 staff'], ['Your minute', d.text || 'No minute']]} />
  return <ResultPage title="Pay run rejected" tone="error" head="Pay run rejected" text="Nothing was paid. Ibrahim Musa and Chidi Nwosu have your reason." back="/md/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Pay run', 'December 2026 · ₦59,062,476.89'], ['Your reason', d.text ?? ''], ['Rejected', d.at]]} />
}

/* ---------------- MD: final settlement (M7 · 02) ---------------- */
export function MdSettle() {
  const { p, redirect } = useGate('settle', 'md', '/md/approvals/md-settle/done')
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (redirect) return redirect
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/md/approvals/md-settle/reject')}>Reject</Btn><Btn block={mobile} icon={<SignatureIcon />} onClick={() => { p.decide('settle', 'md', 'approved'); nav('/md/approvals/md-settle/done', { replace: true }) }}>Approve and sign</Btn></>
  return (
    <Page title="Final settlement · Tunde Bakare" back="/md/approvals" backLabel="Approvals" width="form" sub="Second approval · paid through payroll" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['From', <span className="num">Ibrahim Musa (payroll) · {p.sent('settle')?.at ?? '21/12/2026, 14:30'}</span>], ['Leaver', 'Tunde Bakare · sales officer, Kano · last day 31/12/2026']]} />
      <section className="stack gsm">
        <h2 className="label c2">Final settlement</h2>
        <SettleRows />
      </section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function SettleRows() {
  return <Details variant="stacked-boxed" rows={[
    ...TUNDE_SETTLE.map(([k, v]) => [k, <span className="num">{v}</span>] as [ReactNode, ReactNode]),
    [<b>Total before deductions</b>, <b className="num">₦319,090.91</b>],
    ['Tax on gratuity (PAYE)', <span className="num">−₦46,800.00</span>],
    ['Staff loan balance · moved from Loans', <span className="num">−₦60,000.00</span>],
    [<b>Net to pay by 15/01/2027</b>, <b className="num">₦212,290.91</b>],
  ]} />
}
export function MdSettleReject() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Reject the final settlement" back="/md/approvals/md-settle" backLabel="Final settlement · Tunde Bakare" label="Reason for rejection" required
    text="Ibrahim Musa and Funke Adeyemi (HR) see your reason. Nothing is paid yet." value={DECIDE_TEXT.settle.md![1]} button="Reject" danger
    onDone={(t) => { p.decide('settle', 'md', 'rejected', t); nav('/md/approvals/md-settle/done', { replace: true }) }} />
}
export function MdSettleDone() {
  const p = usePay()
  const d = p.dec('settle', 'md')
  if (!d) return <Navigate to="/md/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Approved" head="Final settlement approved" text="Ibrahim Musa pays ₦212,290.91 to Tunde Bakare on 14/01/2027. Tunde sees it on his phone." back="/md/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Registry number', 'MCG/FIN/2026/478'], ['Signed', d.at]]} />
  return <ResultPage title="Not approved" tone="error" head="Final settlement not approved" text="Nothing is paid yet. Ibrahim Musa and Funke Adeyemi (HR) have your reason." back="/md/approvals" backLabel="Approvals" button="Back to approvals"
    rows={[['Your reason', d.text ?? ''], ['Decided', d.at]]} />
}


/* ================= A request from someone's own login that needs Chidi ================= */
/** No Figma frame: it follows the second-approval page (M9 · 02), with the request's own words. RESERVATIONS. */
export function FinanceRequest() {
  const { id = '' } = useParams()
  const p = usePay()
  const mobile = useIsMobile()
  const [open, setOpen] = useState<'approved' | 'rejected' | null>(null)
  const r = p.s.requests.find((x) => x.id === id)
  if (!p.chidi || !r) return <Navigate to="/payroll/approvals" replace />
  const it = financeItem(r)
  const waiting = holderOf(r).includes('chidi')
  const by = r.data?.decidedBy
  const no = r.status === 'rejected' && by !== 'hr' && by !== 'md'
  const mine = r.data?.trail as { by: string; text?: string }[] | undefined
  const minute = mine?.find((t) => t.by === 'Chidi Nwosu')?.text
  if (!waiting) return <ResultPage title={no ? 'Not approved' : 'Approved'} tone={no ? 'error' : 'success'} head={no ? it.reject.head : it.approve.head} text={no ? it.reject.result : it.approve.result}
    rows={[[it.said.head[0], it.said.head[1]], no ? ['Your reason', r.rejectReason ?? ''] : ['Your minute', minute || 'No minute']]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
  const btns = <><Btn v="secondary" block={mobile} disabled={!p.s.online} onClick={() => setOpen('rejected')}>{it.reject.button}</Btn><Btn block={mobile} disabled={!p.s.online} onClick={() => setOpen('approved')}>{it.approve.button}</Btn></>
  return (
    <Page title={it.title} back="/payroll/approvals" backLabel="Approvals" width="form" sub={it.role} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[...it.head!.rows, ...(it.rows ?? [])].map(([a, b]) => [a, <span className="num">{b}</span>])} />
      {!mobile && <div className="row gsm">{btns}</div>}
      {open && <DecideSheet d={open === 'approved' ? it.approve : it.reject} danger={open === 'rejected'} onClose={() => setOpen(null)}
        onDone={(t) => { p.updateRequest(r.id, decideStep(r, open, 'chidi', t)); setOpen(null) }} />}
    </Page>
  )
}
