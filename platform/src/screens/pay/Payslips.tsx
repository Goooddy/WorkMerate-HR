// Payslips (E2): list, payslips for Nov / Dec (leave allowance) / Jan (rent relief, NHF stopped, loan),
// tax summary and the rent relief claim, empty state for new staff, offline saved payslips (S8 · 07, S8 · 08).
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ReceiptIcon, DownloadSimpleIcon, InfoIcon, PercentIcon, CaretRightIcon, CheckCircleIcon, XCircleIcon, HourglassMediumIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { useIsMobile } from '../../components/useIsMobile'
import { cx } from '../../components/ui'
import { Alert, Badge, Btn, DateField, Details, Empty, Field, Row, Skeleton, Tabs, TextLink, Upload, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { outcomeFor, type Req } from '../../data/requests'
import { groupDigits, naira, parseNaira, stampOn } from '../../data/dates'
import { MONTHS, paidSlips, slipState, type SlipRec } from '../../data/payroll'
import { contractOf } from '../../data/contracts'
import { earlierSlips, FIRST_MONTH } from '../../data/earlierPay'
import { maskedTaxId, taxOffice } from '../../data/ids'
import { months2026, slips2026, sumOf } from '../../data/myPay'
import { slipOnPlan } from '../../data/planSlip'
import { payeWith } from './Reliefs'
import { ResultHead } from '../common'
import { download } from '../../docs'

interface Line { k: ReactNode; v: string; note?: string }
export interface Slip { persona?: string; bank?: string; id: string; name: string; year: number; paid: string; paidFull: string; net: string; earnings: Line[]; gross: string; deductions: Line[]; total: string; foot: string; preview?: boolean; single?: boolean; reversed?: boolean; /** before 2026 */ earlier?: boolean; /** the grade then, when it differs from today's */ grade?: string }

const BASE_EARN: Line[] = [
  { k: 'Basic', v: '₦155,000.00' }, { k: 'Housing', v: '₦46,500.00' }, { k: 'Transport', v: '₦31,000.00' }, { k: 'Other allowances', v: '₦77,500.00' },
]
const PENSION: Line = { k: 'Pension (8%)', v: '₦18,600.00', note: '8% of your basic, housing and transport pay, sent to your pension (RSA) at Stanbic IBTC.' }
const NHF: Line = { k: 'National Housing Fund (NHF), 2.5% of basic', v: '₦3,875.00', note: 'A savings fund for buying a home. You chose to join; stop at any time in Me › NHF.' }
const COOP: Line = { k: 'Cooperative savings', v: '₦20,000.00', note: 'Your monthly saving with McGeorge Staff Cooperative. The savings remain yours.' }

const regular = (id: string, name: string, paid: string, foot = ' Your staff loan repayments start with January’s pay.'): Slip => ({
  id, name, year: 2026, paid: `Paid ${paid}`, paidFull: `${paid}/2026`, net: '₦233,270.50', earnings: BASE_EARN, gross: '₦310,000.00',
  deductions: [{ k: 'PAYE (income tax)', v: '₦34,254.50', note: 'Income tax under the Nigeria Tax Act 2025, paid to Kano State, where you live.' }, PENSION, NHF, COOP],
  total: '₦76,729.50', foot: 'McGeorge also paid ₦23,250.00 into your pension (10%).' + foot,
})

export const SLIPS: Slip[] = [
  {
    id: '2027-01', name: 'January', year: 2027, paid: 'Pay day 25/01', paidFull: '25/01/2027', net: '₦189,148.00', preview: true, bank: 'Access Bank ••••7781',
    earnings: BASE_EARN, gross: '₦310,000.00',
    deductions: [
      { k: 'PAYE (income tax)', v: '₦32,252.00', note: 'Lower from January: your rent relief (₦180,000 a year) is applied. Paid to Kano State, where you live.' },
      PENSION, COOP,
      { k: 'Staff loan repayment', v: '₦50,000.00', note: 'Payment 1 of 12. ₦550,000 left after this month. No interest.' },
    ],
    total: '₦120,852.00', foot: 'McGeorge also paid ₦23,250.00 into your pension (10%). No National Housing Fund (NHF) this month: you stopped it from January.',
  },
  {
    // E2 · 13 (Figma 15/12): overtime added, paid to the new Access Bank account.
    id: '2026-12', name: 'December', year: 2026, paid: 'Pay day 24/12', paidFull: '24/12/2026', net: '₦390,484.53', preview: true, bank: 'Access Bank ••••7781',
    earnings: [...BASE_EARN, { k: 'Leave allowance', v: '₦186,000.00', note: '10% of your annual basic, paid with your annual leave (22/12 – 31/12).' },
      { k: 'Overtime · 2 h 10 min', v: '₦5,724.43', note: 'Thursday 03/12, at 1.5 times your hourly pay, approved by Bala Usman.' }], gross: '₦501,724.43',
    deductions: [{ k: 'PAYE (income tax)', v: '₦68,764.90', note: 'Higher this month: the tax on your leave allowance and overtime is taken now. Paid to Kano State, where you live.' }, PENSION, NHF, COOP],
    total: '₦111,239.90', foot: 'McGeorge also paid ₦23,250.00 into your pension (10%). Your staff loan repayments start with January’s pay.',
  },
  {
    persona: 'kunle', bank: 'Zenith Bank ••••2045', id: 'kunle-2026-12', name: 'December', year: 2026, paid: 'Pay day 24/12', paidFull: '24/12/2026', net: '₦184,273.09', preview: true,
    earnings: [{ k: 'Basic', v: '₦140,000.00' }, { k: 'Housing', v: '₦42,000.00' }, { k: 'Transport', v: '₦28,000.00' }, { k: 'Other allowances', v: '₦70,000.00' },
      { k: 'Unpaid suspension', v: '−₦63,636.36', note: '5 of 22 working days, 14–18/12/2026, from the panel’s decision MCG/HR/2026/0152.' }], gross: '₦216,363.64',
    deductions: [{ k: 'PAYE (income tax)', v: '₦19,108.73', note: 'Lower this month because your pay was lower. Paid to Lagos State, where you live.' },
      { k: 'Pension (8%)', v: '₦12,981.82', note: '8% of your basic, housing and transport pay for the 17 days you were paid.' }],
    total: '₦32,090.55', foot: 'McGeorge also paid ₦16,227.27 into your pension (10%).',
  },
  regular('2026-11', 'November', '25/11'),
  regular('2026-10', 'October', '23/10'),
  regular('2026-09', 'September', '25/09'),
  regular('2026-08', 'August', '25/08'),
  regular('2026-07', 'July', '24/07'),
  regular('2026-06', 'June', '25/06', ''),
  regular('2026-05', 'May', '25/05', ''),
  regular('2026-04', 'April', '24/04', ''),
  regular('2026-03', 'March', '25/03', ''),
  regular('2026-02', 'February', '25/02', ''),
  regular('2026-01', 'January', '23/01', ''),
]
/** The paid months of 2026: the designed payslips for Halima, and each other person's own pay. */
export const paidIn2026 = (s: State) => (s.persona === 'halima' ? SLIPS.filter((m) => !m.preview && !m.persona).map((m) => slipOnPlan(m, s.plan)) : slips2026(s))
/** What comes next, before it is paid: Halima's December and January, and Kunle's December. */
export const previews = (s: State) => SLIPS.filter((m) => m.preview && (m.persona ?? 'halima') === s.persona).map((m) => slipOnPlan(m, s.plan))
/** The payslip with this id, or the latest one paid. */
export const slipFor = (s: State, id: string): Slip | undefined => {
  const paid = paidIn2026(s)
  return [...singlesFor(s), ...previews(s), ...paid, ...earlierSlips(s)].find((x) => x.id === id) ?? paid[0]
}
/** A single payslip payroll paid outside the monthly run, shown like the others. */
const singleSlip = (x: SlipRec, reversed: boolean, bank: string): Slip => {
  const m = MONTHS[x.month]
  const line = (l: { k: string; n: number; note?: string }): Line => ({ k: l.k, v: naira(l.n), note: l.note })
  return { id: 'slip-' + x.id, name: m.name, year: m.year, paid: reversed ? 'Reversed' : `Pay day ${x.payOn.slice(0, 5)}`, paidFull: x.payOn, net: naira(x.calc.net), bank, single: true, reversed, earnings: x.calc.earnings.map(line), gross: naira(x.calc.gross), deductions: x.calc.deductions.map(line), total: naira(x.calc.total), foot: `McGeorge also paid ${naira(x.calc.employerPension)} into your pension (10%). Paid outside the monthly pay run: ${x.why}` }
}
type State = ReturnType<typeof useApp>['s']
const useSingles = () => singlesFor(useApp().s)
export function singlesFor(s: State): Slip[] {
  const bank = s.persona === 'halima' ? 'Access Bank ••••7781' : s.persona === 'kunle' ? 'Zenith Bank ••••2045' : 'your bank account'
  return paidSlips(s.flags, s.persona).map((x) => singleSlip(x, slipState(s.flags, x) === 'Reversed', bank))
}
/** Payslips saved on the phone for offline use (S8 · 08). */
const SAVED = ['2026-11', '2026-10', '2026-09']

/** Computer: the chosen payslip beside the list of months (E2 · 04). */
function SlipPanel({ m }: { m: Slip }) {
  const lines = (ls: Line[], total: [string, string]) => (
    <div className="details ps-col">
      {ls.map((l, i) => <div key={i} className="drow"><span className="k">{l.k}</span><span className="v num">{l.v}</span></div>)}
      <div className="drow"><span className="k">{total[0]}</span><span className="v num">{total[1]}</span></div>
    </div>
  )
  return (
    <section className="card pad-lg stack glg" aria-label={`${m.name} ${m.year} payslip`}>
      <div className="row gmd"><h2 className="h3 grow">{m.name} {m.year}</h2><Btn v="secondary" size="sm" icon={<DownloadSimpleIcon />} onClick={() => download('payslip', m.id)}>Download PDF</Btn></div>
      {m.reversed && <Alert tone="warning" title="This payslip was reversed">It no longer counts. Payroll will inform you of the next steps.</Alert>}
      {m.preview && <Alert tone="info">Preview: this is how your {m.name} payslip will look once it is paid.</Alert>}
      <div className="ps-cols">
        <div className="stack gsm"><span className="label c2">Earnings</span>{lines(m.earnings, ['Gross pay', m.gross])}</div>
        <div className="stack gsm"><span className="label c2">Deductions</span>{lines(m.deductions, ['Total', m.total])}</div>
      </div>
      <div className="net-row">
        <span className="body">Net pay · paid into {m.bank ?? 'GTBank ••••4412'}</span>
        <span className="kv-md num">{m.net}</span>
      </div>
      <div><TextLink to={`/payslips/${m.id}`} caret>View every line explained</TextLink></div>
    </section>
  )
}

export function PayslipsPage() {
  const { s, toast } = useApp()
  const nav = useNavigate()
  const loading = useLoading()
  const mobile = useIsMobile()
  const [sel, setSel] = useState('2026-11')
  const singles = useSingles()
  /** A paid single payslip replaces that month's preview. */
  const hidden = (m: Slip) => m.preview && singles.some((x) => !x.reversed && x.name === m.name && x.year === m.year)
  if (s.persona === 'aisha' && !singles.length) {
    return (
      <Page title="Payslips" tab>
        <div className="card"><Empty icon={<ReceiptIcon />} title="No payslips yet">Your first payslip will appear here after your first pay day, usually the 25th.</Empty></div>
      </Page>
    )
  }
  const offline = !s.online
  const year = months2026(s)
  const earlier = earlierSlips(s).length > 0
  const row = (m: Slip) => {
    const unavailable = offline && !SAVED.includes(m.id)
    return <Row key={m.id} onClick={() => unavailable ? toast('This payslip is not saved on this phone. Open it when you are back online.') : nav(`/payslips/${m.id}`)} lead={<ReceiptIcon />}
      title={m.name} sub={<span className="num">{offline ? (SAVED.includes(m.id) ? `${m.paid} · saved` : 'Not saved on this phone') : m.paid}</span>} end={<span className="label num">{m.net}</span>} />
  }
  if (!mobile) {
    // E2 · 04 (desktop): months on the left, the chosen payslip beside them.
    const months = [
      ...(offline ? [] : singles),
      ...(s.persona === 'halima' && !offline ? previews(s).filter((m) => !hidden(m)) : []),
      ...paidIn2026(s),
    ]
    const m = months.find((x) => x.id === sel) ?? months.find((x) => x.id === '2026-11') ?? months[0]
    return (
      <Page title="Payslips" tab sub={<span className="num">Tax in 2026 so far: {naira(sumOf(year, 'paye'))} · December pay on 24/12</span>}
        actions={<Btn v="secondary" icon={<PercentIcon />} to="/tax">Tax summary</Btn>}>
        {offline && <Alert tone="warning" icon={<WifiSlashIcon />}>You are offline. Showing the 3 payslips saved on this computer. Downloads work when you are back online.</Alert>}
        {loading ? <Skeleton lines={6} /> : (
          <div className="cols-list-detail">
            <div className="list card flush ps-months" role="listbox" aria-label="Payslips">
              {months.map((x) => {
                const unavailable = offline && !SAVED.includes(x.id)
                return (
                  <button key={x.id} type="button" role="option" aria-selected={x.id === m.id} className={cx('lrow', x.id === m.id && 'on')}
                    onClick={() => unavailable ? toast('This payslip is not saved on this computer. Open it when you are back online.') : setSel(x.id)}>
                    <span className="t"><span className="n">{x.name} {x.year}</span><span className="s num">{x.single ? `${x.paid} · single payslip` : x.preview ? `${x.paid} · preview` : offline ? (SAVED.includes(x.id) ? `${x.paid} · saved` : 'Not saved on this computer') : x.paid}</span></span>
                    <span className="end"><span className="label num">{x.net}</span></span>
                  </button>
                )
              })}
              {earlier && <button type="button" className="lrow more" onClick={() => nav('/payslips/earlier')}><span className="t"><span className="n">Earlier years</span></span><CaretRightIcon className="chev" /></button>}
            </div>
            <SlipPanel m={m} />
          </div>
        )}
      </Page>
    )
  }
  return (
    <Page title="Payslips" tab>
      {offline && <Alert tone="warning" icon={<WifiSlashIcon />}>You are offline. Showing the 3 payslips saved on this phone. Downloads work when you are back online.</Alert>}
      {loading ? <Skeleton lines={6} /> : (
        <>
          <div className="card stack gxs">
            <div className="row gsm"><span className="label c2 grow">Tax in 2026 so far</span><TextLink to="/tax" caret>View summary</TextLink></div>
            <span className="kv-big">{naira(sumOf(year, 'paye'))}</span>
            <span className="small c2">PAYE (income tax) for {year.length ? `${year[year.length - 1].name} to November` : '2026'}, paid to {taxOffice(s.persona)}</span>
          </div>
          <Alert tone="info" icon={<InfoIcon />}>December pay comes early, on 24/12, because of Christmas.</Alert>
          {singles.length > 0 && !offline && (
            <div className="stack gsm">
              <h2 className="h4">Paid outside the pay run</h2>
              <div className="list card flush">{singles.map((m) => <Row key={m.id} onClick={() => nav(`/payslips/${m.id}`)} lead={<ReceiptIcon />} title={`${m.name} ${m.year}`} sub={<span className="num">{m.paid}</span>} end={<span className="label num">{m.net}</span>} />)}</div>
            </div>
          )}
          {s.persona === 'halima' && !offline && (
            <div className="stack gsm">
              <h2 className="h4">Coming next · preview</h2>
              <div className="list card flush">{previews(s).filter((m) => !hidden(m)).map(row)}</div>
            </div>
          )}
          {s.persona !== 'aisha' && <div className="stack gsm">
            <h2 className="h4">2026</h2>
            <div className="list card flush">{paidIn2026(s).map(row)}</div>
          </div>}
          {earlier && <Row className="card" title="Earlier years" to="/payslips/earlier" />}
        </>
      )}
    </Page>
  )
}

/** Payslips before 2026, one year at a time. No Figma frame: it follows the Payslips page (RESERVATIONS #446). */
export function EarlierPayslips() {
  const { s, toast } = useApp()
  const nav = useNavigate()
  const loading = useLoading()
  const mobile = useIsMobile()
  const [params, setParams] = useSearchParams()
  const [sel, setSel] = useState('')
  const all = earlierSlips(s)
  const years = [...new Set(all.map((m) => m.year))]
  const year = years.find((y) => String(y) === params.get('year')) ?? years[0]
  const months = all.filter((m) => m.year === year)
  const m = months.find((x) => x.id === sel) ?? months[0]
  const start = contractOf(s.flags, s.persona)?.start ?? ''
  const device = mobile ? 'phone' : 'computer'
  const head = { title: 'Earlier payslips', back: '/payslips', backLabel: 'Payslips' }
  if (!m) return <Page {...head}><div className="card"><Empty icon={<ReceiptIcon />} title="No earlier payslips">Your payslips start from the month you joined.</Empty></div></Page>
  const open = (x: Slip) => !s.online ? toast(`This payslip is not saved on this ${device}. Open it when you are back online.`) : mobile ? nav(`/payslips/${x.id}`) : setSel(x.id)
  const older = `${start.slice(6)}-${start.slice(3, 5)}` < FIRST_MONTH
  const foot = older && year === years[years.length - 1] && (
    <Alert tone="info" title="Payslips before March 2024">McGeorge started using WorkMerate HR in March 2024. For an older payslip, <TextLink to="/me/ask">contact HR</TextLink>.</Alert>
  )
  return (
    <Page {...head} actions={!mobile && s.online && year === 2025 && <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('tax-2025')}>Download 2025 tax summary</Btn>}>
      {!s.online && <Alert tone="warning" icon={<WifiSlashIcon />}>You are offline. Payslips from earlier years are not saved on this {device}. Open them when you are back online.</Alert>}
      <Tabs value={String(year)} onChange={(v) => { setSel(''); setParams({ year: v }, { replace: true }) }} tabs={years.map((y) => ({ value: String(y), label: String(y) }))} />
      {loading ? <Skeleton lines={6} /> : mobile ? (
        <>
          {s.online && year === 2025 && <Btn v="secondary" block icon={<DownloadSimpleIcon />} onClick={() => download('tax-2025')}>Download 2025 tax summary</Btn>}
          <div className="list card flush">
            {months.map((x) => <Row key={x.id} onClick={() => open(x)} lead={<ReceiptIcon />} title={x.name} sub={<span className="num">{s.online ? x.paid : 'Not saved on this phone'}</span>} end={<span className="label num">{x.net}</span>} />)}
          </div>
          {foot}
        </>
      ) : (
        <div className="cols-list-detail">
          <div className="stack gmd">
            <div className="list card flush ps-months" role="listbox" aria-label={`Payslips for ${year}`}>
              {months.map((x) => (
                <button key={x.id} type="button" role="option" aria-selected={s.online && x.id === m.id} className={cx('lrow', s.online && x.id === m.id && 'on')} onClick={() => open(x)}>
                  <span className="t"><span className="n">{x.name} {x.year}</span><span className="s num">{s.online ? x.paid : 'Not saved on this computer'}</span></span>
                  <span className="end"><span className="label num">{x.net}</span></span>
                </button>
              ))}
            </div>
            {foot}
          </div>
          {s.online && <SlipPanel m={m} />}
        </div>
      )}
    </Page>
  )
}

