// Salary rules (no Figma frame: stand-in pages that follow the existing WorkMerate): the ordered lines that turn a
// contract into a payslip. The statutory ones are read-only; payroll can add company allowances and deductions, which
// start only after the Managing Director approves. Also the one approval page for salary rules and single payslips.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { SignatureIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, Select, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { contractOf, contractsOf, GRADE_STEPS } from '../../data/contracts'
import { groupDigits, naira, parseDate, stampOn } from '../../data/dates'
import { MONTHS, RULE_TONE, inGroup, nextRuleId, ruleState, ruleText, rulesOf, slipRef, slipsOf, whoText, workOut, type Rule, type RuleBase, type RuleKind } from '../../data/payroll'
import { approversOf, liveInfo, ONCE_KIND, onceOf, onceTax, usePay, type Once, type Who } from './state'
import { DecisionPage, PayTable, ResultPage, Section, Two, TwoCol } from './parts'
import { SlipLines, SlipJournal } from './Slips'

type Fixed = [name: string, kind: string, how: string, tax: string, account: string]
/** In the order payroll works them out. Company rules slot in after the allowances, and before net pay. */
const EARN: Fixed[] = [
  ['Basic', 'Basic', 'From the contract', 'Taxed', '6100 Salaries and wages'],
  ['Housing', 'Allowance', 'From the contract', 'Taxed', '6100 Salaries and wages'],
  ['Transport', 'Allowance', 'From the contract', 'Taxed', '6100 Salaries and wages'],
  ['Other allowances', 'Allowance', 'From the contract', 'Taxed', '6100 Salaries and wages'],
  ['Overtime', 'Allowance', 'Hours on the locked timesheet × 1.5 times hourly pay', 'Taxed', '6100 Salaries and wages'],
  ['Leave allowance', 'Allowance', '10% of annual basic, with annual leave', 'Taxed', '6100 Salaries and wages'],
]
const MIDDLE: Fixed[] = [
  ['Gross pay', 'Gross', 'Basic and every allowance', '—', '—'],
  ['Pension (8%)', 'Deduction', '8% of basic, housing and transport', 'Deducted before tax', '2220 Pension'],
  ['National Housing Fund (NHF)', 'Deduction', '2.5% of basic, if they chose to join', 'Deducted before tax', '2230 National Housing Fund (NHF)'],
  ['Tax reliefs', 'Relief', 'Rent, life insurance and home loan interest payroll accepted', 'Deducted before tax', '—'],
  ['PAYE (income tax)', 'Deduction', 'Tax bands for the year ÷ 12', '—', '2210 and 2211 PAYE'],
  ['Cooperative savings', 'Deduction', 'The amount the member chose', 'After tax', '2260 McGeorge Staff Cooperative'],
  ['Staff loan or advance', 'Deduction', 'The month’s repayment', 'After tax', '1310 Staff loans and advances'],
]
const LAST: Fixed[] = [
  ['Net pay', 'Net', 'Gross pay less every deduction', '—', '2100 Net pay to staff'],
  ['Employer pension (10%)', 'Paid by McGeorge', '10% of basic, housing and transport', '—', '6110 Employer pension'],
]
const taxText = (r: Rule) => (r.kind === 'Deduction' ? 'After tax' : r.taxed ? 'Taxed' : 'Not taxed')

