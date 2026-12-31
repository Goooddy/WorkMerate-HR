// Cooperative: change monthly saving (E5 · 09 – 12), borrow (E5 · 13 – 21), leave (E5 · 22 – 25) and join (E5 · 01 – 03, 08).
import { societyPaid } from '../../data/payTo'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, XCircleIcon, HourglassMediumIcon, PiggyBankIcon, HandCoinsIcon, ArrowCounterClockwiseIcon, DownloadSimpleIcon, FileTextIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Field, Row, Select } from '../../components/ui'
import { useApp } from '../../store/app'
import { usePresence } from '../../store/sync'
import { outcomeFor, type Req } from '../../data/requests'
import { fmtDate, groupDigits, naira, parseNaira, TODAY } from '../../data/dates'
import { currentBank } from '../../data/bank'
import { ResultHead, Timeline } from '../common'
import { useCoop } from './Cooperative'
import { useIsMobile } from '../../components/useIsMobile'
import { review } from '../../docs'

const n0 = (n: number) => naira(n, 0)
const SEC = 'Yetunde Bakare'
/** One-third of pay and the other non-statutory deductions already on her pay (the staff loan from January). */
const PAY: Record<string, { third: number; other: number }> = {
  halima: { third: 103333, other: 50000 }, zainab: { third: 98333, other: 0 }, kunle: { third: 93333, other: 85000 }, tunde: { third: 86667, other: 20000 }, aisha: { third: 80000, other: 0 },
}
const ok = (b: boolean) => (b ? ' ✓' : '')

export function coopReq(s: { requests: Req[]; persona: string }, kind: string) {
  return s.requests.find((r) => r.persona === s.persona && r.type === 'cooperative' && r.data?.kind === kind && r.status !== 'cancelled')
}

/* ---------------- Change monthly saving ---------------- */
export function ChangeSaving() {
  const { s, addRequest, toast } = useApp()
  const nav = useNavigate()
  const c = useCoop()
  const [v, setV] = useState('')
  const [tried, setTried] = useState(false)
  if (!c) return <Navigate to="/cooperative" replace />
  const p = PAY[s.persona]
  const a = parseNaira(v)
  const inRange = a >= 5000 && a <= 100000
  const all = p.other + a
  const underThird = all <= p.third
  const blocked = !a || !inRange || !underThird || a === c.monthly
  const send = () => {
    setTried(true)
    if (blocked) return
    const id = 'CS-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'cooperative', title: 'Change monthly saving', sub: `${n0(c.monthly)} → ${n0(a)} · waiting for ${SEC}`, status: 'waiting', waitingOn: SEC, to: `/requests/${id}`,
      rejectReason: 'The society changes savings in January, April, July and October. Please reapply from 02/01/2027.',
      data: { kind: 'saving', from: c.monthly, amount: a, autoDecide: outcomeFor(s.persona) },
    })
    toast({ text: `Sent to ${SEC}. Your saving stays ${n0(c.monthly)} until she approves.`, tone: 'success' })
    nav('/cooperative', { replace: true })
  }
  return (
    <Page title="Change monthly saving" back="/cooperative" backLabel="Cooperative" section="Loans & Cooperative" width="form" bar={<Btn block onClick={send} disabled={tried && blocked}>Send to the cooperative</Btn>}>
      <h2 className="h4">Now</h2>
      <Details variant="stacked-boxed" rows={[['Monthly saving', <span className="num">{n0(c.monthly)} · since {c.since}</span>]]} />
      <Field label="New monthly saving" required prefix="₦" inputMode="numeric" value={v} onChange={(x) => { setV(groupDigits(x)); setTried(false) }}
        error={tried && !a ? 'Enter an amount.' : tried && !inRange ? 'Choose an amount from ₦5,000 to ₦100,000.' : tried && !underThird ? `That takes your deductions to ${n0(all)}, over one-third of your pay (${n0(p.third)}). The maximum you can save is ${n0(Math.max(0, p.third - p.other))}.` : tried && a === c.monthly ? 'That is what you save now.' : undefined} />
      <div className="stack gsm">
        <h2 className="h4">Checks</h2>
        <Details variant="stacked-boxed" rows={[
          ['Society limits', <span className="num">₦5,000 – ₦100,000 a month{ok(inRange)}</span>],
          ['How often', <span className="num">Once a quarter · last change {c.since} ✓</span>],
          ['All deductions', <span className={underThird ? 'num' : 'num ce'}>{a ? <>{n0(all)} of {n0(p.third)} (one-third of your pay){ok(underThird)}</> : 'Enter an amount to check'}</span>],
          ['Starts', 'January 2027 pay, if approved by 15/12'],
        ]} />
      </div>
      <Alert tone="info">{SEC}, the cooperative secretary, approves changes. Your saving stays {n0(c.monthly)} until then.</Alert>
    </Page>
  )
}

