// Payroll and finance · page 3 (Figma "Role · Payroll and finance · 3"): loans and advances (F4), the cooperative
// remittance (F10, C3 · 03), staff changes that affect pay (F11) and approved expenses (F8). Chidi Nwosu's second
// approvals for the payouts share one screen (F4 · 20/24, F10 · 04, F8 · 07) with a "don't approve" form and a result.
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { HandCoinsIcon, PiggyBankIcon, LockIcon, MoneyIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Kpi, Select, Skeleton, Tabs, Upload, useLoading } from '../../components/ui'
import { AccountToPay } from '../../components/AccountToPay'
import { useIsMobile } from '../../components/useIsMobile'
import { useMoreRows } from '../../components/useMoreRows'
import { DECIDE_TEXT, decOf, flowState, halimaRent, usePay } from './state'
import type { AppState } from '../../store/app'
import { fullName, managerOf } from '../../data/live'
import { payeWith } from './Reliefs'
import { Instalments, RunningLoan, loanLedger, loanRec, paidOutLoans } from './LoanBook'
import { LOAN_TONE, bookEarly, carLoan, emekaMd, isClosed, payReady, storyLoanReq } from '../../data/loans'
import { DecisionPage, Issue, PayTable, ResultPage, Section, Totals, Two, TwoCol } from './parts'

const naira = (n: number) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* ---------------- Second approver (F4 · 17) ---------------- */
function SecondApprover() {
  const [v, setV] = useState('chidi')
  return <Select label="Second approver" required value={v} onChange={setV} options={[
    { value: 'chidi', label: 'Chidi Nwosu · finance controller', sub: 'Finance controller · usual second approver' },
    { value: 'md', label: 'Adebayo Okafor · Managing Director', sub: 'Managing Director · only when Chidi Nwosu is away', disabled: true },
  ]} />
}

/* ---------------- Locked on Essentials (F4 · 42) ---------------- */
function Locked({ title }: { title: string }) {
  return (
    <Page title={title} tab section="Payroll">
      <div className="card"><Empty icon={<LockIcon />} title="Loans and salary advances are on the Growth plan">
        McGeorge is on Essentials. Loans, salary advances and the cooperative come with Growth (₦2,500 per staff member a month). Approved loans cannot be paid out or deducted until then.
      </Empty></div>
      <Details variant="stacked-boxed" rows={[['Staff loans and salary advances', 'Limits checked, memo approvals, payout with second approval'], ['Cooperative deductions', 'Savings and society loans taken in payroll']]} />
      <p className="small c2">Only a super admin can change the plan: Adebayo Okafor or Funke Adeyemi.</p>
    </Page>
  )
}

/* ================= Loans and advances (F4 · 01, 06, 07, 34) ================= */
interface LoanCfg {
  who: 'halima' | 'emeka'; flow: 'loan' | 'emeka'; name: string; kind: string; job: string; amount: string; terms: string
  bank: string; months: [string, number, number][]; aside: [ReactNode, ReactNode][]; approvals: [string, string][]; approvedMd: string
}
const HALIMA_LOAN: LoanCfg = {
  who: 'halima', flow: 'loan', name: 'Halima Bello', kind: 'Staff loan', job: 'Customer service · Kano', amount: '₦600,000.00',
  terms: '₦600,000.00 over 12 months · ₦50,000.00 a month · no interest', bank: 'Access Bank ••••7781',
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => [`${m} 2027`, 50000, 550000 - i * 50000]),
  aside: [['Pay into', <AccountToPay id="loan" />], ['Bank name check', 'The name matches her record · checked 09/12/2026'], ['Reason for this account', 'Her new account, approved by the Managing Director (MD) on 04/12']],
  approvals: [['Bala Usman · head of department', '04/12/2026, 11:02'], ['Funke Adeyemi · HR manager', '07/12/2026, 09:30'], ['Adebayo Okafor · Managing Director', '08/12/2026, 16:40']],
  approvedMd: 'MD · 08/12/2026',
}
const EMEKA_ADV: LoanCfg = {
  who: 'emeka', flow: 'emeka', name: 'Emeka Obi', kind: 'Salary advance', job: 'Operations · Kano', amount: '₦150,000.00',
  terms: '₦150,000.00 over 3 months · ₦50,000.00 a month · no interest', bank: 'First Bank ••••5521',
  months: [['January 2027', 50000, 100000], ['February 2027', 50000, 50000], ['March 2027', 50000, 0]],
  aside: [['Pay into', <AccountToPay id="emeka" />], ['Bank name check', 'The name matches his record · checked 21/12/2026'], ['Other advance', 'June 2026 advance · ₦50,000.00 outstanding']],
  approvals: [['Bala Usman · head of department', '15/12/2026, 10:05'], ['Funke Adeyemi · HR manager', '16/12/2026, 14:10'], ['Adebayo Okafor · Managing Director', '18/12/2026, 14:20']],
  approvedMd: 'MD · 18/12/2026',
}
const LOANS: Record<string, LoanCfg> = { halima: HALIMA_LOAN, emeka: EMEKA_ADV }

const CLOSED: string[][] = [
  ['Bisi Alade', 'Sales supervisor', 'Staff loan', '₦400,000.00', '25/10/2026', 'Last payroll deduction'],
  ['Chika Nnamdi', 'Contract driver', 'Salary advance', '₦60,000.00', '30/11/2026', 'Final settlement'],
  ['Halima Bello', 'Customer service officer', 'Salary advance', '₦120,000.00', '25/06/2026', 'Repaid early'],
]

/** Every loan and advance someone turned down, with their own words: requests first, then the samples. */
function notApproved(s: AppState): { key: string; to?: string; who: string; what: string; by: string; at?: string; reason: string }[] {
  const day = (x?: string) => (x && /^\d{2}\/\d{2}\/\d{4}/.test(x) ? x.slice(0, 10) : undefined)
  const out = s.requests.filter((r) => (r.type === 'loan' || r.type === 'advance') && r.status === 'rejected').map((r) => {
    const last = ((r.data?.trail as { by: string }[] | undefined) ?? []).slice(-1)[0]
    const by = last?.by ?? (r.data?.stage === 'md' ? 'Adebayo Okafor' : r.data?.stage === 'hr' ? 'Funke Adeyemi' : fullName(managerOf(r.persona) ?? 'adebayo'))
    return { key: r.id, who: fullName(r.persona), what: `${(r.data?.topUp ? 'loan top-up' : r.title.toLowerCase())} ${naira(Number(r.data?.topUp ? r.data.more : r.data?.amount))}`, by, at: day(r.decidedAt), reason: r.rejectReason ?? '' }
  }) as { key: string; to?: string; who: string; what: string; by: string; at?: string; reason: string }[]
  const car = carLoan(s)
  if (!car.req && car.status === 'rejected') out.push({ key: 'car', who: 'Halima Bello', what: 'car loan ₦2,400,000.00', by: car.by!, at: day(car.at), reason: car.reason ?? '' })
  const md = s.flags['md:dec:emeka'] as { text?: string; at: string } | undefined
  if (emekaMd(s.flags) === 'rejected') out.push({ key: 'emeka-md', who: 'Emeka Obi', what: 'salary advance ₦150,000.00', by: 'Adebayo Okafor', at: day(md?.at), reason: md?.text ?? '' })
  const d = flowState(s.flags, 'emeka') === 'rejected' ? decOf(s.flags, 'emeka', 'chidi') : undefined
  if (d) out.push({ key: 'emeka', to: '/payroll/loans/emeka', who: 'Emeka Obi', what: 'salary advance payout ₦150,000.00', by: 'Chidi Nwosu', at: day(d.at), reason: d.text ?? '' })
  return out
}

