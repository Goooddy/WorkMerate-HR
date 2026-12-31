// Payroll and finance · page 5 (Figma "Role · Payroll and finance · 5"): account mapping (F12 · 02–08), journals and
// export (F12 · 10–16), reconciling November and closing the period (F12 · 18–30) and the audit pack (F12 · 32–38).
// Chidi Nwosu (finance controller) changes mappings, explains differences and closes; Ibrahim views and downloads.
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PackageIcon, CaretDownIcon } from '@phosphor-icons/react'
import { slipJournals } from '../../data/payroll'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, Kpi, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { DEC_JOURNAL_TOTAL } from '../../data/pay'
import { repaymentJournals } from '../../data/loans'
import { usePay } from './state'
import { PayTable, ResultPage, Section, Two } from './parts'
import { download } from '../../docs'

/* ================= Account mapping (F12 · 02, 04, 08) ================= */
const MAP = [
  ['Basic, housing, transport, other allowances', 'Also leave allowance and overtime', '6100 Salaries and wages', 'By department'],
  ['Employer pension (10%)', 'Expense', '6110 Employer pension', 'By department'],
  ['NSITF (1%)', 'Employee compensation · expense', '6120 Employee compensation', 'By department'],
  ['ITF (1% a month)', 'Industrial Training Fund · accrued', '6130 ITF', 'Head office'],
  ['Net pay', 'Owed to staff until the bank file is paid', '2100 Net pay payable', '—'],
  ['PAYE (income tax)', 'One account per state of residence', '2210 Lagos · 2211 Kano', '—'],
  ['Pension (8% + 10%)', 'Split by PFA in the schedule', '2220 Pension payable', '—'],
  ['NHF, NSITF, ITF payable', 'Statutory payables', '2230 · 2240 · 2250', '—'],
  ['Staff loans and salary advances', 'Payouts and repayments', '1310 Staff loans receivable', '—'],
  ['Cooperative deductions', 'Owed to McGeorge Staff Cooperative', '2260 Cooperative payable', '—'],
  ['Salaries bank account', 'GTBank ••••0917', '1020 GTBank salaries', '—'],
]
type MapChange = { at: string; why: string }

export function PayMapping() {
  const p = usePay()
  const nav = useNavigate()
  const loading = useLoading()
  const changed = p.get<MapChange>('map:advances')
  const can = p.chidi
  const rows = MAP.map((r) => r[0].startsWith('Staff loans') && changed ? [r[0], 'Staff loans keep 1310; salary advances post to 1315', '1310 Staff loans · 1315 Salary advances', r[3]] : r)
  return (
    <Page title="Account mapping" tab section="Accounting" sub="Where each pay item posts in Workmerate ERP. Set once by finance; changes apply to new journals only and are logged.">
      {changed && <Alert tone="success" title="Mapping saved">Salary advances post to 1315 from the next journal. The change is in the audit log with the reason.</Alert>}
      <div className="kpi-grid">
        <Kpi label="Pay items mapped" value={<span className="num">24 of 24</span>} meta="Nothing unmapped" icon={<PackageIcon />} />
        <Kpi label="Cost centres" value={<span className="num">8</span>} meta="From the employer profile" icon={<PackageIcon />} />
      </div>
      {!can && <p className="small c2">Only the finance controller can change a mapping. You can view it.</p>}
      {loading ? <Skeleton kind="table" lines={6} /> : (
        <PayTable cols={[{ label: 'Pay item', w: '34%' }, { label: 'Account in Workmerate ERP', w: '30%' }, { label: 'Cost centre' }, ...(can ? [{ label: '', w: '10%' }] : [])]}
          rows={rows.map((r) => {
            const change = can && r[0].startsWith('Staff loans') && !changed
            return {
              key: r[0], title: r[0], sub: `${r[2]}${r[3] !== '—' ? ` · ${r[3]}` : ''}`, to: change ? '/payroll/mapping/advances' : undefined,
              cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], ...(can ? [change ? <button type="button" className="link" onClick={(e) => { e.stopPropagation(); nav('/payroll/mapping/advances') }}>Change</button> : <span className="small c3">Change</span>] : [])],
            }
          })} />
      )}
    </Page>
  )
}

