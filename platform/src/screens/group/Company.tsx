// One subsidiary's own workspace: its staff, payroll, remittances and settings, separate from McGeorge Consulting's.
// No Figma frames (RESERVATIONS); it follows the MD portal's view-only payroll, compliance and rules pages.
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BankIcon, CheckCircleIcon, DownloadSimpleIcon, HourglassMediumIcon, InfoIcon, MagnifyingGlassIcon, MoneyIcon, SignatureIcon, StampIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Field, FilterChip, Kpi, Row, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { PayTable, Two } from '../pay/parts'
import { DecideSheet } from '../md/parts'
import { ActingRulesCard, ActingRulesEdit } from '../md/ActingRules'
import { useApp } from '../../store/app'
import { naira } from '../../data/dates'
import { APPROVERS, PAY_DAYS, SALARY_ACCOUNTS, companies, companyOf, epcRun, grades, type Company, type CompanySettings, type RunDecision } from '../../data/group'
import { EPC_DEPTS, EPC_GRADES, EPC_PEOPLE, EPC_STAFF, MONTH_NAME, epcRegister, epcTotals, payeOf, placesOf, totalsOf, type Month } from '../../data/epc'
import { download } from '../../docs'

/** The company in the address, or a way out when there isn't one. */
function withCompany(View: (p: { c: Company }) => React.ReactElement) {
  return function CompanyRoute() {
    const { s } = useApp()
    const { id } = useParams()
    if (id === 'mcg') return <Navigate to="/md" replace />
    const c = companyOf(s.flags, id)
    // Each company starts fresh: filters and forms never carry over from another one.
    return c ? <View key={c.id} c={c} /> : <Navigate to="/group/companies" replace />
  }
}
const runBadge = (d?: RunDecision): [string, string] => (!d ? ['Awaiting your action', 'warning'] : d.status === 'approved' ? ['Approved', 'success'] : ['Returned', 'warning'])

export const CompanyHome = withCompany(({ c }) => {
  const mobile = useIsMobile()
  const { s } = useApp()
  const loading = useLoading()
  const [copying, setCopying] = useState(false)
  const { setFlag, toast } = useApp()
  const dec = totalsOf(c.id, 'dec')
  const head = <div className="stack g2xs"><h1 className="h1 only-desktop">{c.name}</h1><p className="body c2 num">{c.rc} · {c.kind} of McGeorge Consulting Ltd · pays PAYE to {c.irs}</p></div>
  if (!dec.staff) {
    const has = grades(s.flags, c.id)
    const steps: [string, string, boolean][] = [
      ['Company details', `${c.rc} · ${c.bank}`, true],
      ['Copied from McGeorge Consulting Ltd', c.copied?.length ? c.copied.join(', ') : 'Nothing copied', true],
      ['Grades and pay bands', has ? 'Copied from McGeorge Consulting Ltd' : 'Not set up yet', has],
      ['Staff', 'No staff added yet. This company’s HR manager adds them or imports a list.', false],
      ['First pay run', 'Available when grades and staff are in place', false],
    ]
    return (
      <Page title={c.short} tab noHeading>
        {head}
        <Alert tone="info" icon={<InfoIcon />} title="This company is being set up">Complete the steps below before its first pay run. Nothing here affects the other companies in your account.</Alert>
        <section className="stack gsm">
          <h2 className="label c2">Setup</h2>
          <div className="list card flush">
            {steps.map(([a, b, ok]) => <Row key={a} lead={ok ? <CheckCircleIcon /> : <HourglassMediumIcon />} leadPlain title={a} sub={<span className="num">{b}</span>} end={<Badge tone={ok ? 'success' : undefined}>{ok ? 'Done' : 'To do'}</Badge>} chevron={false} />)}
          </div>
        </section>
        {!has && <div><Btn onClick={() => setCopying(true)}>Copy grades and pay bands</Btn></div>}
        {copying && (
          <Sheet title="Copy grades and pay bands" onClose={() => setCopying(false)}>
            <p className="body c2">{c.name} receives its own copy of McGeorge Consulting Ltd’s grades. Later changes in one company do not change the other.</p>
            <div className="row gsm sheet-btns"><Btn onClick={() => { setFlag('grp:grades:' + c.id, true); setCopying(false); toast({ text: `Grades and pay bands copied to ${c.name}.`, tone: 'success' }) }}>Copy</Btn><Btn v="secondary" onClick={() => setCopying(false)}>Cancel</Btn></div>
          </Sheet>
        )}
      </Page>
    )
  }
  const d = epcRun(s.flags), [word, tone] = runBadge(d)
  const nov = epcTotals('nov')
  return (
    <Page title={c.short} tab noHeading>
      {head}
      {loading ? <Skeleton lines={4} kpis={4} /> : (
        <>
          <div className="kpi-grid four md-kpis">
            <Kpi label="Staff" value={<span className="num">{dec.staff}</span>} meta={placesOf(c.id).map(([a, n]) => `${a.replace(/ (office|site)$/, '')} ${n}`).join(' · ')} icon={<UsersThreeIcon />} to={`/company/${c.id}/staff`} />
            <Kpi label="December payroll cost" value={<span className="num">{naira(dec.gross)}</span>} meta="Gross pay" icon={<MoneyIcon />} to={`/company/${c.id}/payroll/dec`} />
            <Kpi label="Awaiting your action" value={<span className="num">{d ? 0 : 1}</span>} meta={d ? 'No pending items' : 'December pay run'} icon={<StampIcon />} to={`/company/${c.id}/payroll/dec`} />
            <Kpi label={`PAYE to ${c.irs}`} value={<span className="num">{naira(payeOf(dec))}</span>} meta="December 2026 · due 10/01/2027" icon={<BankIcon />} to={`/company/${c.id}/remittances`} />
          </div>
          <section className="stack gsm">
            <h2 className="label c2">Pay runs</h2>
            <div className="list card flush">
              <Row lead={mobile ? undefined : <MoneyIcon />} leadPlain title="December 2026" sub={<span className="num"><span className="nowrap">{naira(epcTotals('dec').net)} net</span>{!mobile && <> · {dec.staff} staff · from {EPC_PEOPLE.hr}</>}</span>} end={<Badge tone={tone}>{word}</Badge>} to={`/company/${c.id}/payroll/dec`} />
              <Row lead={mobile ? undefined : <MoneyIcon />} leadPlain title="November 2026" sub={<span className="num"><span className="nowrap">{naira(nov.net)} net</span>{!mobile && <> · {nov.staff} staff · paid 25/11/2026</>}</span>} end={<Badge tone="success">Paid</Badge>} to={`/company/${c.id}/payroll/nov`} />
            </div>
          </section>
        </>
      )}
    </Page>
  )
})

