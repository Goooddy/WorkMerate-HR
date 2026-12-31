// HR reports (no Figma frame). The list follows the payroll and MD report pages (F13 · 02, M25); every figure comes from
// the staff directory, the timesheet and the leave balances, so the reports agree with those pages.
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ChartBarIcon, DownloadSimpleIcon, FileXIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Btn, Empty, FilterChip, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { download } from '../../docs'
import type { HrReportKind } from '../../data/directory'
import { TableFoot, usePages } from './parts'
import { useHr } from './state'
import { useDirectory } from './useDirectory'

const P = '/hr/reports'
const LIST: [string, string, string][] = [
  ['Headcount', 'Staff by department and branch', `${P}/headcount`],
  ['Starters and Leavers', 'Who joined and left in 2026, and staff turnover', `${P}/turnover`],
  ['Leave', 'Days taken, booked and left for the teams in Kano', `${P}/leave`],
  ['Attendance', 'Days worked, late arrivals and absence by department', `${P}/attendance`],
]
export function HrReports() {
  return (
    <Page title="Reports" sub="Reports filter by department and branch, and download as Excel or PDF.">
      <div className="list card flush">
        {LIST.map(([t, s, to]) => <Row key={t} leadPlain lead={<ChartBarIcon />} title={t} sub={s} to={to} />)}
        <Row leadPlain lead={<ChartBarIcon />} title="Appraisal Outcomes" sub="Ratings and pay changes for 2026 · Excel" onClick={() => download('outcomes')} end={<DownloadSimpleIcon className="chev" />} chevron={false} />
        <Row leadPlain lead={<ChartBarIcon />} title="Skills Matrix" sub="Skills held and required by role · Excel" onClick={() => download('skills')} end={<DownloadSimpleIcon className="chev" />} chevron={false} />
      </div>
    </Page>
  )
}

const DEPTS = [{ value: 'all', label: 'All departments' }, ...['Administration', 'Finance', 'Human resources', 'Management', 'Operations', 'Sales'].map((d) => ({ value: d, label: d }))]
const BRANCHES = [{ value: 'all', label: 'All branches' }, { value: 'Lagos HQ', label: 'Lagos HQ' }, { value: 'Kano', label: 'Kano' }]
export function HrReportPage() {
  const { kind = '' } = useParams()
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const dir = useDirectory()
  const [dept, setDept] = useState('all')
  const [branch, setBranch] = useState('all')
  const known = LIST.find((x) => x[2] === `${P}/${kind}`)
  const r = known && dir?.hrReport(h.s.flags, kind as HrReportKind, dept, branch)
  const pg = usePages(r?.rows ?? [], 12, `${kind}|${dept}|${branch}`)
  if (!known) return <Navigate to={P} replace />
  const arg = `${kind}|${dept}|${branch}`
  const btns = <><Btn v="secondary" block={mobile} disabled={!r?.rows.length} icon={<DownloadSimpleIcon />} onClick={() => download('hr-report-pdf', arg)}>Download PDF</Btn><Btn v="secondary" block={mobile} disabled={!r?.rows.length} icon={<DownloadSimpleIcon />} onClick={() => download('hr-report', arg)}>Download Excel</Btn></>
  const right = new Set(r?.right)
  return (
    <Page title={known[0]} back={P} backLabel="Reports" sub={r ? <span className="num">{r.when}</span> : undefined} actions={!mobile ? <div className="row gsm">{btns}</div> : undefined}>
      <div className="filter-bar">
        <FilterChip label="Department" value={dept} onChange={setDept} options={kind === 'leave' ? DEPTS.filter((d) => ['all', 'Operations', 'Sales'].includes(d.value)) : DEPTS} />
        {kind !== 'leave' && <FilterChip label="Branch" value={branch} onChange={setBranch} options={BRANCHES} />}
        {(dept !== 'all' || branch !== 'all') && <button className="link" onClick={() => { setDept('all'); setBranch('all') }}>Clear all</button>}
      </div>
      {loading || !r ? <Skeleton lines={6} kind={mobile ? 'list' : 'table'} kpis={3} /> : r.rows.length === 0 ? (
        <div className="card"><Empty icon={<FileXIcon />} title="No staff in this selection">Select another department or branch.</Empty></div>
      ) : (
        <>
          <div className={mobile ? 'kpi-grid two' : 'kpi-grid'}>{r.figures.map(([l, v]) => <Kpi key={l} label={l} value={<span className="num">{v}</span>} icon={<ChartBarIcon />} />)}</div>
          {mobile ? (
            <div className="list">
              {[...pg.shown, ...(r.total && pg.page === 0 ? [r.total] : [])].map((c, i) => (
                <div key={i} className="lrow"><span className="t"><span className="n">{c[0]}{kind !== 'turnover' && c[1] ? ` · ${c[1]}` : ''}</span>
                  <span className="s num">{r.cols.map((l, j) => [l, c[j]] as const).slice(kind === 'turnover' ? 1 : 2).filter(([, v]) => v && v !== '—').map(([l, v]) => (l === 'Who' || l === 'Leave' ? v : `${l}: ${v}`)).join(' · ')}</span></span></div>
              ))}
              {r.rows.length > 12 && <TableFoot left={`Showing ${pg.range} of ${r.rows.length}`} {...pg.foot} />}
            </div>
          ) : (
            <div className="table-card">
              <table className="table">
                <thead><tr>{r.cols.map((c, j) => <th key={c} style={right.has(j) ? { textAlign: 'right' } : undefined}>{c}</th>)}</tr></thead>
                <tbody>
                  {pg.shown.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j} className="num" style={right.has(j) ? { textAlign: 'right' } : undefined}>{v}</td>)}</tr>)}
                  {r.total && <tr>{r.total.map((v, j) => <td key={j} className="num" style={right.has(j) ? { textAlign: 'right' } : undefined}><b>{v}</b></td>)}</tr>}
                </tbody>
              </table>
              {r.rows.length > 12 && <TableFoot left={`Showing ${pg.range} of ${r.rows.length}`} {...pg.foot} />}
            </div>
          )}
          {r.note && <p className="small c2">{r.note}</p>}
          {mobile && <div className="stack gsm">{btns}</div>}
        </>
      )}
    </Page>
  )
}