export function MappingChange() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [acct, setAcct] = useState('1315')
  const [why, setWhy] = useState('Split advances from staff loans so the auditors can see them separately from January 2027.')
  const [tried, setTried] = useState(false)
  if (!p.chidi) return <Navigate to="/payroll/mapping" replace />
  if (p.get('map:advances')) return <Navigate to="/payroll/mapping/saved" replace />
  const go = () => { setTried(true); if (!why.trim() || acct === '1310') return; p.put('map:advances', { at: '28/12/2026, 15:10', why: why.trim() } satisfies MapChange); nav('/payroll/mapping/saved', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/mapping">Cancel</Btn><Btn block={mobile} onClick={go}>Save mapping</Btn></>
  return (
    <Page title="Change a mapping" back="/payroll/mapping" backLabel="Account mapping" width="form" sub="Salary advances only · staff loans keep 1310" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['Pay item', 'Staff loans and salary advances'], ['Used by', 'Loan payouts, payroll repayments, final settlements']]} />
      <div className="form-grid">
        <Select label="Account in Workmerate ERP" required value={acct} onChange={setAcct} error={tried && acct === '1310' ? 'That is the account used now. Choose a new one.' : undefined} options={[
          { value: '1310', label: '1310 Staff loans receivable', sub: 'Asset · used now' },
          { value: '1315', label: '1315 Salary advances receivable', sub: 'Asset · new' },
          { value: '1320', label: '1320 Other staff receivables', sub: 'Asset' },
          { value: '2260', label: '2260 Cooperative payable', sub: 'Liability' },
        ]} />
        <Field label="Cost centre" value="None (balance sheet account)" onChange={() => {}} readOnly />
      </div>
      <Field label="Reason for the change (audit log)" required multiline value={why} onChange={setWhy} maxLength={500} error={tried && !why.trim() ? 'Enter a reason. It is recorded in the audit log.' : undefined} />
      <Alert tone="info">Journals already posted do not change. The new account is used from the next journal.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function MappingSaved() {
  const p = usePay()
  const c = p.get<MapChange>('map:advances')
  if (!c) return <Navigate to="/payroll/mapping" replace />
  return <ResultPage title="Mapping saved" head="Mapping saved" text="Salary advances post to 1315 from the next journal. The change is in the audit log with your reason."
    rows={[['Changed by', `Chidi Nwosu · ${c.at}`], ['Before', '1310 Staff loans receivable'], ['After', '1315 Salary advances receivable']]} back="/payroll/mapping" backLabel="Account mapping" button="Back to account mapping" />
}

/* ================= Journals (F12 · 10, 12, 14, 16) ================= */
export function PayJournals() {
  const p = usePay()
  const loading = useLoading()
  const [open, setOpen] = useState(false)
  const mobile = useIsMobile()
  const runOk = p.stage === 'payout' || p.stage === 'complete'
  const queued = !p.get('jv331')
  const list = [
    ...slipJournals(p.f),
    ...repaymentJournals(p.s),
    ...(p.state('emeka') === 'approved' ? [['JV-2026-0351', '21/12/2026', '₦150,000.00', 'Salary advance paid · Emeka Obi', '/payroll/loans/emeka']] : []),
    ...(p.stage === 'complete' ? [['JV-2026-0352', '23/12/2026', '₦59,062,476.89', 'Payment entry · December salaries', '']] : []),
    ...(p.get('nhf:paid') ? [['JV-2026-0349', '22/12/2026', '₦640,500.00', 'NHF for November paid', '']] : []),
    ...(runOk ? [['JV-2026-0347', '22/12/2026', DEC_JOURNAL_TOTAL, 'December 2026 pay run', '/payroll/journals/0347']] : []),
    ['JV-2026-0331', '08/12/2026', '₦80,000.00', 'One-off payment · Musa Danjuma', '/payroll/journals/0331'],
    ['JV-2026-0329', '08/12/2026', '₦120,000.00', 'Expense · Kunle Adebisi · hotel', ''],
    ...(p.state('loan') === 'approved' ? [['JV-2026-0327', '09/12/2026', '₦600,000.00', 'Staff loan paid · Halima Bello', '/payroll/loans/halima']] : []),
    ['JV-2026-0322', '27/11/2026', '₦1,335,000.00', 'Cooperative paid · November', ''],
  ]
  const exp = (name: string) => { setOpen(false); download('journals', name) }
  const exportBtn = (
    <div className="pay-export">
      <Btn v="secondary" block={mobile} iconEnd={<CaretDownIcon />} onClick={() => setOpen(!open)} aria-expanded={open}>Export for other accounting software</Btn>
      {open && (
        <div className="menu pay-export-menu" role="menu">
          <button type="button" className="menu-item" role="menuitem" disabled><span className="stack g2xs"><span>Workmerate ERP</span><span className="small c2">Posted automatically</span></span></button>
          <button type="button" className="menu-item" role="menuitem" onClick={() => exp('QuickBooks')}><span className="stack g2xs"><span>QuickBooks</span><span className="small c2">Journal import file (.csv)</span></span></button>
          <button type="button" className="menu-item" role="menuitem" onClick={() => exp('Sage')}><span className="stack g2xs"><span>Sage</span><span className="small c2">Journal import file (.csv)</span></span></button>
          <button type="button" className="menu-item" role="menuitem" onClick={() => exp('Xero')}><span className="stack g2xs"><span>Xero</span><span className="small c2">Manual journal import (.csv)</span></span></button>
        </div>
      )}
    </div>
  )
  return (
    <Page title="Journals" tab section="Accounting" sub="Every payroll and money transaction posts a balanced journal to Workmerate ERP." actions={!mobile ? exportBtn : undefined}>
      {mobile && exportBtn}
      <p className="small c2">Workmerate ERP (posted automatically)</p>
      {loading ? <Skeleton kind="table" lines={6} /> : (
        <PayTable cols={[{ label: 'Journal', w: '40%' }, { label: 'Date' }, { label: 'Total (debits = credits)', right: true }, { label: 'Status' }]}
          rows={list.map((r) => {
            const q = r[0] === 'JV-2026-0331' && queued
            const pill = <Badge tone={q ? 'warning' : 'success'}>{q ? 'Queued' : 'Posted'}</Badge>
            return { key: r[0], to: r[4] || undefined, title: r[0], sub: `${r[3]} · ${r[2]}`, end: pill, cells: [<Two a={r[0]} b={r[3]} />, r[1], r[2], pill] }
          })} />
      )}
    </Page>
  )
}

const JV0347: [string, string, string][] = [
  ['6100 Salaries and wages · Sales · Lagos', '₦21,604,000.00', ''],
  ['6100 Salaries and wages · Sales · Kano', '₦9,822,000.00', ''],
  ['6100 Salaries and wages · Operations · Kano', '₦19,884,000.00', ''],
  ['6100 Salaries and wages · other departments', '₦22,750,224.07', ''],
  ['6110 Employer pension', '₦5,160,602.27', ''],
  ['6120 Employee compensation (NSITF)', '₦740,602.24', ''],
  ['6130 ITF', '₦740,602.24', ''],
  ['2100 Net pay payable', '', '₦59,062,476.89'],
  ['2210 / 2211 PAYE · Lagos / Kano', '', '₦7,011,077.86'],
  ['2220 Pension payable', '', '₦9,289,084.09'],
  ['2230 · 2240 · 2250 NHF, NSITF, ITF', '', '₦2,125,391.98'],
  ['1310 Staff loans receivable', '', '₦1,859,000.00'],
  ['2260 Cooperative payable', '', '₦1,355,000.00'],
]
export function JournalDec() {
  const p = usePay()
  const mobile = useIsMobile()
  if (!(p.stage === 'payout' || p.stage === 'complete')) return <Navigate to="/payroll/journals" replace />
  const dl = <Btn v="secondary" block={mobile} onClick={() => download('jv-347')}>Download (Excel)</Btn>
  return (
    <Page title="JV-2026-0347 · December 2026 pay run" back="/payroll/journals" backLabel="Journals" sub={<Badge tone="success">Posted to Workmerate ERP</Badge>} actions={!mobile ? dl : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['Source', <span className="num">December 2026 pay run · MCG/FIN/2026/471 · approved by Adebayo Okafor {p.dec('run', 'md')?.at ?? '22/12/2026, 09:05'}</span>],
        ['Posted', <span className="num">{p.dec('run', 'md')?.at ?? '22/12/2026, 09:05'} · automatically on approval</span>],
        ['Balanced', <span className="num">Debits {DEC_JOURNAL_TOTAL} = credits {DEC_JOURNAL_TOTAL}</span>],
      ]} />
      <PayTable cols={[{ label: 'Account and cost centre', w: '52%' }, { label: 'Debit', right: true }, { label: 'Credit', right: true }]}
        rows={JV0347.map(([a, d, c]) => ({ key: a, title: a, sub: d ? `Debit ${d}` : `Credit ${c}`, cells: [a, d, c] }))} />
      {mobile && dl}
    </Page>
  )
}

