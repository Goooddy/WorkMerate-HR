// Single payslips (no Figma frame: stand-in pages that follow the existing WorkMerate): one person's pay outside the
// monthly run, worked out from their contract and the salary rules. Draft, then Chidi Nwosu's approval (and the MD's
// from ₦250,000.00), then paid. A paid one is reversed, never edited.
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ReceiptIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Select, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { contractOf, contractsOf } from '../../data/contracts'
import { groupDigits, naira, parseDate, stampOn } from '../../data/dates'
import { MONTHS, MONTH_DAYS, SLIP_TONE, nextSlipId, slipJv, slipName, slipRef, slipState, slipsOf, workOut, type CalcIn, type PayCalc, type PayLine, type SlipRec } from '../../data/payroll'
import { MD_FROM, approversOf, usePay } from './state'
import { PayTable, Section, Totals, Two, TwoCol } from './parts'
import { RunTabs } from './Runs'
import { ReasonSheet } from '../hr/parts'

const lines = (ls: PayLine[]) => ls.map((l) => [l.note ? <span className="stack g2xs"><span>{l.k}</span><span className="small c2">{l.note}</span></span> : l.k, naira(l.n)] as [React.ReactNode, React.ReactNode])
export function SlipLines({ calc }: { calc: PayCalc }) {
  return (
    <>
      <Totals title="Earnings" rows={lines(calc.earnings)} total={['Gross pay', naira(calc.gross)]} />
      <Totals title="Deductions" rows={lines(calc.deductions)} total={['Total deductions', naira(calc.total)]} />
      <div className="net-row"><span className="body">Net pay</span><span className="kv-md num">{naira(calc.net)}</span></div>
      <p className="small c2 num">McGeorge also pays {naira(calc.employerPension)} into their pension (10%).</p>
    </>
  )
}
export function SlipJournal({ s, back }: { s: SlipRec; back?: boolean }) {
  const mobile = useIsMobile()
  return (
    <Section title={back ? 'Reversal journal' : 'Journal'}>
      <Details variant="stacked-boxed" rows={s.calc.journal.map(([a, d, c]) => [a, <span className="num">{(d > 0) !== !!back ? 'Debit' : 'Credit'} {naira(d || c)}</span>])} />
      {!mobile && <p className="small c2">Posts to Workmerate ERP when it is approved.</p>}
    </Section>
  )
}

export function SinglePayslips() {
  const p = usePay()
  const mobile = useIsMobile()
  const loading = useLoading()
  const can = !p.chidi && !p.md
  const list = slipsOf(p.f)
  const add = can ? <Btn block={mobile} to="/payroll/runs/payslips/new">New single payslip</Btn> : undefined
  return (
    <Page title="Single payslips" tab sub="One person’s monthly pay outside the pay run, such as someone who joined after the cut-off. Each needs a second approval." actions={!mobile ? add : undefined}>
      <RunTabs value="payslips" />
      {mobile && add}
      {loading ? <Skeleton kind="table" lines={3} /> : (
        <PayTable cols={[{ label: 'Staff', w: '26%' }, { label: 'Month', w: '18%' }, { label: 'Net pay', right: true, w: '16%' }, { label: 'Pay on', w: '16%' }, { label: 'Status' }]}
          empty={<Empty icon={<ReceiptIcon />} title="No single payslips yet">Pay for someone the monthly run missed shows here.</Empty>}
          rows={list.map((x) => { const st = slipState(p.f, x), pill = <Badge tone={SLIP_TONE[st]}>{st}</Badge>; return { key: x.id, to: `/payroll/runs/payslips/${x.id}`, title: slipName(p.f, x), sub: `${MONTHS[x.month].label} · ${naira(x.calc.net)} · ${x.payOn}`, end: pill, cells: [<Two a={slipName(p.f, x)} b={slipRef(x.id)} />, MONTHS[x.month].label, naira(x.calc.net), x.payOn, pill] } })} />
      )}
    </Page>
  )
}