/** A loan or advance that still needs an approval: payroll can see where it is, but not prepare it. */
function LoanNotReady({ c }: { c: LoanCfg }) {
  const p = usePay()
  const r = c.who === 'halima' ? storyLoanReq(p.s) : undefined
  const st = c.who === 'halima' ? r?.status : emekaMd(p.f)
  const who = c.who === 'halima' ? { manager: 'Bala Usman (Head of Operations)', hr: 'Funke Adeyemi (HR)', md: 'Adebayo Okafor (Managing Director)' }[String(r?.data?.stage ?? 'manager')] : 'Adebayo Okafor (Managing Director)'
  const first = c.name.split(' ')[0]
  return (
    <Page title={`${c.kind} · ${c.name}`} back="/payroll/loans" backLabel="Loans and advances" sub={<span className="num">{c.terms}</span>}>
      {st === 'waiting' ? <Alert tone="info" title="Not ready to pay out">It is waiting for {who}. It appears under To pay out once every approval is given.</Alert>
        : st === 'rejected' ? <Alert tone="error" title="Not approved">Nothing is paid, and no deduction is made from {first}’s pay.</Alert>
        : <Alert tone="info" title="Nothing to pay out">{first} no longer has this request open.</Alert>}
      <div><Btn v="secondary" to={st === 'rejected' ? '/payroll/loans?tab=no' : '/payroll/loans'}>Back to loans</Btn></div>
    </Page>
  )
}

/** What the five running loans with their own page owed at the start of the story. */
const OWN_LEFT = 715000
export function PayLoans() {
  const p = usePay()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const loading = useLoading()
  const lists = useMoreRows()
  if (p.locked) return <Locked title="Loans and advances" />
  const tab = params.get('tab') ?? 'pay'
  const stOf = (c: LoanCfg) => p.state(c.flow)
  const toPay = [HALIMA_LOAN, EMEKA_ADV].filter((c) => stOf(c) !== 'approved' && payReady(p.s, c.flow))
  const total = toPay.reduce((a, c) => a + Number(c.amount.replace(/[₦,]/g, '')), 0)
  const no = notApproved(p.s)
  const book = paidOutLoans(p.s)
  const running = book.filter(({ l }) => !isClosed(l) && l.status !== 'Refund due')
  const late = book.filter(({ l }) => l.status === 'Overdue' || l.status === 'Refund due')
  const done = book.filter(({ l }) => isClosed(l))
  // Five of the 34 running loans have their own page. The count moves with what happens to them and with new payouts.
  const runningN = 34 + running.length - 5
  const statusOf = (c: LoanCfg) => {
    const st = stOf(c)
    return st === 'chidi' ? <Badge tone="info">With Chidi Nwosu</Badge> : st === 'rejected' ? <Badge tone="error">Not approved</Badge> : <Badge tone="warning">To be paid</Badge>
  }
  const tabs = [
    { value: 'pay', label: `To pay out · ${toPay.length}` },
    { value: 'running', label: `Running · ${runningN}` },
    { value: 'overdue', label: `Overdue and refunds · ${late.length}` },
    { value: 'closed', label: `Closed · ${118 + done.length}` },
    { value: 'no', label: `Not approved · ${no.length}` },
  ]
  return (
    <Page title="Loans and advances" tab section="Payroll" sub="Pay out approved loans, follow repayments and settle balances when staff leave.">
      <div className="kpi-grid">
        <Kpi label="Outstanding loans" value={<span className="num">₦18,450,000.00</span>} meta="34 active loans and advances" icon={<HandCoinsIcon />} />
        <Kpi label="Deducted each month" value={<span className="num">₦1,879,000.00</span>} meta="From the November pay run" icon={<MoneyIcon />} />
        <Kpi label="To pay out" value={<span className="num">{toPay.length ? `${toPay.length} · ${naira(total)}` : '0'}</span>} meta="Approved by the Managing Director (MD)" icon={<HandCoinsIcon />} />
      </div>
      <Tabs value={tab} onChange={(v) => setParams(v === 'pay' ? {} : { tab: v }, { replace: true })} tabs={tabs} />
      {loading ? <Skeleton kind="table" lines={4} /> : tab === 'pay' ? (
        <PayTable cols={[{ label: 'Staff', w: '24%' }, { label: 'Loan', w: '30%' }, { label: 'Amount', right: true, w: '14%' }, { label: 'Approved', w: '16%' }, { label: 'Status' }]}
          empty={<Empty icon={<HandCoinsIcon />} title="Nothing to pay out">Approved loans and advances appear here for payout.</Empty>}
          rows={toPay.map((c) => ({
            key: c.who, to: `/payroll/loans/${c.who}`, title: `${c.name} · ${c.kind.toLowerCase()}`, sub: `${c.amount} · ${c.approvedMd}`, end: statusOf(c),
            cells: [<Two a={c.name} b={c.job} />, <Two a={c.kind} b={c.terms.replace(`${c.amount} over `, '')} />, c.amount, c.approvedMd, statusOf(c)],
          }))} />
      ) : tab === 'running' ? (
        <PayTable cols={[{ label: 'Staff', w: '26%' }, { label: 'Loan', w: '14%' }, { label: 'Outstanding balance', right: true }, { label: 'Monthly', right: true }, { label: 'Ends' }, { label: 'Status', w: '20%' }]}
          total={runningN} rows={[...running.map(({ r, l }) => ({
            key: r.id, to: `/payroll/loans/${r.id}`, title: r.name, sub: `${r.kind} · ${naira(l.left)} left · ends ${r.leaver ? r.leaver.last : l.ends.slice(3)}`, end: <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>,
            cells: [<Two a={<span className="row gsm">{r.name}{r.id === 'ibrahim' && <Badge tone="info">Your own</Badge>}</span>} b={r.job} />, r.kind, naira(l.left), r.leaver ? '—' : naira(r.monthly), r.leaver ? r.leaver.last : l.ends.slice(3), <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>],
          })), ...(lists?.runningRest(OWN_LEFT) ?? []).map((x) => ({
            key: x.id, title: x.name, sub: `${x.kind} · ${naira(x.left)} left · ends ${x.ends}`, end: <Badge tone={LOAN_TONE.Running}>Running</Badge>,
            cells: [<Two a={x.name} b={x.job} />, x.kind, naira(x.left), naira(x.monthly), x.ends, <Badge tone={LOAN_TONE.Running}>Running</Badge>],
          }))]} />
      ) : tab === 'overdue' ? (
        <>
          <p className="small c2">Deductions a pay run could not take, and people who left owing more than their final pay.</p>
          <PayTable cols={[{ label: 'Staff', w: '28%' }, { label: 'Reason', w: '34%' }, { label: 'Currently outstanding', right: true }, { label: 'Status', w: '18%' }]}
            empty={<Empty icon={<HandCoinsIcon />} title="Nothing is overdue">Missed deductions and refunds from leavers appear here.</Empty>}
            rows={late.map(({ r, l }) => {
              const owed = r.refund ? l.left : l.overdue.reduce((a, x) => a + x.amount, 0)
              const why = r.refund ? `Final pay did not cover the loan · due by ${r.refund.by}` : `${l.overdue[0].month} deduction not taken`
              return { key: r.id, to: `/payroll/loans/${r.id}`, title: r.name, sub: `${naira(owed)} · ${why}`, end: <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>, cells: [<Two a={r.name} b={r.job} />, why, naira(owed), <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>] }
            })} />
        </>
      ) : tab === 'closed' ? (
        <PayTable cols={[{ label: 'Staff', w: '26%' }, { label: 'Loan', w: '18%' }, { label: 'Amount', right: true }, { label: 'Closed' }, { label: 'Method' }]}
          rows={[...done.map(({ r, l }) => ({ key: r.id, to: `/payroll/loans/${r.id}`, title: r.name, sub: `${r.kind} · ${naira(r.amount)} · ${l.status === 'Replaced' ? 'replaced by a top-up' : 'completed'}`, end: <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>, cells: [<Two a={r.name} b={r.job} />, r.kind, naira(r.amount), r.leaver ? '14/01/2027' : '21/12/2026', <Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge>] })), ...[...CLOSED, ...(lists?.closedRest(115) ?? [])].map((r) => ({ key: r.join(), title: r[0], sub: `${r[2]} · ${r[3]} · closed ${r[4]}`, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], r[5]] }))]} />
      ) : (
        <>
          <p className="small c2">Shown to explain why no payment instruction reached payroll. The reasons are the approvers’ own words.</p>
          <div className="pay-no"><PayTable cols={[{ label: 'Staff', w: '26%' }, { label: 'Who decided', w: '24%' }, { label: 'Their reason' }]}
            empty={<Empty icon={<HandCoinsIcon />} title="Nothing was turned down">Loans and advances an approver did not approve appear here, with the reason.</Empty>}
            rows={no.map((x) => ({ key: x.key, to: x.to, title: x.who, sub: `${x.by}${x.at ? ` · ${x.at}` : ''} · ${x.what}${x.reason ? ` · “${x.reason}”` : ''}`, cells: [<Two a={x.who} b={x.what.replace(/^./, (c) => c.toUpperCase())} />, `${x.by}${x.at ? ` · ${x.at}` : ''}`, x.reason] }))} /></div>
        </>
      )}
      {tab === 'pay' && !loading && toPay.length > 0 && <p className="small c2">Payouts need a second person. You cannot approve your own. <button type="button" className="link" onClick={() => nav('/payroll/loans?tab=no')}>View what was not approved</button></p>}
    </Page>
  )
}

