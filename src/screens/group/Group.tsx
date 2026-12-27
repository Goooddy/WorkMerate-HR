// The group view (PRD ENT-01): every company in the account side by side, adding a company (Figma A9 · 01–03) and group
// reports. Figma has the companies list and the add form on the computer only; the rest follows the MD portal's patterns.
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChartBarIcon, DownloadSimpleIcon, GlobeIcon, InfoIcon, MoneyIcon, PlusIcon, StampIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Field, FilterChip, Kpi, Row, Select, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { PayTable, Two } from '../pay/parts'
import { greeting } from '../home/Home'
import { waitingList } from '../md/state'
import { useApp } from '../../store/app'
import { naira } from '../../data/dates'
import { LGAS_BY_STATE } from '../../data/places'
import { APPROVERS, COPY, SALARY_ACCOUNTS, companies, companyHome, epcRun, type Company } from '../../data/group'
import { GROUP_REPORTS, MONTH_NAME, groupReport, totalsOf, type Month, type ReportKind } from '../../data/epc'
import { download } from '../../docs'

const opts = (a: string[]) => a.map((x) => ({ value: x, label: x }))
const statusBadge = (c: Company) => <Badge tone={c.status === 'Active' ? 'success' : 'info'}>{c.status}</Badge>
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** What waits for the MD in each company. */
export function useWaiting() {
  const { s } = useApp()
  return (id: string) => (id === 'mcg' ? waitingList(s).length : id === 'epc' && !epcRun(s.flags) ? 1 : 0)
}

export function GroupHome() {
  const { s, person } = useApp()
  const loading = useLoading()
  const waiting = useWaiting()
  const list = companies(s.flags)
  const t = list.map((c) => ({ c, t: totalsOf(c.id, 'dec'), w: waiting(c.id) }))
  const staff = t.reduce((a, x) => a + x.t.staff, 0), gross = t.reduce((a, x) => a + x.t.gross, 0), w = t.reduce((a, x) => a + x.w, 0)
  const open = t.filter((x) => x.w > 0)
  return (
    <Page title="Group Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h1 only-desktop">{greeting()}, {person.first}</h1>
        <p className="body c2 num">Tuesday 22/12/2026 · {list.length} companies in the McGeorge account</p>
      </div>
      {loading ? <Skeleton lines={4} kpis={4} /> : (
        <>
          <div className="kpi-grid four md-kpis">
            <Kpi label="Staff" value={<span className="num">{staff}</span>} meta={`In ${(() => { const n = t.filter((x) => x.t.staff).length; return n === 1 ? '1 company' : `${n} companies` })()}`} icon={<UsersThreeIcon />} to="/group/reports/staff" />
            <Kpi label="December payroll cost" value={<span className="num">{naira(gross)}</span>} meta="Gross pay, all companies" icon={<MoneyIcon />} to="/group/reports/cost" />
            <Kpi label="Awaiting your action" value={<span className="num">{w}</span>} meta={w ? `In ${open.length === 1 ? '1 company' : `${open.length} companies`}` : 'No pending items'} icon={<StampIcon />} />
            <Kpi label="Companies" value={<span className="num">{list.length}</span>} meta={`${list.filter((c) => c.status === 'Active').length} active`} icon={<GlobeIcon />} to="/group/companies" />
          </div>
          <section className="stack gsm">
            <h2 className="label c2">Companies</h2>
            <PayTable cols={[{ label: 'Company', w: '34%' }, { label: 'Staff', right: true }, { label: 'December gross pay', right: true }, { label: 'Awaiting your action', right: true }, { label: 'Status' }]}
              rows={t.map(({ c, t: x, w: n }) => ({ key: c.id, to: companyHome(c.id), cells: [<Two a={c.name} b={`Pays PAYE to ${c.irs}`} />, <span className="num">{x.staff}</span>, <span className="num">{x.gross ? naira(x.gross) : '—'}</span>, <span className="num">{n}</span>, statusBadge(c)],
                title: c.name, sub: `${x.staff} staff · ${x.gross ? naira(x.gross) : 'no pay yet'} · ${n ? `${n} awaiting your action` : 'no pending items'}`, end: statusBadge(c) }))} />
            <p className="small c2">Select a company to work in it. You can return to this view at any time from the company menu at the top.</p>
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Awaiting your action, by company</h2>
            {open.length === 0 ? <div className="card"><p className="body c2">There are no pending items in any company.</p></div> : (
              <div className="list card flush">
                {open.map(({ c, w: n }) => <Row key={c.id} lead={<StampIcon />} leadPlain title={c.name} sub={c.id === 'epc' ? 'Pay run · December 2026' : `${plural(n, 'item')} in Approvals`} end={<Badge tone="warning">{n} waiting</Badge>} to={c.id === 'mcg' ? '/md/approvals' : '/company/epc/payroll/dec'} />)}
              </div>
            )}
          </section>
        </>
      )}
    </Page>
  )
}

