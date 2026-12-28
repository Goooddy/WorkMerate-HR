// Income tax reliefs. The employee's list and claims (Me › Tax reliefs), and payroll's check of each claim. Rent relief
// keeps its designed screens; life insurance and home loan interest have no Figma frame and follow the same steps. The
// reliefs are the ones in the Nigeria Tax Act 2025 (PwC tax summaries, reviewed 29/05/2026).
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, HourglassMediumIcon, PercentIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Field, Row, Select, Upload } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp, type AppState } from '../../store/app'
import { contractOf } from '../../data/contracts'
import { groupDigits, naira, parseNaira, stampOn } from '../../data/dates'
import { outcomeFor, type Req } from '../../data/requests'
import { RELIEF_NAME, reliefKind, workOut, type ReliefKind } from '../../data/payroll'
import { ResultHead } from '../common'
import { usePay } from './state'
import { DecisionPage, Issue, ResultPage, TwoCol } from './parts'

type State = Pick<AppState, 'flags' | 'requests' | 'plan'>
/** PAYE on a normal month from January 2027, with and without one claim. */
export function payeWith(s: State, persona: string, claim?: Req) {
  const c = contractOf(s.flags, persona)
  if (!c?.pay) return undefined
  const kind = claim && reliefKind(claim)
  const others = s.requests.filter((r) => !(claim && r.persona === persona && reliefKind(r) === kind))
  const run = (reqs: Req[]) => workOut(s.flags, { contract: c, month: '2027-01', reqs, essentials: s.plan === 'essentials' })
  return { was: run(others).paye, now: run(claim ? [{ ...claim, status: 'approved' }, ...others] : others).paye }
}
const latest = (s: State, persona: string, kind: ReliefKind) => s.requests.find((r) => r.persona === persona && reliefKind(r) === kind && r.status !== 'cancelled')
const PILL: Record<string, [string, string]> = { waiting: ['With payroll', 'warning'], approved: ['Applied', 'success'], rejected: ['Not accepted', 'error'] }

export function TaxReliefs() {
  const { s } = useApp()
  const c = contractOf(s.flags, s.persona)
  if (!c?.pay) return <Navigate to="/me" replace />
  const calc = workOut(s.flags, { contract: c, month: '2027-01', reqs: s.requests, essentials: s.plan === 'essentials' })
  const plain = payeWith({ ...s, requests: [] }, s.persona)!
  const nhf = calc.deductions.find((d) => d.k.startsWith('National'))?.n
  const more = calc.deductions.find((d) => d.k === 'Additional pension')?.n
  const row = (kind: ReliefKind, sub: string) => {
    const r = latest(s, s.persona, kind)
    const pill = r && PILL[r.status]
    return <Row key={kind} leadPlain lead={<PercentIcon />} title={RELIEF_NAME[kind]} sub={r?.status === 'approved' ? <span className="num">{naira(Number(r.data?.relief))} a year from January 2027</span> : sub} end={pill ? <Badge tone={pill[1]}>{pill[0]}</Badge> : undefined} to={r ? `/requests/${r.id}` : kind === 'rent' ? '/tax/rent-relief' : `/me/tax-reliefs/${kind}`} />
  }
  return (
    <Page title="Tax reliefs" back="/me" backLabel="Me" width="narrow" sub="Amounts deducted from your pay by law before income tax is calculated.">
      <section className="stack gsm">
        <h2 className="label c2">Applied automatically</h2>
        <Details variant="stacked-boxed" rows={[
          ['Pension (8%)', <span className="num">{naira(calc.pension * 12)} a year</span>],
          ...(more ? [['Additional pension', <span className="num">{naira(more * 12)} a year</span>] as [ReactNode, ReactNode]] : []),
          ['National Housing Fund (NHF)', nhf ? <span className="num">{naira(nhf * 12)} a year</span> : s.persona === 'halima' ? 'You do not pay into it from January 2027' : 'You do not pay into it'],
          ['Health insurance', 'McGeorge pays it, so no deduction applies'],
        ]} />
      </section>
      <section className="stack gsm">
        <h2 className="label c2">You can claim</h2>
        <div className="list card flush">
          {row('rent', '20% of your annual rent, up to ₦500,000')}
          {row('life', 'What you paid to insure your life or your spouse’s')}
          {row('mortgage', 'Interest on the loan for the home you own and live in')}
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Your PAYE (income tax) from January 2027</h2>
        <Details variant="stacked-boxed" rows={[['Before your claims', <span className="num">{naira(plain.was)} a month</span>], ['With accepted claims', <b className="num">{naira(calc.paye)} a month</b>]]} />
      </section>
      <Alert tone="info">Payroll checks your proof before a claim counts. Submit it again each year.</Alert>
    </Page>
  )
}

