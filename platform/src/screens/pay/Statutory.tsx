// Payroll and finance · page 4 (Figma "Role · Payroll and finance · 4"): the remittance register (F5 · 01, 07),
// schedules, the deadline calendar (F5 · 09), NHF for November from schedule to confirmed (F5 · 10–25, 03, 04),
// pension through PCRS (F5 · 31), PAYE for Kano (F5 · 02), overdue (F5 · 34), withholding tax (F5 · 36) and the
// annual Form H1 returns (F6 · 01–07).
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { BankIcon, CalendarBlankIcon, PercentIcon, WarningIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Kpi, Row, Select, Skeleton, Tabs, Upload, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { usePay } from './state'
import { Issue, PayTable, ResultPage, Section, Stepper, Two, TwoCol, type Step } from './parts'
import { usePayLists } from './usePayLists'
import { review } from '../../docs'

type Paid = { amount: string; date: string; ref: string }

function StatTabs({ value }: { value: string }) {
  const [, setParams] = useSearchParams()
  return <Tabs value={value} onChange={(v) => setParams(v === 'register' ? {} : { tab: v }, { replace: true })} tabs={[
    { value: 'register', label: 'Register' }, { value: 'schedules', label: 'Schedules' }, { value: 'calendar', label: 'Calendar' }, { value: 'returns', label: 'Annual returns' },
  ]} />
}

/** Where NHF for November is (shared by the register, the stepper and the schedule). */
function useNhf() {
  const p = usePay()
  const st = p.state('nhf')
  const paid = p.get<Paid>('nhf:paid')
  return { p, st, paid, d: p.dec('nhf', 'chidi') }
}
function nhfSteps(st: string, paid?: Paid): Step[] {
  return [
    { label: 'Prepared', sub: 'Ibrahim · 26/11', state: 'done' },
    { label: 'Approve payment', sub: 'Chidi Nwosu', state: st === 'approved' ? 'done' : st === 'chidi' ? 'now' : st === 'rejected' ? 'bad' : 'todo' },
    { label: 'Pay and add receipt', sub: paid ? `Paid ${paid.date.slice(0, 5)}` : 'By 24/12', state: paid ? 'done' : st === 'approved' ? 'now' : 'todo' },
    { label: 'Confirmed', sub: 'Receipt matches', state: paid ? 'done' : 'todo' },
  ]
}

export function PayStatutory() {
  const [params] = useSearchParams()
  const tab = params.get('tab') ?? 'register'
  return (
    <Page title="Statutory" tab section="Company" sub="Every statutory payment for each month: due, overdue, paid or confirmed. Built from the approved pay run, so amounts match payslips.">
      <StatTabs value={tab} />
      {tab === 'schedules' ? <Schedules /> : tab === 'calendar' ? <Calendar /> : tab === 'returns' ? <Returns /> : <Register />}
    </Page>
  )
}

function Register() {
  const { st, paid } = useNhf()
  const loading = useLoading()
  const [month, setMonth] = useState('nov')
  const nhfStatus: [string, string, string] = paid ? ['Confirmed', 'success', `FMBN · ${paid.ref}`] : st === 'approved' ? ['Approved · to pay', 'success', 'Approved by Chidi Nwosu · pay by 24/12'] : st === 'chidi' ? ['Due', 'warning', 'With Chidi Nwosu for approval'] : st === 'rejected' ? ['Due', 'warning', 'Not approved · resubmit'] : ['Due', 'warning', 'Send it for approval']
  const rows = [
    ['PAYE (income tax) · Lagos', 'Lagos State IRS · November', '₦3,912,400.00', '10/12/2026', '05/12/2026', 'LIRS-PAYE-5520194377', 'Confirmed', 'success', undefined],
    ['PAYE · Kano', 'Kano State IRS · November', '₦2,148,750.00', '10/12/2026', '09/12/2026', 'KIRS/PAYE/1126/88210', 'Confirmed', 'success', '/payroll/statutory/paye-kano'],
    ['Pension · 6 PFAs', 'Through PenCom’s PCRS · November', '₦9,240,300.00', '04/12/2026', '02/12/2026', 'PCRS-MCG-112026-0417', 'Confirmed', 'success', '/payroll/statutory/pension'],
    ['National Housing Fund (NHF)', 'Federal Mortgage Bank · November', '₦640,500.00', '25/12/2026', paid ? paid.date : '—', nhfStatus[2], nhfStatus[0], nhfStatus[1], '/payroll/statutory/nhf'],
    ['NSITF (employee compensation)', 'NSITF · November', '₦684,500.00', '31/12/2026', '01/12/2026', 'NSITF/ECS/1126/30544', 'Confirmed', 'success', undefined],
    ['Withholding tax (WHT)', 'Contractors paid through payroll · November', '₦0.00', '10/12/2026', '—', 'No contractors this month', 'Nothing due', '', '/payroll/statutory/wht'],
  ] as const
  return (
    <>
      <div className="form-grid"><Select label="Month" value={month} onChange={setMonth} options={[
        { value: 'dec', label: 'December 2026', sub: 'After the December pay run is approved' },
        { value: 'nov', label: 'November 2026', sub: paid ? 'All 5 confirmed' : '4 confirmed · 1 due' },
        { value: 'oct', label: 'October 2026', sub: 'All confirmed' },
        { value: 'sep', label: 'September 2026', sub: 'All confirmed' },
      ]} /></div>
      {month === 'dec' ? <div className="card"><Empty icon={<CalendarBlankIcon />} title="Nothing yet for December">December’s remittances appear here after the December pay run is approved.</Empty></div>
        : month !== 'nov' ? <Alert tone="success" title={`${month === 'oct' ? 'October' : 'September'} 2026 · all confirmed`}>Every remittance for the month was paid on time and confirmed by the authority.</Alert> : <>
          <div className="kpi-grid">
            <Kpi label="Confirmed" value={<span className="num">{paid ? '5 of 5' : '4 of 5'}</span>} meta={paid ? 'All confirmed' : 'Due this month: NHF'} icon={<BankIcon />} />
            <Kpi label="Due" value={<span className="num">{paid ? 'None' : '₦640,500.00'}</span>} meta={paid ? 'November is complete' : 'NHF · 25/12/2026'} icon={<CalendarBlankIcon />} />
            <Kpi label="Overdue" value="None" meta="Reminders 5 days, 2 days and on the day" icon={<WarningIcon />} />
          </div>
          {loading ? <Skeleton kind="table" lines={6} /> : (
            <PayTable cols={[{ label: 'Authority', w: '30%' }, { label: 'Amount due', right: true }, { label: 'Due' }, { label: 'Paid · reference', w: '24%' }, { label: 'Status' }]}
              rows={rows.map((r) => {
                const pill = <Badge tone={r[7]}>{r[6]}</Badge>
                return { key: r[0], to: r[8], title: r[0], sub: `${r[2]} · due ${r[3]}`, end: pill, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], <Two a={r[4]} b={r[5]} />, pill] }
              })} />
          )}
          <p className="small c2">ITF is annual: ₦7,890,000.00 for 2026 was paid on 28/03/2026 (confirmed). It is under Annual returns.</p>
        </>}
    </>
  )
}