/** One loan or advance: prepare the payout (F4 · 02), sent (F4 · 19), paid out (F4 · 03) or not approved (F4 · 30). */
export function LoanPage() {
  const { who = '' } = useParams()
  const c = LOANS[who]
  const p = usePay()
  if (!c && loanRec(p.s, who)) return p.locked ? <Locked title="Loans and advances" /> : <RunningLoan id={who} />
  if (!c) return <Navigate to="/payroll/loans" replace />
  if (p.locked) return <Locked title="Loans and advances" />
  const st = p.state(c.flow)
  if (!payReady(p.s, c.flow)) return <LoanNotReady c={c} />
  if (st === 'chidi') return <LoanSent c={c} />
  // After a repayment or a transfer to check, the running page takes over from the payout confirmation.
  if (st === 'approved' && (loanLedger(p.s, c.who).made > 0 || isClosed(loanLedger(p.s, c.who)) || bookEarly(p.s, c.who).length > 0)) return <RunningLoan id={c.who} />
  if (st === 'approved') return <LoanPaid c={c} />
  if (st === 'rejected' && c.who === 'emeka') return <LoanNotApproved c={c} />
  return <LoanPrepare c={c} />
}

function LoanPrepare({ c }: { c: LoanCfg }) {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const no = p.state(c.flow) === 'rejected' ? p.dec(c.flow, 'chidi') : undefined
  const send = () => { p.send(c.flow, c.who === 'halima' ? '09/12/2026, 09:50' : '21/12/2026, 11:40'); p.toast('Sent to Chidi Nwosu for second approval.'); nav(`/payroll/loans/${c.who}`, { replace: true }) }
  const btn = <Btn block onClick={send}>{no ? 'Resend' : 'Send for second approval'}</Btn>
  const aside = (
    <>
      <Details variant="stacked-boxed" rows={c.aside} />
      <Section title="Already approved"><Details variant="stacked-boxed" rows={c.approvals.map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
      <Alert tone="info">Payouts need a second person. You cannot approve your own.</Alert>
      <SecondApprover />
      {!mobile && btn}
    </>
  )
  return (
    <Page title={`${c.kind} · ${c.name}`} back="/payroll/loans" backLabel="Loans and advances" sub={<span className="num">Approved · not paid · {c.terms}</span>} bar={mobile ? btn : undefined}>
      {no && <Alert tone="error" title="Chidi Nwosu did not approve the payout">“{no.text}” · {no.at}</Alert>}
      <TwoCol main={
        <Section title={`Repayment schedule · ${c.months.length} deductions`}>
          <PayTable cols={[{ label: 'Payroll' }, { label: 'Deduction', right: true }, { label: 'Balance after', right: true }]}
            rows={c.months.map(([m, d, b]) => ({ key: m, title: m, sub: `${naira(d)} · ${naira(b)} after`, cells: [m, naira(d), naira(b)] }))} />
        </Section>
      } aside={aside} asideFirst />
    </Page>
  )
}

function LoanSent({ c }: { c: LoanCfg }) {
  const p = usePay()
  return <ResultPage title="Sent for second approval" tone="info" head="Sent to Chidi Nwosu for second approval"
    text={`${p.sent(c.flow)?.at}. Nothing is paid until he approves. ${c.who === 'halima' ? 'Halima' : 'Emeka'} sees “Waiting for payout”.`}
    rows={[[c.kind, `${c.name} · ${c.amount}`], ['Pay into', <AccountToPay id={c.flow} />]]} back="/payroll/loans" backLabel="Loans and advances" button="Back to loans" />
}

function LoanPaid({ c }: { c: LoanCfg }) {
  const p = usePay()
  const d = p.dec(c.flow, 'chidi')
  const halima = c.who === 'halima'
  const l = loanLedger(p.s, c.who)
  const settle = !p.chidi && !p.md && l.status !== 'Completed'
  return (
    <Page title={`${c.kind} · ${c.name}`} back="/payroll/loans" backLabel="Loans and advances" sub={<span className="num">Paid out · {c.terms}</span>}>
      <Alert tone="success" title={`Paid ${halima ? '09/12/2026, 10:22' : '21/12/2026, 17:55'} · second approval by Chidi Nwosu`}>
        Deductions start in the January 2027 pay run and show under “new deductions” in its checks. If {halima ? 'Halima' : 'Emeka'} leaves, the balance moves into {halima ? 'her' : 'his'} final settlement.
      </Alert>
      <Details variant="stacked-boxed" rows={[
        ['Amount', <span className="num">{c.amount} into {c.bank}</span>],
        ['Bank reference', <span className="num">{halima ? 'NIP 000013261209102245' : 'NIP 000044261221175530'}</span>],
        ['Registry number', <span className="num">{halima ? 'MCG/FIN/2026/433' : 'MCG/FIN/2026/479'}</span>],
        ['Journal', <span className="num">{halima ? 'JV-2026-0327' : 'JV-2026-0351'} · staff loans receivable against the salaries bank account</span>],
        ['Outstanding balance', <span className="num label">{naira(l.left)}</span>],
      ]} />
      <Instalments l={l} />
      <div className="row gsm wrap-row">{settle && <Btn to={`/payroll/loans/${c.who}/settle?what=${l.next?.i ?? 'all'}`}>Settle one instalment</Btn>}{settle && <Btn v="secondary" to={`/payroll/loans/${c.who}/settle?what=all`}>Settle the balance</Btn>}</div>
      <Section title="Approvals"><Details variant="stacked-boxed" rows={[...c.approvals, ['Chidi Nwosu · payout', d?.at ?? '']].map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
    </Page>
  )
}

function LoanNotApproved({ c }: { c: LoanCfg }) {
  const p = usePay()
  const d = p.dec(c.flow, 'chidi')
  const mobile = useIsMobile()
  return (
    <Page title={`${c.kind} · ${c.name}`} back="/payroll/loans" backLabel="Loans and advances" bar={mobile ? <Btn block v="secondary" to="/payroll/loans">Back to loans</Btn> : undefined}>
      <Alert tone="error" title={`Chidi Nwosu did not approve ${c.name}’s ${c.kind.toLowerCase()} payout`}><span className="num">“{d?.text}” · {d?.at}</span></Alert>
      <p className="body">It stays under To pay out until the Managing Director adds his reason, or Emeka repays the June advance.</p>
      {!mobile && <div><Btn v="secondary" to="/payroll/loans">Back to loans</Btn></div>}
    </Page>
  )
}

/** Ibrahim's own salary advance (F4 · 36): Chidi prepared it and the MD gave the second approval. */
export function OwnAdvance() {
  const p = usePay()
  return (
    <Page title="Salary advance · Ibrahim Musa" back="/payroll/loans?tab=running" backLabel="Loans and advances" sub={<span className="num">₦112,500.00 · 3 months · ₦37,500.00 a month · MD approved 16/10</span>}>
      <Alert tone="info" title="This one is yours">You cannot prepare or approve your own payout. Chidi Nwosu prepares it and Adebayo Okafor (Managing Director) gives the second approval.</Alert>
      <Details variant="stacked-boxed" rows={[
        ['Pay into', 'GTBank ••••3307 · IBRAHIM MUSA · name matches'],
        ['Repayments', <span className="num">3 × ₦37,500.00 from November 2026 · ₦75,000.00 left · ends 01/2027</span>],
        ['Prepared by', 'Chidi Nwosu · finance controller'],
        ['Registry number', <span className="num">MCG/FIN/2026/366</span>],
      ]} />
      <Instalments l={loanLedger(p.s, 'ibrahim')} />
      <Section title="Approvals"><Details variant="stacked-boxed" rows={[['Chidi Nwosu · his manager', '14/10/2026, 09:10'], ['Funke Adeyemi · HR manager', '15/10/2026, 11:30'], ['Adebayo Okafor · Managing Director', '16/10/2026, 15:05'], ['Adebayo Okafor · payout', '20/10/2026, 12:15']].map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
    </Page>
  )
}

/* ================= Chidi's second approval of a payout (F4 · 20/24, F10 · 04, F8 · 07) ================= */
interface PayoutCfg {
  yesTitle?: string; prepared?: boolean
  title: string; sub: string; payLabel: string; amount: string; amountSub: (at: string) => string; rows: [string, string][]; already?: [string, string][]
  approve: string; noTitle: string; noLabel: string; noText: string; yesHead: string; yesText: string; yesRows: (at: string) => [string, string][]; noHead: string; noDone: string
}
const PAYOUTS: Record<string, PayoutCfg> = {
  loan: {
    title: 'Loan payout · Halima Bello', sub: 'Needs your second approval. You did not prepare it, so you can approve it.', payLabel: 'Pay to Halima Bello', amount: '₦600,000.00',
    amountSub: (at) => `Staff loan · prepared by Ibrahim Musa ${at}`,
    rows: [['Bank', 'Access Bank ••••7781 · HALIMA BELLO'], ['Bank name check', 'The name matches her record'], ['Repayments', '12 × ₦50,000.00 from January 2027 pay']],
    already: HALIMA_LOAN.approvals.map(([k, v]) => [k.replace('Managing Director', 'Managing Director (MD)'), v]),
    approve: 'Approve payout', noTitle: 'Reject the payout', noLabel: 'Reason for rejection', noText: 'Ibrahim Musa sees your reason. Nothing is paid.',
    yesHead: 'Payout approved', yesText: 'Ibrahim Musa can make the payment now. Repayments start with the January 2027 pay run.',
    yesRows: (at) => [['Staff', 'Halima Bello'], ['Amount', '₦600,000.00'], ['Registry number', 'MCG/FIN/2026/433'], ['Approved', at]],
    noHead: 'Payout not approved', noDone: 'Nothing was paid. Ibrahim Musa and Adebayo Okafor (Managing Director) have your reason.',
  },
  emeka: {
    title: 'Advance payout · Emeka Obi', sub: 'Needs your second approval', payLabel: 'Pay to Emeka Obi', amount: '₦150,000.00',
    amountSub: (at) => `Salary advance · prepared by Ibrahim Musa ${at}`,
    rows: [['Bank', 'First Bank ••••5521 · EMEKA OBI'], ['Repayments', '3 × ₦50,000.00 from January 2027 pay'], ['Other advance', 'June 2026 advance · ₦50,000.00 outstanding']],
    already: EMEKA_ADV.approvals,
    approve: 'Approve payout', noTitle: 'Reject the payout', noLabel: 'Reason for rejection', noText: 'Ibrahim Musa and Adebayo Okafor (Managing Director) see your reason. Nothing is paid.',
    yesHead: 'Payout approved', yesText: 'Ibrahim Musa can make the payment now. Repayments start with the January 2027 pay run.',
    yesRows: (at) => [['Staff', 'Emeka Obi'], ['Amount', '₦150,000.00'], ['Registry number', 'MCG/FIN/2026/479'], ['Approved', at]],
    noHead: 'Payout not approved', noDone: 'Nothing was paid. Ibrahim Musa and Adebayo Okafor (Managing Director) have your reason.',
  },
  society: {
    title: 'Society payment · November 2026', sub: 'Needs your second approval', payLabel: 'Pay to the society', amount: '₦1,335,000.00',
    amountSub: () => 'November 2026 · 102 members',
    rows: [['Account', 'McGeorge Staff Cooperative · Zenith Bank ••••2201'], ['Matches payroll', 'Yes · savings ₦1,015,000.00, loan repayments ₦320,000.00']],
    prepared: true, approve: 'Approve payment', noTitle: 'Reject', noLabel: 'Reason for rejection', noText: 'Ibrahim Musa and Yetunde Bakare see your reason. Nothing is paid.',
    yesHead: 'Payment approved', yesText: 'Ibrahim Musa can pay the society now and add the bank receipt.',
    yesRows: (at) => [['Amount', '₦1,335,000.00'], ['Approved', at]],
    noHead: 'Payment not approved', noDone: 'Nothing was paid. Ibrahim Musa and Yetunde Bakare have your reason.',
  },
  nhf: {
    title: 'Remittance · NHF for November', sub: 'Statutory payments need your second approval', payLabel: 'Pay to Federal Mortgage Bank', amount: '₦640,500.00',
    amountSub: () => 'NHF · November 2026 · 198 staff', prepared: true,
    rows: [['Matches the pay run', 'Yes · NHF deducted in November: ₦640,500.00'], ['Matches the ledger', 'Account 2230 National Housing Fund payable: ₦640,500.00'], ['Due', '25/12/2026 (Christmas Day: pay by 24/12)']],
    approve: 'Approve payment', noTitle: 'Reject the remittance', noLabel: 'Reason for rejection', noText: 'Ibrahim Musa sees your reason. Nothing is paid, and it is still due on 25/12/2026.',
    yesTitle: 'Approved', yesHead: 'Remittance approved', yesText: 'Ibrahim Musa can pay ₦640,500.00 to the Federal Mortgage Bank and add the receipt.',
    yesRows: (at) => [['Approved', at]],
    noHead: 'Remittance not approved', noDone: 'Nothing was paid. Ibrahim Musa has your reason. It is still due on 25/12/2026.',
  },
  expense: {
    title: 'Expense transfer · Kunle Adebisi', sub: 'Needs your second approval for the payment', payLabel: 'Pay to Kunle Adebisi', amount: '₦120,000.00',
    amountSub: (at) => `Hotel refund · by transfer · prepared by Ibrahim Musa ${at}`,
    rows: [['Bank', 'Zenith Bank ••••2045 · KUNLE ADEBISI · name matches'], ['Claim', 'Hotel · Abuja client visit · receipts 30/11 – 02/12/2026'], ['Approved', 'Ngozi Eze 04/12/2026 · you (Finance) 07/12/2026'], ['Posts to', '6105 Travel · hotels']],
    approve: 'Approve transfer', noTitle: 'Reject the transfer', noLabel: 'Reason for rejection', noText: 'Ibrahim Musa sees your reason. The claim remains valid.',
    yesHead: 'Transfer approved', yesText: 'Ibrahim Musa can send ₦120,000.00 to Kunle Adebisi now. It posts to 6105 Travel · hotels.',
    yesRows: (at) => [['Staff', 'Kunle Adebisi'], ['Amount', '₦120,000.00'], ['Approved', at]],
    noHead: 'Transfer not approved', noDone: 'The claim remains valid and moves to Kunle’s December pay. Ibrahim Musa has your reason.',
  },
}
const PREPARED: Record<string, string> = { nhf: '21/12/2026, 11:20', loan: '09/12/2026, 09:50', emeka: '21/12/2026, 11:40', society: '26/11/2026, 15:30', expense: '08/12, 11:15' }

export function PayoutApproval() {
  const { flow = '' } = useParams()
  const c = PAYOUTS[flow]
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  if (!c) return <Navigate to="/payroll/approvals" replace />
  if (p.dec(flow, 'chidi')) return <Navigate to={`/payroll/approvals/${flow}/done`} replace />
  if (p.state(flow) !== 'chidi') return <Navigate to="/payroll/approvals" replace />
  const at = p.sent(flow)?.at ?? PREPARED[flow]
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(`/payroll/approvals/${flow}/no`)}>Reject</Btn><Btn block={mobile} onClick={() => { p.decide(flow, 'chidi', 'approved'); nav(`/payroll/approvals/${flow}/done`, { replace: true }) }}>{c.approve}</Btn></>
  return (
    <Page title={c.title} back="/payroll/approvals" backLabel="Approvals" width="form" sub={c.sub} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <div className="card stack g2xs"><span className="small c2">{c.payLabel}</span><span className="h2 num">{c.amount}</span><span className="small c2 num">{c.amountSub(at)}</span></div>
      <Details variant="stacked-boxed" rows={[...c.rows, ...(c.prepared ? [['Prepared by', `Ibrahim Musa · ${at}`] as [string, string]] : [])].map(([k, v]) => [k, <span className="num">{v}</span>])} />
      {c.already && <Section title="Already approved"><Details variant="stacked-boxed" rows={c.already.map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>}
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function PayoutNo() {
  const { flow = '' } = useParams()
  const c = PAYOUTS[flow]
  const p = usePay()
  const nav = useNavigate()
  if (!c) return <Navigate to="/payroll/approvals" replace />
  return <DecisionPage title={c.noTitle} back={`/payroll/approvals/${flow}`} backLabel={c.title} label={c.noLabel} required text={c.noText}
    value={DECIDE_TEXT[flow]?.chidi?.[1] ?? ''} button={c.noTitle.startsWith('Reject the') ? 'Reject' : c.noTitle} danger
    onDone={(t) => { p.decide(flow, 'chidi', 'rejected', t); nav(`/payroll/approvals/${flow}/done`, { replace: true }) }} />
}
export function PayoutDone() {
  const { flow = '' } = useParams()
  const c = PAYOUTS[flow]
  const p = usePay()
  const d = p.dec(flow, 'chidi')
  if (!c || !d) return <Navigate to="/payroll/approvals" replace />
  if (d.status === 'approved') return <ResultPage title={c.yesTitle ?? c.yesHead} head={c.yesHead} text={c.yesText} rows={c.yesRows(d.at)} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
  return <ResultPage title="Not approved" tone="error" head={c.noHead} text={c.noDone} rows={[['Your reason', d.text ?? ''], ['Decided', d.at]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
}

/* ================= Cooperative (F10 · 02, C3 · 03, F10 · 08–18) ================= */
export function PayCooperative() {
  const p = usePay()
  const loading = useLoading()
  if (p.locked) return <Locked title="Cooperative" />
  const st = p.state('society')
  const paid = !!p.get('society:paid')
  const d = p.dec('society', 'chidi')
  const nov = paid ? ['Paid', 'success'] : st === 'approved' ? ['Approved · to pay', 'success'] : st === 'chidi' ? ['With Chidi Nwosu', 'info'] : st === 'rejected' ? ['Not approved', 'error'] : ['To pay', 'warning']
  const novTo = paid ? '/payroll/cooperative/pay/done' : st === 'approved' ? '/payroll/cooperative/pay/record' : st === 'chidi' ? '/payroll/cooperative/pay/sent' : st === 'rejected' ? undefined : '/payroll/cooperative/pay'
  return (
    <Page title="Cooperative" tab section="Payroll" sub="McGeorge Staff Cooperative · deductions taken in payroll and paid to the society. The society maintains its own books.">
      {st === 'rejected' && d && (
        <Alert tone="error" title="Chidi Nwosu did not approve the society payment"><span className="num">“{d.text}” · {d.at}</span><br />When Yetunde sends a corrected schedule, it appears here to pay again.</Alert>
      )}
      <div className="kpi-grid">
        <Kpi label="Members" value={<span className="num">102</span>} meta="103 from December" icon={<PiggyBankIcon />} link="December deductions" to="/payroll/cooperative/december" />
        <Kpi label="Taken in November pay" value={<span className="num">₦1,335,000.00</span>} meta="Savings ₦1,015,000.00 · loans ₦320,000.00" icon={<MoneyIcon />} />
        <Kpi label="Society account" value="Zenith Bank ••••2201" meta="On file since 03/2024" icon={<PiggyBankIcon />} />
      </div>
      <Section title="Remittance schedules from the society">
        {loading ? <Skeleton kind="table" lines={2} /> : (
          <PayTable cols={[{ label: 'Month', w: '34%' }, { label: 'Members', right: true, w: '12%' }, { label: 'Amount', right: true }, { label: 'Status' }]}
            rows={[
              { key: 'nov', to: novTo, title: 'November 2026', sub: `₦1,335,000.00 · 102 members`, end: <Badge tone={nov[1]}>{nov[0]}</Badge>, cells: [<Two a="November 2026" b="Sent by Yetunde Bakare (secretary) 26/11/2026" />, '102', '₦1,335,000.00', <Badge tone={nov[1]}>{nov[0]}</Badge>] },
              { key: 'oct', title: 'October 2026', sub: 'Paid 28/10/2026 · ZEN/TRF/28102026/3902', end: <Badge tone="success">Paid · reconciled</Badge>, cells: [<Two a="October 2026" b="Paid 28/10/2026 · ZEN/TRF/28102026/3902" />, '101', '₦1,310,000.00', <Badge tone="success">Paid · reconciled</Badge>] },
            ]} />
        )}
      </Section>
    </Page>
  )
}

export function PaySociety() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const st = p.state('society')
  if (st === 'chidi') return <Navigate to="/payroll/cooperative/pay/sent" replace />
  if (st === 'approved') return <Navigate to={p.get('society:paid') ? '/payroll/cooperative/pay/done' : '/payroll/cooperative/pay/record'} replace />
  if (st === 'rejected') return <Navigate to="/payroll/cooperative" replace />
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/cooperative">Cancel</Btn><Btn block={mobile} onClick={() => { p.send('society', '26/11/2026, 15:30'); p.toast('Sent to Chidi Nwosu for second approval.'); nav('/payroll/cooperative/pay/sent', { replace: true }) }}>Send for second approval</Btn></>
  return (
    <Page title="Pay McGeorge Staff Cooperative" back="/payroll/cooperative" backLabel="Cooperative" width="form" sub={<span className="num">November 2026 remittance · ₦1,335,000.00</span>} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['Pay to', 'McGeorge Staff Cooperative · Zenith Bank ••••2201'], ['Schedule', <span className="num">November 2026 · 102 members · sent by Yetunde Bakare 26/11/2026</span>]]} />
      <div className="list card flush">
        <Issue tone="success" title="Amount matches what payroll took" sub="102 staff · ₦1,335,000.00 from the November pay run (savings ₦1,015,000.00, loan repayments ₦320,000.00)" count="Matches" />
        <Issue tone="success" title="Account matches the society’s record" sub="Zenith Bank ••••2201" count="Matches" />
      </div>
      <SecondApprover />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function SocietySent() {
  const p = usePay()
  const st = p.state('society')
  if (st !== 'chidi') return <Navigate to={st === 'approved' ? '/payroll/cooperative/pay/record' : '/payroll/cooperative'} replace />
  return <ResultPage title="Sent for second approval" tone="info" head="Sent to Chidi Nwosu for second approval" text={`${p.sent('society')?.at}. Nothing is paid until he approves.`}
    rows={[['Pay to', 'McGeorge Staff Cooperative · Zenith Bank ••••2201'], ['Amount', '₦1,335,000.00 · November 2026']]} back="/payroll/cooperative" backLabel="Cooperative" button="Back to cooperative" />
}

export function SocietyRecord() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [date, setDate] = useState('27/11/2026')
  const [ref, setRef] = useState('ZEN/TRF/27112026/4471')
  const [file, setFile] = useState<string | undefined>('Zenith transfer receipt.pdf · PDF · 96 KB')
  const [tried, setTried] = useState(false)
  const d = p.dec('society', 'chidi')
  if (p.state('society') !== 'approved' || !d) return <Navigate to="/payroll/cooperative" replace />
  if (p.get('society:paid')) return <Navigate to="/payroll/cooperative/pay/done" replace />
  const go = () => { setTried(true); if (!ref.trim() || !file) return; p.put('society:paid', { date, ref }); nav('/payroll/cooperative/pay/done', { replace: true }) }
  const btn = <Btn block={mobile} onClick={go}>Mark as paid</Btn>
  return (
    <Page title="Pay McGeorge Staff Cooperative" back="/payroll/cooperative" backLabel="Cooperative" width="form" sub={<span className="num">November 2026 remittance · ₦1,335,000.00</span>} bar={mobile ? btn : undefined}>
      <Alert tone="success" title={`Approved by Chidi Nwosu on ${d.at}`}>Pay the society, then record it here with the bank’s receipt.</Alert>
      <Details variant="stacked-boxed" rows={[['Pay to', <AccountToPay id="society" />], ['Amount', <span className="num">₦1,335,000.00</span>]]} />
      <div className="form-grid">
        <DateField label="Date paid" required value={date} onChange={setDate} />
        <Field label="Bank reference" required value={ref} onChange={setRef} error={tried && !ref.trim() ? 'Enter the bank reference.' : undefined} />
      </div>
      <Upload label="Proof of payment" required file={file} onFile={setFile} />
      {tried && !file && <p className="small ce">Add the bank’s receipt.</p>}
      <p className="small c2">Yetunde Bakare is notified and can reconcile. The receipt is kept with the month-end for the society’s auditors. The payment posts to Workmerate ERP against the cooperative payable.</p>
      {!mobile && <div>{btn}</div>}
    </Page>
  )
}

export function SocietyDone() {
  const p = usePay()
  const paid = p.get<{ date: string; ref: string }>('society:paid')
  if (!paid) return <Navigate to="/payroll/cooperative" replace />
  return <ResultPage title="Society paid" head="Society paid" text={`₦1,335,000.00 went to McGeorge Staff Cooperative on ${paid.date}. Yetunde Bakare can now reconcile November.`}
    rows={[['Bank reference', paid.ref], ['Journal', 'JV-2026-0322 · cooperative payable against the salaries bank account']]} back="/payroll/cooperative" backLabel="Cooperative" button="Back to cooperative" />
}

const COOP_FIRST = ['Halima Bello', 'Hauwa Sani', 'Musa Lawal', 'Grace Adamu', 'Fatima Bako']
/** The society's 103 members with what December pay takes: the designed five first, then the others A to Z. */
function useCoopDecember() {
  const [rows, setRows] = useState<string[][]>()
  useEffect(() => {
    let on = true
    import('../../portal/coopList').then(({ members, naira }) => {
      const all = members(), first = COOP_FIRST.map((n) => all.find((m) => m.name === n)!)
      const rest = all.filter((m) => !COOP_FIRST.includes(m.name)).sort((a, b) => a.name.localeCompare(b.name))
      if (on) setRows([...first, ...rest].map((m) => { const l = m.loan?.monthly ?? 0, isNew = m.joined === '12/2026'; return [m.name, isNew ? `${m.job} · new member` : m.job, naira(m.monthly), l ? naira(l) : '—', naira(m.monthly + l), isNew ? 'New' : 'Within one-third'] }))
    })
    return () => { on = false }
  }, [])
  return rows
}
export function CoopDecember() {
  const p = usePay()
  const list = useCoopDecember()
  if (p.locked) return <Locked title="Cooperative" />
  return (
    <Page title="Cooperative · December 2026" back="/payroll/cooperative" backLabel="Cooperative" sub="What the December pay run takes for the society. 103 members.">
      <TwoCol main={
        !list ? <Skeleton kind="table" lines={6} /> : <PayTable cols={[{ label: 'Member', w: '26%' }, { label: 'Savings', right: true }, { label: 'Loan repayment', right: true }, { label: 'Total', right: true }, { label: 'One-third check' }]}
          rows={list.map((r) => {
            const pill = <Badge tone={r[5] === 'New' ? 'info' : 'success'}>{r[5]}</Badge>
            return { key: r[0], title: r[0], sub: `${r[4]} · ${r[1]}`, end: pill, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], pill] }
          })} />
      } aside={<Totals title="Totals" rows={[['Savings · 103 members', '₦1,035,000.00'], ['Society loan repayments · 24 members', '₦320,000.00']]} total={['Taken in December pay', '₦1,355,000.00']} />} />
      <p className="small c2">Society loans are approved by the society’s officers, not payroll; payroll only takes the repayments.</p>
    </Page>
  )
}

/* ================= Staff changes that affect pay (F11) ================= */
interface RentCfg { name: string; first: string; staff: string; sent: string; rent: string; relief: string; paye?: [string, string]; landlord: string; address: string; stateNote: string; proof: string; dates?: string }
const RENT: Record<string, RentCfg> = {
  halima: { name: 'Halima Bello', first: 'Halima', staff: 'Halima Bello · MCG-0187 · Operations, Kano', sent: '05/12/2026, 18:52', rent: '₦900,000.00', relief: '₦180,000.00', paye: ['₦31,554.50', '₦34,254.50'], landlord: 'Alhaji Musa Danladi', address: '14 Zoo Road, Nassarawa, Kano', stateNote: 'Kano State, so her PAYE stays with Kano', proof: 'Tenancy agreement 2027.pdf · PDF · 840 KB' },
  kemi: { name: 'Kemi Adebayo', first: 'Kemi', staff: 'Kemi Adebayo · MCG-0233 · Operations, Lagos HQ', sent: '17/12/2026, 14:05', rent: '₦1,800,000.00', relief: '₦360,000.00', landlord: 'Mrs Funmi Adeleke', address: '7 Bode Thomas Street, Surulere, Lagos', stateNote: 'Lagos State, so her PAYE stays with Lagos', proof: 'Tenancy agreement 2027.pdf · PDF · 1.1 MB' },
}
type RentDec = { status: 'approved' | 'rejected'; text: string; at: string }
/** Halima's own claim in this demo replaces the story's figures, and payroll's answer lands on it. */
function useRent(who: string) {
  const p = usePay()
  const req = who === 'halima' ? halimaRent(p.s) : undefined
  const base = RENT[who]
  const d = req?.data ?? {}
  const tax = req && payeWith(p.s, 'halima', req)
  const c: RentCfg | undefined = base && req ? { ...base, sent: String(d.sentAt ?? base.sent), rent: naira(Number(d.rent)), relief: naira(Number(d.relief)), paye: tax ? [naira(tax.now), naira(tax.was)] : base.paye, landlord: String(d.landlord ?? base.landlord), address: String(d.addr ?? base.address), proof: String(d.proof ?? base.proof), dates: d.from ? `${d.from} – ${d.to}` : undefined } : base
  const flag = base ? p.get<RentDec>(rentFlag(who)) : undefined
  const dec: RentDec | undefined = req ? (req.status === 'waiting' ? undefined : flag?.status === req.status ? flag : { status: req.status === 'approved' ? 'approved' : 'rejected', text: req.status === 'approved' ? 'Tenancy agreement checked. Applied for 2027.' : req.rejectReason ?? '', at: '08/12/2026, 10:40' }) : flag
  const decide = (status: RentDec['status'], text: string) => {
    p.put(rentFlag(who), { status, text, at: who === 'halima' ? '08/12/2026, 10:40' : '21/12/2026, 10:40' } satisfies RentDec)
    if (who !== 'halima') return
    const data = { ...d, minute: text || undefined, autoDecide: undefined, decideAt: undefined }
    if (req) p.updateRequest(req.id, { status, rejectReason: status === 'rejected' ? text : req.rejectReason, decidedAt: '08/12/2026', data })
    else p.addRequest({ id: 'RR-0512', persona: 'halima', type: 'rent', title: 'Rent relief', sub: 'Annual rent ₦900,000 · sent 05/12', status, created: '05/12/2026', decidedAt: '08/12/2026', to: '/requests/RR-0512', rejectReason: status === 'rejected' ? text : undefined, data: { rent: 900000, relief: 180000, landlord: RENT.halima.landlord, addr: RENT.halima.address, from: '01/01/2027', to: '31/12/2027', proof: 'Tenancy agreement 2027.pdf', sentAt: RENT.halima.sent, minute: text || undefined } })
  }
  return { p, c, dec, decide }
}
const rentFlag = (who: string) => (who === 'kemi' ? 'rent:kemi' : 'rent:halima')

export function RentCheck() {
  const { who = '' } = useParams()
  const { p, c, dec, decide } = useRent(who)
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [minute, setMinute] = useState('Tenancy agreement checked. Applied for 2027.')
  if (!c || p.chidi || p.md) return <Navigate to="/payroll/approvals" replace />
  if (dec) return <Navigate to={`/payroll/approvals/rent/${who}/done`} replace />
  const accept = () => { decide('approved', minute.trim()); nav(`/payroll/approvals/rent/${who}/done`, { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(`/payroll/approvals/rent/${who}/no`)}>Not accepted</Btn><Btn block={mobile} onClick={accept}>Accept and apply</Btn></>
  return (
    <Page title={`Rent relief · ${c.name}`} back="/payroll/approvals" backLabel="Approvals" sub={<span className="num">Sent {c.sent} · counts only after payroll checks the document</span>} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <div className="pay-minis">
        <div className="card stack g2xs pay-mini"><span className="small c2">Annual rent</span><span className="h3 num">{c.rent}</span><span className="small c2 num">{c.dates ?? '01/01/2027 – 31/12/2027'}</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Rent relief</span><span className="h3 num">{c.relief} a year</span><span className="small c2">20% of rent · maximum ₦500,000.00</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">Her PAYE (income tax) a month</span><span className="h3 num">{c.paye ? c.paye[0] : 'Calculated in January'}</span><span className="small c2 num">{c.paye ? `Was ${c.paye[1]} · from her January 2027 pay` : 'From her January 2027 pay run'}</span></div>
      </div>
      <TwoCol main={
        <div className="list card flush">
          <Issue tone="success" title="Her name is on the agreement" sub="Matches her HR record" count="Checked" />
          <Issue tone="success" title="The address is where she lives" sub={c.stateNote} count="Checked" />
          <Issue tone="success" title="The dates cover 2027" sub={c.dates ?? '01/01/2027 – 31/12/2027'} count="Checked" />
        </div>
      } aside={<Details variant="stacked-boxed" rows={[['Staff', c.staff], ['Landlord or agent', c.landlord], ['Address', c.address], ['Proof', c.proof]]} />} />
      <Field label="Minute (she sees it)" multiline value={minute} onChange={setMinute} maxLength={500} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function RentNo() {
  const { who = '' } = useParams()
  const { c, decide } = useRent(who)
  const nav = useNavigate()
  if (!c) return <Navigate to="/payroll/approvals" replace />
  return <DecisionPage title="Rent relief not accepted" back={`/payroll/approvals/rent/${who}`} backLabel={`Rent relief · ${c.name}`} label="Reason for not accepting it" required
    text={`${c.first} sees your reason word for word and can upload again. Her tax stays the same until a document is accepted.`} value="The receipt does not show your name or the rent period." button="Not accepted" danger
    onDone={(t) => { decide('rejected', t); nav(`/payroll/approvals/rent/${who}/done`, { replace: true }) }} />
}
export function RentDone() {
  const { who = '' } = useParams()
  const { p, c, dec: d } = useRent(who)
  if (!c || !d) return <Navigate to="/payroll/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Rent relief applied" head="Rent relief applied" text={`${c.relief} a year is deducted from ${c.first}’s taxable pay from her January 2027 pay. She has been notified.`}
    rows={[...(c.paye ? [['Her PAYE a month', `${c.paye[0]} (was ${c.paye[1]})${p.f['halima:nhf'] === 'stopped' ? '' : ' while she pays NHF'}`] as [string, string]] : []), ['Your minute', d.text || 'No minute'], ['Checked', d.at], ['Next year', 'She uploads proof of her 2028 rent by 31/12/2027']]}
    back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
  return <ResultPage title="Not applied" tone="error" head="Rent relief not applied" text={`${c.first}’s tax stays the same for now. She has your reason and can upload again.`}
    rows={[['Your reason', d.text], ['Decided', d.at]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
}

/** For you to note: Halima stopped NHF (F11 · 12). */
export function NhfNote() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const noted = !!p.get('nhfnote:halima')
  const btn = <Btn block={mobile} disabled={noted} onClick={() => { p.put('nhfnote:halima', true); p.toast('Noted. Halima’s NHF stops in the January 2027 run.'); nav('/payroll/approvals') }}>{noted ? 'Noted' : 'Mark as noted'}</Btn>
  return (
    <Page title="NHF stopped · Halima Bello" back="/payroll/approvals" backLabel="Approvals" width="form" bar={mobile ? btn : undefined}>
      <Alert tone="info" title="Nothing to approve">Staff of private-sector employers choose whether to pay into the National Housing Fund (NHF). Her choice is recorded and payroll follows it.</Alert>
      <Details variant="stacked-boxed" rows={[
        ['Staff', 'Halima Bello · MCG-0187'], ['Her choice', 'Stop NHF from her January 2027 pay'],
        ['Recorded', <span className="num">05/12/2026, 18:55 · consent withdrawal filed in her staff file</span>],
        ['Her December pay', <span className="num">Still includes NHF (₦3,875.00)</span>],
        ['From January', <span className="num">No NHF; about ₦3,177.50 more take-home (₦697.50 more tax)</span>],
      ]} />
      {!mobile && <div>{btn}</div>}
    </Page>
  )
}

/* ================= Approved expenses (F8 · 01, 05, 16, 18) ================= */
const DEC_CLAIMS = [
  ['Bala Usman', 'Operations · Kano', 'Generator diesel', '₦85,500.00', '6210 Fuel'],
  ['Hauwa Sani', 'HR · Kano', 'Printer toner', '₦32,000.00', '6320 Office supplies'],
  ['Ngozi Eze', 'Sales · Lagos', 'Client lunch', '₦46,800.00', '6150 Entertainment'],
]
export function PayExpenses() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [how, setHow] = useState('transfer')
  const st = p.state('expense')
  const kunleDec = p.get('exp:kunle') === 'dec' || st === 'rejected'
  const kunleOpen = st === 'none' && !kunleDec
  const added = !!p.get('exp:added')
  const cols = [{ label: 'Staff', w: '22%' }, { label: 'Description', w: '22%' }, { label: 'Amount', right: true, w: '14%' }, { label: 'Account in Workmerate ERP', w: '22%' }, { label: 'Payment method' }]
  const kunleStatus = st === 'chidi' ? <Badge tone="info">With Chidi Nwosu</Badge> : st === 'approved' ? <Badge tone="success">Paid by transfer</Badge> : kunleDec ? <Badge>With December pay</Badge> : <span>{how === 'transfer' ? 'By transfer now' : 'With December pay'}</span>
  const sendKunle = () => {
    if (how === 'transfer') { p.send('expense', '08/12, 11:15'); p.toast('Sent to Chidi Nwosu for second approval.'); nav('/payroll/expenses/kunle/sent') }
    else { p.put('exp:kunle', 'dec'); p.toast('Kunle’s ₦120,000.00 is added to December pay as a refund.') }
  }
  return (
    <Page title="Approved expenses to pay" tab section="Payroll" sub="Choose how each is paid. Receipted refunds are not taxed as pay, and every payment posts to Workmerate ERP with its expense account.">
      {loading ? <Skeleton kind="table" lines={4} /> : <>
        {st === 'rejected' && <Alert tone="error" title="Chidi Nwosu did not approve the transfer"><span className="num">“{p.dec('expense', 'chidi')?.text}” · {p.dec('expense', 'chidi')?.at}</span><br />Kunle’s ₦120,000.00 moves to December pay and shows on his payslip as a refund.</Alert>}
        {added && <Alert tone="success" title="Added to December pay">₦164,300.00 for 3 claims will be paid on 24/12/2026 as refunds, not taxed. Each posts to its expense account when the run is approved.</Alert>}
        <PayTable cols={cols} rows={[
          { key: 'kunle', to: !kunleOpen && !kunleDec ? '/payroll/expenses/kunle/sent' : undefined, title: 'Kunle Adebisi · hotel', sub: '₦120,000.00 · 6105 Travel · hotels', end: kunleStatus,
            cells: [<Two a="Kunle Adebisi" b="Sales · Lagos" />, <Two a="Hotel · Abuja client visit" b="Ngozi Eze 04/12 · Chidi Nwosu 07/12" />, '₦120,000.00', '6105 Travel · hotels', kunleStatus] },
          ...(added ? [] : DEC_CLAIMS.map((r) => ({ key: r[0], title: `${r[0]} · ${r[2].toLowerCase()}`, sub: `${r[3]} · ${r[4]}`, end: <span className="small c2">With December pay</span>,
            cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], 'With December pay'] }))),
        ]} />
        {kunleOpen && (
          <div className="card stack gmd">
            <Select label="Pay Kunle’s claim" required value={how} onChange={setHow} options={[
              { value: 'transfer', label: 'By transfer now', sub: 'Second approval, then sent the same day' },
              { value: 'dec', label: 'With December pay', sub: 'Paid on 24/12/2026, shown on the payslip as a refund' },
            ]} help={how === 'transfer' ? 'Paying by transfer needs a second approver, like every payout.' : undefined} />
            <div><Btn block={mobile} onClick={sendKunle}>{how === 'transfer' ? 'Send for second approval' : 'Add to December pay'}</Btn></div>
          </div>
        )}
        {added ? (
          <Section title="Monday 21/12/2026">
            <div className="list card flush">{DEC_CLAIMS.map((r) => <div key={r[0]} className="lrow"><span className="t"><span className="n num">{r[0]} · {r[3]}</span><span className="s">{r[2]} · in the December pay run</span></span></div>)}</div>
          </Section>
        ) : (
          <div className="card stack gsm">
            <span className="label">3 claims for December pay</span>
            <span className="small c2">Monday 21/12/2026 · all under ₦100,000.00, approved by heads of department</span>
            <div><Btn block={mobile} onClick={() => { p.put('exp:added', true); p.toast('3 claims added to December pay.') }}>Add 3 to December pay</Btn></div>
          </div>
        )}
      </>}
    </Page>
  )
}

/** Kunle's transfer after sending: waiting, paid (F8 · 02) or not approved (F8 · 14). */
export function KunleExpense() {
  const p = usePay()
  const st = p.state('expense')
  const d = p.dec('expense', 'chidi')
  const mobile = useIsMobile()
  if (st === 'none') return <Navigate to="/payroll/expenses" replace />
  if (st === 'chidi') return <ResultPage title="Sent for second approval" tone="info" head="Sent to Chidi Nwosu for second approval" text={`${p.sent('expense')?.at}. Nothing is paid until he approves.`}
    rows={[['Pay to', <AccountToPay id="expense" />], ['Amount', '₦120,000.00 · hotel refund']]} back="/payroll/expenses" backLabel="Expenses" button="Back to expenses" />
  if (st === 'approved') return <ResultPage title="Expense paid" head="Kunle Adebisi’s claim is paid" text="₦120,000.00 was sent to Zenith Bank ••••2045 on 08/12/2026 and posted to Workmerate ERP. He has been notified."
    rows={[['Second approval', `Chidi Nwosu · ${d?.at}`], ['Bank reference', 'NIP 000057261208140512'], ['Journal', 'JV-2026-0329 · 6105 Travel · hotels'], ['His December payslip', 'Not affected (refunds are not pay)']]} back="/payroll/expenses" backLabel="Expenses" button="Back to expenses" />
  return (
    <Page title="Expenses" back="/payroll/expenses" backLabel="Expenses" bar={mobile ? <Btn block v="secondary" to="/payroll/expenses">Back to expenses</Btn> : undefined}>
      <Alert tone="error" title="Chidi Nwosu did not approve the transfer"><span className="num">“{d?.text}” · {d?.at}</span></Alert>
      <p className="body">Kunle’s ₦120,000.00 moves to December pay and shows on his payslip as a refund.</p>
      {!mobile && <div><Btn v="secondary" to="/payroll/expenses">Back to expenses</Btn></div>}
    </Page>
  )
}