export const CompanyStaff = withCompany(({ c }) => {
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('all')
  const [site, setSite] = useState('all')
  const mobile = useIsMobile()
  if (c.id !== 'epc') return <Page title="Staff" tab sub={c.name}><div className="card"><Empty icon={<UsersThreeIcon />} title="No staff yet">{c.name} has its own staff list. People added here are not part of any other company.</Empty></div></Page>
  const rows = EPC_STAFF.filter((x) => (dept === 'all' || x.dept === dept) && (site === 'all' || x.site === site) && `${x.name} ${x.id} ${x.title}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Page title="Staff" tab sub={<span className="num">{EPC_STAFF.length} staff in {c.name}. Records are kept by {EPC_PEOPLE.hr} ({EPC_PEOPLE.hrRole}).</span>}>
      <div className={mobile ? 'stack gmd' : 'row gmd wrap-row grp-filters'}>
        <Field label="Search" icon={<MagnifyingGlassIcon />} placeholder="Name, job title or staff ID" value={q} onChange={setQ} />
        <div className="row gsm wrap-row">
          <FilterChip label="Department" value={dept} onChange={setDept} options={[{ value: 'all', label: 'All departments' }, ...EPC_DEPTS.map((x) => ({ value: x, label: x }))]} />
          <FilterChip label="Location" value={site} onChange={setSite} options={[{ value: 'all', label: 'All locations' }, ...placesOf('epc').map(([x]) => ({ value: x, label: x }))]} />
        </div>
      </div>
      <p className="small c2 num" role="status">{rows.length} of {EPC_STAFF.length} staff</p>
      <PayTable cols={[{ label: 'Name', w: '26%' }, { label: 'Job title', w: '22%' }, { label: 'Department' }, { label: 'Location' }, { label: 'Grade' }]}
        rows={rows.map((x) => ({ key: x.id, cells: [<Two a={x.name} b={x.id} />, x.title, x.dept, x.site, <span className="num">Grade {x.grade}</span>], title: x.name, sub: `${x.title} · ${x.site} · ${x.id} · Grade ${x.grade}` }))}
        empty={<p className="body c2">No staff match this search.</p>} />
    </Page>
  )
})

export const CompanyPayroll = withCompany(({ c }) => {
  const mobile = useIsMobile()
  const { s } = useApp()
  if (c.id !== 'epc') return <Page title="Payroll" tab sub={c.name}><div className="card"><Empty icon={<MoneyIcon />} title="No pay runs yet">The first pay run can start when {c.name} has its grades and staff. Its salaries are paid from {c.bank}.</Empty></div></Page>
  const [word, tone] = runBadge(epcRun(s.flags))
  const dec = epcTotals('dec'), nov = epcTotals('nov')
  return (
    <Page title="Payroll" tab sub={`${EPC_PEOPLE.hr} runs pay for ${c.name} and ${EPC_PEOPLE.finance} reviews it. ${c.approver.replace(/ \(.*/, '')} gives the second approval.`}>
      <section className="stack gsm">
        <h2 className="label c2">Pay runs</h2>
        <div className="list card flush">
          <Row lead={mobile ? undefined : <MoneyIcon />} leadPlain title="December 2026" sub={<span className="num"><span className="nowrap">{naira(dec.net)} net</span>{!mobile && <> · {dec.staff} staff · pay day 24/12/2026</>}</span>} end={<Badge tone={tone}>{word}</Badge>} to="/company/epc/payroll/dec" />
          <Row lead={mobile ? undefined : <MoneyIcon />} leadPlain title="November 2026" sub={<span className="num"><span className="nowrap">{naira(nov.net)} net</span>{!mobile && <> · {nov.staff} staff · paid 25/11/2026</>}</span>} end={<Badge tone="success">Paid</Badge>} to="/company/epc/payroll/nov" />
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Grades and pay bands</h2>
        <PayTable cols={[{ label: 'Grade' }, { label: 'Applies to', w: '40%' }, { label: 'Staff', right: true }, { label: 'Gross pay a month', right: true }]}
          rows={EPC_GRADES.map((g, i) => { const n = EPC_STAFF.filter((x) => x.grade === i + 1).length; return { key: g.grade, cells: [<span className="num">{g.grade}</span>, g.who, <span className="num">{n}</span>, <span className="num">{naira(g.gross)}</span>], title: `${g.grade} · ${g.who}`, sub: `${n} staff · ${naira(g.gross)} a month` } })} />
        <p className="small c2">These grades belong to {c.name} only. McGeorge Consulting Ltd has its own.</p>
      </section>
    </Page>
  )
})

const NOW = '22/12/2026, 10:20'
export function CompanyRun() {
  const { s, setFlag, toast, person } = useApp()
  const mobile = useIsMobile()
  const { id, m = '' } = useParams()
  const [open, setOpen] = useState<'approve' | 'return' | null>(null)
  if (id !== 'epc' || (m !== 'dec' && m !== 'nov')) return <Navigate to={id ? `/company/${id}/payroll` : '/group'} replace />
  const month = m as Month
  const t = epcTotals(month), reg = epcRegister(month)
  const d = month === 'dec' ? epcRun(s.flags) : undefined
  const waiting = month === 'dec' && !d
  const c = companyOf(s.flags, 'epc')!
  const decide = (status: RunDecision['status'], text: string) => {
    setFlag('grp:epc:run', { status, text: text || undefined, at: NOW, by: person.id } satisfies RunDecision)
    setOpen(null)
    toast({ text: status === 'approved' ? `McGeorge EPC Ltd’s December pay run approved. Staff are paid on 24/12/2026.` : `Pay run returned to ${EPC_PEOPLE.hr}.`, tone: 'success' })
  }
  const btns = waiting && <><Btn block={mobile} icon={<SignatureIcon />} disabled={!s.online} onClick={() => setOpen('approve')}>Approve and sign</Btn><Btn block={mobile} v="secondary" disabled={!s.online} onClick={() => setOpen('return')}>Return</Btn></>
  const dl = <Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('epc-register', month)}>Download Excel</Btn>
  return (
    <Page title={`Pay run · ${MONTH_NAME[month]}`} back="/company/epc/payroll" backLabel="Payroll" sub={month === 'dec' ? `McGeorge EPC Ltd · from ${EPC_PEOPLE.hr} · 21/12/2026, 15:40` : 'McGeorge EPC Ltd · paid 25/11/2026'} bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      {d?.status === 'approved' && <Alert tone="success" title="Pay run approved"><span className="num">Signed {d.at}. Salaries are paid from {c.bank} on 24/12/2026.{d.text ? ` Minute: ${d.text}` : ''}</span></Alert>}
      {d?.status === 'returned' && <Alert tone="warning" title={`Returned to ${EPC_PEOPLE.hr}`}><span className="num">{d.at}. Reason: {d.text} Nothing is paid until it is corrected and resubmitted.</span></Alert>}
      <div className="pay-home-grid">
        <section className="card stack gsm">
          <h2 className="label">Totals</h2>
          <Details rows={([['Gross pay', t.gross], ['PAYE (income tax)', t.payeTotal], ['Pension (8%)', t.employee]] as [string, number][]).map(([a, n]) => [a, <span className="num">{naira(n)}</span>] as [React.ReactNode, React.ReactNode]).concat([[<b>Net pay</b>, <b className="num">{naira(t.net)}</b>]])} />
        </section>
        <section className="card stack gsm">
          <h2 className="label">Details</h2>
          <Details rows={[['Staff', <span className="num">{t.staff}</span>], ['Paid from', <span className="num">{c.bank}</span>], ['PAYE goes to', c.irs], ['Finance review', <span className="num">{EPC_PEOPLE.finance} · {month === 'dec' ? '22/12/2026, 08:55' : '24/11/2026, 11:10'}</span>], ['Reference', <span className="num">EPC/FIN/2026/{month === 'dec' ? '0034' : '0029'}</span>]]} />
        </section>
      </div>
      {!mobile && btns && <div className="row gsm">{btns}</div>}
      <section className="stack gsm">
        <h2 className="label c2 num">Register · {t.staff} staff</h2>
        <PayTable cols={[{ label: 'Name', w: '30%' }, { label: 'Gross pay', right: true }, { label: 'PAYE', right: true }, { label: 'Pension', right: true }, { label: 'Net pay', right: true }]}
          rows={reg.map((x) => ({ key: x.who.id, cells: [<Two a={x.who.name} b={`${x.who.title} · ${x.who.id}`} />, ...[x.gross, x.paye, x.pension, x.net].map((n) => <span className="num">{naira(n)}</span>)], title: x.who.name, sub: `Gross ${naira(x.gross)} · PAYE ${naira(x.paye)} · pension ${naira(x.pension)} · net ${naira(x.net)}` }))} />
        <div>{dl}</div>
      </section>
      {open === 'approve' && <DecideSheet d={{ button: 'Approve and sign', title: 'Approve the December pay run?', text: `${naira(t.net)} net for ${t.staff} staff of McGeorge EPC Ltd, paid on 24/12/2026 from ${c.bank}. Your signature on file is added.`, label: 'Minute (optional)', head: '', result: '', rows: [] }} onClose={() => setOpen(null)} onDone={(x) => decide('approved', x)} />}
      {open === 'return' && <DecideSheet d={{ button: 'Return', title: `Return to ${EPC_PEOPLE.hr}`, text: `${EPC_PEOPLE.hr} corrects the pay run and resubmits it. ${EPC_PEOPLE.finance} is also notified.`, label: `Reason (visible to ${EPC_PEOPLE.hr})`, required: true, head: '', result: '', rows: [] }} onClose={() => setOpen(null)} onDone={(x) => decide('returned', x)} />}
    </Page>
  )
}

export const CompanyRemittances = withCompany(({ c }) => {
  if (c.id !== 'epc') return <Page title="Remittances" tab sub={c.name}><div className="card"><Empty icon={<BankIcon />} title="No remittances yet">After the first pay run, PAYE (income tax) for {c.name} is paid to {c.irs}.</Empty></div></Page>
  const list = (m: Month) => {
    const t = epcTotals(m), paid = m === 'nov'
    const rows: [string, number, string][] = [[`PAYE (income tax) · ${c.irs}`, payeOf(t), paid ? 'Paid 08/12/2026' : 'Due 10/01/2027'], ['Pension · employee 8% and employer 10%', t.pension, paid ? 'Paid 02/12/2026' : 'Due 7 working days after pay day'], ['Employee compensation (NSITF)', t.nsitf, paid ? 'Paid 02/12/2026' : 'Due 31/01/2027']]
    return (
      <section className="stack gsm">
        <h2 className="label c2 num">{MONTH_NAME[m]} payroll</h2>
        <div className="list card flush">{rows.map(([a, n, b]) => <Row key={a} lead={<BankIcon />} leadPlain title={a} sub={<span className="num">{naira(n)} · {b}</span>} end={<Badge tone={paid ? 'success' : undefined}>{paid ? 'Paid' : 'Not due'}</Badge>} chevron={false} />)}</div>
      </section>
    )
  }
  return (
    <Page title="Remittances" tab sub={`${c.name} pays its own tax and pension. Its PAYE goes to ${c.irs}, not to Lagos or Kano State.`}>
      {list('dec')}{list('nov')}
      <p className="small c2">No one at {c.name} is a member of the National Housing Fund (NHF), so there is no NHF payment.</p>
    </Page>
  )
})

export const CompanySettingsPage = withCompany(({ c }) => {
  const { s } = useApp()
  const mobile = useIsMobile()
  const btn = <Btn block={mobile} to={`/company/${c.id}/settings/edit`}>Edit settings</Btn>
  const copied = c.copied ?? []
  return (
    <Page title="Company Settings" tab sub={`These settings apply to ${c.name} only.`} actions={mobile ? undefined : btn} bar={mobile ? btn : undefined}>
      <div className="pay-home-grid">
        <section className="card stack gsm">
          <h2 className="label">Company</h2>
          <Details rows={[['Name', c.name], ['RC number', <span className="num">{c.rc}</span>], ['State for PAYE', c.state], ['Pays PAYE to', c.irs], ['Tax ID (TIN)', <span className="num">{c.tin}</span>], ['Registry numbers', <span className="num">{c.prefix}/HR/2026/0001 onwards</span>]]} />
        </section>
        <section className="card stack gsm">
          <h2 className="label">Payroll</h2>
          <Details rows={[['Salary account', <span className="num">{c.bank}</span>], ['Payroll', <span className="num">{c.payDay}</span>], ['Second approver', c.approver], ['Grades and pay bands', c.id === 'epc' ? 'Its own · 7 grades' : grades(s.flags, c.id) ? 'Copied from McGeorge Consulting Ltd' : 'Not set up yet'], ['Cooperative', copied.includes('Cooperative') ? 'Copied from McGeorge Consulting Ltd' : 'None']]} />
        </section>
      </div>
      <ActingRulesCard company={c.id} to={`/company/${c.id}/settings/acting`} />
      <section className="stack gsm">
        <h2 className="label c2">Copied from McGeorge Consulting Ltd when it was created</h2>
        <div className="card"><p className="body">{copied.length ? copied.join(', ') : 'Nothing was copied.'}</p></div>
        <p className="small c2">A copy is separate. Later changes in McGeorge Consulting Ltd do not change it.</p>
      </section>
    </Page>
  )
})

/** Roles that lead a team: engineers and supervisors upwards. */
const EPC_ROLES = [...new Set(EPC_STAFF.filter((x) => x.grade >= 4).map((x) => x.title))]
export const CompanyActingRules = withCompany(({ c }) => <ActingRulesEdit company={c.id} name={c.name} roles={c.id === 'epc' ? EPC_ROLES : []} back={`/company/${c.id}/settings`} backLabel="Company Settings" />)

export const CompanySettingsEdit = withCompany(({ c }) => {
  const { s, setFlag, toast } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [f, setF] = useState<CompanySettings>({ bank: c.bank, payDay: c.payDay, approver: c.approver })
  const used = companies(s.flags).filter((x) => x.id !== c.id).map((x) => x.bank)
  const o = (a: string[]) => a.map((x) => ({ value: x, label: x }))
  const at = `/company/${c.id}/settings`
  const save = () => { setFlag('grp:set:' + c.id, f); nav(at, { replace: true }); toast({ text: `${c.name} settings saved. The other companies are not affected.`, tone: 'success' }) }
  const btns = <><Btn block={mobile} disabled={!s.online} onClick={save}>Save</Btn><Btn block={mobile} v="secondary" onClick={() => nav(at)}>Cancel</Btn></>
  return (
    <Page title="Edit settings" back={at} backLabel="Company Settings" width="form" sub={`${c.name} · changes apply from the January 2027 pay run.`} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        <Select label="Salary account" required value={f.bank} onChange={(bank) => setF({ ...f, bank })} options={o(SALARY_ACCOUNTS.filter((b) => !used.includes(b)))} />
        <Select label="Payroll" required value={f.payDay} onChange={(payDay) => setF({ ...f, payDay })} options={o(PAY_DAYS)} />
        <Select className="full" label="Second approver" required value={f.approver} onChange={(approver) => setF({ ...f, approver })} options={o(APPROVERS)} />
      </div>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
})