function Schedules() {
  const { st, paid } = useNhf()
  return (
    <div className="list card flush">
      <Row title="PAYE (income tax) · Kano State IRS" sub="November 2026 · 57 staff · ₦2,148,750.00" end={<Badge tone="success">Confirmed</Badge>} to="/payroll/statutory/paye-kano" />
      <Row title="PAYE · Lagos State IRS" sub="November 2026 · 148 staff · ₦3,912,400.00" end={<Badge tone="success">Confirmed</Badge>} chevron={false} />
      <Row title="Pension · PenCom schedule (PCRS)" sub="November 2026 · 205 staff · ₦9,240,300.00" end={<Badge tone="success">Confirmed</Badge>} to="/payroll/statutory/pension" />
      <Row title="National Housing Fund (NHF) · e-collection" sub="November 2026 · 198 staff · ₦640,500.00" end={<Badge tone={paid ? 'success' : 'warning'}>{paid ? 'Confirmed' : st === 'chidi' ? 'With Chidi Nwosu' : 'Due'}</Badge>} to="/payroll/statutory/nhf" />
      <Row title="Withholding tax (WHT)" sub="November 2026 · no contractors" end={<Badge>Nothing due</Badge>} to="/payroll/statutory/wht" />
    </div>
  )
}

function Calendar() {
  const { st, paid } = useNhf()
  return (
    <>
      <Alert tone="info">Reminders go to you 5 days and 2 days before, and on the day. If a payment is overdue, Chidi Nwosu and the Managing Director (MD) are notified.</Alert>
      <Section title="December 2026">
        <div className="list card flush">
          <Row leadPlain lead={<BankIcon />} title={<span className="num">NHF for November · ₦640,500.00</span>} sub={<span className="num">Friday 25/12/2026 (moved to Thursday 24/12: public holiday){st === 'chidi' ? ' · with Chidi for approval' : ''}</span>} end={paid ? <Badge tone="success">Confirmed</Badge> : <Badge tone="info">4 days</Badge>} to="/payroll/statutory/nhf" />
          <Row leadPlain lead={<BankIcon />} title="NSITF for November · paid" sub={<span className="num">31/12/2026 · paid 01/12</span>} end={<Badge tone="success">Confirmed</Badge>} chevron={false} />
        </div>
      </Section>
      <Section title="January 2027">
        <div className="list card flush">
          {[['Pension for December', '06/01/2027 · 7 working days after pay day'], ['PAYE for December · Lagos and Kano', '10/01/2027'], ['NHF for December', '25/01/2027'], ['NSITF for December', '31/01/2027'], ['Form H1 returns for 2026 · Lagos and Kano', '31/01/2027 · Kano has 3 to correct']].map(([t, s]) => (
            <Row key={t} leadPlain lead={t.startsWith('Form') ? <PercentIcon /> : <BankIcon />} title={t} sub={<span className="num">{s}</span>} end={<Badge>January</Badge>} chevron={false} />
          ))}
        </div>
      </Section>
      <Section title="Later">
        <div className="list card flush"><Row leadPlain lead={<PercentIcon />} title="ITF for 2026 · 1% of 2026 payroll" sub={<span className="num">01/04/2027 · with the annual return</span>} end={<Badge>April</Badge>} chevron={false} /></div>
      </Section>
    </>
  )
}

