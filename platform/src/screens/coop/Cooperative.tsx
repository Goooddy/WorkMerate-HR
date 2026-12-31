// Cooperative statement (E5 · 04), withdraw part of savings (E5 · 05) and the request sent (E5 · 07).
import { societyPaid } from '../../data/payTo'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PiggyBankIcon, CheckCircleIcon, HourglassMediumIcon, XCircleIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { useIsMobile } from '../../components/useIsMobile'
import { Alert, Btn, Details, Empty, Field, RadioCards, Row, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { naira, parseNaira, groupDigits } from '../../data/dates'
import { outcomeFor, type Req } from '../../data/requests'
import { currentBank } from '../../data/bank'
import { COOP_MEMBERS } from '../../data/coop'
import { ResultHead } from '../common'
import { download } from '../../docs'

const MIN_KEEP = 50000
const n0 = (n: number) => naira(n, 0)

export const useCoop = () => coopFor(useApp().s)
/** Their savings and loan. After they leave there is nothing to show, except on the final statement (`left`). */
export function coopFor(s: ReturnType<typeof useApp>['s'], left = false) {
  const mine = (k: string) => s.requests.find((r) => r.persona === s.persona && r.type === 'cooperative' && r.data?.kind === k && r.status === 'approved')
  const joined = mine('join')
  if (!left && mine('leave')) return undefined
  const c = COOP_MEMBERS[s.persona] ?? (joined ? { balance: 0, monthly: Number(joined.data?.amount), since: '12/2026', dividend: 0 } : undefined)
  const out = s.requests.filter((r) => r.persona === s.persona && r.type === 'withdrawal' && r.status === 'approved').reduce((n, r) => n + Number(r.data?.amount ?? 0), 0)
  const loan = mine('loan')
  return c ? { ...c, balance: c.balance - out, loan: loan ? { amount: Number(loan.data?.amount), monthly: Number(loan.data?.monthly), months: Number(loan.data?.months) } : undefined } : undefined
}

export function CooperativePage() {
  const { s, full, toast, addRequest } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const c = useCoop()
  const req = (k: string) => s.requests.find((r) => r.persona === s.persona && r.type === 'cooperative' && r.data?.kind === k && r.status !== 'cancelled')
  const saving = req('saving'), leaving = req('leave'), joining = req('join'), loanReq = req('loan')
  const [sheet, setSheet] = useState(false)
  const [mode, setMode] = useState('part')
  const [amount, setAmount] = useState('')
  const [err, setErr] = useState('')
  if (!full) return <Page title="Cooperative" back="/" backLabel="Home"><div className="card"><Empty icon={<PiggyBankIcon />} title="Not on your company’s plan">Loans and the cooperative are not part of McGeorge’s WorkMerate plan.</Empty></div></Page>
  const leftPaid = leaving && societyPaid(s.flags, leaving.id)
  if (!c && leaving?.status === 'approved') {
    return (
      <Page title="Cooperative" back="/me" backLabel="Me" section="Loans & Cooperative" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="You have left the cooperative">Yetunde Bakare approved it. {n0(Number(leaving.data?.amount))} {leftPaid ? `was paid into ${currentBank(s)} on ${leftPaid.date}` : `is paid into ${currentBank(s)} by 19/12`}, and no more cooperative deductions from January 2027.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Final statement', 'Sent to your email · filed in Documents'], ...(leftPaid ? [['Bank reference', leftPaid.ref] as [string, string]] : [])]} />
        <Btn block icon={<DownloadSimpleIcon />} onClick={() => download('coop', 'final')}>Download final statement</Btn>
      </Page>
    )
  }
  if (!c && joining && joining.status === 'waiting') return <Navigate to={`/requests/${joining.id}`} replace />
  if (!c) {
    return (
      <Page title="Cooperative" back="/" backLabel="Home" section="Loans & Cooperative">
        <div className="card"><Empty icon={<PiggyBankIcon />} title="You are not a member yet" action={<Btn to="/cooperative/join">Join the cooperative</Btn>}>
          McGeorge Staff Cooperative helps you save from your pay and borrow at 5% flat. Save ₦5,000 to ₦100,000 a month.
        </Empty></div>
      </Page>
    )
  }
  const maxOut = c.balance - MIN_KEEP
  const send = () => {
    if (mode === 'leave') {
      const id = 'CX-' + Date.now().toString().slice(-4)
      addRequest({
        id, persona: s.persona, type: 'cooperative', title: 'Leave the cooperative', sub: `${n0(c.balance)} · waiting for Yetunde Bakare`, status: 'waiting', waitingOn: 'Yetunde Bakare', to: `/requests/${id}`,
        rejectReason: 'You are a guarantor for Musa Danjuma’s loan until 06/2027. Ask him to find another guarantor, then try again.',
        data: { kind: 'leave', amount: c.balance, autoDecide: s.persona === 'zainab' ? 'rejected' : outcomeFor(s.persona) },
      })
      setSheet(false)
      toast({ text: 'Sent to Yetunde Bakare. Your savings stay in until she approves.', tone: 'success' })
      return
    }
    const a = parseNaira(amount)
    if (!a) { setErr('Enter an amount.'); return }
    if (a > maxOut) { setErr(`Up to ${n0(maxOut)}. You must keep at least ${n0(MIN_KEEP)} in.`); return }
    const id = 'CW-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'withdrawal', title: 'Cooperative withdrawal', sub: `${n0(a)} · waiting for Yetunde Bakare`, status: 'waiting', waitingOn: 'Yetunde Bakare', to: `/requests/${id}`,
      rejectReason: 'The cooperative’s withdrawal funds for this month have been fully allocated. Please reapply from 05/01/2027.',
      data: { amount: a, balance: c.balance },
    })
    setSheet(false)
    nav(`/requests/${id}`)
  }
  const rows = [
    ['November 2026', 'From your pay', `+${n0(c.monthly)}`],
    ['October 2026', 'From your pay', `+${n0(c.monthly)}`],
    ['September 2026', 'From your pay', `+${n0(c.monthly)}`],
    c.dividend ? ['August 2026', 'Dividend for 2025', `+${n0(c.dividend)}`] : ['August 2026', 'From your pay', `+${n0(c.monthly)}`],
  ]
  const withdrawSheet = (
        <Sheet title="Withdraw" onClose={() => setSheet(false)} footer={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={send}>{mode === 'leave' ? 'Ask to leave' : 'Send request'}</Btn><Btn block v="secondary" onClick={() => setSheet(false)}>Cancel</Btn></div>}>
          <RadioCards name="mode" value={mode} onChange={setMode} options={[
            { value: 'part', label: 'Withdraw part of my savings', sub: 'Stay a member and keep saving' },
            { value: 'leave', label: 'Leave the cooperative', sub: `Receive all ${n0(c.balance)} and stop the monthly deduction` },
          ]} />
          {mode === 'part' && (
            <>
              <Field label="Withdrawal amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => { setAmount(groupDigits(v)); setErr('') }} placeholder="100,000"
                error={err} help={`Up to ${n0(maxOut)}. You must keep at least ${n0(MIN_KEEP)} in.`} />
              <p className="small c2">The secretary approves it, then the society pays it into your {currentBank(s).split(' ')[0]} account within 14 days.</p>
            </>
          )}
          {mode === 'leave' && <p className="small c2">You will receive all {n0(c.balance)}, plus your share of the 2026 dividend when it is declared. The secretary checks you have no society loan and are not a guarantor, then the society pays into {currentBank(s)} within 14 days. Deductions stop from January 2027.</p>}
        </Sheet>
  )
  const alerts = (
    <>
      {s.persona === 'tunde' && !leaving && <Alert tone="info">You leave McGeorge on 31/12/2026. The society pays your savings of {n0(c.balance)} into {currentBank(s)} on 05/01/2027.</Alert>}
      {saving?.status === 'waiting' && <Alert tone="info" icon={<HourglassMediumIcon />}>Sent to Yetunde Bakare. Your saving stays {n0(c.monthly)} until she approves.</Alert>}
      {saving?.status === 'approved' && <Alert tone="success">Approved by Yetunde Bakare. {n0(Number(saving.data?.amount))} from your January pay.</Alert>}
      {saving?.status === 'rejected' && <Alert tone="error" title="Saving change not approved" action={<button className="link" onClick={() => nav(`/requests/${saving.id}`)}>View why</button>}>Your saving stays {n0(c.monthly)} a month.</Alert>}
      {leaving?.status === 'waiting' && <Alert tone="info" icon={<HourglassMediumIcon />}>Request to leave sent to Yetunde Bakare. Your savings stay in until she approves.</Alert>}
      {leaving?.status === 'rejected' && <Alert tone="error" title="Cannot leave yet" action={<button className="link" onClick={() => nav(`/requests/${leaving.id}`)}>View why</button>}>Yetunde Bakare could not approve your request to leave.</Alert>}
      {loanReq && loanReq.status !== 'approved' && loanReq.status !== 'rejected' && <Alert tone="info" icon={<HourglassMediumIcon />} action={<button className="link" onClick={() => nav(`/requests/${loanReq.id}`)}>View progress</button>}>Cooperative loan of {n0(Number(loanReq.data?.amount))}: {loanReq.status === 'returned' ? 'a guarantor declined' : 'waiting for your guarantors'}.</Alert>}
    </>
  )
  const canBorrow = !c.loan && !(loanReq && loanReq.status !== 'rejected')
  const openWithdraw = () => { setAmount(''); setErr(''); setMode('part'); setSheet(true) }
  if (!mobile) {
    // E5 · 06 (desktop): statement table on the left; balance, monthly saving and loan cards on the right.
    const hist: [string, string, number][] = [
      ['November 2026', 'Saving from your pay', c.monthly], ['October 2026', 'Saving from your pay', c.monthly], ['September 2026', 'Saving from your pay', c.monthly],
      ['August 2026', 'Saving from your pay', c.monthly], ['August 2026', `Dividend for 2025`, c.dividend], ['July 2026', 'Saving from your pay', c.monthly], ['June 2026', 'Saving from your pay', c.monthly],
    ]
    let bal = c.balance
    const tRows = hist.filter((x) => x[2]).map(([mth, what, amt]) => { const row = { mth, what, amt, bal }; bal -= amt; return row })
    return (
      <Page title="Cooperative" back="/loans" backLabel="Loans & Cooperative" bare dTitle="Loans & Cooperative" dSub={<span className="num">McGeorge Staff Cooperative · member since {c.since}</span>}
        actions={<div className="row gsm">
          <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('coop')}>Download statement (PDF)</Btn>
          {!(leaving?.status === 'waiting') && <Btn v="secondary" onClick={openWithdraw}>Withdraw from the cooperative</Btn>}
        </div>}>
        {loading ? <Skeleton lines={5} /> : (
          <>
            {alerts}
            <div className="cols-main-side">
              <div className="card pad-xl stack gmd">
                <h2 className="h4">2026 statement</h2>
                <div className="table-card">
                  <table className="table">
                    <thead><tr><th>Month</th><th>Description</th><th className="num-r">Amount</th><th className="num-r">Balance</th></tr></thead>
                    <tbody>{tRows.map((r, i) => <tr key={i}><td>{r.mth}</td><td>{r.what}</td><td className="num num-r">{n0(r.amt)}</td><td className="num num-r">{n0(r.bal)}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>
              <div className="stack gmd">
                <div className="card brand stack gxs">
                  <span className="label c2">Savings balance</span>
                  <span className="kv-big">{n0(c.balance)}</span>
                  <span className="small c2 num">You could borrow up to {n0(c.balance * 2)}</span>
                </div>
                <div className="card pad-lg stack gmd">
                  <h2 className="h4">Monthly saving</h2>
                  <Details rows={[['From your pay', <span className="num">{saving?.status === 'approved' ? `${n0(Number(saving.data?.amount))} from January 2027` : n0(c.monthly)}</span>], ['Next change allowed', <span className="num">From 01/01/2027</span>]]} />
                  <Btn block v="secondary" to="/cooperative/saving">Change monthly savings</Btn>
                </div>
                <div className="card pad-lg stack gmd">
                  <h2 className="h4">Cooperative loan</h2>
                  <p className="small c2 num">{c.loan ? `${n0(c.loan.amount)} · ${n0(c.loan.monthly)} a month from January 2027.` : `No cooperative loan. Borrow up to twice your savings at 5% flat.`}</p>
                  {canBorrow && <Btn block v="secondary" to="/cooperative/borrow">Borrow from the cooperative</Btn>}
                </div>
              </div>
            </div>
          </>
        )}
        {sheet && withdrawSheet}
      </Page>
    )
  }
  return (
    <Page title="Cooperative" back="/loans" backLabel="Loans & Cooperative" section="Loans & Cooperative">
      {loading ? <Skeleton lines={5} /> : (
        <>
          {alerts}
          <div className="card brand stack gxs">
            <span className="label c2">Savings balance</span>
            <span className="kv-big">{n0(c.balance)}</span>
            <span className="small c2 num">Member since {c.since} · {saving?.status === 'approved' ? `${n0(Number(saving.data?.amount))} a month from January 2027` : `${n0(c.monthly)} a month`}</span>
          </div>
          <Details variant="stacked-boxed" rows={[['Cooperative loan', c.loan ? <span className="num">{n0(c.loan.amount)} · {n0(c.loan.monthly)} a month from January 2027</span> : 'None'], ['You could borrow', <span className="num">Up to {n0(c.balance * 2)}</span>]]} />
          <div className="stack gsm">
            <h2 className="h4">This year</h2>
            <div className="list card flush">
              {rows.map(([t, sub, v]) => <Row key={t} title={t} sub={sub} end={<span className="label num cs">{v}</span>} />)}
            </div>
          </div>
          <div className="stack gsm">
            <Btn block v="secondary" to="/cooperative/saving">Change monthly savings</Btn>
            {canBorrow && <Btn block v="secondary" to="/cooperative/borrow">Borrow from the cooperative</Btn>}
            <Btn block v="tertiary" icon={<DownloadSimpleIcon />} onClick={() => download('coop')}>Download statement (PDF)</Btn>
            {!(leaving?.status === 'waiting') && <Btn block v="tertiary" onClick={openWithdraw}>Withdraw from the cooperative</Btn>}
          </div>
        </>
      )}
      {sheet && withdrawSheet}
    </Page>
  )
}