export function SalaryRules() {
  const p = usePay()
  const mobile = useIsMobile()
  const loading = useLoading()
  const can = !p.chidi && !p.md
  const mine = rulesOf(p.f)
  let n = 0
  const fixed = (r: Fixed) => ({ key: r[0], title: r[0], sub: r[3] === '—' ? r[2] : `${r[2]} · ${r[3]}`, end: <Badge>{r[1]}</Badge>, cells: [<span className="num">{++n}</span>, <Two a={r[0]} b={r[1]} />, r[2], r[3], r[4]] })
  const own = (r: Rule) => { const st = ruleState(p.f, r.id); return { key: r.id, to: `/payroll/structures/rules/${r.id}`, title: r.name, sub: `${ruleText(r)} · ${whoText(r.who)} · from ${r.from}`, end: <Badge tone={RULE_TONE[st]}>{st}</Badge>, cells: [<span className="num">{++n}</span>, <Two a={r.name} b={`${r.kind} · ${whoText(r.who)}`} />, <span className="stack g2xs"><span className="num">{ruleText(r)}</span><span><Badge tone={RULE_TONE[st]}>{st}</Badge></span></span>, taxText(r), r.kind === 'Allowance' ? r.debit : r.credit] } }
  const add = can ? <Btn block={mobile} to="/payroll/structures/rules/new">Add a rule</Btn> : undefined
  return (
    <Page title="Salary rules" back="/payroll/structures" backLabel="Salary structures" sub="How a contract becomes a payslip, in the order it is calculated." actions={!mobile ? add : undefined}>
      {mobile && add}
      <Alert tone="info">Pension, NHF, tax and net pay follow the law, so WorkMerate keeps them up to date and no one can change them here.</Alert>
      {loading ? <Skeleton kind="table" lines={8} /> : (
        <PayTable cols={[{ label: 'No.', w: '7%' }, { label: 'Rule', w: '25%' }, { label: 'How it is calculated', w: '28%' }, { label: 'Tax', w: '16%' }, { label: 'Account' }]}
          rows={[...EARN.map(fixed), ...mine.filter((r) => r.kind === 'Allowance').map(own), ...MIDDLE.map(fixed), ...mine.filter((r) => r.kind === 'Deduction').map(own), ...LAST.map(fixed)]} />
      )}
    </Page>
  )
}