function Returns() {
  const p = usePay()
  const lagos = p.get<{ date: string; ack: string }>('h1:lagos')
  const runDone = p.stage === 'complete'
  return (
    <>
      {lagos ? <Alert tone="success" title="Lagos return marked as filed">Acknowledgement {lagos.ack}, filed {lagos.date}. Lagos staff can now download their 2026 tax summary from Payslips.</Alert>
        : !runDone && <Alert tone="info" title="December’s pay run is not done yet">Returns cover January to December, so they can be finished only after the December pay run (pay date 24/12/2026). You can check them now.</Alert>}
      <PayTable cols={[{ label: 'Tax office', w: '26%' }, { label: 'Staff in 2026', right: true }, { label: 'Total pay', right: true }, { label: 'PAYE or ITF', right: true }, { label: 'Status' }]}
        rows={[
          { key: 'lagos', to: '/payroll/statutory/returns/lagos', title: 'Lagos State IRS', sub: lagos ? `${lagos.date} · ${lagos.ack}` : '152 staff · ₦46,105,300.00 PAYE', end: <Badge tone={lagos ? 'success' : 'info'}>{lagos ? 'Filed' : 'Ready to check'}</Badge>,
            cells: [<Two a="Lagos State IRS" b={lagos ? `${lagos.date} · ${lagos.ack}` : 'Form H1 · Excel and PDF'} />, '152', '₦712,840,000.00', '₦46,105,300.00', <Badge tone={lagos ? 'success' : 'info'}>{lagos ? 'Filed' : 'Ready to check'}</Badge>] },
          { key: 'kano', title: 'Kano State IRS', sub: '61 staff · 3 tax IDs still missing · due 31/01/2027', end: <Badge tone="warning">3 to correct</Badge>,
            cells: [<Two a="Kano State IRS" b="Form H1 · Excel and PDF" />, '61', '₦236,910,000.00', '₦25,602,750.00', <Badge tone="warning">3 to correct</Badge>] },
          { key: 'itf', title: 'ITF', sub: '205 staff · ₦7,890,000.00 · paid 28/03', end: <Badge tone="success">Paid 28/03 for 2026</Badge>,
            cells: [<Two a="ITF" b="Annual · 1% of 2025 payroll" />, '205', '₦789,000,000.00', '₦7,890,000.00', <Badge tone="success">Paid 28/03 for 2026</Badge>] },
        ]} />
      {!lagos && (
        <Section title="Kano State IRS · what to correct">
          <div className="list card flush">
            <Issue tone="error" title="3 staff have no tax ID" sub="Emeka Obi, Grace Adamu and Zainab Ibrahim · ask them, or add it on their record" count="3 staff" />
            <Issue tone="warning" title="2 staff moved from Lagos in 2026" sub="Their months are split between the two returns" count="2 staff" />
            <Issue tone="success" title="Totals match the monthly schedules already paid" sub="January to November" count="11 months" />
          </div>
        </Section>
      )}
    </>
  )
}