export function JournalQueued() {
  const p = usePay()
  const mobile = useIsMobile()
  const [trying, setTrying] = useState(false)
  const posted = !!p.get('jv331')
  const retry = () => { setTrying(true); setTimeout(() => { p.put('jv331', true); setTrying(false); p.toast('JV-2026-0331 posted to Workmerate ERP.') }, 1200) }
  const btn = !posted ? <Btn block={mobile} loading={trying} onClick={retry}>Retry now</Btn> : undefined
  return (
    <Page title="JV-2026-0331 · one-off payment" back="/payroll/journals" backLabel="Journals" sub={<Badge tone={posted ? 'success' : 'warning'}>{posted ? 'Posted to Workmerate ERP' : 'Queued · waiting for Workmerate ERP'}</Badge>} width="form" bar={mobile ? btn : undefined}>
      {posted ? <Alert tone="success" title="Posted">JV-2026-0331 is now in Workmerate ERP. It was posted once.</Alert>
        : <Alert tone="warning" title="JV-2026-0331 could not post to Workmerate ERP">Workmerate ERP did not answer at 08/12/2026, 16:05. The journal is queued and posts automatically when the connection is back. Nothing was lost and the payment still went out.</Alert>}
      <Details variant="stacked-boxed" rows={[
        ['Journal', <span className="num">JV-2026-0331 · one-off payment · Musa Danjuma · ₦80,000.00</span>],
        ['Tries', <span className="num">{posted ? '4 · posted' : '3 · next try 16:35'}</span>],
        ['If it keeps failing', 'Notify WorkMerate support; the journal stays queued, never posted twice'],
      ]} />
      {!mobile && btn && <div>{btn}</div>}
    </Page>
  )
}

