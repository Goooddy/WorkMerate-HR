// Cooperative statement (E5 · 04), withdraw part of savings (E5 · 05) and the request sent (E5 · 07).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PiggyBankIcon, CheckCircleIcon, HourglassMediumIcon, XCircleIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Btn, Details, Empty, Field, RadioCards, Row, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { naira, parseNaira, groupDigits } from '../../data/dates'
import type { Req } from '../../data/requests'
import type { PersonaId } from '../../data/people'
import { ResultHead } from '../common'

const MIN_KEEP = 50000
const COOP: Partial<Record<PersonaId, { balance: number; monthly: number; since: string; dividend: number }>> = {
  halima: { balance: 260000, monthly: 20000, since: '03/2024', dividend: 12400 },
  zainab: { balance: 180000, monthly: 15000, since: '07/2024', dividend: 8600 },
}
const n0 = (n: number) => naira(n, 0)

export function useCoop() {
  const { s } = useApp()
  const c = COOP[s.persona]
  const out = s.requests.filter((r) => r.persona === s.persona && r.type === 'withdrawal' && r.status === 'approved').reduce((n, r) => n + Number(r.data?.amount ?? 0), 0)
  return c ? { ...c, balance: c.balance - out } : undefined
}

export function CooperativePage() {
  const { s, full, toast, addRequest } = useApp()
  const nav = useNavigate()
  const loading = useLoading()
  const c = useCoop()
  const [sheet, setSheet] = useState(false)
  const [mode, setMode] = useState('part')
  const [amount, setAmount] = useState('')
  const [err, setErr] = useState('')
  if (!full) return <Page title="Cooperative" back="/" backLabel="Home"><div className="card"><Empty icon={<PiggyBankIcon />} title="Not on your company’s plan">Loans and the cooperative aren’t part of McGeorge’s WorkMerate plan.</Empty></div></Page>
  if (!c) {
    return (
      <Page title="Cooperative" back="/" backLabel="Home" section="Loans & cooperative">
        <div className="card"><Empty icon={<PiggyBankIcon />} title="You’re not a member yet" action={<Btn to="/cooperative/join">Join the cooperative</Btn>}>
          McGeorge Staff Cooperative helps you save from your pay and borrow at 5% flat. Save ₦5,000 to ₦100,000 a month.
        </Empty></div>
      </Page>
    )
  }
  const maxOut = c.balance - MIN_KEEP
  const send = () => {
    if (mode === 'leave') { setSheet(false); nav('/cooperative/leave'); return }
    const a = parseNaira(amount)
    if (!a) { setErr('Enter how much.'); return }
    if (a > maxOut) { setErr(`Up to ${n0(maxOut)}. You must keep at least ${n0(MIN_KEEP)} in.`); return }
    const id = 'CW-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'withdrawal', title: 'Cooperative withdrawal', sub: `${n0(a)} · waiting for Yetunde Bakare`, status: 'waiting', waitingOn: 'Yetunde Bakare', to: `/requests/${id}`,
      rejectReason: 'The society’s cash for withdrawals this month is used up. Ask again from 05/01/2027.',
      data: { amount: a, balance: c.balance },
    })
    setSheet(false)
    nav(`/requests/${id}`)
  }
  const rows = [
    ['November 2026', 'From your pay', `+${n0(c.monthly)}`],
    ['October 2026', 'From your pay', `+${n0(c.monthly)}`],
    ['September 2026', 'From your pay', `+${n0(c.monthly)}`],
    ['August 2026', 'Dividend for 2025', `+${n0(c.dividend)}`],
  ]
  return (
    <Page title="Cooperative" back="/loans" backLabel="Loans and advances" section="Loans & cooperative">
      {loading ? <Skeleton lines={5} /> : (
        <>
          <div className="card brand stack gxs">
            <span className="label c2">Savings balance</span>
            <span className="kv-big">{n0(c.balance)}</span>
            <span className="small c2 num">Member since {c.since} · {n0(c.monthly)} a month</span>
          </div>
          <Details variant="stacked-boxed" rows={[['Cooperative loan', 'None'], ['You could borrow', <span className="num">Up to {n0(c.balance * 2)}</span>]]} />
          <div className="stack gsm">
            <h2 className="h4">This year</h2>
            <div className="list card flush">
              {rows.map(([t, sub, v]) => <Row key={t} title={t} sub={sub} end={<span className="label num cs">{v}</span>} />)}
            </div>
          </div>
          <div className="stack gsm">
            <Btn block v="secondary" to="/cooperative/saving">Change monthly savings</Btn>
            <Btn block v="secondary" to="/cooperative/borrow">Borrow from the cooperative</Btn>
            <Btn block v="tertiary" icon={<DownloadSimpleIcon />} onClick={() => toast('Downloading your statement (PDF)…')}>Download statement (PDF)</Btn>
            <Btn block v="tertiary" onClick={() => { setAmount(''); setErr(''); setSheet(true) }}>Withdraw from the cooperative</Btn>
          </div>
        </>
      )}
      {sheet && (
        <Sheet title="Withdraw" onClose={() => setSheet(false)} footer={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={send}>{mode === 'leave' ? 'Continue' : 'Send request'}</Btn><Btn block v="secondary" onClick={() => setSheet(false)}>Cancel</Btn></div>}>
          <RadioCards name="mode" value={mode} onChange={setMode} options={[
            { value: 'part', label: 'Take out part of my savings', sub: 'Stay a member and keep saving' },
            { value: 'leave', label: 'Leave the cooperative', sub: `Get all ${n0(c.balance)} and stop the monthly deduction` },
          ]} />
          {mode === 'part' && (
            <>
              <Field label="How much?" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => { setAmount(groupDigits(v)); setErr('') }} placeholder="100,000"
                error={err} help={`Up to ${n0(maxOut)}. You must keep at least ${n0(MIN_KEEP)} in.`} />
              <p className="small c2">The secretary approves it, then the society pays it into your bank account within 14 days.</p>
            </>
          )}
        </Sheet>
      )}
    </Page>
  )
}

/** E5 · 07 withdrawal sent, and its outcome. */
export function WithdrawalStatus({ r }: { r: Req }) {
  const d = r.data ?? {}
  const a = Number(d.amount)
  const bal = Number(d.balance)
  const rows: [React.ReactNode, React.ReactNode][] = [['Withdrawing', <span className="num">{naira(a)}</span>], ['Left in savings', <span className="num">{naira(bal - a)}</span>], ['Minimum to keep', <span className="num">{naira(MIN_KEEP)}</span>]]
  return (
    <Page title="Done" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      {r.status === 'waiting' && <ResultHead tone="success" icon={<CheckCircleIcon />} title="Request sent">The cooperative secretary reviews it. Money is paid within 10 working days of approval.</ResultHead>}
      {r.status === 'approved' && <ResultHead tone="success" icon={<CheckCircleIcon />} title="Withdrawal approved">Yetunde Bakare approved it. {naira(a)} is paid into your bank account within 10 working days.</ResultHead>}
      {r.status === 'rejected' && <ResultHead tone="error" icon={<XCircleIcon />} title="Withdrawal not approved">Yetunde Bakare didn’t approve it: {r.rejectReason} Your savings are unchanged.</ResultHead>}
      {r.status === 'cancelled' && <ResultHead tone="neutral" icon={<HourglassMediumIcon />} title="Request cancelled" />}
      <Details variant="stacked-boxed" rows={rows} />
      <Btn block to="/cooperative">Back to statement</Btn>
    </Page>
  )
}
