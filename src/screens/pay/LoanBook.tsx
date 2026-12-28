// Payroll · a running loan or advance, instalment by instalment (follows the existing WorkMerate: Paid, Pending, Overdue),
// settling one instalment or the whole balance early, a missed deduction, and a refund from someone who has left.
// Stand-in screens: Figma draws the list of running loans but no page for one. They reuse the F4 · 03 layout.
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, Select, TextLink, Upload } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { monthsText, naira } from '../../data/dates'
import { LOAN_BOOK, LOAN_TONE, ROW_WORD, STORY_LOAN, allEarlyPays, bookEarly, bookOwner, earlyTotal, isClosed, ledgerOf, loanFlag, loanRequest, nextJournal, recOf, replacedBy, requestLoans, schedule, type Ledger, type LoanFlag, type LoanId, type LoanRec, type LoanRow } from '../../data/loans'
import type { AppState } from '../../store/app'
import { flowState, pget, usePay } from './state'
import { PayTable, ResultPage, Section } from './parts'

export const isLoan = (id: string): id is LoanId => id in LOAN_BOOK
type Book = Pick<AppState, 'flags' | 'requests'>
/** A loan in the story's book, or one asked for in the prototype. */
export const loanRec = (s: Book, id: string): LoanRec | undefined => { const r = loanRequest(s, id); return isLoan(id) ? LOAN_BOOK[id] : r && recOf(r) }
export function loanLedger(s: Book, id: string): Ledger {
  const f = s.flags, r = loanRequest(s, id)
  if (r) return ledgerOf(s, r)
  return schedule(LOAN_BOOK[id as LoanId], {
    flag: loanFlag(f, id), early: earlyTotal(bookEarly(s, id)), replaced: id === 'halima' && !!replacedBy(s.requests, STORY_LOAN),
    decemberPaid: flowState(f, 'run') === 'approved' && !!pget(f, 'run:paid'), finalPaid: flowState(f, 'settle') === 'approved',
  })
}
const FLOW: Partial<Record<LoanId, string>> = { halima: 'loan', emeka: 'emeka' }
/** Loans that have been paid out, with where each one stands. */
export const paidOutLoans = (s: Book) => [
  ...requestLoans(s),
  ...(Object.keys(LOAN_BOOK) as LoanId[]).filter((id) => !FLOW[id] || flowState(s.flags, FLOW[id]!) === 'approved').map((id) => LOAN_BOOK[id]),
].map((r) => ({ r, l: loanLedger(s, r.id) }))

const Word = ({ x }: { x: LoanRow }) => <Badge tone={ROW_WORD[x.state][1]}>{ROW_WORD[x.state][0]}</Badge>
export function Instalments({ l }: { l: Ledger }) {
  return (
    <Section title={`Repayments · ${l.made} of ${l.rows.length} made`}>
      <PayTable cols={[{ label: 'Month', w: '22%' }, { label: 'Amount', right: true, w: '18%' }, { label: 'Status', w: '20%' }, { label: 'Details' }]}
        rows={l.rows.map((x) => ({ key: x.month, title: `${x.month} · ${naira(x.amount)}`, sub: x.note, end: <Word x={x} />, cells: [x.month, naira(x.amount), <Word x={x} />, <span className="small c2 num">{x.note}</span>] }))} />
    </Section>
  )
}

