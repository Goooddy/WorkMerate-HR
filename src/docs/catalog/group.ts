// Group reports and a subsidiary's pay register, for accounts that manage several companies.
import { GROUP_REPORTS, MONTH_NAME, epcRegister, groupReport, type Month, type ReportKind } from '../../data/epc'
import { companyOf } from '../../data/group'
import { n2, slug, type Make, type PdfDoc } from './base'
import type { SheetDoc } from '../types'

const read = (arg: string) => JSON.parse(arg) as { kind: ReportKind; m: Month; co: string }
const when = (k: ReportKind, m: Month) => (k === 'staff' ? '22/12/2026' : MONTH_NAME[m])
const issuer = { name: 'McGeorge Consulting Ltd and subsidiaries', line: 'Group report' }

const groupPdf: Make = (a, arg): PdfDoc => {
  const { kind, m, co } = read(arg), r = groupReport(a.s.flags, kind, m, co), title = GROUP_REPORTS[kind].title
  const show = (v: string | number, i: number) => (r.cols[i].f === 'money' ? n2(Number(v)) : String(v))
  return {
    kind: 'pdf', look: 'report', file: `${slug(title)}_${slug(when(kind, m))}.pdf`, title: `${title} · ${when(kind, m)}`, sub: companyOf(a.s.flags, co)?.name ?? 'All companies', mark: 'Confidential', issuer,
    blocks: [{ k: 'table', cols: r.cols.map((c, i) => ({ t: c.t, r: c.f !== 'text', w: i === 0 ? 1.6 : 1.2 })), rows: r.rows.map((x) => x.map(show)), total: r.total.map(show) }],
  }
}
const groupXlsx: Make = (a, arg): SheetDoc => {
  const { kind, m, co } = read(arg), r = groupReport(a.s.flags, kind, m, co), title = GROUP_REPORTS[kind].title
  return { kind: 'sheet', file: `${slug(title)}_${slug(when(kind, m))}.xlsx`, title, sheets: [{ name: 'Report', heading: `${title} · ${when(kind, m)}`, lines: [companyOf(a.s.flags, co)?.name ?? 'All companies'], cols: r.cols.map((c) => ({ t: c.t, f: c.f, w: c.f === 'money' ? 18 : undefined })), rows: r.rows, total: r.total }] }
}
const epcReg: Make = (_a, arg): SheetDoc => {
  const m = arg as Month, rows = epcRegister(m).map((x) => [x.who.id, x.who.name, x.who.title, x.gross, x.paye, x.pension, x.employer, x.net])
  const add = (i: number) => Math.round(rows.reduce((t, x) => t + Number(x[i]), 0) * 100) / 100
  const money = (t: string) => ({ t, f: 'money' as const, w: 17 })
  return { kind: 'sheet', file: `McGeorge_EPC_register_${slug(MONTH_NAME[m])}.xlsx`, title: `Pay register · ${MONTH_NAME[m]}`, sheets: [{ name: 'Register', heading: `McGeorge EPC Ltd · pay register · ${MONTH_NAME[m]}`, cols: [{ t: 'Staff ID' }, { t: 'Name' }, { t: 'Job title' }, money('Gross pay'), money('PAYE (income tax)'), money('Pension (8%)'), money('Employer pension (10%)'), money('Net pay')], rows, total: ['Total', '', '', ...[3, 4, 5, 6, 7].map(add)] }] }
}
export const GROUP_DOCS = { 'group-pdf': groupPdf, 'group-xlsx': groupXlsx, 'epc-register': epcReg } satisfies Record<string, Make>