export function NewSlip() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [q] = useSearchParams()
  const old = slipsOf(p.f).find((x) => x.id === q.get('edit') && ['Draft', 'Not approved'].includes(slipState(p.f, x)))
  const [who, setWho] = useState(old?.who ?? '')
  const [month, setMonth] = useState(old?.month ?? '2027-01')
  const [days, setDays] = useState(String(old?.days ?? MONTH_DAYS))
  const [payOn, setPayOn] = useState(old?.payOn ?? MONTHS['2027-01'].payOn)
  const [why, setWhy] = useState(old?.why ?? '')
  const [xk, setXk] = useState(old?.extra?.kind ?? 'none')
  const [xn, setXn] = useState(old?.extra?.name ?? '')
  const [xa, setXa] = useState(old?.extra ? groupDigits(String(old.extra.amount)) : '')
  const [tried, setTried] = useState(false)
  if (p.chidi || p.md) return <Navigate to="/payroll/runs/payslips" replace />
  const people = contractsOf(p.f).filter((c) => c.pay && (c.status === 'Running' || c.status === 'New'))
  const c = people.find((x) => x.id === who)
  const dn = Number(days)
  const daysBad = !days || !(dn > 0) || dn > MONTH_DAYS
  const amount = Number(xa.replace(/[^\d.]/g, '')) || 0
  const extra: CalcIn['extra'] = xk !== 'none' && amount ? { kind: xk as 'earn', name: xn.trim() || 'Extra line', amount } : undefined
  const extraBad = xk !== 'none' && (!amount || !xn.trim())
  const dup = c && slipsOf(p.f).find((x) => x.who === who && x.month === month && x.id !== old?.id && !['Cancelled', 'Reversed'].includes(slipState(p.f, x)))
  const block = !c ? undefined
    : c.status === 'New' ? ['The contract is not signed yet', `HR has to send or record ${c.name}’s signed contract before you can pay them.`]
    : parseDate(c.start)! > new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0) ? [`${c.name} starts on ${c.start}`, 'Choose a month after they start.']
    : c.leaving && parseDate(c.leaving)! < new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1) ? [`${c.name} leaves on ${c.leaving}`, 'What they are owed goes into the final settlement.']
    : month === '2026-12' && !c.added ? [`${c.name} is in the December pay run`, 'For extra pay use a one-off payment. To amend a payslip, use a correction.']
    : dup ? [`There is already a ${MONTHS[month].label} payslip for ${c.name}`, 'Open that one, or cancel or reverse it first.'] : undefined
  const calc = c && !daysBad ? workOut(p.f, { contract: c, month, days: dn, extra, reqs: p.s.requests, essentials: p.locked }) : undefined
  const negative = !!calc && calc.net <= 0
  const save = (send: boolean) => {
    setTried(true)
    if (!c || !calc || block || negative || extraBad || !why.trim() || !payOn) return
    const id = old?.id ?? nextSlipId(p.f)
    p.put('slip:' + id, { id, who, month, days: dn, why: why.trim(), extra, payOn, at: stampOn(), calc } satisfies SlipRec)
    if (send) p.send('slip-' + id, stampOn(), { net: calc.net, why: why.trim() })
    p.toast(send ? 'Sent to Chidi Nwosu for second approval.' : 'Draft saved. Nothing is paid until it is approved.')
    nav(`/payroll/runs/payslips/${id}`, { replace: true })
  }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => save(false)}>Save draft</Btn><Btn block={mobile} onClick={() => save(true)}>Send for second approval</Btn></>
  return (
    <Page title={old ? 'Change the payslip' : 'New single payslip'} back={old ? `/payroll/runs/payslips/${old.id}` : '/payroll/runs/payslips'} backLabel={old ? slipRef(old.id) : 'Single payslips'} sub="Pay comes from the person’s contract, the salary rules, and their loans, savings and tax reliefs." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <TwoCol main={
        <div className="card stack gmd">
          <div className="form-grid">
            <Select label="Staff" required value={who} onChange={setWho} options={people.map((x) => ({ value: x.id, label: x.name, sub: `${x.staffId} · ${x.grade}${x.status === 'New' ? ' · contract not signed' : ''}` }))} error={tried && !c ? 'Select a person.' : undefined} />
            <Select label="Month" required value={month} onChange={(v) => { setMonth(v); setPayOn(MONTHS[v].payOn) }} options={Object.entries(MONTHS).map(([k, m]) => ({ value: k, label: m.label }))} />
            <Field label="Days worked" required inputMode="decimal" suffix={`of ${MONTH_DAYS}`} value={days} onChange={(v) => setDays(v.replace(/[^\d.]/g, ''))} help={dn < MONTH_DAYS && !daysBad ? 'Pay is cut to the days worked' : 'A full month is 22 working days'} error={(tried || !!days) && daysBad ? `Enter 1 to ${MONTH_DAYS} days.` : undefined} />
            <DateField label="Pay on" required value={payOn} onChange={setPayOn} error={tried && !payOn ? 'Select the pay day.' : undefined} />
          </div>
          <Field label="Reason for paying outside the pay run" required multiline value={why} onChange={setWhy} maxLength={300} count placeholder="Joined after the December cut-off" error={tried && !why.trim() ? 'Enter a reason.' : undefined} />
          <div className="form-grid">
            <Select label="Add a line" value={xk} onChange={setXk} options={[{ value: 'none', label: 'No extra line' }, { value: 'earn', label: 'Extra pay', sub: 'Taxed with pay' }, { value: 'refund', label: 'Refund of a cost', sub: 'Not taxed' }, { value: 'deduct', label: 'Deduction', sub: 'After tax' }]} />
            {xk !== 'none' && <><Field label="Name on the payslip" required value={xn} onChange={setXn} maxLength={40} error={tried && !xn.trim() ? 'Enter a name.' : undefined} /><Field label="Amount" required prefix="₦" inputMode="numeric" value={xa} onChange={(v) => setXa(groupDigits(v))} error={tried && !amount ? 'Enter the amount.' : undefined} /></>}
          </div>
        </div>
      } aside={
        <>
          {block && <Alert tone="error" title={block[0]}>{block[1]}</Alert>}
          {negative && <Alert tone="error" title="Net pay cannot be below zero">Reduce the deduction or add more days.</Alert>}
          {calc && !block ? <SlipLines calc={calc} /> : !c && <Alert tone="info">Select a person to view their pay calculation.</Alert>}
          {calc && !block && <p className="small c2">{calc.net >= MD_FROM ? '₦250,000.00 or more, so it also goes to the Managing Director (MD) after Chidi Nwosu.' : 'Under ₦250,000.00, so only Chidi Nwosu approves it.'}</p>}
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>
      } />
    </Page>
  )
}