/** A9 · 01 / A9 · 03 */
export function GroupCompanies() {
  const { s } = useApp()
  const mobile = useIsMobile()
  const add = <Btn block={mobile} icon={<PlusIcon />} to="/group/companies/add">Add a company</Btn>
  return (
    <Page title="Group Companies" tab sub="Each company has its own payroll, tax state, bank accounts and settings. Group reports add them up." actions={mobile ? undefined : add} bar={mobile ? add : undefined}>
      <PayTable cols={[{ label: 'Company', w: '32%' }, { label: 'Staff' }, { label: 'Pays PAYE to', w: '24%' }, { label: 'Payroll' }, { label: 'Status' }]}
        rows={companies(s.flags).map((c) => { const n = totalsOf(c.id, 'dec').staff; return { key: c.id, to: companyHome(c.id),
          cells: [<Two a={c.name} b={`${c.rc} · ${c.kind}`} />, <span className="num">{n}</span>, c.irs, <span className="num">{c.payDay}</span>, statusBadge(c)],
          title: c.name, sub: `${n} staff · ${c.irs} · ${c.payDay}`, end: statusBadge(c) } })} />
      <Alert tone="info" icon={<InfoIcon />}>People can belong to one company at a time. Moving someone between companies is a transfer: it ends their record in one and starts it in the other, with pension and tax handled for both.</Alert>
    </Page>
  )
}

const SAMPLE = { name: 'McGeorge Facilities Ltd', rc: 'RC 1842650', state: 'Kaduna', tin: '2203145518', bank: 'Access Bank ••••3316' }
/** A company's own prefix for registry numbers: "McGeorge EPC Ltd" → EPC, "McGeorge Facilities Ltd" → FAC. */
function prefixFor(name: string, taken: string[]) {
  const word = name.replace(/[^\p{L}\d ]/gu, '').split(/\s+/).filter((w) => w && !/^(mcgeorge|ltd|limited|plc)$/i.test(w))[0] ?? 'CO'
  const p = word.slice(0, 3).toUpperCase()
  let out = p
  for (let i = 2; taken.includes(out); i++) out = p.slice(0, 2) + i
  return out
}

/** A9 · 02 */
export function AddCompany() {
  const { s, setFlag, toast } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const list = companies(s.flags)
  const first = !list.some((c) => c.name === SAMPLE.name)
  const [f, setF] = useState(first ? SAMPLE : { name: '', rc: '', state: '', tin: '', bank: '' })
  const [approver, setApprover] = useState(APPROVERS[0])
  const [copy, setCopy] = useState<string[]>(COPY.slice(0, 4))
  const [tried, setTried] = useState(false)
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  const digits = (x: string) => x.replace(/\D/g, '')
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
  const err = {
    name: !f.name.trim() ? 'Enter the company name.' : list.some((c) => same(c.name, f.name)) ? 'This company is already in your account.' : '',
    rc: digits(f.rc).length < 5 ? 'Enter the RC number on the company’s certificate.' : list.some((c) => digits(c.rc) === digits(f.rc)) ? 'Another company in your account has this RC number.' : '',
    state: !f.state ? 'Select the state.' : '',
    tin: digits(f.tin).length < 8 ? 'Enter the company’s tax ID.' : '',
    bank: !f.bank ? 'Select the salary account.' : '',
  }
  const show = (k: keyof typeof err) => (tried && err[k] ? err[k] : undefined)
  const prefix = prefixFor(f.name, list.map((c) => c.prefix))
  const create = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) return
    const c: Company = { id: prefix.toLowerCase(), name: f.name.trim(), short: f.name.trim().replace(/ (ltd|limited|plc)\.?$/i, ''), rc: `RC ${digits(f.rc)}`, kind: 'subsidiary', irs: f.state === 'Federal Capital Territory' ? 'FCT IRS' : `${f.state} State IRS`, state: f.state, tin: `••••••${digits(f.tin).slice(-4)}`, bank: f.bank, payDay: '25th monthly', approver, prefix, status: 'Setting up', copied: copy, at: new Date().toISOString() }
    setFlag('grp:co:' + c.id, c)
    nav('/group/companies', { replace: true })
    toast({ text: copy.includes('Grades and pay bands') ? `${c.name} created. Add its staff before the first pay run.` : `${c.name} created. Finish its grades and pay before the first pay run.`, tone: 'success' })
  }
  const btn = <Btn block disabled={!s.online} onClick={create}>Create company</Btn>
  return (
    <Page title="Add a company" dTitle={f.name.trim() ? `Add ${f.name.trim()}` : undefined} back="/group/companies" backLabel="Group Companies" sub="Set up a subsidiary. Choose what it copies from McGeorge Consulting Ltd; you can change anything later." bar={mobile ? btn : undefined}>
      <div className={mobile ? 'stack glg' : 'cols-main-side'}>
        <section className="card pad-xl">
          <div className="form-grid">
            <Field label="Company name" required value={f.name} onChange={set('name')} error={show('name')} />
            <Field label="RC number" required value={f.rc} onChange={set('rc')} error={show('rc')} />
            <Select label="State for PAYE" required value={f.state} onChange={set('state')} options={opts(Object.keys(LGAS_BY_STATE))} error={show('state')} />
            <Field label="Tax ID (TIN)" required inputMode="numeric" value={f.tin} onChange={set('tin')} error={show('tin')} />
            <Select label="Salary account" required value={f.bank} onChange={set('bank')} options={opts(SALARY_ACCOUNTS.filter((b) => !list.some((c) => c.bank === b)))} error={show('bank')} />
            <Select label="Second approver" required value={approver} onChange={setApprover} options={opts(APPROVERS)} />
          </div>
        </section>
        <section className="card pad-xl stack gmd">
          <h2 className="h3">Copy from McGeorge Consulting Ltd</h2>
          {COPY.map((x) => <Check key={x} checked={copy.includes(x)} onChange={(v) => setCopy((c) => (v ? COPY.filter((y) => y === x || c.includes(y)) : c.filter((y) => y !== x)))}>{x}</Check>)}
          <p className="small c2 num">Registry numbers get their own prefix ({prefix}/HR/2026/0001).{copy.includes('Grades and pay bands') ? '' : ' Grades and pay start empty, so the new company can set its own.'}</p>
          {!mobile && btn}
        </section>
      </div>
    </Page>
  )
}

