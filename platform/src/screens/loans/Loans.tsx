// Loans and advances (E4): limit, staff loan, salary advance, partner lenders, statement, repay early, top-up.
import { useMemo, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  HandCoinsIcon, WalletIcon, HandshakeIcon, CheckCircleIcon, XCircleIcon, WarningCircleIcon, ArrowClockwiseIcon, HourglassMediumIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { useIsMobile } from '../../components/useIsMobile'
import { Alert, Badge, Btn, cx, Check, Details, Empty, Field, RadioCards, Row, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp, type AppState } from '../../store/app'
import { LOAN_BOOK, ROW_WORD, STORY_LOAN, allEarlyPays, approvedLoans, bookEarly, earlyPays, earlyTotal, isClosed, ledgerOf, loanFlag, replacedBy, schedule, storyLoanReq, waitingTopUp, type EarlyPay } from '../../data/loans'
import { flowState } from '../pay/state'
import { outcomeFor, type Req } from '../../data/requests'
import { stageOf } from '../../data/live'
import { naira, parseNaira, groupDigits, monthsText } from '../../data/dates'
import type { PersonaId } from '../../data/people'
import { ResultHead, Timeline, useManager } from '../common'
import { download } from '../../docs'

/** Pay and other non-statutory deductions per person (Halima's from the brief; others are placeholders). */
const PAY: Record<PersonaId, { pay: number; other: number; otherLabel?: string; bank: string; since: string }> = {
  halima: { pay: 310000, other: 20000, otherLabel: 'cooperative savings', bank: 'GTBank ••••4412', since: '06/03/2023' },
  kunle: { pay: 280000, other: 0, bank: 'Zenith ••••2045', since: '14/01/2022' },
  tunde: { pay: 260000, other: 30000, otherLabel: 'cooperative savings and loan repayment', bank: 'Zenith Bank ••••6620', since: '05/12/2022' },
  zainab: { pay: 295000, other: 15000, otherLabel: 'cooperative savings', bank: 'UBA ••••6620', since: '11/09/2022' },
  aisha: { pay: 220000, other: 0, bank: 'Access Bank ••••9034', since: '04/05/2026' },
  peace: { pay: 200000, other: 0, bank: 'GTBank ••••5517', since: '18/06/2026' },
  ngozi: { pay: 620000, other: 20000, otherLabel: 'cooperative savings', bank: 'Zenith Bank ••••5120', since: '11/02/2016' },
  bala: { pay: 580000, other: 0, bank: 'Access Bank ••••3307', since: '03/06/2017' },
  funke: { pay: 850000, other: 0, bank: 'Zenith Bank ••••6620', since: '01/06/2019' },
  tolulope: { pay: 390000, other: 0, bank: 'First Bank ••••3307', since: '02/05/2022' },
  ibrahim: { pay: 420000, other: 0, bank: 'Zenith Bank ••••5521', since: '01/06/2021' },
  chidi: { pay: 980000, other: 0, bank: 'Access Bank ••••0913', since: '15/01/2018' },
  adebayo: { pay: 2400000, other: 0, bank: 'GTBank ••••7700', since: '01/02/2012' },
  olumide: { pay: 2400000, other: 0, bank: 'GTBank ••••7700', since: '01/03/2014' },
  yetunde: { pay: 280000, other: 15000, otherLabel: 'cooperative', bank: 'First Bank ••••3380', since: '14/09/2020' },
  chiamaka: { pay: 310000, other: 20000, otherLabel: 'cooperative', bank: 'GTBank ••••6612', since: '07/07/2022' },
  amaka: { pay: 420000, other: 0, bank: 'Zenith Bank ••••1904', since: '02/03/2020' },
  oluwaseun: { pay: 0, other: 0, bank: '—', since: '—' },
  platform: { pay: 0, other: 0, bank: '—', since: '—' },
  emekan: { pay: 0, other: 0, bank: '—', since: '—' },
}

/** A loan that was running before the story began (payroll's loan book). Tunde's is already in his deductions above. */
const bookLoan = (s: AppState) => {
  if (s.persona !== 'tunde' && s.persona !== 'ibrahim') return undefined
  const r = LOAN_BOOK[s.persona]
  const l = schedule(r, { flag: loanFlag(s.flags, r.id), early: earlyTotal(bookEarly(s, r.id)) })
  return isClosed(l) ? undefined : { r, l }
}

/** What a person can still repay each month. Loans already running count; `without` is the loan a top-up replaces. */
export function useLimits(without?: string) {
  const { s } = useApp()
  const p = PAY[s.persona]
  const third = p.pay / 3
  const cap30 = p.pay * 0.3
  const before = s.persona === 'ibrahim' ? bookLoan(s)?.r.monthly ?? 0 : 0
  const running = approvedLoans(s.requests, s.persona).filter((r) => r.id !== without).map((r) => ({ r, l: ledgerOf(s, r) })).filter(({ l }) => !isClosed(l)).map(({ r, l }) => Math.min(Number(r.data?.monthly), l.left))
  const loans = [...(before ? [before] : []), ...running]
  /** taken from this month's pay: repayments on new loans start in January */
  const otherNow = p.other + before
  const other = p.other + loans.reduce((a, x) => a + x, 0)
  const word = loans.length > 1 ? 'loan repayments' : 'loan repayment'
  const otherLabel = !loans.length ? p.otherLabel : !p.otherLabel ? word : / loan repayment$/.test(p.otherLabel) ? `${p.otherLabel}s` : `${p.otherLabel} and ${word}`
  const max = Math.max(0, Math.floor(Math.min(cap30, third - other)))
  return { ...p, other, otherNow, otherLabel, third, cap30, max, bothRule: third - other < cap30 }
}

const n0 = (n: number) => naira(n, 0)
const pct = (a: number, b: number) => Math.round((a / b) * 100)

export function LoansPage() {
  const { s, full, account } = useApp()
  const L = useLimits()
  const loading = useLoading()
  const [retry, setRetry] = useState(0)
  const nav = useNavigate()
  const loans = s.requests.filter((r) => r.persona === s.persona && ['loan', 'advance', 'partner'].includes(r.type) && r.status !== 'cancelled')
  const paid = approvedLoans(s.requests, s.persona).map((r) => ({ r, ...myLoan(s, r) }))
  const active = paid.filter((x) => !isClosed(x.l))
  const closed = paid.filter((x) => isClosed(x.l))
  const running = bookLoan(s)
  const open = loans.filter((r) => r.status === 'waiting' || r.status === 'rejected' || (r.type === 'partner' && r.status === 'approved'))
  if (!full) return <Page title="Loans and advances" back="/" backLabel="Home"><div className="card"><Empty icon={<HandCoinsIcon />} title="Not on your company’s plan">Loans and the cooperative are not part of McGeorge’s WorkMerate plan.</Empty></div></Page>
  return (
    <Page title="Loans and advances" back="/" backLabel="Home" section="Loans & Cooperative" dTitle="Loans & Cooperative">
      {loading ? <Skeleton lines={5} /> : !s.online ? (
        <Empty icon={<WarningCircleIcon />} title="Your monthly loan deduction limit could not be calculated"
          action={<Btn v="secondary" icon={<ArrowClockwiseIcon />} onClick={() => setRetry(retry + 1)}>Try again</Btn>}>
          The limit comes from this month’s pay and deductions. Check your connection and try again. Your previous loans are not affected.
        </Empty>
      ) : (
        <>
          <div className="card brand stack gxs">
            <span className="label c2">Monthly loan deduction limit</span>
            <span className="kv-big">{n0(L.max)}</span>
            <span className="small c2">The highest amount that can be deducted from your salary each month for loans. {L.bothRule
              ? `It is one-third of your ${n0(L.pay)} pay, less your ${n0(L.other)} ${L.otherLabel}.`
              : `It is 30% of your ${n0(L.pay)} pay.`}</span>
          </div>
          <div className="stack gsm">
            <Row className="card" lead={<HandCoinsIcon />} title="Staff loan" sub={account?.interest ? 'Up to 12 months · 5% a year, reducing' : 'Up to 12 months · no interest'} to="/loans/staff" />
            <Row className="card" lead={<WalletIcon />} title="Salary advance" sub={`Up to ${n0(L.pay)} · repaid over 3 months or more`} to="/loans/advance" />
            {s.persona !== 'aisha' && <Row className="card" lead={<HandshakeIcon />} title="From a partner lender" sub="Amana Finance or Bloom MFB · they decide · interest applies" to="/loans/partners" />}
          </div>
          {(active.length > 0 || running) && (
            <div className="stack gsm">
              <h2 className="label c2">Current</h2>
              <div className="list card flush">
                {running && <Row title={`${running.r.kind} · ${n0(running.r.amount)}`} sub={<span className="num">{n0(running.l.left)} outstanding · {running.r.leaver ? 'from your final settlement' : `${n0(running.r.monthly)} a month`}</span>} end={<Badge tone="info">{`${running.l.made} of ${running.r.months} paid`}</Badge>} />}
                {active.map(({ r, waiting }) => <Row key={r.id} to={`/loans/statement/${r.id}`} title={`${nameOf(r)} · ${n0(Number(r.data?.amount))}`} sub={<span className="num">{r.data?.replaces ? `Replaces your ${n0(amountOf(s, r.data.replaces))} loan · ` : ''}{n0(Number(r.data?.monthly))} a month{r.data?.replaces ? '' : ' from January 2027'}</span>} end={waiting ? <Badge tone="warning">Waiting for payout</Badge> : <Badge tone="success">Paid out</Badge>} />)}
              </div>
            </div>
          )}
          {open.length > 0 && (
            <div className="stack gsm">
              <h2 className="label c2">Requests</h2>
              <div className="list card flush">
                {open.map((r) => <Row key={r.id} to={`/requests/${r.id}`} title={r.title} sub={<span className="num">{r.sub}</span>}
                  end={r.status === 'waiting' ? <Badge tone="warning">Waiting</Badge> : r.status === 'approved' ? <Badge tone="success">Approved</Badge> : <Badge tone="error">Not approved</Badge>} />)}
              </div>
            </div>
          )}
          {(!running || closed.length > 0) && <div className="stack gsm">
            <h2 className="label c2">Past</h2>
            {s.persona === 'halima' || closed.length > 0 ? (
              <div className="list card flush">{closed.map(({ r, l }) => <Row key={r.id} to={`/loans/statement/${r.id}`} title={`${nameOf(r)} · ${n0(Number(r.data?.amount))}`}
                sub={<span className="num">{l.status === 'Replaced' ? `Replaced by your ${n0(Number(replacedBy(s.requests, r.id)?.data?.amount))} topped-up loan` : 'Repaid early'}</span>} end={l.status === 'Replaced' ? <Badge>Closed</Badge> : <Badge tone="success">Completed</Badge>} />)}{s.persona === 'halima' && <Row to="/loans/past" title="Staff loan · ₦240,000" sub={<span className="num">Fully repaid 30/06/2025</span>} end={<Badge>Closed</Badge>} />}</div>
            ) : <Empty icon={<HandCoinsIcon />} title="No loans yet">Your loans and their statements will be shown here.</Empty>}
          </div>}
        </>
      )}
    </Page>
  )
}

const PURPOSES = ['Rent', 'School fees', 'Medical bills', 'Wedding or family event', 'Vehicle repairs', 'Buying a car', 'Buying or building a home', 'Something else'].map((p) => ({ value: p, label: p }))

type LoanKind = 'personal' | 'car' | 'housing'
const KINDS: Record<LoanKind, { label: string; title: string; sub: string; cap: number; months: number[]; guarantors: number }> = {
  personal: { label: 'Personal loan', title: 'Staff loan', sub: 'Up to ₦1,000,000 · up to 12 months · no guarantor', cap: 1000000, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], guarantors: 0 },
  car: { label: 'Car loan', title: 'Car loan', sub: 'Up to ₦3,000,000 · up to 48 months · 1 guarantor', cap: 3000000, months: [12, 24, 36, 48], guarantors: 1 },
  housing: { label: 'Housing loan', title: 'Housing loan', sub: 'Up to ₦5,000,000 · up to 60 months · 2 guarantors', cap: 5000000, months: [12, 24, 36, 48, 60], guarantors: 2 },
}
const GUARANTORS = [
  { value: 'Zainab Ibrahim', label: 'Zainab Ibrahim', sub: 'Operations' },
  { value: 'Aminat Yusuf', label: 'Aminat Yusuf', sub: 'Operations' },
  { value: 'Grace Adamu', label: 'Grace Adamu', sub: 'Operations' },
  { value: 'Musa Danjuma', label: 'Musa Danjuma', sub: 'Operations' },
]