export function SlipPage() {
  const { id = '' } = useParams()
  const p = usePay()
  const mobile = useIsMobile()
  const [back, setBack] = useState(false)
  const x = slipsOf(p.f).find((s) => s.id === id)
  if (!x) return <Navigate to="/payroll/runs/payslips" replace />
  const st = slipState(p.f, x)
  const key = 'slip-' + id
  const can = !p.chidi && !p.md
  const c = contractOf(p.f, x.who)
  const no = [p.dec(key, 'chidi'), p.dec(key, 'md')].find((d) => d?.status === 'rejected')
  const noBack = p.dec('slipback-' + id, 'chidi')
  const withMd = p.state(key) === 'md'
  const fresh = c?.pay && st === 'Draft' ? workOut(p.f, { contract: c, month: x.month, days: x.days, extra: x.extra, reqs: p.s.requests, essentials: p.locked }) : undefined
  const stale = fresh && fresh.net !== x.calc.net
  const btns = can && (st === 'Draft' || st === 'Not approved') ? <>
    <Btn v="tertiary" block={mobile} onClick={() => { p.put('slip:' + id, { ...x, cancelled: stampOn() }); p.toast({ text: 'Payslip cancelled.', undo: () => p.put('slip:' + id, x) }) }}>Cancel payslip</Btn>
    <Btn v="secondary" block={mobile} to={`/payroll/runs/payslips/new?edit=${id}`}>Change it</Btn>
    <Btn block={mobile} disabled={!!stale} onClick={() => { p.send(key, stampOn(), { net: x.calc.net, why: x.why }); p.toast('Sent to Chidi Nwosu for second approval.') }}>{st === 'Draft' ? 'Send for second approval' : 'Resend'}</Btn>
  </> : can && st === 'Done' ? <Btn v="secondary" block={mobile} onClick={() => setBack(true)}>Reverse payslip</Btn> : undefined
  return (
    <Page title={`Payslip · ${slipName(p.f, x)}`} back="/payroll/runs/payslips" backLabel="Single payslips" sub={<span className="num">{slipRef(id)} · {MONTHS[x.month].label}</span>} bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      <div><Badge tone={SLIP_TONE[st]}>{st}</Badge></div>
      {st === 'Waiting' && <Alert tone="info" title={withMd ? 'With Adebayo Okafor (Managing Director)' : 'With Chidi Nwosu'}><span className="num">Sent {p.sent(key)?.at}.{approversOf(p.f, key).length > 1 && !withMd ? ' The Managing Director (MD) approves it next, because it is ₦250,000.00 or more.' : ''} Nothing is paid until it is approved.</span></Alert>}
      {st === 'Not approved' && no && <Alert tone="error" title={`${p.dec(key, 'md') ? 'Adebayo Okafor' : 'Chidi Nwosu'} did not approve it`}><span className="num">“{no.text}” · {no.at}</span></Alert>}
      {st === 'Done' && <Alert tone="success" title="Approved and sent">The employee can see it in Payslips. The journal is posted.</Alert>}
      {st === 'Done' && noBack?.status === 'rejected' && <Alert tone="error" title="Chidi Nwosu did not approve the reversal"><span className="num">“{noBack.text}” · {noBack.at}</span></Alert>}
      {st === 'Reversal waiting' && <Alert tone="info" title="The reversal is with Chidi Nwosu">The payslip stays as it is until he approves.</Alert>}
      {st === 'Reversed' && <Alert tone="warning" title="Reversed">The payslip no longer counts. You can make a new one for the same month.</Alert>}
      {stale && <Alert tone="warning" title="Something changed since you saved this" action={<button className="link" onClick={() => { p.put('slip:' + id, { ...x, calc: fresh }); p.toast('Recalculated.') }}>Recalculate</button>}><span className="num">The contract, salary rules or deductions are different now. Net pay would be {naira(fresh.net)}.</span></Alert>}
      <TwoCol main={<SlipLines calc={x.calc} />} aside={<>
        <Details variant="stacked-boxed" rows={([['Staff', `${slipName(p.f, x)} · ${c?.staffId ?? ''}`], ['Contract', `${c?.ref} · ${c?.grade}`], ['Days worked', `${x.days} of ${MONTH_DAYS}`], ['Pay on', x.payOn], ['Reason', x.why], ...(['Done', 'Reversal waiting', 'Reversed'].includes(st) ? [['Journal', slipJv(id) + (st === 'Reversed' ? ` · reversed by ${slipJv(id, true)}` : '')]] : [])] as [string, string][]).map(([k, v]) => [k, <span className="num">{v}</span>])} />
        <SlipJournal s={x} />
      </>} />
      {!mobile && btns && <div className="row gsm">{btns}</div>}
      {back && <ReasonSheet title="Reverse this payslip?" text="Chidi Nwosu approves it first. The employee is notified, and the journal is reversed." button="Send for second approval" onClose={() => setBack(false)} onDone={(t) => { p.send('slipback-' + id, stampOn(), { why: t }); setBack(false); p.toast('Reversal sent to Chidi Nwosu.') }} />}
    </Page>
  )
}