const DEBITS = ['6100 Salaries and wages', '6105 Travel · hotels', '6210 Fuel', '6320 Office supplies']
const CREDITS = ['2290 Other deductions payable', '1410 Staff debtors', '2260 McGeorge Staff Cooperative']
export function NewRule() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [name, setName] = useState('')
  const [kind, setKind] = useState<RuleKind>('Allowance')
  const [base, setBase] = useState<RuleBase>('fixed')
  const [amount, setAmount] = useState('')
  const [who, setWho] = useState('all')
  const [taxed, setTaxed] = useState('yes')
  const [account, setAccount] = useState(DEBITS[0])
  const [from, setFrom] = useState('01/01/2027')
  const [why, setWhy] = useState('')
  const [sample, setSample] = useState('halima')
  const [tried, setTried] = useState(false)
  if (p.chidi || p.md) return <Navigate to="/payroll/structures/rules" replace />
  const n = Number(amount.replace(/[^\d.]/g, '')) || 0
  const bad = !n || (base !== 'fixed' && n > 50)
  const past = !!from && parseDate(from)! < new Date(2026, 11, 1)
  const draft: Rule = { id: nextRuleId(p.f), name: name.trim() || (kind === 'Allowance' ? 'New allowance' : 'New deduction'), kind, base, amount: n, who, taxed: kind === 'Allowance' && taxed === 'yes', debit: kind === 'Allowance' ? account : '—', credit: kind === 'Deduction' ? account : '—', from, why: why.trim(), at: stampOn() }
  const people = contractsOf(p.f).filter((c) => c.status === 'Running' && c.pay)
  const c = contractOf(p.f, sample)!
  const inUse = rulesOf(p.f).filter((r) => ruleState(p.f, r.id) === 'In use')
  const opts = { contract: c, month: '2027-01', reqs: p.s.requests, essentials: p.locked }
  const before = workOut(p.f, { ...opts, rules: inUse })
  const after = workOut(p.f, { ...opts, rules: bad ? inUse : [...inUse, { ...draft, from: '01/01/2027' }] })
  const send = () => {
    setTried(true)
    if (!name.trim() || bad || !from || past || !why.trim()) return
    p.put('rule:' + draft.id, draft)
    p.send('rule-' + draft.id, draft.at, {})
    nav(`/payroll/structures/rules/${draft.id}`, { replace: true })
  }
  const pick = (k: RuleKind) => { setKind(k); setAccount(k === 'Allowance' ? DEBITS[0] : CREDITS[0]) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/structures/rules">Cancel</Btn><Btn block={mobile} onClick={send}>Send for second approval</Btn></>
  return (
    <Page title="Add a salary rule" back="/payroll/structures/rules" backLabel="Salary rules" sub="An allowance or deduction for a group of staff. It starts after the Managing Director (MD) approves." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <TwoCol main={
        <div className="card stack gmd">
          <div className="form-grid">
            <Field label="Name on the payslip" required value={name} onChange={setName} placeholder="Data allowance" maxLength={40} error={tried && !name.trim() ? 'Enter a name.' : undefined} />
            <Select label="Rule type" required value={kind} onChange={(v) => pick(v as RuleKind)} options={[{ value: 'Allowance', label: 'Allowance', sub: 'Added to pay' }, { value: 'Deduction', label: 'Deduction', sub: 'Taken from pay' }]} />
            <Select label="Calculation method" required value={base} onChange={(v) => { setBase(v as RuleBase); setAmount('') }} options={[{ value: 'fixed', label: 'A fixed amount' }, { value: 'basic', label: '% of basic' }, { value: 'bht', label: '% of basic, housing and transport' }, { value: 'gross', label: '% of gross pay' }]} />
            {base === 'fixed'
              ? <Field label="Amount a month" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => setAmount(groupDigits(v))} placeholder="10,000" error={tried && bad ? 'Enter the amount.' : undefined} />
              : <Field label="Percentage" required suffix="%" inputMode="decimal" value={amount} onChange={(v) => setAmount(v.replace(/[^\d.]/g, ''))} placeholder="5" error={(tried || n > 50) && bad ? 'Enter a percentage up to 50.' : undefined} />}
            <Select label="Applies to" required value={who} onChange={setWho} options={[{ value: 'all', label: 'Everyone' }, ...Object.keys(GRADE_STEPS).map((g) => ({ value: `grade:${g}`, label: `${g} staff` })), ...['Operations', 'Sales', 'Finance', 'Human resources'].map((d) => ({ value: `dept:${d}`, label: `${d} staff` }))]} />
            <DateField label="Starts" required value={from} onChange={setFrom} error={tried && !from ? 'Select a start date.' : past ? 'Months before December 2026 are already paid.' : undefined} />
            {kind === 'Allowance' && <Select label="Tax treatment" required value={taxed} onChange={setTaxed} options={[{ value: 'yes', label: 'Taxed with pay' }, { value: 'no', label: 'Not taxed', sub: 'Only when it refunds a work cost' }]} />}
            <Select label="Account in Workmerate ERP" required value={account} onChange={setAccount} options={(kind === 'Allowance' ? DEBITS : CREDITS).map((x) => ({ value: x, label: x }))} />
          </div>
          <Field label="Reason for the rule" required multiline value={why} onChange={setWhy} maxLength={300} count help="The Managing Director sees this" error={tried && !why.trim() ? 'Enter a reason.' : undefined} />
          {kind === 'Deduction' && <p className="small c2">It is deducted after tax. Only the reliefs in the tax law are deducted before tax.</p>}
        </div>
      } aside={
        <>
          <Section title="Preview for one person">
            <div className="stack gsm">
              <Select label="Person" value={sample} onChange={setSample} options={people.map((x) => ({ value: x.id, label: x.name, sub: `${x.grade} · ${x.dept}` }))} />
              <Details variant="stacked-boxed" rows={[['Gross pay', `${naira(before.gross)} → ${naira(after.gross)}`], ['PAYE (income tax)', `${naira(before.paye)} → ${naira(after.paye)}`], ['Net pay', `${naira(before.net)} → ${naira(after.net)}`]].map(([k, v]) => [k, <span className="num">{v}</span>])} />
              {!bad && before.net === after.net && <p className="small c2">{c.name} is not in this group, so nothing changes.</p>}
            </div>
          </Section>
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>
      } />
    </Page>
  )
}