/** Claim life insurance or home loan interest. */
export function ClaimRelief() {
  const { kind = '' } = useParams()
  const { s, person, addRequest } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [amount, setAmount] = useState('')
  const [firm, setFirm] = useState('')
  const [who, setWho] = useState('Me')
  const [ref, setRef] = useState('')
  const [from, setFrom] = useState('')
  const [addr, setAddr] = useState('')
  const [proof, setProof] = useState<string>()
  const [ok, setOk] = useState(false)
  const [tried, setTried] = useState(false)
  if (kind !== 'life' && kind !== 'mortgage') return <Navigate to="/me/tax-reliefs" replace />
  const open = latest(s, s.persona, kind)
  if (open?.status === 'waiting') return <Navigate to={`/requests/${open.id}`} replace />
  const life = kind === 'life'
  const n = parseNaira(amount)
  const effect = n ? payeWith(s, s.persona, { id: 'x', persona: s.persona, type: 'relief', title: '', sub: '', status: 'approved', created: '', data: { kind, relief: n } }) : undefined
  const e = (bad: boolean, msg: string) => (tried && bad ? msg : undefined)
  const send = () => {
    setTried(true)
    if (!n || !firm.trim() || !ref.trim() || !from || (!life && !addr.trim()) || !proof) return
    const id = 'TX-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'relief', title: RELIEF_NAME[kind], sub: `${naira(n, 0)} a year · with payroll`, status: 'waiting', waitingOn: s.persona === 'ibrahim' ? 'Chidi Nwosu' : 'Payroll', to: `/requests/${id}`,
      rejectReason: life ? 'The receipt does not show who is insured or the amount you paid.' : 'The statement does not show the interest separately.',
      data: { kind, relief: n, firm: firm.trim(), who: life ? who : undefined, ref: ref.trim(), from, addr: addr.trim() || undefined, proof, sentAt: stampOn(), stage: s.persona === 'ibrahim' ? 'finance' : 'payroll', autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  const btn = <Btn block={mobile} disabled={!ok} onClick={send}>Send to payroll</Btn>
  return (
    <Page title={life ? 'Claim life insurance relief' : 'Claim home loan interest relief'} back="/me/tax-reliefs" backLabel="Tax reliefs" width="narrow" bar={mobile ? btn : undefined}>
      <div className="form-grid">
        <Field label={life ? 'Premium you paid in 2026' : 'Interest you paid in 2026'} required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => setAmount(groupDigits(v))} placeholder={life ? '120,000' : '480,000'} help={life ? 'Only what you paid yourself, not McGeorge’s group life cover' : 'The interest only, not the loan repayments'} error={e(!n, 'Enter the amount.')} />
        <Field label={life ? 'Insurance company' : 'Bank or lender'} required value={firm} onChange={setFirm} placeholder={life ? 'Leadway Assurance' : 'Federal Mortgage Bank of Nigeria'} error={e(!firm.trim(), life ? 'Enter the insurance company.' : 'Enter the bank or lender.')} />
        {life && <Select label="Who is insured?" required value={who} onChange={setWho} options={['Me', 'My spouse'].map((x) => ({ value: x, label: x }))} />}
        <Field label={life ? 'Policy number' : 'Loan account number'} required value={ref} onChange={setRef} error={e(!ref.trim(), life ? 'Enter the policy number.' : 'Enter the loan account number.')} />
        <DateField label={life ? 'Policy started' : 'Loan started'} required value={from} onChange={setFrom} error={e(!from, 'Select the date.')} />
        {!life && <Field className="full" label="Address of the home" required value={addr} onChange={setAddr} help="Must be where you live" error={e(!addr.trim(), 'Enter the address.')} />}
        <div className="full stack gxs">
          <Upload label="Proof" required file={proof} onFile={setProof} hint={life ? 'A receipt or statement with the insured person’s name, the policy number and the amount. PDF, JPG or PNG, up to 5 MB.' : 'An annual loan statement with your name, the address and the interest. PDF, JPG or PNG, up to 5 MB.'} />
          {tried && !proof && <span className="small ce">Add your proof.</span>}
        </div>
      </div>
      {effect && <section className="stack gsm"><h2 className="label c2">What you will receive</h2><Details variant="stacked-boxed" rows={[['Deducted from your taxable pay', <span className="num">{naira(n)} a year</span>], ['PAYE (income tax) a month', <span className="num">{naira(effect.was)} → {naira(effect.now)} from January 2027</span>]]} /></section>}
      <Check checked={ok} onChange={setOk}>{life ? `I, ${person.first} ${person.last}, paid this premium myself and the details are true` : 'I own this home, I live in it, and the details are true'}</Check>
      <Alert tone="info">Claiming relief you are not entitled to can lead to a tax penalty.</Alert>
      {!mobile && <div>{btn}</div>}
    </Page>
  )
}

const facts = (r: Req, own = false): [string, ReactNode][] => {
  const d = r.data ?? {}
  const life = d.kind === 'life'
  if (r.type === 'rent') return [['Annual rent', <span className="num">{naira(Number(d.rent))}</span>], ['Landlord or agent', String(d.landlord ?? '—')], ['Address', String(d.addr ?? '—')], ['Dates', <span className="num">{String(d.from ?? '')} – {String(d.to ?? '')}</span>], ['Proof', String(d.proof)], ['Sent', <span className="num">{String(d.sentAt)}</span>]]
  return [[life ? 'Premium paid in 2026' : 'Interest paid in 2026', <span className="num">{naira(Number(d.relief))}</span>], [life ? 'Insurance company' : 'Bank or lender', String(d.firm)], ...(life ? [['Who is insured', own ? (d.who === 'Me' ? 'You' : 'Your spouse') : d.who === 'Me' ? 'The employee' : 'The employee’s spouse'] as [string, ReactNode]] : [['Address of the home', String(d.addr)] as [string, ReactNode]]), [life ? 'Policy number' : 'Loan account number', <span className="num">••••{String(d.ref).slice(-4)}</span>], ['Proof', String(d.proof)], ['Sent', <span className="num">{String(d.sentAt)}</span>]]
}

/** The employee's claim: waiting, applied or not accepted. */
export function ReliefStatus({ r }: { r: Req }) {
  const { s, updateRequest } = useApp()
  const nav = useNavigate()
  const kind = reliefKind(r)!
  const d = r.data ?? {}
  const tax = payeWith(s, r.persona, r)
  const page = (body: ReactNode) => <Page title={RELIEF_NAME[kind]} back="/me/tax-reliefs" backLabel="Tax reliefs" width="narrow" noHeading>{body}</Page>
  if (r.status === 'approved') return page(<>
    <ResultHead tone="success" icon={<CheckCircleIcon />} title={`${RELIEF_NAME[kind]} applied`}><span className="num">{naira(Number(d.relief))} a year is deducted from your taxable pay from January 2027.</span></ResultHead>
    <Details variant="stacked-boxed" rows={[...(tax ? [['Your tax each month', <span className="num">{naira(tax.now)} (was {naira(tax.was)})</span>], ['Increase in net pay', <span className="num">{naira(tax.was - tax.now)} more a month</span>]] as [ReactNode, ReactNode][] : []), ['Payroll’s minute', String(d.minute ?? 'Proof checked. Applied for 2027.')], ['Next year', 'Send new proof by 31/12/2027']]} />
    <Btn block to="/me/tax-reliefs">Back to Tax reliefs</Btn>
  </>)
  if (r.status === 'rejected') return page(<>
    <ResultHead tone="error" icon={<XCircleIcon />} title={`${RELIEF_NAME[kind]} not applied`}>Payroll could not accept your proof, so your tax stays the same.</ResultHead>
    <Details variant="stacked-boxed" rows={[['Their reason', r.rejectReason], ['Options available', 'Claim again with the right document.']]} />
    <div className="stack gsm"><Btn block onClick={() => { updateRequest(r.id, { status: 'cancelled' }); nav(`/me/tax-reliefs/${kind}`) }}>Claim again</Btn><Btn block v="secondary" to="/me/tax-reliefs">Back to Tax reliefs</Btn></div>
  </>)
  return page(<>
    <ResultHead tone="info" icon={<HourglassMediumIcon />} title="Sent to payroll" overline={<Badge tone="warning">Waiting for payroll</Badge>}>Payroll checks your proof within 5 working days. You will be notified when it is done.</ResultHead>
    <Details variant="stacked-boxed" rows={facts(r, true)} />
    <Btn block v="secondary" to="/me/tax-reliefs">Back to Tax reliefs</Btn>
  </>)
}

/* ================= Payroll checks a claim ================= */
function useClaim() {
  const { id = '' } = useParams()
  const p = usePay()
  const r = p.s.requests.find((x) => x.id === id && reliefKind(x))
  // Nobody checks their own claim: Ibrahim's goes to Chidi.
  const mine = !!r && (r.persona === 'ibrahim' ? p.chidi : !p.chidi && !p.md)
  const c = r && contractOf(p.s.flags, r.persona)
  return { p, r: mine ? r : undefined, c, at: `/payroll/approvals/relief/${id}` }
}
export function ReliefCheck() {
  const { p, r, c, at } = useClaim()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [minute, setMinute] = useState('Proof checked. Applied for 2027.')
  if (!r || !c) return <Navigate to="/payroll/approvals" replace />
  if (r.status !== 'waiting') return <Navigate to={`${at}/done`} replace />
  const kind = reliefKind(r)!
  const d = r.data ?? {}
  const tax = payeWith(p.s, r.persona, r)
  const accept = () => { p.updateRequest(r.id, { status: 'approved', decidedAt: 'Just now', data: { ...d, autoDecide: undefined, decideAt: undefined, minute: minute.trim() || undefined, checkedAt: stampOn() } }); nav(`${at}/done`, { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(`${at}/no`)}>Not accepted</Btn><Btn block={mobile} onClick={accept}>Accept and apply</Btn></>
  return (
    <Page title={`${RELIEF_NAME[kind]} · ${c.name}`} back="/payroll/approvals" backLabel="Approvals" sub={<span className="num">Sent {String(d.sentAt)} · counts only after payroll checks the proof</span>} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <div className="pay-minis">
        <div className="card stack g2xs pay-mini"><span className="small c2">{kind === 'rent' ? 'Annual rent' : 'Claimed'}</span><span className="h3 num">{naira(Number(kind === 'rent' ? d.rent : d.relief))}</span><span className="small c2">{kind === 'rent' ? 'What they pay their landlord' : 'Paid in 2026'}</span></div>
        <div className="card stack g2xs pay-mini"><span className="small c2">{RELIEF_NAME[kind]}</span><span className="h3 num">{naira(Number(d.relief))} a year</span><span className="small c2">{kind === 'rent' ? '20% of rent · maximum ₦500,000.00' : 'The full amount is deducted from taxable pay'}</span></div>
        {tax && <div className="card stack g2xs pay-mini"><span className="small c2">Their PAYE (income tax) a month</span><span className="h3 num">{naira(tax.now)}</span><span className="small c2 num">Was {naira(tax.was)} · from January 2027 pay</span></div>}
      </div>
      <TwoCol main={
        <div className="list card flush">
          <Issue tone="warning" title="Is the right name on the proof?" sub={d.who === 'My spouse' ? 'It should show their spouse’s name' : `It should say ${c.name}`} count="Check" />
          <Issue tone="warning" title={kind === 'mortgage' ? 'Is it the home they live in?' : kind === 'rent' ? 'Is it where they live?' : 'Did they pay it themselves?'} sub={kind === 'life' ? 'McGeorge’s group life cover does not count' : 'Compare it with the address on their HR record'} count="Check" />
          <Issue tone="warning" title="Does the amount match the proof?" sub={kind === 'mortgage' ? 'Interest only, not the loan repayments' : 'For one year only'} count="Check" />
        </div>
      } aside={<Details variant="stacked-boxed" rows={[['Staff', <span className="num">{c.name} · {c.staffId} · {c.dept}, {c.branch}</span>], ...facts(r).slice(1)]} />} />
      <Field label="Minute (they see it)" multiline value={minute} onChange={setMinute} maxLength={500} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function ReliefNo() {
  const { p, r, c, at } = useClaim()
  const nav = useNavigate()
  if (!r || !c) return <Navigate to="/payroll/approvals" replace />
  const kind = reliefKind(r)!
  return <DecisionPage title={`${RELIEF_NAME[kind]} not accepted`} back={at} backLabel={`${RELIEF_NAME[kind]} · ${c.name}`} label="Reason for not accepting it" required value={r.rejectReason ?? ''} button="Not accepted" danger
    text={`${c.name.split(' ')[0]} sees your reason word for word and can claim again. Their tax stays the same until a document is accepted.`}
    onDone={(t) => { p.updateRequest(r.id, { status: 'rejected', rejectReason: t, decidedAt: 'Just now', data: { ...r.data, autoDecide: undefined, decideAt: undefined, checkedAt: stampOn() } }); nav(`${at}/done`, { replace: true }) }} />
}
export function ReliefDone() {
  const { p, r, c } = useClaim()
  if (!r || !c || r.status === 'waiting') return <Navigate to="/payroll/approvals" replace />
  const kind = reliefKind(r)!
  const tax = payeWith(p.s, r.persona, r)
  const at = String(r.data?.checkedAt ?? r.decidedAt ?? '')
  if (r.status === 'approved') return <ResultPage title={`${RELIEF_NAME[kind]} applied`} head={`${RELIEF_NAME[kind]} applied`} text={`${naira(Number(r.data?.relief))} a year is deducted from ${c.name.split(' ')[0]}’s taxable pay from January 2027. They have been notified.`}
    rows={[...(tax ? [['Their PAYE a month', `${naira(tax.now)} (was ${naira(tax.was)})`] as [string, string]] : []), ['Your minute', String(r.data?.minute ?? 'No minute')], ['Checked', at]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
  return <ResultPage title="Not applied" tone="error" head={`${RELIEF_NAME[kind]} not applied`} text={`${c.name.split(' ')[0]}’s tax stays the same. They have your reason and can claim again.`}
    rows={[['Your reason', r.rejectReason ?? ''], ['Decided', at]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
}