/* ---------------- NHF for November (F5 · 11, 13, 03, 04, 25) ---------------- */
const NHF_STAFF = [
  ['Halima Bello', 'MCG-0187 · Kano', '••••2207', '₦155,000.00', '₦3,875.00'],
  ['Fatima Bako', 'MCG-0203 · Kano', '••••6130', '₦147,500.00', '₦3,687.50'],
  ['Ngozi Eze', 'MCG-0062 · Lagos', '••••0841', '₦380,000.00', '₦9,500.00'],
  ['Bala Usman', 'MCG-0044 · Kano', '••••5512', '₦390,000.00', '₦9,750.00'],
]
export function NhfPage() {
  const { p, st, paid, d } = useNhf()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const lists = usePayLists()
  if (p.chidi || p.md) return <Navigate to="/payroll/approvals/nhf" replace />
  if (st === 'chidi') return <Navigate to="/payroll/statutory/nhf/sent" replace />
  if (paid) return <NhfConfirmed />
  if (st === 'approved') return <NhfRecord />
  const send = () => { p.send('nhf', '21/12/2026, 11:20'); p.toast('Sent to Chidi Nwosu for approval.'); nav('/payroll/statutory/nhf/sent', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => review('nhf-file')}>Download e-collection file</Btn><Btn block={mobile} onClick={send}>Send for approval</Btn></>
  return (
    <Page title="NHF · Federal Mortgage Bank of Nigeria" back="/payroll/statutory" backLabel="Statutory" sub="National Housing Fund (NHF) · November 2026 · built from the approved November pay run" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      {st === 'rejected' && d && <Alert tone="error" title="Chidi Nwosu did not approve the NHF payment"><span className="num">“{d.text}” · {d.at}</span><br />Rebuild the schedule from the November pay run and resubmit it. It is due on 25/12/2026, so the reminder on 23/12 still applies.</Alert>}
      <Stepper steps={nhfSteps(st)} />
      <TwoCol main={
        <>
          <PayTable cols={[{ label: 'Staff', w: '34%' }, { label: 'NHF number' }, { label: 'Basic pay', right: true }, { label: 'NHF (2.5%)', right: true }]}
            total={198} rows={(lists?.nhfRows(NHF_STAFF.map((x) => x[0])) ?? NHF_STAFF).map((r) => ({ key: r[0], title: r[0], sub: `${r[1]} · ${r[4]}`, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4]] }))} />
          <p className="small c2">NHF numbers are hidden on screen; the Federal Mortgage Bank e-collection file has them in full.</p>
        </>
      } aside={
        <>
          <div className="card stack gsm">
            <Details rows={[['Amount', <span className="num">₦640,500.00</span>], ['Due', <span className="num">25/12/2026</span>]]} />
            <span className="small c2">198 staff who chose to pay NHF · Christmas Day: pay by 24/12</span>
          </div>
          <Select label="Second approver" required value="chidi" onChange={() => {}} options={[{ value: 'chidi', label: 'Chidi Nwosu · finance controller' }]} />
          {!mobile && <div className="stack gsm">{btns}</div>}
        </>
      } asideFirst />
    </Page>
  )
}

export function NhfSent() {
  const { p, st } = useNhf()
  if (st !== 'chidi') return <Navigate to="/payroll/statutory/nhf" replace />
  return <ResultPage title="Sent for approval" tone="info" head="Sent to Chidi Nwosu for approval" text={`${p.sent('nhf')?.at}. You will be notified when he decides.`}
    rows={[['Schedule', 'NHF · November 2026 · 198 staff'], ['Amount', '₦640,500.00'], ['Due', '25/12/2026']]} back="/payroll/statutory" backLabel="Statutory" button="Back to statutory" />
}