/* ---------------- Borrow ---------------- */
const GUARANTORS = [
  { value: 'Zainab Ibrahim', label: 'Zainab Ibrahim', sub: 'Member since 2022 · can guarantee' },
  { value: 'Fatima Bako', label: 'Fatima Bako', sub: 'Member since 2023 · can guarantee' },
  { value: 'Sani Garba', label: 'Sani Garba', sub: 'Member since 2020 · can guarantee' },
  { value: 'Musa Danjuma', label: 'Musa Danjuma', sub: 'Member since 2021 · already guarantees 2 loans', disabled: true },
  { value: 'Ibrahim Musa', label: 'Ibrahim Musa', sub: 'Not a member · cannot guarantee', disabled: true },
]
const CANT = (g: string) => GUARANTORS.find((x) => x.value === g)?.disabled

export function Borrow() {
  const { s, person, addRequest, updateRequest } = useApp()
  const nav = useNavigate()
  const c = useCoop()
  const editId = (useLocation().state as { edit?: string } | null)?.edit
  const editing = s.requests.find((r) => r.id === editId)
  const ed = editing?.data ?? {}
  const [amount, setAmount] = useState(ed.amount ? groupDigits(String(ed.amount)) : '')
  const [months, setMonths] = useState(String(ed.months ?? ''))
  const [g1, setG1] = useState(String(ed.g1 ?? ''))
  const [g2, setG2] = useState('')
  const [tried, setTried] = useState(false)
  if (!c) return <Navigate to="/cooperative" replace />
  const p = PAY[s.persona]
  const a = parseNaira(amount)
  const m = Number(months)
  const interest = Math.round(a * 0.05)
  const monthly = m ? Math.round((a + interest) / m) : 0
  const maxBorrow = c.balance * 2
  const within2x = a > 0 && a <= maxBorrow
  const all = p.other + c.monthly + monthly
  const underThird = all <= p.third
  const gErr = (g: string, other: string) => (!g ? 'Choose a guarantor.' : CANT(g) ? 'This person cannot guarantee your loan. Please select another person.' : g === other ? 'Choose two different people.' : g === `${person.first} ${person.last}` ? 'You cannot guarantee your own loan.' : undefined)
  const e1 = gErr(g1, g2), e2 = gErr(g2, g1)
  const blocked = !within2x || !m || !underThird || !!e1 || !!e2
  const monthOpts = [3, 6, 10, 12, 18, 24].map((n) => {
    const mo = Math.round((a + Math.round(a * 0.05)) / n)
    const tot = p.other + c.monthly + mo
    return { value: String(n), label: `${n} months`, sub: !a ? undefined : tot <= p.third ? `${n0(mo)} a month · within your limits` : `${n0(mo)} a month · over by ${n0(tot - p.third)}` }
  })
  const send = () => {
    setTried(true)
    if (blocked) return
    const data = { kind: 'loan', amount: a, months: m, monthly, interest, g1, g2, g1At: '05/12/2026, 14:20', ...(editing ? { guarantorAccepted: g1 } : {}), autoDecide: g2 === 'Fatima Bako' ? 'returned' : outcomeFor(s.persona) }
    if (editing) {
      updateRequest(editing.id, { status: 'waiting', waitingOn: 'Guarantors', sub: `${n0(a)} over ${m} months · waiting for guarantors`, data: { ...data, decideAt: Date.now() + 20000 } })
      nav(`/requests/${editing.id}`, { replace: true })
      return
    }
    const id = 'CL-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'cooperative', title: 'Cooperative loan', sub: `${n0(a)} over ${m} months · waiting for guarantors`, status: 'waiting', waitingOn: 'Guarantors', to: `/requests/${id}`,
      rejectReason: 'The society has lent its limit for December. Apply again from 02/01/2027.',
      returnReason: 'I already guarantee two loans this year.',
      data,
    })
    nav(`/requests/${id}`, { replace: true })
  }
  return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" section="Loans & Cooperative" width="form" bar={<Btn block onClick={send} disabled={tried && blocked}>Send to my guarantors</Btn>}>
      <Details variant="stacked-boxed" rows={[['You can borrow', <span className="num">Up to {n0(maxBorrow)} · twice your savings</span>]]} />
      <div className="form-grid">
        <Field label="Loan amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => { setAmount(groupDigits(v)); setTried(false) }}
          error={tried && !within2x ? `Up to ${n0(maxBorrow)}, twice your savings.` : undefined} />
        <Select label="Repayment period" required value={months} onChange={setMonths} options={monthOpts} title="Repayment period"
          error={tried && !m ? 'Select the repayment period.' : tried && !underThird ? `Over your one-third limit. Choose more months.` : undefined} />
        <Select label="First guarantor" required value={g1} onChange={setG1} options={GUARANTORS} title="First guarantor" error={tried ? e1 : undefined} />
        <Select label="Second guarantor" required value={g2} onChange={setG2} options={GUARANTORS} title="Second guarantor" error={tried ? e2 : undefined} help={editing ? `${String(ed.g2)} declined. Please select another person.` : undefined} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Checks</h2>
        <Details variant="stacked-boxed" rows={[
          ['Interest', <span className="num">5% flat{a ? ` · ${n0(interest)}` : ''}</span>],
          ['Monthly repayment', <span className="num">{monthly ? `${n0(monthly)} from January 2027 pay` : 'Enter an amount and a period'}</span>],
          ['Twice your savings', <span className={within2x || !a ? 'num' : 'num ce'}>{n0(a)} of {n0(maxBorrow)}{ok(within2x)}</span>],
          ['All deductions', <span className={underThird ? 'num' : 'num ce'}>{n0(all)} of {n0(p.third)} (one-third of pay){ok(underThird)}</span>],
          ['Active society loan', 'None ✓'],
        ]} />
      </div>
      <Alert tone="info">Both guarantors must accept in the app. Then {SEC}, the cooperative secretary, approves it.</Alert>
    </Page>
  )
}