/** E4 · 27: 5% a year on the reducing balance, as a fixed monthly payment. */
const RATE = 0.05 / 12
export const pmt = (p: number, n: number) => (p && n ? (p * RATE) / (1 - Math.pow(1 + RATE, -n)) : 0)
const principalFor = (pay: number, n: number) => (pay * (1 - Math.pow(1 + RATE, -n))) / RATE

/** E4 · 02 Apply for a staff loan; E4 · 05 more than you can repay; E4 · 06 salary advance. */
export function ApplyLoan({ advance }: { advance?: boolean }) {
  const { s, addRequest, account } = useApp()
  const interest = !!account?.interest && !advance
  const L = useLimits()
  const m = useManager()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [kind, setKind] = useState<LoanKind>('personal')
  const K = KINDS[kind]
  const [guar, setGuar] = useState<string[]>([])
  const [amount, setAmount] = useState('')
  const [months, setMonths] = useState(advance ? '3' : '12')
  const [purpose, setPurpose] = useState('')
  const [other, setOther] = useState('')
  const [tried, setTried] = useState(false)
  const amt = parseNaira(amount)
  const mo = Number(months)
  const monthly = amt && mo ? (interest ? pmt(amt, mo) : amt / mo) : 0
  const totalInterest = interest ? Math.round((monthly * mo - amt) * 100) / 100 : 0
  const cap = advance ? L.pay : K.cap
  const maxBorrow = interest ? Math.floor(principalFor(L.max, mo)) : L.max * mo
  const overLimit = monthly > L.max
  const overCap = amt > cap
  const suggest = Math.min(cap, Math.floor(maxBorrow / 10000) * 10000)
  const kindSub = (k: LoanKind) => (interest ? KINDS[k].sub.replace(/ · (no guarantor|\d guarantors?)$/, '').replace('up to ', '') + ' · 5% a year, reducing' : KINDS[k].sub)
  const guarOk = advance || guar.filter(Boolean).length >= K.guarantors
  const ok = amt > 0 && !overLimit && !overCap && guarOk && (advance || (purpose && (purpose !== 'Something else' || other.trim())))
  const monthsOpts = (advance ? [3, 4, 5, 6] : K.months).map((x) => {
    const per = amt ? (interest ? pmt(amt, x) : amt / x) : 0
    return { value: String(x), label: monthsText(x), sub: amt ? `${naira(per)} a month · ${per > L.max ? 'above your limit' : 'within your limit'}` : undefined }
  })
  const send = () => {
    setTried(true)
    if (!ok) return
    const id = (advance ? 'SA-' : 'LN-') + Date.now().toString().slice(-4)
    const g = guar.filter(Boolean)
    if (g.length) {
      addRequest({
        id, persona: s.persona, type: 'loan', title: K.title, sub: `${n0(amt)} over ${monthsText(mo)} · waiting for ${g.join(' and ')}`, status: 'waiting', waitingOn: 'Guarantor', to: `/requests/${id}`,
        rejectReason: 'I am already a guarantor for another staff loan this year.',
        data: { amount: amt, months: mo, monthly, purpose: purpose === 'Something else' ? other : purpose, guarantors: g, stage: 'guarantor', kind, sentAt: '04/12/2026, 09:40', ...(s.persona === 'kunle' ? { autoDecide: 'rejected' } : g.includes('Zainab Ibrahim') ? {} : { autoDecide: 'approved' }) },
      })
      nav(`/requests/${id}`, { replace: true })
      return
    }
    addRequest({
      id, persona: s.persona, type: advance ? 'advance' : 'loan', title: advance ? 'Salary advance' : 'Staff loan',
      sub: `${n0(amt)} over ${monthsText(mo)} · waiting for ${m.name}`, status: 'waiting', waitingOn: m.name, to: `/requests/${id}`,
      rejectReason: 'This year’s loan budget has been fully allocated. You may reapply from 05/01/2027.',
      data: { amount: amt, months: mo, monthly, purpose: advance ? 'Salary advance' : purpose === 'Something else' ? other : purpose, sentAt: '04/12/2026, 09:40', autoDecide: outcomeFor(s.persona), ...(interest ? { interest: totalInterest } : {}) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  const err = tried && !amt ? 'Enter an amount.' : overCap ? `Up to ${n0(cap)}` : overLimit ? `The maximum you can borrow over ${monthsText(mo)} is ${n0(maxBorrow)}` : undefined
  const totalDed = monthly + L.other
  const fields = (
    <>
      {!advance && <Select className={mobile ? 'full' : undefined} label="Loan type" required value={kind} title="Loan type"
        onChange={(v) => { const k = v as LoanKind; setKind(k); setMonths(String(KINDS[k].months[KINDS[k].months.length - (k === 'personal' ? 1 : 2)])); setGuar([]) }}
        options={(Object.keys(KINDS) as LoanKind[]).map((k) => ({ value: k, label: KINDS[k].label, sub: kindSub(k) }))} help={kindSub(kind)} />}
      <Field label={advance ? 'Advance amount' : 'Loan amount'} required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => setAmount(groupDigits(v))} placeholder={advance ? '150,000' : '600,000'}
        error={err} help={advance ? `Up to one month’s pay: ${n0(L.pay)}` : undefined} />
      <Select label="Repayment period" required value={months} onChange={setMonths} options={monthsOpts} title="Repayment period" help={advance && months === '3' ? 'The minimum period is 3 months' : undefined} />
      {!advance && <Select label="Purpose of the loan" required value={purpose} onChange={setPurpose} options={PURPOSES} title="Purpose of the loan" error={tried && !purpose ? 'Select the purpose.' : undefined} />}
      {!advance && purpose === 'Something else' && <Field className="full" label="Briefly state the purpose" required value={other} onChange={setOther} maxLength={80} />}
      {!advance && Array.from({ length: K.guarantors }, (_, gi) => (
        <Select key={gi} label={K.guarantors > 1 ? `Guarantor ${gi + 1}` : 'Guarantor'} required value={guar[gi] ?? ''} title="Guarantor"
          onChange={(v) => { const n = [...guar]; n[gi] = v; setGuar(n) }}
          options={GUARANTORS.filter((x) => x.value !== `${s.persona === 'zainab' ? 'Zainab Ibrahim' : ''}` && !guar.some((y, yi) => yi !== gi && y === x.value))}
          help="A permanent staff member. They accept in WorkMerate HR." error={tried && !guar[gi] ? 'Choose a guarantor.' : undefined} />
      ))}
    </>
  )
  const repay = amt > 0 && (
    <div className="card brand stack gxs">
      <span className="label c2">{overLimit ? 'You would repay' : 'You will repay'}</span>
      <span className="kv-big">{Number.isInteger(Math.round(monthly * 100) / 100) ? n0(monthly) : naira(monthly)} a month</span>
      <span className="small c2 num">{advance ? 'From your January 2027 pay. No interest.' : interest ? `For ${monthsText(mo)} from your January 2027 pay · ${naira(totalInterest)} interest in total` : `For ${monthsText(mo)} from your January 2027 pay.${overLimit || !mobile ? '' : ' No interest.'}`}</span>
    </div>
  )
  const checks = amt > 0 && (
    <div className="list flush checks">
      <Row chevron={false} lead={monthly <= L.cap30 ? <CheckCircleIcon weight="fill" className="cs" /> : <XCircleIcon weight="fill" className="ce" />}
        title={`Repayment is ${pct(monthly, L.pay)}% of your pay`} sub={`The limit is 30% (${n0(L.cap30)}).`} />
      <Row chevron={false} lead={totalDed <= L.third ? <CheckCircleIcon weight="fill" className="cs" /> : <XCircleIcon weight="fill" className="ce" />}
        title={totalDed <= L.third ? 'All deductions stay within one-third' : 'Deductions go over one-third'}
        sub={`${n0(Math.round(totalDed))} of ${n0(Math.round(L.third))} a month${L.other ? `, with your ${n0(L.other)} ${L.otherLabel}` : ''}.`} />
    </div>
  )
  const instead = amt > 0 && overLimit && !overCap && suggest > 0 && <Btn block={mobile} v="secondary" onClick={() => setAmount(groupDigits(String(suggest)))}>Use {n0(suggest)} instead ({n0(Math.round(suggest / mo))} a month)</Btn>
  const route = !advance && (K.guarantors
    ? <Alert tone="info">Goes to {guar.filter(Boolean).join(' and ') || (K.guarantors > 1 ? 'your guarantors' : 'your guarantor')} to accept as guarantor, then {m.name}, HR and the MD.</Alert>
    : interest ? <Alert tone="info">McGeorge charges 5% a year, reducing. That is below bank rates, so the difference counts as a benefit and adds a little to your PAYE (income tax). Goes to {m.name}, then HR, then the MD.</Alert>
    : <Alert tone="info">Goes to {m.name}, then HR, then the MD. Payroll pays it into your {L.bank.split(' ')[0]} account once it is approved.</Alert>)
  if (!mobile) {
    // E4 · 08 (desktop): four fields in a row, the repayment and checks beside it. The type was chosen on Loans, so it is not asked again.
    return (
      <Page title={advance ? 'Salary advance' : 'Staff loan'} back="/loans" backLabel="Loans & Cooperative" bare
        dTitle={advance ? 'Apply for a salary advance' : 'Apply for a staff loan'} dSub={advance ? 'No interest. Up to one month’s pay, repaid over 3 months or more.' : interest ? '5% a year, reducing. Repaid from your salary.' : 'No interest. Repaid from your salary.'}>
        <div className="cols-main-side">
          <div className="card pad-xl stack glg">
            <div className={cx('form-grid', advance ? 'pair' : 'four')}>{fields}</div>
            {instead}
            {route}
            <div className="row end"><Btn onClick={send} disabled={overLimit || overCap}>Send request</Btn></div>
          </div>
          <div className="stack gmd">
            {repay}
            <div className="card pad-lg stack gsm">
              <h2 className="h4">Affordability check</h2>
              {checks || <p className="small c2">Enter the amount you need to check it against your pay.</p>}
            </div>
          </div>
        </div>
      </Page>
    )
  }
  return (
    <Page title={advance ? 'Salary advance' : 'Staff loan'} back="/loans" backLabel="Loans & Cooperative" width="form" bar={<Btn block onClick={send} disabled={overLimit || overCap}>Send request</Btn>}>
      <div className="form-grid">{fields}</div>
      {amt > 0 && (
        <>
          {repay}
          {advance ? checks : <div className="stack gsm"><h2 className="h4">Affordability check</h2>{checks}</div>}
          {instead}
        </>
      )}
      {route}
    </Page>
  )
}

/** E4 · 03 sent, E4 · 17 not approved; approved goes to the statement (E4 · 04). */
export function LoanStatus({ r }: { r: Req }) {
  const { s, updateRequest, toast, pflag, setPflag } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const L = useLimits(r.data?.replaces as string | undefined)
  const d = r.data ?? {}
  const old = d.replaces ? s.requests.find((x) => x.id === d.replaces) : undefined
  const isTop = !!d.topUp
  if (stageOf(r) === 'guarantor' && r.status !== 'approved') return <GuarantorStatus r={r} />
  if (d.kind === 'car' && (r.status === 'approved' || r.status === 'rejected')) return <CarLoanOutcome r={r} />
  if (r.status === 'approved') return <Navigate to={`/loans/statement/${r.id}`} replace />
  const asked = isTop ? `request for ${n0(Number(d.more))} more` : `${n0(Number(d.amount))} ${r.type === 'advance' ? 'salary advance' : 'staff loan'}`
  const kept: [string, ReactNode] | null = old ? ['Your current loan', <span className="num">Unchanged · {n0(ledgerOf(s, old).left)} outstanding, {n0(Number(old.data?.monthly))} a month</span>] : null
  // E4 · 34: her manager turned it down, so it never reached HR.
  if (r.status === 'rejected' && d.stage === 'manager' && !d.managerApproved && r.type === 'loan' && s.persona === 'halima') {
    return (
      <Page title="Loans" back="/loans" backLabel="Loans" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title={isTop ? 'Top-up not approved' : 'Loan not approved'}>{m.name}, your manager, did not approve your {asked}, so it did not go to HR.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          [`${m.first}’s reason`, (r.rejectReason ?? '').replace('₦300,000.00', '₦300,000')],
          ['Decided', <span className="num">{r.decidedAt && /\d{2}\/\d{2}\/\d{4}/.test(r.decidedAt) ? r.decidedAt : '02/12/2026, 08:50'}</span>],
          kept,
          ['Your limit', <span className="num">Unchanged · {n0(L.max * 12)} over 12 months</span>],
        ]} />
        <div className="stack gsm">
          {old ? <Btn block to={`/loans/top-up/${old.id}`}>Request a smaller top-up</Btn> : <Btn block to="/loans/staff">Request a smaller loan</Btn>}
          <Btn block v="secondary" to="/loans">Back to Loans</Btn>
        </div>
      </Page>
    )
  }
  const byWho = d.decidedBy === 'manager' ? `${m.name}, your manager,` : d.decidedBy === 'md' ? 'Adebayo Okafor (MD)' : 'Funke Adeyemi (HR)'
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title={isTop ? 'Top-up not approved' : 'Loan not approved'}>{byWho} did not approve your {asked}.</ResultHead>
        <Details variant="stacked-boxed" rows={[[d.decidedBy === 'manager' ? `${m.first}’s reason` : d.decidedBy === 'md' ? 'The MD’s reason' : 'HR’s reason', r.rejectReason], kept, ['Your limit', <span className="num">Unchanged · {n0(L.max * 12)} over 12 months</span>]]} />
        <div className="stack gsm">
          <Btn block onClick={() => { setPflag('loanReminder', '05/01/2027'); toast('We will remind you on 05/01/2027.') }} disabled={!!pflag('loanReminder')}>{pflag('loanReminder') ? 'Reminder set for 05/01' : 'Remind me on 05/01'}</Btn>
          <Btn block v="secondary" to="/loans">Back to Loans</Btn>
        </div>
      </Page>
    )
  }
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Request cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/loans')
  }
  const mdStage = d.stage === 'md'
  const hrStage = d.stage === 'hr' || mdStage
  return (
    <Page title={isTop ? 'Top-up' : r.type === 'advance' ? 'Salary advance' : 'Staff loan'} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="warning">{mdStage ? 'With the MD' : hrStage ? 'With HR' : `Waiting for ${m.name}`}</Badge>
        <h1 className="h2">{isTop ? `Top-up · ${n0(Number(d.more))} more` : `${n0(Number(d.amount))} over ${monthsText(d.months)}`}</h1>
        <p className="body c2 num">{isTop ? `New loan ${n0(Number(d.amount))} over ${monthsText(d.months)} · ` : ''}{n0(Math.round(Number(d.monthly)))} a month · sent {String(d.sentAt)}</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: String(d.sentAt), state: 'done' },
        { title: m.name, sub: m.title, state: hrStage ? 'done' : 'now' },
        { title: 'Funke Adeyemi', sub: 'HR manager', state: mdStage ? 'done' : hrStage ? 'now' : 'todo' },
        { title: 'Adebayo Okafor', sub: 'Managing Director', state: mdStage ? 'now' : 'todo' },
        { title: 'Paid into your account', sub: 'By payroll, after a second check', state: 'todo' },
      ]} />
      <div className="stack gsm">
        <Btn block to="/loans">Back to Loans</Btn>
        <Btn block v="secondary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}

