// Payroll and finance · page 6 (Figma "Role · Payroll and finance · 6"): salary structures and the Grade 5 change
// (F2 · 01–14, the MD's M8 · 02–06), reports (F13 · 02–06), memos with a pay effect (F13 · 08–10), payroll settings
// (F13 · 14) and Chidi's decision on Ibrahim's own leave (F13 · 22–28).
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { SignatureIcon, ChartBarIcon, MegaphoneIcon, FileTextIcon, ArrowsLeftRightIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, Row, Select, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { DECIDE_TEXT, usePay } from './state'
import { DecisionPage, PayTable, ResultPage, Section, Two, TwoCol } from './parts'
import { download } from '../../docs'

/* ================= Salary structures (F2 · 01, 11) ================= */
const GRADES = [
  ['Grade 1', 'Trainees and interns', '2', '₦80,000 – ₦90,000', '10', '01/01/2026'],
  ['Grade 2', 'Office assistants, messengers', '3', '₦95,000 – ₦115,000', '14', '01/01/2026'],
  ['Grade 3', 'Support staff', '4', '₦120,000 – ₦150,000', '31', '01/01/2026'],
  ['Grade 4', 'Officers', '4', '₦200,000 – ₦280,000', '46', '01/01/2026'],
  ['Grade 5', 'Senior officers', '4', '₦295,000 – ₦340,000', '38', '01/01/2026'],
  ['Grade 6', 'Supervisors', '4', '₦380,000 – ₦450,000', '27', '01/01/2026'],
  ['Grade 7', 'Senior sales officers, unit supervisors', '3', '₦480,000 – ₦540,000', '18', '01/01/2026'],
  ['Grade 8', 'Unit managers', '3', '₦580,000 – ₦680,000', '12', '01/01/2026'],
  ['Grade 9', 'Heads of department', '3', '₦760,000 – ₦780,000', '9', '01/01/2026'],
  ['Grade 10', 'Not in use', '—', 'Set when first used', '0', '—'],
  ['Grade 11', 'Not in use', '—', 'Set when first used', '0', '—'],
  ['Grade 12', 'Management', '2', 'Set per person', '2', '01/01/2026'],
]
export function PayStructures() {
  const p = usePay()
  const mobile = useIsMobile()
  const loading = useLoading()
  const st = p.state('grade')
  const d = p.dec('grade', 'md')
  const mine = p.get<NewGrade[]>('grades') ?? []
  const can = !p.chidi && !p.md
  const g5 = st === 'approved' ? ['Changes 01/04/2027 · approved', 'success'] : st === 'md' ? ['Change with the MD', 'info'] : st === 'rejected' ? ['Change not approved', 'error'] : p.get('grade5:draft') ? ['Draft change from 01/04/2027', 'warning'] : null
  const actions = can ? <div className={mobile ? 'stack gsm' : 'row gsm'}><Btn v="secondary" block={mobile} to="/payroll/structures/rules">Salary rules</Btn><Btn v="secondary" block={mobile} to="/payroll/structures/tax">Tax rules</Btn><Btn block={mobile} to="/payroll/structures/new">Add a grade</Btn></div> : <div className="row gsm"><Btn v="secondary" block={mobile} to="/payroll/structures/rules">Salary rules</Btn><Btn v="secondary" block={mobile} to="/payroll/structures/tax">Tax rules</Btn></div>
  return (
    <Page title="Salary structures" tab section="Payroll" sub="Pay for each grade and step. Changes start on a date you choose and need the Managing Director’s (MD’s) second approval." actions={!mobile ? actions : undefined}>
      {mobile && actions}
      {st === 'rejected' && d && <Alert tone="error" title="Adebayo Okafor (Managing Director) did not approve the Grade 5 change"><span className="num">“{d.text}” · {d.at}</span><br />The draft is kept. Resubmit it after the budget is signed.</Alert>}
      {st === 'approved' && <Alert tone="success" title="Grade 5 change approved">Grade 5 pays 8% more from 01/04/2027 (registry number MCG/FIN/2026/482). Staff see their new pay on their April 2027 payslip.</Alert>}
      <Alert tone="info">PAYE uses the Nigeria Tax Act 2025 rules from 01/01/2026. Earlier months keep the old rules, so correcting a 2025 payslip still uses the Personal Income Tax Act (PITA).</Alert>
      {loading ? <Skeleton kind="table" lines={6} /> : (
        <PayTable cols={[{ label: 'Grade', w: '24%' }, { label: 'Steps', right: true, w: '8%' }, { label: 'Monthly gross', right: true }, { label: 'Staff', right: true, w: '8%' }, { label: 'In use since', w: '26%' }]}
          rows={[...mine.map((g) => [g.name, 'New grade', g.steps, `From ${ngn(g.gross).replace('.00', '')}`, '0', 'Waiting for the MD']), ...GRADES].map((r) => {
            const extra = r[0] === 'Grade 5' && g5 ? <Badge tone={g5[1]}>{g5[0]}</Badge> : r[5] === 'Waiting for the MD' ? <Badge tone="info">Waiting for the MD</Badge> : undefined
            return {
              key: r[0], to: r[0] === 'Grade 5' && can ? '/payroll/structures/grade5' : undefined, title: r[0], sub: `${r[1]} · ${r[3]} · ${r[4]} staff`, end: extra,
              cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], extra ?? r[5]],
            }
          })} />
      )}
    </Page>
  )
}