function Amount({ v }: { v: string }) { return <span className="label num" style={{ whiteSpace: 'nowrap' }}>{v}</span> }

export function PayslipPage() {
  const { id = '2026-11' } = useParams()
  const { toast, s } = useApp()
  const loading = useLoading()
  const m = slipFor(s, id)
  if (!m) return <Navigate to="/payslips" replace />
  const dl = () => download('payslip', m.id)
  const lineRow = (l: Line, i: number) => (
    <div key={i} className="pslip-line">
      <div className="row gsm" style={{ alignItems: 'flex-start' }}><span className="body grow">{l.k}</span><Amount v={l.v} /></div>
      {l.note && <span className="small c2">{l.note}</span>}
    </div>
  )
  return (
    <Page title={`${m.name} ${m.year}`} back={m.earlier ? `/payslips/earlier?year=${m.year}` : '/payslips'} backLabel={m.earlier ? 'Earlier payslips' : 'Payslips'} width="narrow">
      {loading ? <Skeleton lines={8} /> : (
        <>
          {m.reversed && <Alert tone="warning" title="This payslip was reversed">It no longer counts. Payroll will inform you of the next steps.</Alert>}
          {m.preview && !m.persona && <Alert tone="info">Preview: this is how your {m.name} payslip will look once it is paid.</Alert>}
          <div className="net-box">
            <span className="small c2">Net pay</span>
            <span className="kv-md">{m.net}</span>
            <span className="small c2 num">Paid into {m.bank ?? 'GTBank ••••4412'} on {m.paidFull}</span>
          </div>
          <section className="card pslip" aria-label="Earnings">
            <span className="body c2">Earnings</span>
            {m.earnings.map(lineRow)}
            <div className="pslip-line total"><div className="row gsm"><span className="label grow">Gross pay</span><Amount v={m.gross} /></div></div>
          </section>
          <section className="card pslip" aria-label="Deductions">
            <span className="body c2">Deductions</span>
            {m.deductions.map(lineRow)}
            <div className="pslip-line total"><div className="row gsm"><span className="label grow">Total deductions</span><Amount v={m.total} /></div></div>
          </section>
          <p className="small c2">{m.foot}</p>
          <Btn v="secondary" block icon={<DownloadSimpleIcon />} onClick={dl}>Download PDF</Btn>
        </>
      )}
    </Page>
  )
}