const ruleRows = (r: Rule): [string, string][] => [['Rule type', r.kind], ['Amount', ruleText(r)], ['Applies to', whoText(r.who)], ['Starts', r.from], ['Tax', taxText(r)], ['Account', r.kind === 'Allowance' ? r.debit : r.credit], ['Reason', r.why]]
export function RulePage() {
  const { id = '' } = useParams()
  const p = usePay()
  const mobile = useIsMobile()
  const r = rulesOf(p.f).find((x) => x.id === id)
  if (!r) return <Navigate to="/payroll/structures/rules" replace />
  const st = ruleState(p.f, id)
  const key = 'rule-' + id
  const d = p.dec(key, 'md')
  const can = !p.chidi && !p.md
  const btn = can && st === 'In use' ? <Btn v="secondary" block={mobile} onClick={() => { p.send(key, stampOn(), { stop: true }); p.toast('Sent to Adebayo Okafor. The rule stays until the stop is approved.') }}>Stop this rule</Btn>
    : can && st === 'Not approved' ? <Btn block={mobile} onClick={() => p.send(key, stampOn(), {})}>Resend</Btn> : undefined
  return (
    <Page title={r.name} back="/payroll/structures/rules" backLabel="Salary rules" width="form" bar={mobile ? btn : undefined}>
      <div><Badge tone={RULE_TONE[st]}>{st}</Badge></div>
      {st === 'Waiting for the MD' && <Alert tone="info" title="Sent to Adebayo Okafor (Managing Director)"><span className="num">{p.sent(key)?.at}. Nobody’s pay changes until the rule is approved.</span></Alert>}
      {st === 'Stop waiting for the MD' && <Alert tone="info" title="Stopping it is with Adebayo Okafor (Managing Director)">The rule stays in use until the stop is approved.</Alert>}
      {d?.status === 'rejected' && <Alert tone="error" title={p.sent(key)?.data?.stop ? 'Adebayo Okafor (Managing Director) kept the rule' : 'Adebayo Okafor (Managing Director) did not approve it'}><span className="num">“{d.text}” · {d.at}</span></Alert>}
      {st === 'In use' && d?.status === 'approved' && <Alert tone="success" title="Approved">New payslips use this rule from {r.from}.</Alert>}
      {st === 'Stopped' && <Alert tone="info" title="Stopped">New payslips no longer use this rule. Payslips already paid stay the same.</Alert>}
      <Details variant="stacked-boxed" rows={ruleRows(r).map(([k, v]) => [k, <span className="num">{v}</span>])} />
      {!mobile && btn && <div>{btn}</div>}
    </Page>
  )
}

/** What a one-off payment is, for the person who sent it and the people who approve it. */
export function OnceRows({ o, review }: { o: Once; review?: string }) {
  return (
    <>
      <Details variant="stacked-boxed" rows={([['Staff', `${o.name} · ${o.staffId} · ${o.dept}`], ['Payment type', ONCE_KIND[o.type]], ['Pay on', o.date], ['Reason', o.why], ...(review ? [['Finance review', review]] : [])] as [string, string][]).map(([k, v]) => [k, <span className="num">{v}</span>])} />
      <section className="stack gsm">
        <h2 className="label c2">Into the salary account on file</h2>
        <Details variant="stacked-boxed" rows={[['Amount', <span className="num">{naira(o.amount)}</span>], ['PAYE (income tax)', <span className="num">−{naira(onceTax(o.amount))}</span>], [<b>Net payment</b>, <b className="num">{naira(o.amount - onceTax(o.amount))}</b>]]} />
      </section>
    </>
  )
}