/* ================= Reconciliation (F12 · 18–30) ================= */
type Explain = { to: string; text: string; at: string }
const RECON = [
  ['2211 PAYE · Kano', 'Kano State IRS', '₦2,148,750.00', '₦2,148,750.00', '₦0.00', 'Matched'],
  ['2220 Pension', '6 PFAs', '₦9,240,300.00', '₦9,240,300.00', '₦0.00', 'Matched'],
  ['2230 NHF', 'Paid 22/12/2026', '₦640,500.00', '₦640,500.00', '₦0.00', 'Matched'],
  ['2240 NSITF', 'Employee compensation', '₦684,500.00', '₦684,500.00', '₦0.00', 'Matched'],
  ['2250 ITF', 'Paid annually by 01/04/2027', '₦684,500.00', '₦0.00', '₦684,500.00', 'Explained'],
  ['2260 Cooperative', 'McGeorge Staff Cooperative', '₦1,335,000.00', '₦1,335,000.00', '₦0.00', 'Matched'],
]
export function PayReconciliation() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const ex = p.get<Explain>('recon:lagos')
  const closed = p.get<{ at: string }>('closed:nov')
  const can = p.chidi
  const rows = [['2210 PAYE · Lagos', 'Lagos State IRS', '₦3,912,400.00', '₦3,912,900.00', '−₦500.00', ex ? 'Explained' : 'Unexplained'], ...RECON]
  const btns = can && !closed ? <>{!ex && <Btn v="secondary" block={mobile} onClick={() => nav('/payroll/reconciliation/explain')}>Explain the difference</Btn>}<Btn block={mobile} disabled={!ex} onClick={() => nav('/payroll/reconciliation/close')}>Close November</Btn></> : !closed ? <Btn block={mobile} disabled>Close November</Btn> : undefined
  return (
    <Page title="Reconciliation · November 2026" tab section="Accounting" sub="Each statutory payable in the ledger against what the remittance register says was paid. A difference blocks the close until it is explained."
      bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      {closed ? <Alert tone="success" title="November 2026 is closed">Closed by Chidi Nwosu · {closed.at}. The audit pack is ready.</Alert>
        : ex ? <Alert tone="success" title="Everything is matched or explained">{can ? 'You can close November now.' : 'Chidi Nwosu can close November now.'}</Alert>
          : <Alert tone="warning" title="1 difference is not explained">PAYE · Lagos was paid ₦500.00 more than the ledger shows. Explain it before you close.</Alert>}
      {loading ? <Skeleton kind="table" lines={7} /> : (
        <PayTable cols={[{ label: 'Account', w: '26%' }, { label: 'In the ledger', right: true }, { label: 'Paid (register)', right: true }, { label: 'Difference', right: true }, { label: 'Status' }]}
          rows={rows.map((r) => {
            const pill = <Badge tone={r[5] === 'Matched' ? 'success' : r[5] === 'Explained' ? 'info' : 'warning'}>{r[5]}</Badge>
            return { key: r[0], to: r[5] === 'Unexplained' && can ? '/payroll/reconciliation/explain' : undefined, title: r[0], sub: `Difference ${r[4]} · ${r[1]}`, end: pill, cells: [<Two a={r[0]} b={r[1]} />, r[2], r[3], r[4], pill] }
          })} />
      )}
      {!can && !closed && <p className="small c2">Only the finance controller can explain differences and close a period. You can view and download.</p>}
      {!mobile && btns && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function ExplainDifference() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [to, setTo] = useState('6900')
  const [text, setText] = useState('GTBank added a ₦500.00 transfer charge to the LIRS payment on 05/12/2026. Posted to bank charges.')
  const [tried, setTried] = useState(false)
  if (!p.chidi || p.get('recon:lagos')) return <Navigate to="/payroll/reconciliation" replace />
  const go = () => { setTried(true); if (!text.trim()) return; p.put('recon:lagos', { to, text: text.trim(), at: '23/12/2026, 16:20' } satisfies Explain); p.toast('Explanation saved. Adjusting journal JV-2026-0353 posted.'); nav('/payroll/reconciliation', { replace: true }) }
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/reconciliation">Cancel</Btn><Btn block={mobile} onClick={go}>Save explanation</Btn></>
  return (
    <Page title="Explain a difference" back="/payroll/reconciliation" backLabel="Reconciliation · November 2026" width="form" sub="An adjusting journal is posted with your explanation" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Details variant="stacked-boxed" rows={[['Account', '2210 PAYE · Lagos'], ['Difference', <span className="num">−₦500.00 · paid more than the ledger</span>]]} />
      <div className="form-grid">
        <Select label="Post the difference to" required value={to} onChange={setTo} options={[
          { value: '6900', label: '6900 Bank charges', sub: 'Expense' },
          { value: '6910', label: '6910 Penalties and fines', sub: 'Expense · needs the Managing Director’s note' },
          { value: '2210', label: '2210 PAYE · Lagos', sub: 'Leave it as a payable' },
        ]} />
        <Field label="Cost centre" value="Finance · Lagos HQ" onChange={() => {}} readOnly />
      </div>
      <Field label="Explanation (audit pack)" required multiline value={text} onChange={setText} maxLength={500} error={tried && !text.trim() ? 'Explain the difference.' : undefined} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function ClosePeriod() {
  const p = usePay()
  const nav = useNavigate()
  const mobile = useIsMobile()
  if (!p.chidi || !p.get('recon:lagos')) return <Navigate to="/payroll/reconciliation" replace />
  if (p.get('closed:nov')) return <Navigate to="/payroll/reconciliation/closed" replace />
  const btns = <><Btn v="secondary" block={mobile} to="/payroll/reconciliation">Cancel</Btn><Btn block={mobile} onClick={() => { p.put('closed:nov', { at: '23/12/2026, 16:40' }); nav('/payroll/reconciliation/closed', { replace: true }) }}>Close November</Btn></>
  return (
    <Page title="Close November 2026?" back="/payroll/reconciliation" backLabel="Reconciliation · November 2026" width="form" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <p className="body">Closing November locks it: nothing more can post to November, and the audit pack is made. Reopening needs the Managing Director (MD).</p>
      <Details variant="stacked-boxed" rows={[['Pay run', <span className="num">MCG/FIN/2026/412 · paid 25/11/2026</span>], ['Remittances', 'All 5 confirmed'], ['Adjusting journal', <span className="num">JV-2026-0353 · ₦500.00 bank charge</span>]]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function PeriodClosed() {
  const p = usePay()
  const c = p.get<{ at: string }>('closed:nov')
  if (!c) return <Navigate to="/payroll/reconciliation" replace />
  return <ResultPage title="Period closed" head="November 2026 is closed" text="Nothing more can post to November. The audit pack is ready to download or share with the auditor."
    rows={[['Closed by', `Chidi Nwosu · ${c.at}`], ['Audit pack', 'Ready · November 2026']]} back="/payroll/reconciliation" backLabel="Reconciliation" button="Open the audit pack" buttonTo="/payroll/audit/nov" />
}

/* ================= Audit pack (F12 · 32–38) ================= */
export function PayAudit() {
  const p = usePay()
  const nav = useNavigate()
  const closed = !!p.get('closed:nov')
  const rows = [
    { key: 'nov', to: closed ? '/payroll/audit/nov' : undefined, name: 'November 2026', sub: closed ? 'Closed 23/12/2026 · 34 files' : 'Opens when November is closed', st: closed ? ['Ready', 'success'] : ['Not closed', ''] },
    { key: 'oct', to: undefined, name: 'October 2026', sub: 'Closed 13/11/2026 · 31 files', st: ['Ready', 'success'] },
    { key: 'dec', to: undefined, name: 'December 2026', sub: 'Opens when December is closed', st: ['Not closed', ''] },
  ]
  return (
    <Page title="Audit pack" tab section="Accounting" sub="One download per closed period: payroll register, journals, statutory schedules, receipts, reconciliation and approval history.">
      <div className="list card flush">
        {rows.map((r) => (
          <button key={r.key} type="button" className="lrow" disabled={!r.to && r.key !== 'oct'} onClick={() => (r.to ? nav(r.to) : r.key === 'oct' ? download('audit-pack', 'oct') : undefined)}>
            <span className="t"><span className="n">{r.name}</span><span className="s num">{r.sub}</span></span>
            <span className="end"><Badge tone={r.st[1]}>{r.st[0]}</Badge></span>
          </button>
        ))}
      </div>
    </Page>
  )
}

const PACK = [
  ['Payroll register', 'Excel · 205 staff, every pay item'],
  ['Journals · 9', 'Pay run, payment entry, remittances, cooperative and the ₦500.00 adjustment'],
  ['Statutory schedules · 5', 'PAYE Lagos and Kano, pension (PenCom format), NHF, NSITF'],
  ['Remittance receipts · 11', '6 PFAs, 2 tax offices, Federal Mortgage Bank, NSITF, the society'],
  ['Reconciliation', 'Every payable matched or explained · closed by Chidi Nwosu 23/12/2026'],
  ['Approval history', 'Signed approval MCG/FIN/2026/412, finance review, second approvals'],
]
export function AuditNov() {
  const p = usePay()
  const mobile = useIsMobile()
  const [state, setState] = useState<'ready' | 'making' | 'done'>(p.get('audit:nov') ? 'done' : 'ready')
  const [ask, setAsk] = useState(false)
  const shared = !!p.get('audit:nov:shared')
  const put = p.put
  useEffect(() => {
    if (state !== 'making') return
    const t = setTimeout(() => { download('audit-pack', 'nov'); setState('done'); put('audit:nov', true) }, 2500)
    return () => clearTimeout(t)
  }, [state, put])
  if (!p.get('closed:nov')) return <Navigate to="/payroll/audit" replace />
  const btns = state === 'ready' ? <><Btn v="secondary" block={mobile} disabled={shared} onClick={() => setAsk(true)}>{shared ? 'Shared with the auditor' : 'Share with the auditor'}</Btn><Btn block={mobile} onClick={() => setState('making')}>Download pack (ZIP)</Btn></> : undefined
  return (
    <Page title="Audit pack · November 2026" back="/payroll/audit" backLabel="Audit pack" sub="34 files · closed 23/12/2026" bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      {state === 'making' && <Alert tone="info" title="Making the November pack">About a minute. You can leave this page; you will be notified when it is ready.</Alert>}
      {state === 'done' && <Alert tone="success" title="Downloaded and shared">MCG_audit_pack_2026-11.zip (18.4 MB) is in your downloads. Oluwaseun Adebayo can open the same pack, read-only, until 31/03/2027.</Alert>}
      {state === 'making' ? <Skeleton kind="list" lines={4} /> : (
        <Section title="Contents">
          <Details variant="stacked-boxed" rows={[...PACK.map(([k, v]) => [k, <span className="num">{v}</span>] as [string, ReactNode]), ['Auditor access', <span className="num">Oluwaseun Adebayo · read-only · ends 31/03/2027</span>]]} />
        </Section>
      )}
      {!mobile && btns && <div className="row gsm">{btns}</div>}
      {ask && (
        <Sheet title="Share the November pack?" onClose={() => setAsk(false)}>
          <Details variant="stacked" rows={[['Shared with', 'Oluwaseun Adebayo · auditor'], ['Access', 'Read-only'], ['Ends', <span className="num">31/03/2027</span>]]} />
          <div className="stack gsm"><Btn block onClick={() => { p.put('audit:nov:shared', true); setAsk(false); p.toast('Oluwaseun Adebayo can open the November pack, read-only, until 31/03/2027.') }}>Share pack</Btn><Btn block v="tertiary" onClick={() => setAsk(false)}>Cancel</Btn></div>
        </Sheet>
      )}
    </Page>
  )
}