/** E2 · 03 Tax summary */
export function TaxSummary() {
  const { s } = useApp()
  const mobile = useIsMobile()
  const year = months2026(s)
  if (!year.length) return <Navigate to="/payslips" replace />
  const gross = sumOf(year, 'gross'), pension = sumOf(year, 'pension'), nhf = sumOf(year, 'nhf')
  const rent = s.requests.find((r) => r.persona === s.persona && r.type === 'rent' && r.status !== 'cancelled')
  const line = (k: string, v: string) => <div className="pslip-line"><div className="row gsm" style={{ alignItems: 'flex-start' }}><span className="body grow">{k}</span><Amount v={v} /></div></div>
  return (
    <Page title="Tax summary" back="/payslips" backLabel="Payslips" width="narrow">
      <p className="small c2 num">2026 so far · {year[year.length - 1].name} to November. The final summary is ready after December’s pay and McGeorge’s annual return (by 31/01/2027).</p>
      <section className="card pslip" aria-label="2026 so far">
        <span className="body c2">2026 so far</span>
        {line('Gross pay', naira(gross))}
        {line('Pension (8%)', `−${naira(pension)}`)}
        {nhf > 0 && line('National Housing Fund (NHF)', `−${naira(nhf)}`)}
        {line('Rent relief', rent?.status === 'approved' ? '₦180,000.00 a year · from January 2027' : rent?.status === 'waiting' ? 'Claimed · payroll is checking it' : '₦0.00 · not claimed')}
        {line('Taxable pay', naira(gross - pension - nhf))}
        <div className="pslip-line total"><div className="row gsm"><span className="label grow">PAYE (income tax) paid</span><Amount v={naira(sumOf(year, 'paye'))} /></div></div>
      </section>
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[
        ['Tax office (where you live)', taxOffice(s.persona)],
        ['Your tax ID', <span className="num">{maskedTaxId(s.persona)}</span>],
        ['Rules used', 'Nigeria Tax Act 2025'],
      ]} />
      {rent ? (
        <Btn block v="secondary" to={`/requests/${rent.id}`}>View your rent relief claim</Btn>
      ) : (
        <>
          <Alert tone="info" title="Do you pay rent?">20% of your annual rent, up to ₦500,000, is deducted from your taxable pay, so you pay less tax.</Alert>
          <Btn block to="/tax/rent-relief">Claim rent relief</Btn>
        </>
      )}
      <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('tax-2025')}>Download 2025 summary</Btn>
    </Page>
  )
}

