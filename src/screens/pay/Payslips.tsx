// Payslips list (E2 · 01) and the November payslip (E2 · 02). More payslips come in batch 3.
import { useParams } from 'react-router-dom'
import { ReceiptIcon, DownloadSimpleIcon, InfoIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Details, Empty, Row, Skeleton, TextLink, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'

const MONTHS = [
  { id: '2026-11', name: 'November', paid: 'Paid 25/11' },
  { id: '2026-10', name: 'October', paid: 'Paid 23/10' },
  { id: '2026-09', name: 'September', paid: 'Paid 25/09' },
  { id: '2026-08', name: 'August', paid: 'Paid 25/08' },
  { id: '2026-07', name: 'July', paid: 'Paid 24/07' },
]

export function PayslipsPage() {
  const { s, toast } = useApp()
  const loading = useLoading()
  if (s.persona === 'aisha') {
    return (
      <Page title="Payslips" tab>
        <div className="card"><Empty icon={<ReceiptIcon />} title="No payslips yet">Your first payslip shows here after your first pay on 25/05.</Empty></div>
      </Page>
    )
  }
  return (
    <Page title="Payslips" tab>
      {loading ? <Skeleton lines={6} /> : (
        <>
          <div className="card stack gxs">
            <div className="row gsm"><span className="label c2 grow">Tax in 2026 so far</span><TextLink to="/tax" caret>See summary</TextLink></div>
            <span className="kv-big">₦376,799.50</span>
            <span className="small c2">PAYE (income tax) for January to November, paid to Kano State Internal Revenue Service</span>
          </div>
          <Alert tone="info" icon={<InfoIcon />}>December pay comes early, on 24/12, because of Christmas.</Alert>
          <div className="stack gsm">
            <h2 className="h4">2026</h2>
            <div className="list card flush">
              {MONTHS.map((m) => <Row key={m.id} to={`/payslips/${m.id}`} lead={<ReceiptIcon />} title={m.name} sub={<span className="num">{m.paid}</span>} end={<span className="label num">₦233,270.50</span>} />)}
            </div>
          </div>
          <Row className="card" title="Earlier years" onClick={() => toast('Earlier years come in the next batch.')} />
        </>
      )}
    </Page>
  )
}

export function PayslipPage() {
  const { id = '2026-11' } = useParams()
  const { toast, person } = useApp()
  const loading = useLoading()
  const m = MONTHS.find((x) => x.id === id) ?? MONTHS[0]
  return (
    <Page title={`${m.name} 2026`} back="/payslips" backLabel="Payslips" width="narrow"
      actions={<Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => toast(`Downloading ${m.name} 2026 payslip (PDF)…`)} className="only-desktop">Download PDF</Btn>}>
      {loading ? <Skeleton lines={8} /> : (
        <>
          <div className="card brand stack gxs">
            <span className="label c2">Net pay</span>
            <span className="kv-big">₦233,270.50</span>
            <span className="small c2 num">Paid into GTBank ••••4412 on {m.paid.slice(5)}/2026</span>
          </div>
          <div className="stack gsm">
            <h2 className="h4">Earnings</h2>
            <Details variant="card" rows={[
              ['Basic', <span className="num">₦155,000.00</span>], ['Housing', <span className="num">₦46,500.00</span>], ['Transport', <span className="num">₦31,000.00</span>],
              ['Other allowances', <span className="num">₦77,500.00</span>], ['Gross pay', <span className="num">₦310,000.00</span>, 'total'],
            ]} />
          </div>
          <div className="stack gsm">
            <h2 className="h4">Deductions</h2>
            <div className="list card flush">
              <Row title="PAYE (income tax)" sub="Income tax under the Nigeria Tax Act 2025, paid to Kano State, where you live." end={<span className="label num">₦34,254.50</span>} />
              <Row title="Pension (8%)" sub="8% of your basic, housing and transport pay, sent to your pension (RSA) at Stanbic IBTC." end={<span className="label num">₦18,600.00</span>} />
              <Row title="National Housing Fund (NHF), 2.5% of basic" sub="A savings fund for buying a home. You chose to join; stop any time in Me › NHF." end={<span className="label num">₦3,875.00</span>} />
              <Row title="Cooperative savings" sub="Your monthly saving with McGeorge Staff Cooperative. The money is still yours." end={<span className="label num">₦20,000.00</span>} />
              <Row title={<b>Total deductions</b>} end={<span className="label num">₦76,729.50</span>} />
            </div>
          </div>
          <Alert tone="info">McGeorge also paid ₦23,250.00 into your pension (10%). Your staff loan repayments start with January’s pay.</Alert>
          <Btn block icon={<DownloadSimpleIcon />} onClick={() => toast(`Downloading ${m.name} 2026 payslip (PDF)…`)} className="only-mobile">Download PDF</Btn>
          {person.id !== 'halima' && <p className="small c2">Prototype: every demo person sees Halima’s payslip figures until batch 3.</p>}
        </>
      )}
    </Page>
  )
}