function NhfRecord() {
  const { p, st, d } = useNhf()
  const mobile = useIsMobile()
  const [amount, setAmount] = useState('₦640,500.00')
  const [date, setDate] = useState('22/12/2026')
  const [ref, setRef] = useState('FMBN/ECOL/221226/0091')
  const [file, setFile] = useState<string | undefined>('FMBN_receipt_Nov-2026_NHF.pdf · PDF · 212 KB')
  const [tried, setTried] = useState(false)
  const amtOk = amount.replace(/[₦,\s]/g, '') === '640500.00' || amount.replace(/[₦,\s]/g, '') === '640500'
  const go = () => { setTried(true); if (!amtOk || !ref.trim() || !file) return; p.put('nhf:paid', { amount: '₦640,500.00', date, ref: ref.trim() } satisfies Paid); p.toast('NHF for November is confirmed.') }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/statutory">Cancel</Btn><Btn block={mobile} onClick={go}>Save and mark confirmed</Btn></>
  return (
    <Page title="NHF · Federal Mortgage Bank of Nigeria" back="/payroll/statutory" backLabel="Statutory" sub="Approved, not paid · November 2026" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Alert tone="success" title={`Approved by Chidi Nwosu on ${d?.at}`}>Now pay it and record the payment with the receipt.</Alert>
      <Stepper steps={nhfSteps(st)} />
      <TwoCol main={
        <div className="card stack gmd">
          <div className="form-grid">
            <Field label="Amount paid" required value={amount} onChange={setAmount} error={tried && !amtOk ? 'This does not match the schedule (₦640,500.00).' : undefined} />
            <DateField label="Paid on" required value={date} onChange={setDate} />
            <Select label="From account" required value="gtb" onChange={() => {}} options={[{ value: 'gtb', label: 'GTBank ••••0917 · salaries' }]} />
            <Field label="Payment reference" required value={ref} onChange={setRef} error={tried && !ref.trim() ? 'Enter the payment reference.' : undefined} />
          </div>
          <Upload label="Receipt" required file={file} onFile={setFile} />
          {tried && !file && <p className="small ce">Attach the receipt.</p>}
        </div>
      } aside={
        <>
          <div className="list card flush">
            <Issue tone={amtOk ? 'success' : 'error'} title="Amount matches the schedule" sub="₦640,500.00 for 198 staff" count={amtOk ? 'Matches' : 'Check'} />
            <Issue tone="success" title="Paid before the due date" sub="Due 25/12/2026" count="On time" />
            <Issue tone={file ? 'success' : 'warning'} title="Receipt attached" sub={file ?? 'Not yet'} count={file ? 'Attached' : 'Missing'} />
          </div>
          {!mobile && <div className="row gsm">{btns}</div>}
        </>
      } />
    </Page>
  )
}

function NhfConfirmed() {
  const { st, paid } = useNhf()
  return (
    <Page title="Statutory" back="/payroll/statutory" backLabel="Statutory" sub="November 2026 · all remittances confirmed">
      <Alert tone="success" title="NHF for November is paid and confirmed">{paid!.amount} paid {paid!.date} ({paid!.ref}). The compliance page shows NHF as confirmed, the receipt is filed under Compliance › Receipts, and staff see it in their records.</Alert>
      <Stepper steps={nhfSteps(st, paid)} />
      <TwoCol main={
        <Section title="Remittance register · November">
          <div className="list card flush">
            {['PAYE (income tax) · Lagos and Kano', 'Pension · 6 PFAs', 'NHF', 'NSITF'].map((t) => <Row key={t} title={t} end={<Badge tone="success">Confirmed</Badge>} chevron={false} />)}
          </div>
        </Section>
      } aside={<Details variant="stacked-boxed" rows={[['November 2026', 'All 5 confirmed'], ['Journal', 'JV-2026-0349 · NHF payable against the salaries bank account'], ['Next', 'Chidi Nwosu reconciles November’s statutory payables, then closes the period (Accounting)']]} />} />
    </Page>
  )
}