/** Where the ₦600,000 staff loan is now, for the pages that compare the two. */
function staffLoanRow(s: AppState): [string, ReactNode][] {
  const r = storyLoanReq(s)
  if (!r || r.persona !== s.persona || r.status === 'cancelled') return []
  const word = r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'not approved' : r.status === 'returned' ? 'returned to you' : { hr: 'with HR', md: 'with the MD' }[String(r.data?.stage)] ?? 'with your manager'
  return [['Your staff loan', <span className="num">₦600,000 · {word}</span>]]
}

/** E4 · 35 car loan not approved by her manager, E4 · 33 not approved by HR. Figma removed the approved
 *  car loan (E4 · 32, 15/12): with her staff loan it goes over the one-third limit. */
function CarLoanOutcome({ r }: { r: Req }) {
  const { s } = useApp()
  const d = r.data ?? {}
  const g = ((d.guarantors as string[]) ?? ['Zainab Ibrahim'])[0]
  const amount = n0(Number(d.amount))
  // The designs only have this loan turned down. Someone signed in can approve it, so it says so plainly.
  if (r.status === 'approved') return (
    <Page title="Car loan" back="/loans" backLabel="Loans" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Car loan approved">Your manager, HR and the MD approved your {amount} car loan. Payroll pays it into your account next.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Repayment', <span className="num">{n0(Math.round(Number(d.monthly)))} a month for {String(d.months)} months</span>], ['Guarantor', g]]} />
      <Btn block to="/loans">Back to Loans</Btn>
    </Page>
  )
  const bala = d.stage === 'manager'
  if (bala) {
    return (
      <Page title="Car loan" back="/loans" backLabel="Loans" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Car loan not approved">Bala Usman, your manager, did not approve your {amount} car loan, so it did not go to HR. {g} has been notified her guarantee is not needed.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Bala’s reason', r.status === 'rejected' && r.rejectReason ? r.rejectReason : 'Please choose the staff loan or the car loan. Together they go over the one-third limit.'],
          ['Decided', <span className="num">{r.decidedAt && /\d{2}\/\d{2}\/\d{4}/.test(r.decidedAt) ? r.decidedAt : '03/12/2026, 16:30'}</span>],
          ...staffLoanRow(s),
        ]} />
        <Btn block to="/loans">Back to Loans</Btn>
      </Page>
    )
  }
  const md = (d.stage === 'md')
  return (
    <Page title="Car loan" back="/loans" backLabel="Loans" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title="Car loan not approved">{md ? `Adebayo Okafor (MD) did not give the second approval for your ${amount} car loan.` : `Funke Adeyemi (HR) did not approve your ${amount} car loan.`} {g} has been notified her guarantee is not needed.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        [md ? 'Next steps' : 'Funke’s reason', r.rejectReason],
        ...staffLoanRow(s),
      ]} />
      <Btn block to="/loans">Back to Loans</Btn>
    </Page>
  )
}