/** E5 · 07 withdrawal sent, and its outcome. */
export function WithdrawalStatus({ r }: { r: Req }) {
  const paid = societyPaid(useApp().s.flags, r.id)
  const d = r.data ?? {}
  const a = Number(d.amount)
  const bal = Number(d.balance)
  const rows: [React.ReactNode, React.ReactNode][] = [...(paid ? [['Bank reference', <span className="num">{paid.ref}</span>] as [React.ReactNode, React.ReactNode]] : []), ['Withdrawing', <span className="num">{naira(a)}</span>], ['Left in savings', <span className="num">{naira(bal - a)}</span>], ['Minimum to keep', <span className="num">{naira(MIN_KEEP)}</span>]]
  return (
    <Page title="Savings withdrawal" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      {r.status === 'waiting' && <ResultHead tone="success" icon={<CheckCircleIcon />} title="Request sent">The cooperative secretary reviews it. Chiamaka Okeke (treasurer) pays it within 14 days of approval.</ResultHead>}
      {r.status === 'approved' && <ResultHead tone="success" icon={<CheckCircleIcon />} title={paid ? 'Withdrawal paid' : 'Withdrawal approved'}>{paid ? `Chiamaka Okeke (treasurer) paid ${naira(a)} into your bank account on ${paid.date}.` : `Yetunde Bakare approved it. Chiamaka Okeke (treasurer) pays ${naira(a)} into your bank account within 14 days.`}</ResultHead>}
      {r.status === 'rejected' && <ResultHead tone="error" icon={<XCircleIcon />} title="Withdrawal not approved">Yetunde Bakare did not approve it: {r.rejectReason} Your savings are unchanged.</ResultHead>}
      {r.status === 'cancelled' && <ResultHead tone="neutral" icon={<HourglassMediumIcon />} title="Request cancelled" />}
      <Details variant="stacked-boxed" rows={rows} />
      <Btn block to="/cooperative">Back to statement</Btn>
    </Page>
  )
}