/* ---------------- Pension (F5 · 31), PAYE Kano (F5 · 02), WHT (F5 · 36), overdue (F5 · 34) ---------------- */
const PFAS6 = [['Stanbic IBTC Pension Managers', '74', '₦3,412,800.00'], ['ARM Pension Managers', '41', '₦1,876,200.00'], ['Leadway Pensure', '33', '₦1,488,900.00'], ['Premium Pension', '28', '₦1,203,600.00'], ['Access-ARM Pensions', '19', '₦812,400.00'], ['Crusader Sterling Pensions', '10', '₦446,400.00']]
export function PensionPage() {
  return (
    <Page title="Pension · November 2026" back="/payroll/statutory" backLabel="Statutory" sub="Built from the approved November pay run · 8% from staff + 10% from McGeorge · 205 staff">
      <Alert tone="success" title="All 6 PFAs confirmed">Access-ARM Pensions and Crusader Sterling Pensions confirmed on 09/12/2026, after the automatic reminder. Pension for November is confirmed on the compliance page.</Alert>
      <TwoCol main={
        <PayTable cols={[{ label: 'Pension fund administrator (PFA)', w: '44%' }, { label: 'Staff', right: true }, { label: 'Amount', right: true }, { label: 'Status' }]}
          rows={PFAS6.map((r) => ({ key: r[0], title: r[0], sub: `${r[1]} staff · ${r[2]}`, end: <Badge tone="success">Confirmed</Badge>, cells: [r[0], r[1], r[2], <Badge tone="success">Confirmed</Badge>] }))} />
      } aside={<Details variant="stacked-boxed" rows={[
        ['Paid', <span className="num">₦9,240,300.00 on 02/12/2026 through PCRS (PCRS-MCG-112026-0417)</span>],
        ['Second approval', <span className="num">Chidi Nwosu · 01/12/2026, 16:20</span>],
        ['Reminder sent', <span className="num">09/12/2026, 08:00 to Access-ARM Pensions and Crusader Sterling Pensions</span>],
        ['Receipts', '6 · filed under Compliance › Receipts'],
        ['Journal', 'JV-2026-0320 · pension payable against the salaries bank account'],
      ]} />} />
    </Page>
  )
}

const KANO = [['Bala Usman', 'MCG-0044', '••••2210', '₦780,000.00', '₦56,550.00', '₦723,450.00', '₦112,721.00'], ['Halima Bello', 'MCG-0187', '••••8830', '₦310,000.00', '₦22,475.00', '₦287,525.00', '₦34,254.50'], ['Fatima Bako', 'MCG-0203', '••••4419', '₦295,000.00', '₦21,387.50', '₦273,612.50', '₦31,750.25'], ['Musa Danjuma', 'MCG-0207', '••••6603', '₦280,000.00', '₦20,300.00', '₦259,700.00', '₦29,246.00']]
export function PayeKano() {
  const p = usePay()
  const lists = usePayLists()
  const mobile = useIsMobile()
  const dl = <Btn v="secondary" block={mobile} onClick={() => review('paye-kano')}>Download Excel template</Btn>
  return (
    <Page title="PAYE · Kano State IRS" back="/payroll/statutory?tab=schedules" backLabel="Statutory" sub="November 2026 · confirmed · Nigeria Tax Act 2025 rules · PAYE goes to the state where each person lives" actions={!mobile ? dl : undefined}>
      <Stepper steps={[{ label: 'Prepared', sub: 'Ibrahim · 01/12', state: 'done' }, { label: 'Approve payment', sub: 'Chidi Nwosu', state: 'done' }, { label: 'Pay and add receipt', sub: 'Paid 09/12', state: 'done' }, { label: 'Confirmed', sub: 'Receipt matches', state: 'done' }]} />
      <div className="card stack g2xs"><span className="small c2">PAYE (income tax) · Kano</span><span className="h2 num">₦2,148,750.00</span><span className="small c2">57 staff who live in Kano State</span></div>
      <PayTable cols={[{ label: 'Staff', w: '20%' }, { label: 'Tax ID' }, { label: 'Gross pay', right: true }, { label: 'Reliefs', right: true }, { label: 'Taxable', right: true }, { label: 'PAYE', right: true }]}
        total={57} rows={(lists?.kanoRows(KANO.map((x) => x[0])) ?? KANO).map((r) => ({ key: r[0], title: r[0], sub: `${r[1]} · gross ${r[3]} · PAYE ${r[6]}`, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], r[5], r[6]] }))} />
      <p className="small c2">Total gross ₦19,884,000.00. Reliefs are pension (8%) and NHF (2.5% of basic). Tax IDs are hidden; the Kano State IRS Excel file has them in full.</p>
      {mobile && dl}
    </Page>
  )
}