/* ---------------- Join ---------------- */
export function JoinCoop() {
  const { full, toast } = useApp()
  const c = useCoop()
  const mobile = useIsMobile()
  if (!full || c) return <Navigate to="/cooperative" replace />
  return (
    <Page title="Cooperative" back={mobile ? '/me' : '/loans'} backLabel={mobile ? 'Me' : 'Loans & Cooperative'} section="Loans & Cooperative" width="narrow" heading="McGeorge Staff Cooperative" sub="102 members · run by staff, for staff" dTitle="Loans & Cooperative" dSub="">
      {!mobile && <div className="stack g2xs"><h2 className="h3">McGeorge Staff Cooperative</h2><p className="body c2">102 members · run by staff, for staff</p></div>}
      <div className={mobile ? 'list card flush' : 'card list flush checks'}>
        <Row leadPlain={mobile} lead={<PiggyBankIcon />} chevron={false} title="Save from your pay" sub="Select an amount from ₦5,000 to ₦100,000 a month." />
        <Row leadPlain={mobile} lead={<HandCoinsIcon />} chevron={false} title="Borrow from the society" sub="Up to twice your savings, 5% flat, over up to 24 months." />
        <Row leadPlain={mobile} lead={<ArrowCounterClockwiseIcon />} chevron={false} title="Your savings are yours" sub="Your savings are repaid when you withdraw or leave." />
      </div>
      <div className="stack gsm">
        <Btn block to="/cooperative/join/form">Join the cooperative</Btn>
        <Btn block v={mobile ? 'tertiary' : 'secondary'} icon={mobile ? <DownloadSimpleIcon /> : <FileTextIcon />} onClick={() => review('coop-rules')}>Read the society rules (PDF)</Btn>
      </div>
    </Page>
  )
}