export function GroupReports() {
  return (
    <Page title="Group Reports" tab sub="Each report adds up every company, and can be limited to one. Each downloads as Excel or PDF.">
      <div className="list card flush">
        {(Object.keys(GROUP_REPORTS) as ReportKind[]).map((k) => <Row key={k} lead={<ChartBarIcon />} leadPlain title={GROUP_REPORTS[k].title} sub={GROUP_REPORTS[k].sub} to={`/group/reports/${k}`} />)}
      </div>
    </Page>
  )
}

export function GroupReport() {
  const { s } = useApp()
  const mobile = useIsMobile()
  const { kind = '' } = useParams()
  const [co, setCo] = useState('all')
  const [m, setM] = useState<Month>('dec')
  if (!(kind in GROUP_REPORTS)) return <Navigate to="/group/reports" replace />
  const k = kind as ReportKind
  // Staff by location is as of today, so it has no month.
  const month: Month = k === 'staff' ? 'dec' : m
  const r = groupReport(s.flags, k, month, co)
  const show = (v: string | number, i: number) => (r.cols[i].f === 'money' ? naira(Number(v)) : String(v))
  const line = (row: (string | number)[]) => row.slice(1).map((v, i) => (r.cols[i + 1].f === 'int' ? `${v} staff` : r.cols[i + 1].f === 'money' && r.cols[i + 1].t !== 'Amount' ? `${r.cols[i + 1].t.toLowerCase()} ${show(v, i + 1)}` : show(v, i + 1))).filter(Boolean).join(' · ')
  const arg = JSON.stringify({ kind: k, m: month, co })
  return (
    <Page title={GROUP_REPORTS[k].title} back="/group/reports" backLabel="Group Reports" sub={k === 'staff' ? 'As of 22/12/2026' : `${MONTH_NAME[month]} · ${k === 'cost' ? 'employer pension is 10% of basic, housing and transport' : month === 'nov' ? 'Paid in December 2026, except National Housing Fund (NHF), which is due on 25/12/2026' : 'due from January 2027'}`}>
      <div className="row gsm wrap-row">
        <FilterChip label="Company" value={co} onChange={setCo} options={[{ value: 'all', label: 'All companies' }, ...companies(s.flags).map((c) => ({ value: c.id, label: c.name }))]} />
        {k !== 'staff' && <FilterChip label="Month" value={m} onChange={(v) => setM(v as Month)} options={(['dec', 'nov'] as Month[]).map((x) => ({ value: x, label: MONTH_NAME[x] }))} />}
      </div>
      <PayTable cols={r.cols.map((c, i) => ({ label: c.t, right: c.f !== 'text', w: i === 0 ? '32%' : undefined }))}
        rows={r.rows.length ? [...r.rows.map((row, n) => ({ key: String(n), cells: row.map((v, i) => <span className="num">{show(v, i)}</span>), title: row[0], sub: line(row) })),
          { key: 'total', cells: r.total.map((v, i) => <b className="num">{show(v, i)}</b>), title: <b>Total</b>, sub: line(r.total) }] : []}
        empty={<p className="body c2">This company has no staff or payments yet.</p>} />
      <div className={mobile ? 'stack gsm' : 'row gsm'}>
        <Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('group-pdf', arg)}>Download PDF</Btn>
        <Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('group-xlsx', arg)}>Download Excel</Btn>
      </div>
    </Page>
  )
}