/** E4 · 04 statement, E4 · 07 repay early, E4 · 12 done. */
export function LoanStatement() {
  const { s, setFlag } = useApp()
  const { id } = useParams()
  const L = useLimits()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const mine = approvedLoans(s.requests, s.persona)
  const loan = id ? mine.find((r) => r.id === id) : mine[0]
  const [sheet, setSheet] = useState(false)
  const [amount, setAmount] = useState('')
  const [how, setHow] = useState('salary')
  const [err, setErr] = useState('')
  if (!loan) return <Page title="Staff loan" back="/loans" backLabel="Loans & Cooperative"><Empty icon={<HandCoinsIcon />} title="No loan paid out yet">Once your loan is approved and paid, its statement shows here.</Empty></Page>
  const { l, monthly, months, total, waiting } = myLoan(s, loan)
  const money = (x: number) => (Number.isInteger(Math.round(x * 100) / 100) ? n0(x) : naira(x))
  const next = replacedBy(s.requests, loan.id)
  const asked = waitingTopUp(s.requests, loan.id)
  const d = loan.data ?? {}
  const done = isClosed(l)
  const early = earlyPays(s.flags, s.persona, loan.id)
  const wait = early.find((x) => x.how === 'transfer' && !x.ok)
  const sumPay = (list: EarlyPay[]) => list.filter((x) => x.how === 'salary').reduce((a, x) => a + x.amount, 0)
  const fromPay = sumPay(early)
  /** still free in December's pay, after early repayments of any loan */
  const free = Math.max(0, Math.floor(L.third - L.otherNow - sumPay(allEarlyPays(s.flags, s.persona))))
  const cont = () => {
    const a = parseNaira(amount)
    const min = Math.min(monthly, l.left)
    if (!a || a < min || a > l.left) { setErr(`Repay the full balance, or any amount from ${money(min)}`); return }
    // From pay, the rest of the month's pay must stay at least two-thirds.
    if (how === 'salary' && a > free) { setErr(`From one month’s pay you can repay up to ${n0(free)}. Use a bank transfer for more.`); return }
    setFlag(`${s.persona}:loanEarly`, [...allEarlyPays(s.flags, s.persona), { loan: loan.id, amount: a, how: how as 'salary' | 'transfer', ref: how === 'transfer' ? `${loan.id}-EARLY` : undefined }] satisfies EarlyPay[])
    setSheet(false)
    nav('/loans/repaid')
  }
  return (
    <Page title={nameOf(loan)} back="/loans" backLabel="Loans & Cooperative" width="narrow" dTitle="Loans & Cooperative">
      {next ? <Badge>Closed</Badge> : done ? <Badge tone="success">Completed</Badge> : waiting ? <Badge tone="warning">Waiting for payout</Badge> : <Badge tone="success">Paid into your account 09/12/2026</Badge>}
      {next && <Alert tone="info" title="Replaced by a top-up"><span className="num">{money(Number(next.data?.owed))} still outstanding is now part of your {n0(Number(next.data?.amount))} topped-up loan. No further deductions will be made for this loan.</span></Alert>}
      {asked && <Alert tone="info" title="Top-up request waiting for approval"><span className="num">You requested {n0(Number(asked.data?.more))} more. This loan stays as it is until the top-up is approved.</span></Alert>}
      {done && !next && <Alert tone="success" title="This loan has been fully repaid">No further deductions will be made from your pay.</Alert>}
      {waiting && <Alert tone="info">Your loan is approved. Payroll prepares the payment, and a second person checks it before it is made.</Alert>}
      {wait && <Alert tone="warning" title={`${naira(wait.amount)} by bank transfer`}><span className="num">Payroll records it when it is received in McGeorge’s account. Reference {wait.ref}.</span></Alert>}
      <div className="card brand stack gxs">
        <span className="label c2">Outstanding balance</span>
        <span className="kv-big">{money(l.left)}</span>
        <span className="small c2 num">{l.made} of {months} repayments made</span>
      </div>
      {!next && <div className="progress" role="progressbar" aria-label="Repaid" aria-valuenow={Math.round(((total - l.left) / total) * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${((total - l.left) / total) * 100}%` }} /></div>}
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[
        l.next ? ['Next deduction', <span className="num">{money(l.next.amount)} on {l.next.when}</span>] : null,
        l.ends ? ['Last deduction', <span className="num">{l.ends}</span>] : null,
        ['Loan', <span className="num">{n0(Number(loan.data?.amount))} · {loan.data?.interest ? `5% a year, reducing · ${naira(Number(loan.data.interest))} interest` : 'no interest'}</span>],
        d.replaces ? ['Balance from your previous loan', <span className="num">{money(Number(d.owed))}</span>] : null,
        d.replaces ? ['Additional amount', <span className="num">{n0(Number(d.more))}</span>] : null,
        fromPay ? ['Early repayment', <span className="num">{naira(fromPay)} from December’s pay</span>] : null,
      ]} />
      <div className="stack gsm">
        <h2 className="label c2">Repayments</h2>
        <div className="list card flush">
          {l.rows.map((x) => <Row key={x.month} chevron={false} title={x.month} sub={<span className="num">{money(x.amount)}{x.state === 'moved' ? '' : ` · ${x.state === 'pending' || x.state === 'due' ? 'from your payslip' : x.note.replace(/ · NIP.*/, '').toLowerCase()}`}</span>} end={<Badge tone={ROW_WORD[x.state][1]}>{x.i === l.next?.i ? 'Next' : ROW_WORD[x.state][0]}</Badge>} />)}
        </div>
      </div>
      {next && <Btn block to={`/loans/statement/${next.id}`}>View the new loan</Btn>}
      {asked && <Btn block to={`/requests/${asked.id}`}>View the top-up request</Btn>}
      {!done && !asked && (
        <div className="stack gsm">
          <Btn block v="secondary" disabled={waiting || !!wait} onClick={() => { setAmount(groupDigits(String(l.left))); setHow('transfer'); setErr(''); setSheet(true) }}>Repay early</Btn>
          {canTopUp(loan) && <Btn block v="tertiary" disabled={waiting || !!wait} to={waiting || wait ? undefined : `/loans/top-up/${loan.id}`}>Request a top-up</Btn>}
        </div>
      )}
      {sheet && (
        <Sheet title="Repay early" onClose={() => setSheet(false)} footer={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={cont}>Continue</Btn><Btn block v="secondary" onClick={() => setSheet(false)}>Cancel</Btn></div>}>
          <Field label="Repayment amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => { setAmount(groupDigits(v)); setErr('') }} error={err} help={`Repay the full balance, or any amount from ${money(Math.min(monthly, l.left))}`} />
          <RadioCards name="how" value={how} onChange={(v) => { setHow(v); setErr('') }} options={[
            { value: 'salary', label: 'Take it from my next salary', sub: 'Must leave at least two-thirds of your pay' },
            { value: 'transfer', label: 'Pay by bank transfer', sub: 'We will show McGeorge’s account and a reference' },
          ]} />
        </Sheet>
      )}
    </Page>
  )
}

/** The person's own loan with everything that has happened to it, on their side and on payroll's. */
function myLoan(s: AppState, loan: Req) {
  const months = Number(loan.data?.months)
  const monthly = Number(loan.data?.monthly)
  const total = Number(loan.data?.amount) + Number(loan.data?.interest ?? 0)
  // Payroll pays out Halima's story loan in its own steps. Other loans count as paid out once they are approved.
  const st = loan.id === STORY_LOAN ? flowState(s.flags, 'loan') : 'approved'
  const l = ledgerOf(s, loan)
  return { l, months, monthly, total, waiting: st !== 'approved' }
}

/** Only a personal staff loan can be topped up: a car or housing loan needs its guarantors again. */
const canTopUp = (r: Req) => r.type === 'loan' && (!r.data?.kind || r.data.kind === 'personal')
const nameOf = (r: Req) => (r.type === 'advance' ? 'Salary advance' : r.data?.topUp ? 'Topped-up staff loan' : r.title)
const amountOf = (s: AppState, id: unknown) => Number(s.requests.find((r) => r.id === id)?.data?.amount ?? 0)

export function EarlyRepaid() {
  const { s } = useApp()
  const list = allEarlyPays(s.flags, s.persona)
  const x = list[list.length - 1]
  const mine = approvedLoans(s.requests, s.persona)
  const loan = mine.find((r) => r.id === x?.loan) ?? mine[0]
  if (!loan || !x) return <Navigate to="/loans/statement" replace />
  const { l, monthly, months } = myLoan(s, loan)
  const transfer = x.how === 'transfer' && !x.ok
  const left = transfer ? l.left - x.amount : l.left
  const sooner = months - Math.ceil(left / monthly)
  const after: [string, ReactNode][] = [['Left after', <span className="num">{naira(left)}</span>], ['Monthly from January', <span className="num">{left > 0 ? `${naira(monthly)}${sooner > 0 ? ` · ends ${sooner} month${sooner === 1 ? '' : 's'} sooner` : ''}` : 'Fully repaid'}</span>]]
  if (transfer) {
    return (
      <Page title="Early repayment" back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="info" icon={<HourglassMediumIcon />} title="Complete your bank transfer">Send {naira(x.amount)} from your own bank account. Your balance changes when payroll receives it.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">{naira(x.amount)}</span>], ['Account', <span className="num">Zenith Bank · 1010045520</span>], ['Account name', 'McGeorge Consulting Ltd'], ['Reference', <span className="num">{x.ref}</span>], ...after]} />
        <Btn block to={`/loans/statement/${loan.id}`}>Back to my loan</Btn>
      </Page>
    )
  }
  return (
    <Page title="Early repayment" back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Early repayment set up">{naira(x.amount)} is applied to your loan from December’s pay. Your new balance shows after 24/12.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Paying now', <span className="num">{naira(x.amount)}</span>], ...after]} />
      <Btn block to="/loans">Back to Loans</Btn>
    </Page>
  )
}

/** E4 · 09 Ask for a top-up, E4 · 18 sent. The new loan is what is still owed plus the additional amount. */
export function TopUp() {
  const { s, addRequest, account } = useApp()
  const { id } = useParams()
  const mine = approvedLoans(s.requests, s.persona).filter((r) => canTopUp(r) && !isClosed(ledgerOf(s, r)))
  const loan = id ? mine.find((r) => r.id === id) : mine[0]
  const L = useLimits(loan?.id)
  const m = useManager()
  const nav = useNavigate()
  const [more, setMore] = useState('')
  const [months, setMonths] = useState('12')
  const [tried, setTried] = useState(false)
  const pending = loan && waitingTopUp(s.requests, loan.id)
  if (!loan) return <Navigate to="/loans" replace />
  if (pending) return <Navigate to={`/requests/${pending.id}`} replace />
  const { l, total, waiting } = myLoan(s, loan)
  if (waiting || earlyPays(s.flags, s.persona, loan.id).some((x) => x.how === 'transfer' && !x.ok)) return <Navigate to={`/loans/statement/${loan.id}`} replace />
  const interest = !!account?.interest
  // Interest not yet charged is not carried into the new loan.
  const leftNow = Math.round((l.left * Number(loan.data?.amount) / total) * 100) / 100
  const mo = Number(months)
  const add = parseNaira(more)
  const newTotal = leftNow + add
  const monthly = interest ? pmt(newTotal, mo) : newTotal / mo
  const newInterest = interest ? Math.round((monthly * mo - newTotal) * 100) / 100 : 0
  const maxMore = Math.max(0, Math.floor(Math.min(KINDS.personal.cap, interest ? principalFor(L.max, mo) : L.max * mo) - leftNow))
  const over = add > maxMore
  const upTo = maxMore ? `Up to ${n0(maxMore)} more, based on your limits` : `No additional amount is available over ${monthsText(mo)}, based on your limits`
  const send = () => {
    setTried(true)
    if (!add || over) return
    const id = 'TU-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'loan', title: 'Loan top-up', sub: `${n0(add)} more · waiting for ${m.name}`, status: 'waiting', waitingOn: m.name, to: `/requests/${id}`,
      rejectReason: 'This year’s loan budget has been fully allocated. You may reapply from 05/01/2027.',
      data: { topUp: true, replaces: loan.id, owed: leftNow, more: add, amount: newTotal, months: mo, monthly, sentAt: '04/12/2026, 10:15', autoDecide: outcomeFor(s.persona), ...(interest ? { interest: newInterest } : {}) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  return (
    <Page title="Top up your loan" back={`/loans/statement/${loan.id}`} backLabel={nameOf(loan)} width="form" bar={<Btn block onClick={send} disabled={over}>Send request</Btn>}>
      <Details variant="stacked-boxed" rows={[['Outstanding balance', <span className="num">{n0(leftNow)}{interest ? ' · before interest' : ''}</span>], ['Repayments made', <span className="num">{l.made} of {l.rows.length}</span>]]} />
      <div className="form-grid">
        <Field label="Additional amount" required prefix="₦" inputMode="numeric" value={more} onChange={(v) => setMore(groupDigits(v))} placeholder="150,000"
          help={upTo} error={tried && !add ? 'Enter the additional amount.' : over ? upTo : undefined} />
        <Select label="Repayment period for the new total" required value={months} onChange={setMonths} options={KINDS.personal.months.map((x) => ({ value: String(x), label: monthsText(x) }))} title="Repayment period" />
      </div>
      {add > 0 && (
        <>
          <Details variant="stacked-boxed" rows={[
            ['New loan', <span className="num">{n0(newTotal)} · {n0(Math.round(monthly))} a month</span>],
            ['Paid into your account', <span className="num">{n0(add)}</span>],
            interest ? ['Interest', <span className="num">{naira(newInterest)} in total · 5% a year, reducing</span>] : null,
          ]} />
          <p className="small c2">Your current loan is closed and replaced by this one from January 2027 pay.</p>
          {!over && <Alert tone="success" title="Within your limits">{n0(Math.round(monthly))} a month is {pct(monthly, L.pay)}% of your pay</Alert>}
        </>
      )}
      <Alert tone="info">A top-up goes through the same approvals as a new loan.</Alert>
    </Page>
  )
}

const LENDERS = {
  amana: { name: 'Amana Finance', max: 1000000, rate: 0.035, rateText: '3.5% a month', decision: 'decision in 1 working day', wait: 'usually 1 working day' },
  bloom: { name: 'Bloom Microfinance Bank', max: 500000, rate: 0.04, rateText: '4% a month', decision: 'decision the same day', wait: 'usually the same day' },
} as const
type LenderId = keyof typeof LENDERS

/** E4 · 19 Partner lenders */
export function PartnerLenders() {
  return (
    <Page title="Partner lenders" back="/loans" backLabel="Loans & Cooperative" width="narrow">
      <div className="stack gsm">
      <h2 className="label c2">Lenders McGeorge works with</h2>
      <div className="list card flush">
        {(Object.keys(LENDERS) as LenderId[]).map((k) => {
          const l = LENDERS[k]
          return <Row key={k} to={`/loans/partners/${k}`} title={l.name} sub={<span className="num">Up to {n0(l.max)} · {l.rateText} · {l.decision} · Federal Competition and Consumer Protection Commission (FCCPC) registered</span>} />
        })}
      </div>
      </div>
      <Alert tone="info">The lender decides, not McGeorge. McGeorge only checks your one-third limit and takes the repayment from your pay. Compare with a staff loan first: it is interest-free.</Alert>
    </Page>
  )
}

/** E4 · 20 share your details, then E4 · 21 apply. */
export function PartnerApply() {
  const { id = 'amana' } = useParams()
  const lid = (id in LENDERS ? id : 'amana') as LenderId
  const l = LENDERS[lid]
  const { s, person, addRequest, pflag, setPflag } = useApp()
  const P = useLimits()
  const nav = useNavigate()
  const agreed = !!pflag(`consent:${lid}`)
  const [agree, setAgree] = useState(false)
  const [amount, setAmount] = useState('')
  const [months, setMonths] = useState('6')
  const [tried, setTried] = useState(false)
  // Approved loans are already in P.other. One that is still waiting would add its repayment too.
  const staffLoan = s.requests.filter((r) => r.persona === s.persona && r.type === 'loan' && r.status === 'waiting').reduce((a, r) => a + Number(r.data?.monthly ?? 0) - Number(s.requests.find((x) => x.id === r.data?.replaces)?.data?.monthly ?? 0), 0)
  const amt = parseNaira(amount)
  const mo = Number(months)
  const interest = amt * l.rate * mo
  const monthly = amt ? (amt + interest) / mo : 0
  const all = monthly + P.other + staffLoan
  const within = all <= P.third
  const calc = useMemo(() => ({ interest, monthly, all }), [interest, monthly, all])
  if (!agreed) {
    return (
      <Page title={l.name} back="/loans/partners" backLabel="Partner lenders" width="narrow" bar={<Btn block disabled={!agree} onClick={() => setPflag(`consent:${lid}`, true)}>Agree and continue</Btn>}>
        <h2 className="h3">What McGeorge shares with {l.name}</h2>
        <Details variant="stacked-boxed" rows={[
          ['About you', 'Name, staff ID, phone and email'],
          ['Your job', `${person.title} since ${P.since}`],
          ['Your pay', 'Net pay and other deductions, so they can check you can repay'],
          ['Your Bank Verification Number (BVN)', 'To check your credit history'],
        ]} />
        <Alert tone="info">Only if you agree. You can withdraw this in Me › Privacy and consent, but a loan already approved keeps its repayments.</Alert>
        <Check checked={agree} onChange={setAgree}>I agree that McGeorge Consulting Ltd may share the details above with {l.name}, only to assess this loan</Check>
      </Page>
    )
  }
  const send = () => {
    setTried(true)
    if (!amt || amt > l.max || !within) return
    const rid = 'PL-' + Date.now().toString().slice(-4)
    addRequest({
      id: rid, persona: s.persona, type: 'partner', title: `${l.name} loan`, sub: `${n0(amt)} over ${monthsText(mo)} · waiting for ${l.name.split(' ')[0]}`,
      status: 'waiting', waitingOn: l.name, to: `/requests/${rid}`,
      rejectReason: 'Your other loan applications this month are still pending. Try again once they are decided.',
      data: { lender: lid, amount: amt, months: mo, monthly: calc.monthly, sentAt: '05/12/2026, 13:40', autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${rid}`, { replace: true })
  }
  return (
    <Page title={l.name} back="/loans/partners" backLabel="Partner lenders" width="form" bar={<Btn block onClick={send} disabled={!!amt && !within}>Send to {l.name}</Btn>}>
      <div className="form-grid">
        <Field label="Loan amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => setAmount(groupDigits(v))} placeholder="150,000"
          error={tried && !amt ? 'Enter an amount.' : amt > l.max ? `Up to ${n0(l.max)}` : undefined} />
        <Select label="Repayment period" required value={months} onChange={setMonths} options={[3, 6, 9, 12].map((x) => ({ value: String(x), label: `${x} months` }))} title="Repayment period" />
      </div>
      {amt > 0 && (
        <div className="stack gsm">
          <h2 className="h4">Checks</h2>
          <Details variant="stacked-boxed" rows={[
            ['Interest', <span className="num">{l.rateText} · {n0(Math.round(calc.interest))} in total</span>],
            ['Monthly repayment', <span className="num">{n0(Math.round(calc.monthly))} from January 2027 pay</span>],
            ['All deductions', <span className={within ? 'num' : 'num ce'}>{n0(Math.round(calc.all))} of {n0(Math.round(P.third))} (one-third of pay) {within ? '✓' : '· over the limit'}</span>],
          ]} />
        </div>
      )}
      <Alert tone="info">{l.name.split(' ')[0]} decides. If they approve, they pay you directly and McGeorge sends them {amt ? n0(Math.round(calc.monthly)) : 'the repayment'} from your pay each month.</Alert>
    </Page>
  )
}

/** E4 · 22 sent, E4 · 23 approved, E4 · 24 declined. */
export function PartnerStatus({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const L = useLimits()
  const nav = useNavigate()
  const d = r.data ?? {}
  const l = LENDERS[(d.lender as LenderId) ?? 'amana']
  const short = l.name.split(' ')[0]
  if (r.status === 'approved') {
    return (
      <Page title={l.name} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title={`${short} approved your loan`}>{n0(Number(d.amount))} is paid into {L.bank} within 1 working day. {n0(Math.round(Number(d.monthly)))} is deducted from your pay from January 2027 and goes to {short}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Loan agreement', 'Sent to your email · filed in Documents']]} />
        <Btn block to="/loans">Back to Loans</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title={l.name} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title={`${short} could not approve it`}>No deduction will be made from your pay.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Their reason', r.rejectReason], ['Other options', 'A staff loan from McGeorge is interest-free.']]} />
        <Btn block to="/loans">Back to Loans</Btn>
      </Page>
    )
  }
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Request cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/loans')
  }
  return (
    <Page title={l.name} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
      <ResultHead tone="info" icon={<HourglassMediumIcon />} title={`${n0(Number(d.amount))} over ${monthsText(d.months)}`} />
      <Details variant="stacked-boxed" rows={[['Sent', <span className="num">{String(d.sentAt)}</span>], ['Status', `Waiting for ${l.name} · ${l.wait}`]]} />
      <div className="stack gsm">
        <Btn block to="/loans">Back to Loans</Btn>
        <Btn block v="secondary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}

/** E4 · 28 waiting for the guarantor, E4 · 31 guarantor declined. */
function GuarantorStatus({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const d = r.data ?? {}
  const g = (d.guarantors as string[]) ?? []
  const first = g[0]?.split(' ')[0] ?? 'They'
  if (r.status === 'rejected') {
    return (
      <Page title={r.title} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title={`${r.title} not sent`}>{g[0]} declined to guarantee your {r.title.toLowerCase()}, so it did not go to {m.name}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Their note', r.rejectReason], ['Options available', 'Choose another guarantor. It must be a permanent staff member.']]} />
        <Btn block onClick={() => { updateRequest(r.id, { status: 'cancelled' }); nav('/loans/staff') }}>Choose another guarantor</Btn>
      </Page>
    )
  }
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Request cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/loans')
  }
  return (
    <Page title={r.title} back="/loans" backLabel="Loans & Cooperative" width="narrow" noHeading>
      <ResultHead tone="warning" icon={<HourglassMediumIcon />} title={`${n0(Number(d.amount))} over ${monthsText(d.months)}`} />
      <Timeline items={[
        ...g.map((x) => ({ title: x, sub: 'Waiting to accept as guarantor', state: 'now' as const })),
        { title: 'Then', sub: `${m.name}, HR, then the MD`, state: 'todo' },
      ]} />
      <Alert tone="info">We have sent {g.length > 1 ? 'them' : first} a message. If {g.length > 1 ? 'one declines' : 'they decline'}, you can select another person.</Alert>
      <div className="stack gsm">
        <Btn block v="secondary" to="/loans">Back to Loans and advances</Btn>
        <Btn block v="tertiary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}

/** Past loan (the "Closed" row on E4 · 01). Figma has no frame for it: a read-only statement, logged in RESERVATIONS. */
export function PastLoan() {
  const { toast } = useApp()
  return (
    <Page title="Staff loan" back="/loans" backLabel="Loans & Cooperative" width="narrow" dTitle="Loans & Cooperative">
      <Badge>Closed</Badge>
      <div className="card brand stack gxs">
        <span className="label c2">Staff loan</span>
        <span className="kv-big">₦240,000</span>
        <span className="small c2 num">Fully repaid 30/06/2025 · 12 of 12 repayments made</span>
      </div>
      <Details variant="stacked-boxed" rows={[
        ['Paid into your account', <span className="num">05/07/2024</span>],
        ['Repayments', <span className="num">₦20,000 a month · July 2024 to June 2025</span>],
        ['Loan', <span className="num">₦240,000 · no interest</span>],
      ]} />
      <Btn block v="secondary" onClick={() => download('loan-past')}>Download statement (PDF)</Btn>
    </Page>
  )
}