/** E2 · 05 Claim rent relief */
export function ClaimRentRelief() {
  const { s, addRequest } = useApp()
  const nav = useNavigate()
  const [rent, setRent] = useState('')
  const [from, setFrom] = useState('01/01/2027')
  const [to, setTo] = useState('31/12/2027')
  const [landlord, setLandlord] = useState('')
  const [addr, setAddr] = useState('')
  const [proof, setProof] = useState<string>()
  const [tried, setTried] = useState(false)
  const amt = parseNaira(rent)
  const relief = Math.min(500000, amt * 0.2)
  const tax = amt ? payeWith(s, s.persona, { id: 'x', persona: s.persona, type: 'rent', title: '', sub: '', status: 'approved', created: '', data: { relief } }) : undefined
  const send = () => {
    setTried(true)
    if (!amt || !from || !to || !landlord.trim() || !addr.trim() || !proof) return
    const id = 'RR-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'rent', title: 'Rent relief', sub: `Annual rent ${naira(amt, 0)} · with payroll`, status: 'waiting', waitingOn: s.persona === 'ibrahim' ? 'Chidi Nwosu' : 'Payroll', to: `/requests/${id}`,
      rejectReason: 'The receipt does not show your name or the rent period.',
      data: { rent: amt, relief, proof, landlord: landlord.trim(), addr: addr.trim(), from, to, sentAt: s.persona === 'halima' ? '05/12/2026, 18:52' : stampOn(), stage: s.persona === 'ibrahim' ? 'finance' : 'payroll', autoDecide: outcomeFor(s.persona) },
    })
    nav(`/requests/${id}`, { replace: true })
  }
  const e = (cond: boolean, msg: string) => (tried && cond ? msg : undefined)
  return (
    <Page title="Rent relief" back="/tax" backLabel="Tax summary" width="narrow" dTitle="Claim rent relief" bar={<Btn block onClick={send}>Send to payroll</Btn>}>
      <h2 className="label c2">Your rent</h2>
      <div className="form-grid">
        <Field label="Annual rent" required prefix="₦" inputMode="numeric" value={rent} onChange={(v) => setRent(groupDigits(v))} placeholder="900,000"
          help="What you pay for a year, not the deposit or agent’s fee" error={e(!amt, 'Enter your annual rent.')} />
        <Field label="Landlord or agent" required value={landlord} onChange={setLandlord} placeholder="Alhaji Musa Danladi" error={e(!landlord.trim(), 'Enter your landlord’s or agent’s name.')} />
        <DateField label="Rent period starts" required value={from} onChange={setFrom} error={e(!from, 'Select the start date.')} />
        <DateField label="Rent period ends" required value={to} onChange={setTo} error={e(!to, 'Select the end date.')} />
        <Field className="full" label="Address you rent" required value={addr} onChange={setAddr} placeholder="14 Zoo Road, Nassarawa, Kano" help="Must be where you live" error={e(!addr.trim(), 'Enter the address.')} />
        <div className="full stack gxs">
          <Upload label="Proof" required file={proof} onFile={setProof} hint="A tenancy agreement or a rent receipt with your name, the address and the dates. PDF, JPG or PNG, up to 5 MB." />
          {tried && !proof && <span className="small ce">Add your tenancy agreement or rent receipt.</span>}
        </div>
      </div>
      {amt > 0 && (
        <div className="stack gsm">
          <h2 className="label c2">What you will receive</h2>
          <Details variant="stacked-boxed" rows={[
            ['Relief', <span className="num">{naira(relief, 0)} a year · 20% of your rent (maximum ₦500,000)</span>],
            ['Your tax each month', <span className="num">{tax ? `${naira(tax.was)} → ${naira(tax.now)}` : ''} from your January 2027 pay</span>],
          ]} />
        </div>
      )}
      <Alert tone="info">Payroll checks your document before it counts. Claiming relief you are not entitled to can lead to a tax penalty.</Alert>
    </Page>
  )
}