export function RunningLoan({ id }: { id: string }) {
  const p = usePay()
  const mobile = useIsMobile()
  const r = loanRec(p.s, id)!
  const l = loanLedger(p.s, id)
  const req = loanRequest(p.s, id)
  const top = req?.data?.topUp ? req.data : undefined
  const next = replacedBy(p.s.requests, id === 'halima' ? STORY_LOAN : id)
  const flag = loanFlag(p.f, id)
  // A missed instalment moved forward is taken together with the month's own.
  const due = l.rows.filter((x) => x.state === 'due')
  const nextAmount = due.length ? due.reduce((a, x) => a + x.amount, 0) : l.next?.amount ?? 0
  const nextMonth = due.length ? 'December 2026' : l.next?.month
  const transfers = bookEarly(p.s, id)
  const wait = transfers.find((x) => x.how === 'transfer' && !x.ok)
  const canSettle = !r.leaver && !isClosed(l) && !p.chidi && !p.md
  const btns = canSettle && (r.refund
    ? <Btn block={mobile} to={`/payroll/loans/${id}/settle?what=refund`}>Record the refund</Btn>
    : <>
        <Btn block={mobile} to={`/payroll/loans/${id}/settle?what=${l.overdue[0]?.i ?? l.next?.i ?? 'all'}`}>Settle one instalment</Btn>
        <Btn block={mobile} v="secondary" to={`/payroll/loans/${id}/settle?what=all`}>Settle the balance</Btn>
      </>)
  const confirm = () => {
    const owner = bookOwner(p.s, id)
    p.setFlag(`${owner}:loanEarly`, allEarlyPays(p.f, owner).map((x) => (x === wait ? { ...x, ok: true, jv: nextJournal(p.f) } : x)))
    p.toast(`${naira(wait!.amount)} recorded. ${r.first} sees the new balance.`)
  }
  return (
    <Page title={`${r.kind} · ${r.name}`} back={`/payroll/loans?tab=${isClosed(l) ? 'closed' : l.status === 'Overdue' || l.status === 'Refund due' ? 'overdue' : 'running'}`} backLabel="Loans and advances"
      sub={<span className="num">{mobile && `${r.name} · `}{naira(r.amount)} · {monthsText(r.months)} · {naira(r.monthly)} a month · {r.interest ? `includes ${naira(r.interest)} interest` : 'no interest'}</span>} bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="row gsm wrap-row"><Badge tone={LOAN_TONE[l.status]}>{l.status}</Badge></div>
      {next && <Alert tone="info" title="Closed and replaced by a top-up" action={<TextLink to={`/payroll/loans/${next.id}`}>Open the new loan</TextLink>}>{naira(Number(next.data?.owed))} still outstanding moved to {r.first}’s new loan of {naira(Number(next.data?.amount))}. No more deductions are taken for this one.</Alert>}
      {l.status === 'Overdue' && r.missed && (
        <Alert tone="error" title={`${l.overdue[0].month}: ${naira(l.overdue[0].amount)} was not taken`}
          action={canSettle ? <TextLink onClick={() => { p.put(`loan:${id}`, { ...flag, carry: true } satisfies LoanFlag); p.toast('Added to the December pay run. The one-third limit is checked again there.') }}>Take it in December’s pay</TextLink> : undefined}>{r.missed.why}</Alert>
      )}
      {r.refund && (l.status === 'Completed'
        ? <Alert tone="success" title="Refund received">{r.first} paid the rest of the loan on {flag.refunded?.on}. There is no outstanding balance.</Alert>
        : <Alert tone="warning" title={`${r.first} owes McGeorge ${naira(l.left)}`}>Final pay on {r.refund.paidOn} covered {naira(r.refund.finalPay)} of the loan. The rest is due by {r.refund.by}, by bank transfer.</Alert>)}
      {r.leaver && l.status !== 'Completed' && <Alert tone="info" title={`${r.first} leaves on ${r.leaver.last}`} action={<TextLink to={r.leaver.to}>Open the final settlement</TextLink>}>{naira(l.left)} is taken from the final settlement, so there are no more monthly deductions.</Alert>}
      {wait && (
        <Alert tone="warning" title={`${r.first} says ${naira(wait.amount)} was paid by bank transfer`} action={canSettle ? <TextLink onClick={confirm}>Confirm receipt and record it</TextLink> : undefined}>
          <span className="num">Reference {wait.ref}. Check the salaries account first. The balance changes when you record it.</span>
        </Alert>
      )}
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[
        ['Outstanding balance', <span className="num label">{naira(l.left)}</span>],
        next ? false : ['Repaid', <span className="num">{naira(r.amount - l.left)} of {naira(r.amount)}</span>],
        top?.replaces ? ['Balance from the previous loan', <span className="num">{naira(Number(top.owed))}</span>] : false,
        top?.replaces ? ['Additional amount paid out', <span className="num">{naira(Number(top.more))}</span>] : false,
        l.next ? ['Next deduction', <span className="num">{naira(nextAmount)} · {nextMonth} pay</span>] : false,
        l.ends && !r.refund && !r.leaver ? ['Ends', <span className="num">{l.ends.slice(3)}</span>] : false,
        r.bank ? ['Paid out', <span className="num">{r.paidOn} into {r.bank}</span>] : false,
        r.registry ? ['Registry number', <span className="num">{r.registry}</span>] : false,
      ]} />
      <Instalments l={l} />
      {!mobile && btns && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/** Record money that came in by bank transfer: one instalment, the whole balance, or a leaver's refund. */
export function SettleLoan() {
  const { who = '' } = useParams()
  const [sp] = useSearchParams()
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const r = loanRec(p.s, who)
  const flow = FLOW[who as LoanId]
  const ok = !!r && who !== 'ibrahim' && who !== 'tunde' && (!flow || flowState(p.f, flow) === 'approved')
  const l = ok ? loanLedger(p.s, who) : undefined
  const [what, setWhat] = useState(sp.get('what') ?? 'all')
  const [on, setOn] = useState('21/12/2026')
  const [ref, setRef] = useState('')
  const [file, setFile] = useState<string | undefined>()
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState<{ amount: number; jv: string; left: number } | null>(null)
  if (!ok || !l || p.chidi || p.md) return <Navigate to="/payroll/loans" replace />
  const back = `/payroll/loans/${who}`
  if (done) {
    return <ResultPage title="Repayment recorded" head={done.left ? 'Repayment recorded' : 'Loan completed'} text={done.left ? `${r.name} still owes ${naira(done.left)}. The statement in WorkMerate HR shows the new balance.` : `${r.name} has no outstanding balance. No more deductions are taken, and the loan moves to Closed.`}
      rows={[['Amount', naira(done.amount)], ['Received', on], ['Bank reference', ref], ['Journal', `${done.jv} · salaries bank account against staff loans receivable`]]} back="/payroll/loans" backLabel="Loans and advances" button="Back to the loan" buttonTo={back} />
  }
  if (isClosed(l) || !!r.refund !== (what === 'refund')) return <Navigate to={back} replace />
  const open = l.rows.filter((x) => x.state !== 'paid' && x.state !== 'settled')
  const one = open.find((x) => String(x.i) === what)
  const amount = one ? one.amount : l.left
  const save = () => {
    setTried(true)
    if (!on || !ref.trim() || !file) return
    const jv = nextJournal(p.f)
    const flag = loanFlag(p.f, who)
    const s = { on, ref: ref.trim(), jv }
    p.put(`loan:${who}`, (r.refund ? { ...flag, refunded: s } : { ...flag, settled: { ...flag.settled, ...Object.fromEntries((one ? [one] : open).map((x) => [x.i, s])) } }) satisfies LoanFlag)
    setDone({ amount, jv, left: Math.round((l.left - amount) * 100) / 100 })
    window.scrollTo(0, 0)
  }
  const btns = <><Btn block={mobile} disabled={!p.s.online} onClick={save}>Record {naira(amount)}</Btn><Btn v="secondary" block={mobile} onClick={() => nav(back)}>Cancel</Btn></>
  return (
    <Page title={r.refund ? 'Record the refund' : 'Settle early'} back={back} backLabel={`${r.kind} · ${r.name}`} width="form" sub={<span className="num">{r.name} · {naira(l.left)} outstanding</span>} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        {!r.refund && <Select className="full" label="Amount paid" required value={one ? what : 'all'} onChange={setWhat} options={[
          { value: 'all', label: `The whole balance · ${naira(l.left)}`, sub: 'The loan is completed' },
          ...open.map((x) => ({ value: String(x.i), label: `${x.month} · ${naira(x.amount)}`, sub: ROW_WORD[x.state][0] })),
        ]} />}
        <DateField label="Date payment was received" required value={on} onChange={setOn} max={new Date(2026, 11, 21)} error={tried && !on ? 'Choose the date.' : undefined} />
        <Field label="Bank reference" required value={ref} onChange={setRef} maxLength={40} placeholder="NIP 0000…" error={tried && !ref.trim() ? 'Enter the bank reference.' : undefined} />
      </div>
      <div className="stack gxs">
        <Upload label="Bank receipt" required hint="PDF or a photo" file={file} onFile={(n) => setFile(n)} />
        {tried && !file && <span className="small ce">Add the bank receipt.</span>}
      </div>
      <Alert tone="info">This records a payment already received, so it does not need a second approval. {r.first} is notified, and the journal posts to the accounts.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