/* ================= Chidi and the MD decide: salary rules, single payslips, reversals ================= */
export function LiveApproval({ who, step }: { who: Who; step?: 'no' | 'done' }) {
  const { key = '' } = useParams()
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const root = who === 'md' ? '/md/approvals' : '/payroll/approvals'
  const at = `${root}/live/${key}`
  const i = liveInfo(p.f, key)
  const d = p.dec(key, who)
  if (!i || !(who === 'md' ? true : p.chidi)) return <Navigate to={root} replace />
  if (step === 'done') {
    if (!d) return <Navigate to={root} replace />
    const ok = d.status === 'approved'
    const next = ok && who === 'chidi' && approversOf(p.f, key).includes('md')
    return <ResultPage title={ok ? 'Approved' : 'Not approved'} tone={ok ? 'success' : 'error'} head={ok ? 'Approved' : 'Not approved'} back={root} backLabel="Approvals" button="Back to approvals"
      text={!ok ? 'Nothing changes. Ibrahim Musa has your reason.' : next ? 'Adebayo Okafor (Managing Director) gives the second approval next.' : key.startsWith('rule-') ? 'Ibrahim Musa has been notified. New payslips follow it.' : key.startsWith('slipback-') ? 'The payslip is reversed and the journal is posted. The employee has been notified.' : key.startsWith('once-') ? 'It is paid with its own payslip. Ibrahim Musa has been notified.' : 'The payslip is sent and the journal is posted. Ibrahim Musa has been notified.'}
      rows={[['Description', i.what], ['Amount', i.amount], ...(d.text ? [[ok ? 'Your minute' : 'Your reason', d.text] as [ReactNode, ReactNode]] : []), ['Decided', d.at]]} />
  }
  if (d) return <Navigate to={`${at}/done`} replace />
  if (p.state(key) !== who) return <Navigate to={root} replace />
  if (step === 'no') return <DecisionPage title="Reject" back={at} backLabel={i.what} label="Reason for rejection" required value="" button={who === 'md' ? 'Reject' : 'Reject'} danger
    text="Ibrahim Musa sees your reason. Nothing changes for staff." onDone={(t) => { p.decide(key, who, 'rejected', t); nav(`${at}/done`, { replace: true }) }} />
  const id = key.slice(key.indexOf('-') + 1)
  const rule = key.startsWith('rule-') ? rulesOf(p.f).find((x) => x.id === id) : undefined
  const once = onceOf(p.f, key)
  const slip = rule || once ? undefined : slipsOf(p.f).find((x) => x.id === id)
  const stop = !!p.sent(key)?.data?.stop
  const why = String(p.sent(key)?.data?.why ?? '')
  const first = who === 'md' ? p.dec(key, 'chidi') : undefined
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(`${at}/no`)}>{who === 'md' ? 'Reject' : 'Reject'}</Btn><Btn block={mobile} icon={who === 'md' ? <SignatureIcon /> : undefined} onClick={() => { p.decide(key, who, 'approved'); nav(`${at}/done`, { replace: true }) }}>{who === 'md' ? 'Approve and sign' : 'Approve'}</Btn></>
  return (
    <Page title={i.what} back={root} backLabel="Approvals" width={slip ? undefined : 'form'} sub={<span className="num">From Ibrahim Musa (payroll) · {p.sent(key)?.at}</span>} bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      {rule && <>
        {stop && <Alert tone="info">Approving this stops the rule from the next pay run. Payslips already paid stay the same.</Alert>}
        <Details variant="stacked-boxed" rows={ruleRows(rule).map(([k, v]) => [k, <span className="num">{v}</span>])} />
        <p className="small c2 num">{(() => { const n = contractsOf(p.f).filter((c) => c.status === 'Running' && inGroup(rule, c)).length; return `${n} ${n === 1 ? 'person' : 'people'} in the contracts list ${n === 1 ? 'is' : 'are'} in this group.` })()}</p>
      </>}
      {once && <OnceRows o={once} review={first && `Chidi Nwosu · ${first.at}`} />}
      {slip && <TwoCol main={<SlipLines calc={slip.calc} />} aside={<>
        <Details variant="stacked-boxed" rows={([['Staff', `${contractOf(p.f, slip.who)?.name} · ${contractOf(p.f, slip.who)?.staffId}`], ['Payslip', `${slipRef(slip.id)} · ${MONTHS[slip.month].label}`], ['Pay on', slip.payOn], [key.startsWith('slipback-') ? 'Reason for reversal' : 'Reason for paying outside the pay run', why || slip.why], ...(first ? [['Finance review', `Chidi Nwosu · ${first.at}`]] : [])] as [string, string][]).map(([k, v]) => [k, <span className="num">{v}</span>])} />
        <SlipJournal s={slip} back={key.startsWith('slipback-')} />
      </>} />}
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