export function WhtPage() {
  return (
    <Page title="Withholding tax (WHT) · November 2026" back="/payroll/statutory" backLabel="Statutory" sub="5% on professional and consultancy fees, 2% on other services, doubled if the contractor has no tax ID">
      <div className="card"><Empty icon={<PercentIcon />} title="No withholding tax this month">No independent contractors were paid through WorkMerate HR in November. Fixed-term staff pay PAYE, not withholding tax.</Empty></div>
    </Page>
  )
}

export function OverduePage() {
  const p = usePay()
  const mobile = useIsMobile()
  const paid = !!p.get('nhf:paid')
  const btn = !p.chidi && !p.md && !paid ? <Btn block={mobile} to="/payroll/statutory/nhf">Pay NHF now</Btn> : undefined
  return (
    <Page title="Statutory" back="/payroll/statutory" backLabel="Statutory" sub="Saturday 26/12/2026 · what happens if a payment is missed" bar={mobile ? btn : undefined}>
      {paid ? <Alert tone="success" title="NHF for November was paid on time">Nothing is overdue. This page shows what happens when a payment is missed.</Alert>
        : <Alert tone="error" title="NHF for November is overdue">Due 25/12/2026 · no payment recorded. Chidi Nwosu and Adebayo Okafor (Managing Director) were notified on 26/12/2026, 08:00.</Alert>}
      <PayTable cols={[{ label: 'Authority', w: '40%' }, { label: 'Amount', right: true }, { label: 'Status' }]}
        rows={[['PAYE · Lagos and Kano', '₦6,061,150.00', 'Confirmed'], ['Pension', '₦9,240,300.00', 'Confirmed'], ['NHF', '₦640,500.00', paid ? 'Confirmed' : 'Overdue'], ['NSITF', '₦684,500.00', 'Confirmed']].map((r) => {
          const pill = <Badge tone={r[2] === 'Overdue' ? 'error' : 'success'}>{r[2]}</Badge>
          return { key: r[0], title: r[0], sub: r[1], end: pill, cells: [r[0], r[1], pill] }
        })} />
      {!mobile && btn && <div>{btn}</div>}
    </Page>
  )
}

/* ---------------- Form H1 · Lagos (F6 · 02, 07, 03) ---------------- */
export function FileReturn() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [date, setDate] = useState('12/01/2027')
  const [ack, setAck] = useState('LIRS/AR/2027/0049312')
  const [file, setFile] = useState<string | undefined>('LIRS_acknowledgement_2026_returns.pdf · PDF · 245 KB')
  const [tried, setTried] = useState(false)
  if (p.get('h1:lagos')) return <Navigate to="/payroll/statutory?tab=returns" replace />
  const go = () => { setTried(true); if (!ack.trim() || !file) return; p.put('h1:lagos', { date, ack: ack.trim() }); p.toast('Lagos return marked as filed.'); nav('/payroll/statutory?tab=returns', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/statutory?tab=returns">Cancel</Btn><Btn block={mobile} onClick={go}>Mark as filed</Btn></>
  return (
    <Page title="Lagos State IRS · Form H1" back="/payroll/statutory?tab=returns" backLabel="Annual returns" width="form" sub="2026 · generated 05/01/2027 after the December pay run" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['Return', <span className="num">Lagos State IRS · Form H1 · 152 staff · ₦712,840,000.00 total pay · ₦46,105,300.00 PAYE</span>]]} />
      <Section title="1. Download and file on the LIRS portal">
        <div className="list card flush">
          <Row title="MCG_LIRS_FormH1_2026.xlsx" sub="Every staff member’s tax ID in full, so keep it safe." onClick={() => review('h1')} />
          <Row title="MCG_LIRS_FormH1_2026_summary.pdf" onClick={() => review('h1-summary')} />
        </div>
      </Section>
      <Section title="2. Record the filing">
        <div className="form-grid">
          <DateField label="Filed on" required value={date} onChange={setDate} />
          <Field label="Acknowledgement number" required value={ack} onChange={setAck} error={tried && !ack.trim() ? 'Enter the acknowledgement number.' : undefined} />
        </div>
        <Upload label="Acknowledgement" required file={file} onFile={setFile} />
        {tried && !file && <p className="small ce">Attach the acknowledgement.</p>}
      </Section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