/** E2 · 06 sent, E2 · 07 applied, E2 · 08 not applied. */
export function RentStatus({ r }: { r: Req }) {
  const { s, updateRequest } = useApp()
  const nav = useNavigate()
  const d = r.data ?? {}
  const relief = Number(d.relief)
  const tax = payeWith(s, r.persona, r)
  if (r.status === 'approved') {
    return (
      <Page title="Rent relief" back="/tax" backLabel="Tax summary" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Rent relief applied">{naira(relief, 0)} a year is deducted from your taxable pay, starting with your January 2027 pay.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Your tax each month', <span className="num">{tax ? `${naira(tax.now)} (was ${naira(tax.was)})` : 'Lower from January'}</span>], ['Increase in net pay', <span className="num">{tax ? naira(tax.was - tax.now) : ''} more a month</span>],
          ['Payroll’s minute', String(d.minute ?? 'Tenancy agreement checked. Applied for 2027.')], ['Next year', 'Upload proof of your 2028 rent by 31/12/2027'],
        ]} />
        <Btn block to="/tax">Back to Tax summary</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Rent relief" back="/tax" backLabel="Tax summary" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Rent relief not applied">Payroll could not accept your document, so your tax stays the same for now.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Their reason', r.rejectReason], ['Options available', 'Upload a tenancy agreement, or a receipt with your name, the address and the dates.']]} />
        <div className="stack gsm">
          <Btn block onClick={() => { updateRequest(r.id, { status: 'cancelled' }); nav('/tax/rent-relief') }}>Upload again</Btn>
          <Btn block v="secondary" to="/tax">Back to Tax summary</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Rent relief" back="/tax" backLabel="Tax summary" width="narrow" noHeading>
      <ResultHead tone="info" icon={<HourglassMediumIcon />} title="Sent to payroll" overline={<Badge tone="warning">Waiting for payroll</Badge>}>Payroll checks your tenancy agreement within 5 working days. You will be notified when it is done.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Annual rent', <span className="num">{naira(Number(d.rent), 0)}</span>], ['Proof', String(d.proof)], ['Sent', <span className="num">{String(d.sentAt)}</span>]]} />
      <Btn block v="secondary" to="/tax">Back to Tax summary</Btn>
    </Page>
  )
}