export function JoinForm() {
  const { s, person, addRequest } = useApp()
  const nav = useNavigate()
  const prev = coopReq(s, 'join')
  const [v, setV] = useState(prev?.data?.amount ? groupDigits(String(prev.data.amount)) : '')
  const [agree, setAgree] = useState(false)
  const [sign, setSign] = useState('')
  const [tried, setTried] = useState(false)
  const a = parseNaira(v)
  const inRange = a >= 5000 && a <= 100000
  const full = `${person.first} ${person.last}`
  const signed = sign.trim().toLowerCase() === full.toLowerCase()
  const send = () => {
    setTried(true)
    if (!inRange || !agree || !signed) return
    const id = 'CJ-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'cooperative', title: 'Join the cooperative', sub: `${n0(a)} a month · waiting for ${SEC}`, status: 'waiting', waitingOn: SEC, to: `/requests/${id}`,
      rejectReason: `With your staff loan repayment, ${n0(a)} would take your deductions over one-third of your pay.`,
      data: { kind: 'join', amount: a, signedAt: `${fmtDate(TODAY)}, 11:40`, autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  return (
    <Page title="Join the cooperative" back="/cooperative/join" backLabel="Cooperative" section="Loans & Cooperative" width="form" bar={<Btn block onClick={send} disabled={!agree || !signed}>Send to the cooperative</Btn>}>
      <Field label="Monthly savings amount" required prefix="₦" inputMode="numeric" value={v} onChange={(x) => setV(groupDigits(x))}
        help="₦5,000 to ₦100,000. You can change it once a quarter." error={tried && !inRange ? 'Choose an amount from ₦5,000 to ₦100,000.' : undefined} />
      <Details variant="stacked-boxed" rows={[['First deduction', 'January 2027 pay'], ['Joining fee', <span className="num">₦2,000 · once, with your first deduction</span>], ['Paid to', 'McGeorge Staff Cooperative']]} />
      <div className="card stack gsm">
        <h2 className="h4">Your written consent</h2>
        <Check checked={agree} onChange={setAgree}>
          I agree that McGeorge Consulting Ltd can deduct {a ? n0(a) : 'this amount'} from my pay each month, plus a one-off ₦2,000 joining fee, and pay it to McGeorge Staff Cooperative, until I change or stop it in writing.
        </Check>
        <Field label="Enter your full name to sign" required value={sign} onChange={setSign} placeholder={full}
          error={tried && !signed ? `Enter ${full} exactly as it is on your record.` : undefined}
          help={signed ? `Signed ${fmtDate(TODAY)}. A copy goes to your staff file.` : undefined} />
      </div>
    </Page>
  )
}

/* ---------------- Request pages (dispatched from Requests) ---------------- */
export function CoopRequestStatus({ r }: { r: Req }) {
  const present = usePresence()
  const { s, updateRequest, toast } = useApp()
  const nav = useNavigate()
  const d = r.data ?? {}
  const bank = currentBank(s)
  const paid = societyPaid(s.flags, r.id)
  const cancel = () => { updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } }); toast({ text: 'Request cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) }) }

  if (d.kind === 'saving') {
    if (r.status === 'rejected') return (
      <Page title="Request" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Saving change not approved">{SEC} kept your saving at {n0(Number(d.from))} a month.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Her reason', r.rejectReason], ['Options available', 'Keep your saving as it is for now, or withdraw part of your savings if you need funds.']]} />
        <Btn block to="/cooperative">Back to statement</Btn>
      </Page>
    )
    return <Navigate to="/cooperative" replace />
  }

  if (d.kind === 'leave') {
    if (r.status === 'rejected') return (
      <Page title="Cooperative" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Cannot leave yet">{SEC} could not approve your request to leave.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Her reason', r.rejectReason]]} />
        <Btn block to="/cooperative">Back to statement</Btn>
      </Page>
    )
    return <Navigate to="/cooperative" replace />
  }

  if (d.kind === 'join') {
    if (r.status === 'approved') return <Navigate to="/cooperative" replace />
    if (r.status === 'rejected') return (
      <Page title="Request" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Not approved yet">{SEC} (cooperative secretary) could not approve {n0(Number(d.amount))} a month.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Reason', r.rejectReason], ['Options available', 'Save ₦5,000 a month instead, or join after your loan ends.']]} />
        <div className="stack gsm">
          <Btn block onClick={() => { updateRequest(r.id, { status: 'cancelled' }); nav('/cooperative/join/form') }}>Change the amount</Btn>
          <Btn block v="secondary" to="/">Back to Home</Btn>
        </div>
      </Page>
    )
    if (r.status === 'cancelled') return <Navigate to="/cooperative" replace />
    return (
      <Page title="Cooperative" back="/requests" backLabel="Requests" width="narrow" noHeading>
        <ResultHead tone="warning" icon={<HourglassMediumIcon />} title="Waiting for the cooperative secretary" overline={<Badge tone="warning">Request to join sent</Badge>} />
        <Details variant="stacked-boxed" rows={[['Monthly savings', <span className="num">{n0(Number(d.amount))}</span>], ['First deduction', 'January 2027 pay'], ['Signed', <span className="num">{String(d.signedAt)}</span>]]} />
        <Alert tone="info">{SEC} (secretary) checks new members every Friday. December’s list has gone to payroll, so your first saving is deducted from your January 2027 pay.</Alert>
        <div className="stack gsm">
          <Btn block to="/">Back to Home</Btn>
          <Btn block v="tertiary" onClick={cancel}>Cancel request</Btn>
        </div>
      </Page>
    )
  }

  // loan
  const sec = d.stage === 'coop'
  // Zainab is signed in and hasn't answered yet.
  const g1Waits = !sec && d.g1 === 'Zainab Ibrahim' && d.guarantorAccepted !== d.g1 && present.some((p) => p.persona === 'zainab')
  const title = `${n0(Number(d.amount))} over ${String(d.months)} months`
  if (r.status === 'approved') return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Cooperative loan approved">{SEC} approved {n0(Number(d.amount))}. It {paid ? `was paid into ${bank} on ${paid.date}` : `is paid into ${bank} by 10/12`}, and {n0(Number(d.monthly))} is deducted from your pay from January 2027.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Yetunde’s minute', 'Approved. Both guarantors accepted.'], ...(paid ? [['Bank reference', paid.ref] as [string, string]] : [])]} />
      <Btn block to="/cooperative">View statement</Btn>
    </Page>
  )
  if (r.status === 'returned') return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title="Cooperative loan not sent">{String(d.g2)} declined to guarantee your loan, so it did not go to the secretary.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Her note', r.returnReason], ['Options available', `Choose another guarantor. ${String(d.g1).split(' ')[0]}’s acceptance still counts.`]]} />
      <Btn block onClick={() => nav('/cooperative/borrow', { state: { edit: r.id } })}>Choose another guarantor</Btn>
    </Page>
  )
  if (r.status === 'rejected') return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      <ResultHead tone="error" icon={<XCircleIcon />} title="Cooperative loan not approved">{SEC} did not approve your {n0(Number(d.amount))} loan. No deduction will be made from your pay.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Her reason', r.rejectReason], ['Options available', 'Apply again in January. Your guarantors will be asked again.']]} />
      <Btn block to="/cooperative">Back to statement</Btn>
    </Page>
  )
  if (r.status === 'cancelled') return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" width="narrow" noHeading>
      <ResultHead tone="neutral" icon={<HourglassMediumIcon />} title="Request cancelled">No deduction will be made from your pay.</ResultHead>
      <Btn block to="/cooperative">Back to statement</Btn>
    </Page>
  )
  return (
    <Page title="Cooperative loan" back="/cooperative" backLabel="Cooperative" width="narrow" heading={title}>
      <Timeline items={[
        g1Waits ? { title: String(d.g1), sub: 'Waiting', state: 'now' } : { title: String(d.g1), sub: `Accepted ${String(d.g1At)} ✓`, state: 'done' },
        sec ? { title: String(d.g2), sub: 'Accepted ✓', state: 'done' } : { title: String(d.g2), sub: 'Waiting', state: 'now' },
        { title: sec ? SEC : 'Then', sub: sec ? 'Cooperative secretary · approves it' : `${SEC} approves it`, state: sec ? 'now' : 'todo' },
      ]} />
      {!sec && <Alert tone="info">We have sent both guarantors a message. If one declines, you can select another person.</Alert>}
      <div className="stack gsm">
        <Btn block v="secondary" to="/cooperative">Back to statement</Btn>
        <Btn block v="tertiary" onClick={cancel}>Cancel request</Btn>
      </div>
    </Page>
  )
}