/* ================= Change Grade 5 (F2 · 02, 08, 04) ================= */
const G5 = [['Step 1', '₦159,300.00', '₦318,600.00', '₦295,000.00'], ['Step 2', '₦167,400.00', '₦334,800.00', '₦310,000.00'], ['Step 3', '₦175,500.00', '₦351,000.00', '₦325,000.00'], ['Step 4', '₦183,600.00', '₦367,200.00', '₦340,000.00']]
const G5_COST: [string, string][] = [['Staff on Grade 5', '38'], ['Monthly pay now', '₦11,780,000.00'], ['Monthly pay after', '₦12,722,400.00'], ['Employer pension (10%)', '+₦70,680.00 a month'], ['Difference', '+₦942,400.00 a month']]
export function Grade5() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const d = p.get('grade5:draft') as { from?: string; base?: string } | undefined
  const [from, setFrom] = useState(d?.from ?? '01/04/2027')
  const [base, setBase] = useState(d?.base ?? 'bht')
  const st = p.state('grade')
  if (p.chidi || p.md) return <Navigate to="/payroll/structures" replace />
  if (st === 'md') return <Navigate to="/payroll/structures/grade5/sent" replace />
  if (st === 'approved') return <Navigate to="/payroll/structures" replace />
  const send = () => { p.send('grade', '28/12/2026, 11:30', { from }); nav('/payroll/structures/grade5/sent', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => { p.put('grade5:draft', { from, base }); p.toast('Draft saved. Nothing changes until it is approved.') }}>Save draft</Btn><Btn block={mobile} onClick={send}>{st === 'rejected' ? 'Resend' : 'Send for second approval'}</Btn></>
  return (
    <Page title="Grade 5 · Senior officers" back="/payroll/structures" backLabel="Salary structures" sub={`Draft · new version from ${from} · the current version stays until then`} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <TwoCol main={
        <>
          <PayTable cols={[{ label: 'Step', w: '20%' }, { label: 'Basic', right: true }, { label: 'Monthly gross', right: true }]}
            rows={G5.map((r) => ({ key: r[0], title: r[0], sub: `Basic ${r[1]} · gross ${r[2]} (was ${r[3]})`, cells: [r[0], r[1], <span>{r[2]} <span className="small c2">(was {r[3]})</span></span>] }))} />
          <div className="form-grid">
            <DateField label="Effective from" required value={from} onChange={setFrom} help="A past date would pay arrears in the next run" />
            <Select label="Pension is calculated on" required value={base} onChange={setBase} options={[{ value: 'bht', label: 'Basic + housing + transport' }, { value: 'b', label: 'Basic only' }]} />
          </div>
        </>
      } aside={
        <>
          <Section title="What it costs"><Details variant="stacked-boxed" rows={G5_COST.map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
          <p className="small c2">No 13th month at McGeorge: leave allowance is paid with each person’s annual leave. Staff are notified of their new pay with their April 2027 payslip.</p>
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>
      } />
    </Page>
  )
}
export function Grade5Sent() {
  const p = usePay()
  if (p.state('grade') !== 'md') return <Navigate to="/payroll/structures" replace />
  return <ResultPage title="Grade change sent" tone="info" head="Sent to Adebayo Okafor for second approval" text={`${p.sent('grade')?.at}. Nothing changes until he signs.`}
    rows={[['Change', 'Grade 5 · 8% on every part of pay'], ['From', String(p.sent('grade')?.data?.from ?? '01/04/2027')], ['Cost', '+₦942,400.00 a month']]} back="/payroll/structures" backLabel="Salary structures" button="Back to salary structures" />
}

/* ================= The MD decides (M8 · 02, 04, 06) ================= */
export function MdGrade() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  if (p.dec('grade', 'md')) return <Navigate to="/md/approvals/md-grade/done" replace />
  if (p.state('grade') !== 'md') return <Navigate to="/md/approvals" replace />
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav('/md/approvals/md-grade/reject')}>Reject</Btn><Btn block={mobile} icon={<SignatureIcon />} onClick={() => { p.decide('grade', 'md', 'approved'); nav('/md/approvals/md-grade/done', { replace: true }) }}>Approve and sign</Btn></>
  return (
    <Page title="Grade change · Grade 5" back="/md/approvals" backLabel="Approvals" width="form" sub="Second approval" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['From', <span className="num">Ibrahim Musa (payroll) · {p.sent('grade')?.at}</span>], ['Change', `Grade 5 · Senior officers · 8% on every part of pay from ${String(p.sent('grade')?.data?.from ?? '01/04/2027')}`]]} />
      <Section title="What it costs"><Details variant="stacked-boxed" rows={[G5_COST[0], G5_COST[2], G5_COST[4]].map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function MdGradeReject() {
  const p = usePay()
  const nav = useNavigate()
  return <DecisionPage title="Reject the grade change" back="/md/approvals/md-grade" backLabel="Grade change · Grade 5" label="Reason for rejection" required
    text="Ibrahim Musa sees your reason. Grade 5 pay stays the same." value={DECIDE_TEXT.grade.md![1]} button="Reject" danger
    onDone={(t) => { p.decide('grade', 'md', 'rejected', t); nav('/md/approvals/md-grade/done', { replace: true }) }} />
}
export function MdGradeDone() {
  const p = usePay()
  const d = p.dec('grade', 'md')
  if (!d) return <Navigate to="/md/approvals" replace />
  if (d.status === 'approved') return <ResultPage title="Approved" head="Grade change approved" text="Grade 5 pays 8% more from 01/04/2027. Ibrahim Musa and HR have been notified."
    rows={[['Registry number', 'MCG/FIN/2026/482'], ['Signed', d.at]]} back="/md/approvals" backLabel="Approvals" button="Back to approvals" />
  return <ResultPage title="Not approved" tone="error" head="Grade change not approved" text="Grade 5 pay stays the same. Ibrahim Musa has your reason."
    rows={[['Your reason', d.text ?? ''], ['Decided', d.at]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
}

/* ================= Add a grade (F2 · 03) and tax rules (F2 · 14) ================= */
const num = (v: string) => Number(v.replace(/[₦,\s]/g, '')) || 0
const ngn = (n: number) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
interface NewGrade { name: string; steps: string; gross: number }
export function AddGrade() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [name, setName] = useState('')
  const [steps, setSteps] = useState('')
  const [basic, setBasic] = useState('')
  const [housing, setHousing] = useState('')
  const [transport, setTransport] = useState('')
  const [other, setOther] = useState('')
  const [tried, setTried] = useState(false)
  if (p.chidi || p.md) return <Navigate to="/payroll/structures" replace />
  const b = num(basic), h = num(housing), t = num(transport), o = num(other)
  const mine = p.get<NewGrade[]>('grades') ?? []
  const nameErr = !name.trim() ? 'Enter a name.' : [...GRADES.map((g) => g[0]), ...mine.map((g) => g.name)].some((x) => x.toLowerCase() === name.trim().toLowerCase()) ? 'This grade already exists. Enter another name.' : ''
  const go = () => { setTried(true); if (nameErr || !steps || !b || !h || !t) return; p.put('grades', [...mine, { name: name.trim(), steps, gross: b + h + t + o } satisfies NewGrade]); p.toast(`${name.trim()} sent to Adebayo Okafor for second approval.`); nav('/payroll/structures', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/structures">Cancel</Btn><Btn block={mobile} onClick={go}>Send for second approval</Btn></>
  const req = (v: number) => (tried && !v ? 'Enter an amount.' : undefined)
  return (
    <Page title="Add a grade" back="/payroll/structures" backLabel="Salary structures" sub="Set the pay for each step. No one can be put on it until the Managing Director approves." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <TwoCol main={
        <div className="card stack gmd">
          <div className="form-grid">
            <Field label="Grade name" required value={name} onChange={setName} error={tried && nameErr ? nameErr : undefined} />
            <Select label="Number of steps" required value={steps} onChange={setSteps} options={['1', '2', '3', '4', '5'].map((x) => ({ value: x, label: x }))} error={tried && !steps ? 'Select the number of steps.' : undefined} />
            <Field label="Step 1 · basic" required prefix="₦" inputMode="decimal" value={basic} onChange={setBasic} error={req(b)} />
            <Field label="Step 1 · housing" required prefix="₦" inputMode="decimal" value={housing} onChange={setHousing} error={req(h)} />
            <Field label="Step 1 · transport" required prefix="₦" inputMode="decimal" value={transport} onChange={setTransport} error={req(t)} />
            <Field label="Step 1 · other allowances" optional prefix="₦" inputMode="decimal" value={other} onChange={setOther} />
          </div>
        </div>
      } aside={
        <>
          <Section title="Step 1 total"><Details variant="stacked-boxed" rows={[['Monthly gross', ngn(b + h + t + o)], ['Pension base', ngn(b + h + t)], ['NHF base', ngn(b)], ['Leave allowance', `${ngn(b * 1.2)} with annual leave`]].map(([k, v]) => [k, <span className="num">{v}</span>])} /></Section>
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>
      } />
    </Page>
  )
}

export function TaxRules() {
  return (
    <Page title="Tax rules" back="/payroll/structures" backLabel="Salary structures" sub={<span className="row gsm"><Badge>Read-only</Badge><span>Kept up to date by WorkMerate</span></span>}>
      <p className="body">Tax tables and statutory rates are kept by WorkMerate for every client, each with the date it starts. You can view them, not change them.</p>
      <TwoCol main={
        <Section title="PAYE bands · Nigeria Tax Act 2025 · from 01/01/2026">
          <PayTable cols={[{ label: 'Taxable income a year' }, { label: 'Rate', right: true }]}
            rows={[['First ₦800,000 a year', '0%'], ['Next ₦2,200,000', '15%'], ['Next ₦9,000,000', '18%'], ['Next ₦13,000,000', '21%'], ['Next ₦25,000,000', '23%'], ['Above ₦50,000,000', '25%']].map((r) => ({ key: r[0], title: r[0], end: <span className="label num">{r[1]}</span>, cells: [r[0], r[1]] }))} />
        </Section>
      } aside={<Details variant="stacked-boxed" rows={[
        ['Reliefs', 'Pension, NHF, health insurance, life insurance premiums (own life or spouse’s), interest on a loan for the home you own and live in, rent relief (20% of rent, up to ₦500,000)'],
        ['Rates', 'Pension 8% + 10% · NHF 2.5% of basic (by choice) · NSITF 1% · ITF 1% a year'],
        ['Earlier version', 'Personal Income Tax Act (PITA) · up to 31/12/2025'],
      ]} />} />
    </Page>
  )
}

/* ================= Reports (F13 · 02, 04, 06) ================= */
export function PayReports() {
  const p = usePay()
  const R = [
    ['Payroll register', 'Every employee’s pay, month by month'],
    ['Payroll cost by department and pay item', 'Gross, employer costs, by cost centre'],
    ['Variance month on month', 'What changed and why'],
    ['Statutory liabilities and their age', 'Amounts owed to each authority, by age'],
    ['Loan and advance ageing', 'Balances by age of loan'],
    ['Cooperative trial balance', 'Deductions against what was paid to the society'],
  ]
  return (
    <Page title="Reports" tab section="Company" sub="Every report filters by branch, department and dates, and downloads as Excel or PDF.">
      <div className="list card flush">
        {R.map(([t, s]) => <Row key={t} leadPlain lead={<ChartBarIcon />} title={t} sub={s} to={t.startsWith('Payroll cost') ? '/payroll/reports/cost' : undefined} onClick={t.startsWith('Payroll cost') ? undefined : () => download('report', t)} />)}
      </div>
    </Page>
  )
}
const COST = [['Sales · Lagos', 'sales', '62', '₦21,604,000.00', '₦1,620,300.00'], ['Sales · Kano', 'sales', '31', '₦9,822,000.00', '₦736,650.00'], ['Operations · Kano', 'operations', '57', '₦19,884,000.00', '₦1,491,300.00'], ['Other departments', 'other', '57', '₦22,750,224.07', '₦1,312,352.27']]
export function CostReport() {
  const p = usePay()
  const mobile = useIsMobile()
  const [dept, setDept] = useState('all')
  const [month, setMonth] = useState('dec')
  const rows = COST.filter((r) => dept === 'all' || r[1] === dept || (r[1] === 'other' && (dept === 'hr' || dept === 'finance')))
  const dl = <div className="row gsm"><Btn v="secondary" block={mobile} onClick={() => download('cost-pdf', `${dept},${month}`)}>Download PDF</Btn><Btn v="secondary" block={mobile} onClick={() => download('cost-xlsx', `${dept},${month}`)}>Download Excel</Btn></div>
  return (
    <Page title={`Payroll cost · ${month === 'dec' ? 'December' : 'November'} 2026`} back="/payroll/reports" backLabel="Reports" sub="By department · employer pension (10%) shown; NSITF and ITF are in the journal">
      <div className="form-grid">
        <Select label="Department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, { value: 'sales', label: 'Sales' }, { value: 'operations', label: 'Operations' }, { value: 'hr', label: 'HR' }, { value: 'finance', label: 'Finance' }]} />
        <Select label="Month" value={month} onChange={setMonth} options={[{ value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]} />
      </div>
      {(dept === 'hr' || dept === 'finance') && <p className="small c2">HR and Finance are counted under “Other departments” in this report.</p>}
      <PayTable cols={[{ label: 'Department', w: '34%' }, { label: 'Staff', right: true }, { label: 'Gross pay', right: true }, { label: 'Employer pension', right: true }]}
        rows={[...rows.map((r) => ({ key: r[0], title: r[0], sub: `${r[2]} staff · ${r[3]} · pension ${r[4]}`, cells: [r[0], r[2], r[3], r[4]] })),
          ...(dept === 'all' ? [{ key: 'total', title: 'Total', sub: '207 staff · ₦74,060,224.07 · pension ₦5,160,602.27', cells: [<b>Total</b>, <b>207</b>, <b>₦74,060,224.07</b>, <b>₦5,160,602.27</b>] }] : [])]} />
      {dl}
    </Page>
  )
}

/* ================= Memos (F13 · 08, 10) ================= */
export function PayMemos() {
  const p = usePay()
  const applied = !!p.get('memo:kunle')
  return (
    <Page title="Internal Memos" tab section="Home" sub="Memos and circulars sent to payroll. Pay effects from HR arrive here and in the next pre-run checks.">
      <div className="list card flush">
        <Row leadPlain lead={<FileTextIcon />} title="Pay effect · Kunle Adebisi’s suspension" sub={<span className="num">MCG/HR/2026/0152 · from Funke Adeyemi · 11/12/2026 · 5 days unpaid, 14/12 – 18/12</span>} end={<Badge tone={applied ? 'success' : 'warning'}>{applied ? 'Applied' : 'To apply'}</Badge>} to="/payroll/memos/kunle" />
        <Row leadPlain lead={<MegaphoneIcon />} title="Circular · Office closed 25/12 – 01/01" sub="From Funke Adeyemi · confirm you have read it by 18/12" end={<Badge tone="success">Confirmed</Badge>} chevron={false} />
        <Row leadPlain lead={<ArrowsLeftRightIcon />} title="Transfer · Fatima Bako to Lagos HQ from 01/02/2027" sub={<span className="num">MCG/HR/2026/0176 · relocation allowance ₦150,000.00 with January pay</span>} chevron={false} />
      </div>
    </Page>
  )
}
export function MemoKunle() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const applied = !!p.get('memo:kunle')
  const btn = <Btn block={mobile} disabled={applied} onClick={() => { p.put('memo:kunle', true); p.toast('Marked as applied. It stays in the December pre-run checks.'); nav('/payroll/memos') }}>{applied ? 'Applied' : 'Mark as applied'}</Btn>
  return (
    <Page title="Pay effect · Kunle Adebisi" back="/payroll/memos" backLabel="Memos" width="form" sub={<span className="num">MCG/HR/2026/0152</span>} bar={mobile ? btn : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['From', <span className="num">Funke Adeyemi (HR manager) · 11/12/2026, 09:40</span>],
        ['Copied', 'Ngozi Eze (head of department)'],
        ['Outcome', <span className="num">Suspension without pay, 14/12 – 18/12/2026 (5 of 22 working days) · letter MCG/HR/2026/0152</span>],
        ['Pay effect', <span className="num">−₦63,636.36 in December pay; pension on the 17 days paid</span>],
        ['Appeal', <span className="num">The Managing Director decides Kunle’s appeal on 14/12/2026; if upheld, HR notifies payroll before the run</span>],
      ]} />
      <Alert tone="info">Already in the December pre-run checks under “Pay effect from a disciplinary outcome”.</Alert>
      {!mobile && <div>{btn}</div>}
    </Page>
  )
}

/* ================= Payroll settings (F13 · 14) ================= */
export function PaySettings() {
  return (
    <Page title="Payroll settings" back="/payroll/me" backLabel="Me" width="form" sub="How pay runs work at McGeorge Consulting Ltd">
      <Details variant="stacked-boxed" rows={[
        ['Pay day', <span className="num">25th of the month, or the working day before · December: 24/12</span>],
        ['Cut-off for changes', '15th · later changes go to next month'],
        ['Timesheet period', '21st to 20th'],
        ['Finance review before second approval', 'On · Chidi Nwosu (finance controller)'],
        ['Second approval', <span className="num">Adebayo Okafor (Managing Director) · one-off payments over ₦250,000.00 too</span>],
        ['Reminders for statutory payments', '5 days and 2 days before, and on the day; overdue goes to Chidi and the MD'],
      ]} />
      <Alert tone="info">Only the Managing Director (MD) or a super admin can change these. Contact Adebayo Okafor.</Alert>
    </Page>
  )
}

/* ================= Chidi decides Ibrahim's leave (F13 · 22, 24, 28) ================= */
export function LeaveReview() {
  const { id = '' } = useParams()
  const { s, updateRequest } = useApp()
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const r = s.requests.find((x) => x.id === id && x.persona === 'ibrahim')
  const [minute, setMinute] = useState('Have a pleasant leave. Ifeoma covers the bank confirmations.')
  if (!p.chidi || !r) return <Navigate to="/payroll/approvals" replace />
  if (r.status !== 'waiting') return <Navigate to={`/payroll/approvals/leave/${id}/done`} replace />
  const d = r.data ?? {}
  const approve = () => { updateRequest(r.id, { status: 'approved', data: { ...d, autoDecide: undefined, decideAt: undefined, minute: minute.trim() || undefined, decidedAt: '21/12/2026, 17:45' } }); nav(`/payroll/approvals/leave/${id}/done`, { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(`/payroll/approvals/leave/${id}/no`)}>Reject</Btn><Btn block={mobile} onClick={approve}>Approve</Btn></>
  return (
    <Page title="Leave · Ibrahim Musa" back="/payroll/approvals" backLabel="Approvals" width="form" sub="He reports to you" bar={mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['Ibrahim Musa', <span className="num">Payroll officer · sent {String(d.sentAt ?? '18/12/2026, 09:15')}</span>],
        ['Leave', <span className="num">Annual · {String(d.from)} – {String(d.to)} · {String(d.days)} working days</span>],
        ['Balance', <span className="num">9 → {9 - Number(d.days)} days</span>],
        ['Covering', `${String(d.cover)} (accountant)`],
        ['Others on leave', 'No one else in Finance'],
      ]} />
      <Field label="Minute" optional multiline value={minute} onChange={setMinute} maxLength={500} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function LeaveNo() {
  const { id = '' } = useParams()
  const { s, updateRequest } = useApp()
  const nav = useNavigate()
  const r = s.requests.find((x) => x.id === id && x.persona === 'ibrahim')
  if (!r) return <Navigate to="/payroll/approvals" replace />
  return <DecisionPage title="Reject the leave" back={`/payroll/approvals/leave/${id}`} backLabel="Leave · Ibrahim Musa" label="Reason for rejection" required
    text="Ibrahim Musa sees your reason. His balance does not change." value={r.rejectReason ?? ''} button="Reject" danger
    onDone={(t) => { updateRequest(r.id, { status: 'rejected', rejectReason: t, data: { ...r.data, autoDecide: undefined, decideAt: undefined, decidedAt: '21/12/2026, 17:45' } }); nav(`/payroll/approvals/leave/${id}/done`, { replace: true }) }} />
}
export function LeaveDone() {
  const { id = '' } = useParams()
  const { s } = useApp()
  const r = s.requests.find((x) => x.id === id && x.persona === 'ibrahim')
  if (!r || r.status === 'waiting') return <Navigate to="/payroll/approvals" replace />
  const d = r.data ?? {}
  if (r.status === 'approved') return <ResultPage title="Leave approved" head="Leave approved" text="Ibrahim Musa has been notified. HR records it."
    rows={[['Leave', `${String(d.from).slice(0, 5)} – ${String(d.to)} · ${String(d.days)} working days`], ['Your minute', String(d.minute ?? 'No minute')], ['Approved', String(d.decidedAt ?? '21/12/2026, 17:45')]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
  return <ResultPage title="Not approved" tone="error" head="Leave not approved" text="Ibrahim Musa has your reason."
    rows={[['Your reason', r.rejectReason ?? ''], ['Decided', String(d.decidedAt ?? '21/12/2026, 17:45')]]} back="/payroll/approvals" backLabel="Approvals" button="Back to approvals" />
}
