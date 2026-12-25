// Payroll and finance files: registers, the bank file, statutory schedules, journals, reports and the audit pack.
import { DEC_JOURNAL, DEC_JOURNAL_TOTAL, PAST_RUNS, REGISTER } from '../../data/pay'
import { LOAN_BOOK, schedule } from '../../data/loans'
import type { Block, Doc, SheetDoc, TextDoc, ZipDoc } from '../types'
import { CHIDI, IBRAHIM, MD, facts, h, minus, n2, num, outside, p, type Make, type PdfDoc } from './base'
import { GROUP_NAME, RUN, roster, total, type Line, type RunMonth } from './roster'

const LABEL: Record<RunMonth, string> = { nov: 'November 2026', dec: 'December 2026' }
const REF: Record<RunMonth, string> = { nov: 'MCG/FIN/2026/412', dec: 'MCG/FIN/2026/471' }
const PAID: Record<RunMonth, string> = { nov: '25/11/2026', dec: '24/12/2026' }
const mon = (x: string): RunMonth => (x === 'nov' ? 'nov' : 'dec')
const money = (t: string, w = 16) => ({ t, f: 'money' as const, w })

/* ---------------- Payroll register ---------------- */
const REG_KEYS = ['basic', 'housing', 'transport', 'other', 'leaveAllowance', 'overtime', 'unpaid', 'gross', 'paye', 'pension', 'nhf', 'loan', 'coop', 'net', 'employer'] as const
export const register = (m: RunMonth, file = `Register_${LABEL[m].replace(' ', '_')}.xlsx`): SheetDoc => {
  const ls = roster(m)
  const before = m === 'dec' ? new Map(roster('nov').map((x) => [x.staffId, x.net])) : undefined
  const why = new Map(REGISTER.map((r) => [r.name, r.why]))
  const reason = (l: Line) => why.get(l.name) ?? ([l.leaveAllowance && 'Leave allowance', l.overtime && 'Overtime'].filter(Boolean).join(' and ') || '—')
  return {
    kind: 'sheet', file, title: `Payroll register · ${LABEL[m]}`,
    sheets: [
      {
        name: 'Register', heading: `McGeorge Consulting Ltd · Payroll register · ${LABEL[m]}`, lines: [`${REF[m]} · ${ls.length} staff · pay date ${PAID[m]} · confidential`],
        cols: [{ t: 'Staff ID' }, { t: 'Name' }, { t: 'Department' }, { t: 'Job' }, ...['Basic', 'Housing', 'Transport', 'Other allowances', 'Leave allowance', 'Overtime', 'Unpaid days', 'Gross pay', 'PAYE (income tax)', 'Pension 8%', 'National Housing Fund (NHF)', 'Loans and advances', 'Cooperative', 'Net pay', 'Employer pension 10%'].map((t) => money(t)), { t: 'Bank' }, { t: 'Account' }],
        rows: ls.map((l) => [l.staffId, l.name, l.dept, l.title, ...REG_KEYS.map((k) => l[k]), l.bank, `••••${l.last4}`]),
        total: ['Total', `${ls.length} staff`, '', '', ...REG_KEYS.map((k) => total(ls, k)), '', ''],
      },
      ...(before ? [{
        name: 'Change from November', heading: 'What changed since November 2026', cols: [{ t: 'Staff ID' }, { t: 'Name' }, { t: 'Department' }, money('November net'), money('December net'), money('Change'), { t: 'Reason', w: 44 }],
        rows: ls.map((l) => { const b = before.get(l.staffId); return [l.staffId, l.name, l.dept, b ?? 'New', l.net, b === undefined ? 'New' : Math.round((l.net - b) * 100) / 100, reason(l)] }),
      }] : []),
      {
        name: 'By department', cols: [{ t: 'Department' }, { t: 'Staff', f: 'int' as const }, money('Gross pay'), money('Net pay'), money('Employer pension')],
        rows: (['sl', 'sk', 'ok', 'ot'] as const).map((g) => { const x = ls.filter((l) => l.group === g); return [GROUP_NAME[g], x.length, total(x, 'gross'), total(x, 'net'), total(x, 'employer')] }),
        total: ['Total', ls.length, total(ls, 'gross'), total(ls, 'net'), total(ls, 'employer')],
      },
    ],
  }
}

/* ---------------- Pay run summary ---------------- */
export const runSummary = (m: RunMonth): PdfDoc => {
  const T = RUN[m], n = roster(m).length, x = (v: number) => n2(v / 100)
  const gross = Object.values(T.gross).reduce((a, b) => a + b, 0)
  return {
    kind: 'pdf', look: 'report', file: `Pay_run_${LABEL[m].replace(' ', '_')}_summary.pdf`, title: `Pay run summary · ${LABEL[m]}`, sub: `${n} staff · paid ${PAID[m]}`, ref: REF[m], mark: 'Confidential',
    blocks: [
      { k: 'figure', label: 'Net pay', value: x(T.net), sub: `${n} staff · ${m === 'dec' ? '+₦4,634,926.89 (+8.5%) on November, mostly leave allowance' : '+₦1,120,000.00 (+2.1%) on October'}` },
      { k: 'two', a: [{ k: 'table', cols: [{ t: 'From gross to net', w: 2 }, { t: 'Amount', r: true, w: 1.3 }], rows: [['Gross pay', x(gross)], ['PAYE (income tax)', minus((T.payeKano + T.payeLagos) / 100)], ['Pension (8%)', minus(T.pension / 100)], ['National Housing Fund (NHF)', minus(T.nhf / 100)], ['Loans and advances', minus(T.loans / 100)], ['Cooperative', minus(T.coop / 100)]], total: ['Net pay', x(T.net)] }],
        b: [{ k: 'table', cols: [{ t: 'McGeorge also pays', w: 2 }, { t: 'Amount', r: true, w: 1.3 }], rows: [['Employer pension (10%)', x(T.employer)], ['Employee compensation (NSITF), 1%', m === 'dec' ? n2(740602.24) : n2(684500)], ['Industrial Training Fund (ITF), 1%', m === 'dec' ? n2(740602.24) : n2(684500)]], total: ['Total', n2(T.employer / 100 + 2 * (m === 'dec' ? 740602.24 : 684500))] }] },
      { k: 'bars', title: 'Gross pay by department', rows: (['sl', 'sk', 'ok', 'ot'] as const).map((g) => ({ t: GROUP_NAME[g], n: T.gross[g], v: `${x(T.gross[g])} · ${T.n[g]} staff` })) },
      ...(m === 'dec' ? [h('What was different this month'), { k: 'list', items: ['31 staff on annual leave received a leave allowance: ₦4,836,000.00.', '23 staff worked approved overtime: ₦412,860.43.', 'Kunle Adebisi: 5 days’ unpaid suspension, −₦63,636.36.', 'New staff: Hauwa Sani and Bello Sule. Leaving: Tunde Bakare, 31/12/2026.'] } as Block] : []),
      h('Approvals'),
      { k: 'table', cols: [{ t: 'Step', w: 1.4 }, { t: 'Name', w: 1.8 }, { t: 'When', w: 1.2 }], rows: m === 'dec' ? [['Prepared and submitted', 'Ibrahim Musa, Payroll officer', '21/12/2026'], ['Finance review', 'Chidi Nwosu, Finance manager', '21/12/2026, 17:20'], ['Second approval', 'Adebayo Okafor, Managing Director', '22/12/2026, 09:05'], ['Journals', 'JV-2026-0347 and JV-2026-0352', '22/12 and 23/12/2026']] : [['Prepared and submitted', 'Ibrahim Musa, Payroll officer', '20/11/2026'], ['Finance review', 'Chidi Nwosu, Finance manager', '23/11/2026'], ['Second approval', 'Adebayo Okafor, Managing Director', '24/11/2026, 08:52'], ['Journal', 'JV-2026-0318', '24/11/2026']] },
      { k: 'sign', who: [{ ...MD, when: m === 'dec' ? '22/12/2026, 09:05' : '24/11/2026, 08:52' }] },
    ],
  }
}

/* ---------------- Bank payment file ---------------- */
const pad = (s: string | number, n: number) => String(s).padStart(n, '0')
const BANK_CODE: Record<string, string> = { 'Access Bank': '044', 'First Bank': '011', GTBank: '058', 'Stanbic IBTC Bank': '221', UBA: '033', 'Zenith Bank': '057' }
/** One line per payment, with a header and a control line. Account numbers are samples: zeros, then the last four digits on the screens. */
const bankFile: Make = (): TextDoc => {
  const ls = roster('dec')
  return {
    kind: 'text', file: 'NIBSS_McGeorge_Dec2026.txt', title: 'Bank payment file · December 2026', sep: '|',
    rows: [
      ['H', 'MCGEORGE CONSULTING LTD', '058', '0000000917', '24122026', pad(ls.length, 6), total(ls, 'net').toFixed(2), 'NGN'],
      ...ls.map((l, i) => ['D', pad(i + 1, 6), BANK_CODE[l.bank], `000000${l.last4}`, l.name.toUpperCase(), l.net.toFixed(2), `SAL-122026-${l.staffId}`, 'DEC 2026 SALARY']),
      ['T', pad(ls.length, 6), total(ls, 'net').toFixed(2)],
    ],
  }
}

/* ---------------- Statutory files ---------------- */
const nhfFile: Make = (): TextDoc => {
  const ls = roster('nov').filter((l) => l.nhf)
  return { kind: 'text', file: 'FMBN_ecollection_Nov-2026.csv', title: 'National Housing Fund schedule · November 2026', cols: ['S/N', 'Employer number', 'NHF number', 'Staff ID', 'Surname', 'First name', 'Basic salary', 'Contribution 2.5%', 'Month', 'Year'], rows: [...ls.map((l, i) => [i + 1, 'FMBN-EMP-004417', l.nhfNo, l.staffId, l.name.split(' ').slice(-1)[0], l.name.split(' ')[0], Math.round((l.nhf / 0.025) * 100) / 100, l.nhf, 'November', '2026']), ['', '', '', '', '', 'TOTAL', '', total(ls, 'nhf'), '', '']] }
}
const paye = (m: RunMonth, kano: boolean, file: string): SheetDoc => {
  const ls = roster(m).filter((l) => (l.group === 'ok') === kano)
  return { kind: 'sheet', file, title: `PAYE schedule · ${kano ? 'Kano' : 'Lagos'} · ${LABEL[m]}`, sheets: [{
    name: 'PAYE schedule', heading: `${kano ? 'Kano' : 'Lagos'} State Internal Revenue Service · PAYE (income tax) schedule`, lines: ['Employer: McGeorge Consulting Ltd · RC 1184207 · Employer tax ID ••••••4410', `Month: ${LABEL[m]} · ${ls.length} staff · calculated under the Nigeria Tax Act 2025`],
    cols: [{ t: 'S/N', f: 'int', w: 6 }, { t: 'Tax ID' }, { t: 'Staff ID' }, { t: 'Name' }, money('Gross pay'), money('Pension 8%'), money('NHF 2.5%'), money('Total reliefs'), money('Taxable pay'), money('PAYE')],
    rows: ls.map((l, i) => { const r = Math.round((l.pension + l.nhf) * 100) / 100; return [i + 1, l.taxId, l.staffId, l.name, l.gross, l.pension, l.nhf, r, Math.round((l.gross - r) * 100) / 100, l.paye] }),
    total: ['', '', '', 'Total', total(ls, 'gross'), total(ls, 'pension'), total(ls, 'nhf'), Math.round((total(ls, 'pension') + total(ls, 'nhf')) * 100) / 100, Math.round((total(ls, 'gross') - total(ls, 'pension') - total(ls, 'nhf')) * 100) / 100, total(ls, 'paye')],
  }] }
}
const PFA_NOV: [string, number, number][] = [['Stanbic IBTC Pension Managers', 74, 3412800], ['ARM Pension Managers', 41, 1876200], ['Leadway Pensure', 33, 1488900], ['Premium Pension', 28, 1203600], ['Access-ARM Pensions', 19, 812400], ['Crusader Sterling Pensions', 10, 446400]]
const pensionSchedule = (): SheetDoc => {
  const ls = roster('nov')
  return { kind: 'sheet', file: 'PenCom_PCRS_schedule_Nov-2026.xlsx', title: 'Pension schedule · November 2026', sheets: [
    { name: 'By PFA', heading: 'Pension contributions · November 2026', lines: ['Paid 02/12/2026 through the Pension Contribution Remittance System (PCRS) · PCRS-MCG-112026-0417'], cols: [{ t: 'Pension fund administrator (PFA)' }, { t: 'Staff', f: 'int' }, money('Amount')], rows: PFA_NOV, total: ['Total', 205, 9240300] },
    { name: 'By person', cols: [{ t: 'Staff ID' }, { t: 'Name' }, { t: 'RSA PIN' }, money('Employee 8%'), money('Employer 10%'), money('Total')], rows: ls.map((l) => [l.staffId, l.name, `PEN••••••${l.last4}`, l.pension, l.employer, Math.round((l.pension + l.employer) * 100) / 100]), total: ['Total', '', '', total(ls, 'pension'), total(ls, 'employer'), 9240300] },
  ] }
}
const nsitfSchedule = (): SheetDoc => {
  const ls = roster('nov')
  return { kind: 'sheet', file: 'NSITF_ECS_schedule_Nov-2026.xlsx', title: 'NSITF schedule · November 2026', sheets: [{ name: 'NSITF', heading: 'Employee’s compensation contribution · November 2026', lines: ['1% of total payroll, paid by the employer'], cols: [{ t: 'Department' }, { t: 'Staff', f: 'int' }, money('Payroll'), money('Contribution 1%')], rows: (['sl', 'sk', 'ok', 'ot'] as const).map((g) => { const x = ls.filter((l) => l.group === g); return [GROUP_NAME[g], x.length, total(x, 'gross'), Math.round(total(x, 'gross')) / 100] }), total: ['Total', 205, 68450000, 684500] }] }
}
/** Form H1: the year for each person. Lagos has 152 people, with those who left or moved during the year. */
const H1_N = 152, H1_PAY = 712840000, H1_PAYE = 46105300
const h1Rows = () => {
  const ls = roster('dec').filter((l) => l.group !== 'ok')
  const extra = ['Joy Etim', 'Chika Nnamdi', 'Sunday Okon', 'Uju Mbah', 'Dele Ogunyemi'].map((name, i) => ({ name, staffId: `MCG-0${230 + i * 3}`, taxId: `••••${7120 + i * 611}`, w: 180000, t: 9000, months: [9, 11, 11, 4, 7][i] }))
  const all = [...ls.map((l) => ({ name: l.name, staffId: l.staffId, taxId: l.taxId, w: l.basic + l.housing + l.transport + l.other, t: l.paye, months: l.name === 'Hauwa Sani' ? 1 : l.name === 'Peace Uche' ? 7 : l.name === 'Aisha Lawal' ? 8 : 12 })), ...extra].slice(-H1_N)
  const W = all.reduce((a, x) => a + x.w * x.months, 0), T = all.reduce((a, x) => a + x.t * x.months, 0)
  let gp = 0, tp = 0
  return all.map((x, i) => {
    const last = i === all.length - 1
    const g = last ? H1_PAY - gp : Math.round(((H1_PAY * x.w * x.months) / W) * 100) / 100, t = last ? H1_PAYE - tp : Math.round(((H1_PAYE * x.t * x.months) / T) * 100) / 100
    gp = Math.round((gp + g) * 100) / 100; tp = Math.round((tp + t) * 100) / 100
    return { ...x, g: Math.round(g * 100) / 100, t: Math.round(t * 100) / 100 }
  })
}
const h1: Make = (): SheetDoc => {
  const rows = h1Rows()
  return { kind: 'sheet', file: 'MCG_LIRS_FormH1_2026.xlsx', title: 'Form H1 · Lagos State · 2026', sheets: [{
    name: 'Form H1', heading: 'Lagos State Internal Revenue Service · Form H1 · Employer’s annual return', lines: ['Employer: McGeorge Consulting Ltd · RC 1184207 · Victoria Island, Lagos · Employer tax ID ••••••4410', `Year ended 31/12/2026 · ${H1_N} staff`],
    cols: [{ t: 'S/N', f: 'int', w: 6 }, { t: 'Tax ID' }, { t: 'Staff ID' }, { t: 'Name' }, { t: 'Months worked', f: 'int', w: 10 }, money('Total pay'), money('Pension'), money('Taxable pay'), money('PAYE deducted'), money('PAYE paid'), money('Difference')],
    rows: rows.map((x, i) => { const pen = Math.round(x.g * 0.06 * 100) / 100; return [i + 1, x.taxId, x.staffId, x.name, x.months, x.g, pen, Math.round((x.g - pen) * 100) / 100, x.t, x.t, 0] }),
    total: ['', '', '', 'Total', '', H1_PAY, Math.round(rows.reduce((a, x) => a + Math.round(x.g * 6), 0)) / 100, '', H1_PAYE, H1_PAYE, 0],
  }] }
}
const h1Summary: Make = (): PdfDoc => ({
  kind: 'pdf', look: 'report', file: 'MCG_LIRS_FormH1_2026_summary.pdf', title: 'Employer’s annual return · Form H1', sub: 'Lagos State Internal Revenue Service · year ended 31/12/2026', mark: 'For filing',
  blocks: [
    facts([['Employer', 'McGeorge Consulting Ltd'], ['RC number', '1184207'], ['Employer tax ID', '••••••4410'], ['Address', 'Victoria Island, Lagos'], ['Staff in the return', String(H1_N)], ['Due', '31/01/2027']], 2),
    { k: 'table', cols: [{ t: 'Total for the year', w: 2.4 }, { t: 'Amount', r: true }], rows: [['Total pay', n2(H1_PAY)], ['PAYE (income tax) deducted', n2(H1_PAYE)], ['PAYE paid to Lagos State', n2(H1_PAYE)]], total: ['Still to pay', n2(0)] },
    h('Checks'), { k: 'list', items: ['Every person in the return has a tax ID.', 'The total matches the 12 monthly schedules already paid.', '2 staff who moved between Lagos and Kano are in both returns, for the months they lived in each state.'] },
    h('Declaration'), p('I declare that this return is a true and complete statement of the pay of everyone employed by McGeorge Consulting Ltd who lived in Lagos State during the year, and of the tax deducted from them.'),
    { k: 'sign', who: [{ ...CHIDI, when: 'Date:', blank: true }, { ...IBRAHIM, role: 'Payroll officer · prepared', when: '05/01/2027' }] },
    { k: 'note', title: 'To be filed with', t: 'MCG_LIRS_FormH1_2026.xlsx, which has one line for each member of staff.' },
  ],
})

/* ---------------- Journals ---------------- */
const JV: [string, string, string, string][] = [
  ['6100', 'Salaries and wages', 'Sales · Lagos', '₦21,604,000.00|'], ['6100', 'Salaries and wages', 'Sales · Kano', '₦9,822,000.00|'], ['6100', 'Salaries and wages', 'Operations · Kano', '₦19,884,000.00|'], ['6100', 'Salaries and wages', 'Other departments', '₦22,750,224.07|'],
  ...DEC_JOURNAL.slice(1).map(([a, d, c]) => [a.slice(0, 4), a.slice(5), '', `${d}|${c}`] as [string, string, string, string]),
]
const jvLines = () => JV.map(([code, acc, centre, v]) => { const [d, c] = v.split('|'); return { code, acc, centre, d: num(d), c: num(c) } })
const jv347: Make = (): SheetDoc => ({ kind: 'sheet', file: 'JV-2026-0347.xlsx', title: 'JV-2026-0347 · December 2026 pay run', sheets: [{
  name: 'Journal', heading: 'JV-2026-0347 · December 2026 pay run', lines: ['McGeorge Consulting Ltd · posted to Workmerate ERP on 22/12/2026, 09:05', 'Source: MCG/FIN/2026/471, approved by Adebayo Okafor'],
  cols: [{ t: 'Account', w: 10 }, { t: 'Name' }, { t: 'Cost centre' }, { t: 'Description' }, money('Debit'), money('Credit')], rows: jvLines().map((l) => [l.code, l.acc, l.centre, 'December 2026 pay run', l.d || '', l.c || '']), total: ['Total', '', '', '', num(DEC_JOURNAL_TOTAL), num(DEC_JOURNAL_TOTAL)],
}] })
/** Journals posted in December before the pay run, for the exports. */
const SMALL_JV: [string, string, string, [string, string, number, number][]][] = [
  ['JV-2026-0327', '09/12/2026', 'Staff loan paid · Halima Bello', [['1310', 'Staff loans and advances', 600000, 0], ['1010', 'Bank · GTBank salaries', 0, 600000]]],
  ['JV-2026-0329', '08/12/2026', 'Expense · Kunle Adebisi · hotel', [['6400', 'Travel and hotels', 120000, 0], ['1010', 'Bank · GTBank salaries', 0, 120000]]],
  ['JV-2026-0331', '08/12/2026', 'One-off payment · Musa Danjuma', [['6100', 'Salaries and wages', 80000, 0], ['2211', 'PAYE · Kano State IRS', 0, 14400], ['1010', 'Bank · GTBank salaries', 0, 65600]]],
]
const journals: Make = (a, to): TextDoc => {
  const st = (a.s.flags['pay:dec:run:md'] as { status?: string } | undefined)?.status
  const all = [...SMALL_JV.flatMap(([ref, date, memo, ls]) => ls.map(([code, acc, d, c]) => ({ ref, date, memo, code, acc, centre: '', d, c }))), ...(st === 'approved' ? jvLines().map((l) => ({ ref: 'JV-2026-0347', date: '22/12/2026', memo: 'December 2026 pay run', ...l })) : [])]
  const file = `Journals_${to}_Dec-2026.csv`, title = `Journals for ${to} · December 2026`
  if (to === 'Sage') return { kind: 'text', file, title, cols: ['Type', 'Account Reference', 'Nominal A/C Ref', 'Department Code', 'Date', 'Reference', 'Details', 'Net Amount', 'Tax Code'], rows: all.map((l) => [l.d ? 'JD' : 'JC', '', l.code, l.centre || '0', l.date, l.ref, `${l.memo} · ${l.acc}`, l.d || l.c, 'T9']) }
  if (to === 'Xero') return { kind: 'text', file, title, cols: ['*Narration', '*Date', 'Description', '*AccountCode', '*TaxRate', '*Amount', 'TrackingName1', 'TrackingOption1'], rows: all.map((l) => [`${l.ref} ${l.memo}`, l.date, l.acc, l.code, 'Tax Exempt', l.d || -l.c, l.centre ? 'Department' : '', l.centre]) }
  return { kind: 'text', file, title, cols: ['JournalNo', 'JournalDate', 'AccountName', 'Debits', 'Credits', 'Description', 'Name', 'Class'], rows: all.map((l) => [l.ref, l.date, `${l.code} ${l.acc}`, l.d || '', l.c || '', l.memo, '', l.centre]) }
}

/* ---------------- Reports ---------------- */
const COST: [string, string, number, number, number][] = [['Sales · Lagos', 'sales', 62, 21604000, 1620300], ['Sales · Kano', 'sales', 31, 9822000, 736650], ['Operations · Kano', 'operations', 57, 19884000, 1491300], ['Other departments', 'other', 57, 22750224.07, 1312352.27]]
/** arg: the department and month picked on the page, "sales,dec" */
const costRows = (arg: string) => {
  const [dept = 'all', month = 'dec'] = arg.toLowerCase().split(',')
  const m = mon(month), ls = m === 'nov' ? roster('nov') : []
  const base: [string, string, number, number, number][] = m === 'dec' ? COST : COST.map(([n, k], i) => { const x = ls.filter((l) => l.group === (['sl', 'sk', 'ok', 'ot'] as const)[i]); return [n, k, x.length, total(x, 'gross'), total(x, 'employer')] })
  return { m, rows: base.filter((r) => dept === 'all' || r[1] === dept || (r[1] === 'other' && /^(hr|finance)$/.test(dept))) }
}
const costPdf: Make = (_a, arg): PdfDoc => {
  const { m, rows } = costRows(arg), T = (i: 2 | 3 | 4) => rows.reduce((a, r) => a + r[i], 0)
  return {
    kind: 'pdf', look: 'report', file: `Payroll_cost_${LABEL[m].replace(' ', '_')}.pdf`, title: `Payroll cost · ${LABEL[m]}`, sub: 'By department and pay item', mark: 'Confidential',
    blocks: [
      { k: 'figure', label: 'Gross pay and employer pension', value: n2(T(3) + T(4)), sub: `${T(2)} staff` },
      { k: 'table', cols: [{ t: 'Department', w: 1.8 }, { t: 'Staff', r: true, w: 0.6 }, { t: 'Gross pay', r: true, w: 1.3 }, { t: 'Employer pension (10%)', r: true, w: 1.3 }, { t: 'Total', r: true, w: 1.3 }], rows: rows.map((r) => [r[0], String(r[2]), n2(r[3]), n2(r[4]), n2(r[3] + r[4])]), total: ['Total', String(T(2)), n2(T(3)), n2(T(4)), n2(T(3) + T(4))] },
      { k: 'bars', title: 'Share of gross pay', rows: rows.map((r) => ({ t: r[0], n: r[3], v: `${((r[3] / T(3)) * 100).toFixed(1)}%` })) },
      { k: 'note', title: 'Not in this report', t: 'The employer’s NSITF and Industrial Training Fund (ITF) contributions, 1% of payroll each, are in the pay run journal.' },
    ],
  }
}
const costXlsx: Make = (_a, arg): SheetDoc => {
  const { m, rows } = costRows(arg), T = (i: 2 | 3 | 4) => Math.round(rows.reduce((a, r) => a + r[i], 0) * 100) / 100
  const ls = roster(m)
  const g = (n: string) => ls.filter((l) => GROUP_NAME[l.group] === n)
  const items = ['basic', 'housing', 'transport', 'other', 'leaveAllowance', 'overtime', 'unpaid'] as const
  return { kind: 'sheet', file: `Payroll_cost_${LABEL[m].replace(' ', '_')}.xlsx`, title: `Payroll cost · ${LABEL[m]}`, sheets: [
    { name: 'By department', heading: `Payroll cost · ${LABEL[m]}`, cols: [{ t: 'Department' }, { t: 'Staff', f: 'int' }, money('Gross pay'), money('Employer pension'), money('Total')], rows: rows.map((r) => [r[0], r[2], r[3], r[4], Math.round((r[3] + r[4]) * 100) / 100]), total: ['Total', T(2), T(3), T(4), Math.round((T(3) + T(4)) * 100) / 100] },
    { name: 'By pay item', cols: [{ t: 'Department' }, ...['Basic', 'Housing', 'Transport', 'Other allowances', 'Leave allowance', 'Overtime', 'Unpaid days'].map((t) => money(t)), money('Gross pay')], rows: rows.map((r) => [r[0], ...items.map((k) => total(g(r[0]), k)), total(g(r[0]), 'gross')]), total: ['Total', ...items.map((k) => Math.round(rows.reduce((a, r) => a + total(g(r[0]), k), 0) * 100) / 100), T(3)] },
  ] }
}
const REM_NOV: [string, string, number, string, string, string][] = [
  ['PAYE (income tax) · Lagos', 'Lagos State IRS', 3912400, '10/12/2026', '05/12/2026', 'LIRS-PAYE-5520194377'], ['PAYE · Kano', 'Kano State IRS', 2148750, '10/12/2026', '09/12/2026', 'KIRS/PAYE/1126/88210'], ['Pension', '6 pension fund administrators', 9240300, '04/12/2026', '02/12/2026', 'PCRS-MCG-112026-0417'],
  ['National Housing Fund (NHF)', 'Federal Mortgage Bank', 640500, '25/12/2026', '', ''], ['NSITF (employee compensation)', 'NSITF', 684500, '31/12/2026', '01/12/2026', 'NSITF/ECS/1126/30544'],
]
const report: Make = (a, which): SheetDoc => {
  const file = `${which.replace(/[^\w]+/g, '_')}_December_2026.xlsx`, title = `${which} · December 2026`
  const nhf = a.s.flags['pay:nhf:paid'] as { date?: string; ref?: string } | undefined
  if (/^Variance/.test(which)) return { kind: 'sheet', file, title, sheets: [
    { name: 'Totals', heading: 'December against November 2026', cols: [{ t: 'Item' }, money('November'), money('December'), money('Change'), { t: 'Reason', w: 48 }], rows: ([['Gross pay', 68450000, 74060224.07, 'Leave allowance for 31 staff, overtime and 2 new staff'], ['PAYE (income tax)', 6061150, 7011077.86, 'Higher pay this month'], ['Pension, employee 8%', 4106800, 4128481.82, '2 new staff'], ['National Housing Fund (NHF)', 640500, 644187.5, 'Hauwa Sani joined'], ['Loans and cooperative', 3214000, 3214000, 'No change'], ['Net pay', 54427550, 59062476.89, 'Mostly leave allowance']] as [string, number, number, string][]).map(([t, x, y, w]) => [t, x, y, Math.round((y - x) * 100) / 100, w]) },
    { ...register('dec').sheets[1], name: 'By person' },
  ] }
  if (/^Statutory/.test(which)) return { kind: 'sheet', file, title, sheets: [{ name: 'Liabilities', heading: 'What is owed to each authority on 22/12/2026', cols: [{ t: 'Authority' }, { t: 'For' }, money('Amount'), { t: 'Due' }, { t: 'Paid' }, { t: 'Reference' }, money('Outstanding'), { t: 'Age' }], rows: [...REM_NOV.map((r) => { const own = r[0].startsWith('National') && nhf, paid = r[4] || (own ? nhf.date ?? '' : ''); return [r[0], 'November 2026', r[2], r[3], paid || '—', r[5] || (own ? nhf.ref ?? '' : '—'), paid ? 0 : r[2], paid ? 'Paid' : 'Not due yet'] }), ['Industrial Training Fund (ITF), 2026', 'January to November 2026', 7530000, '01/04/2027', '—', '—', 7530000, 'Not due yet']] }] }
  if (/^Loan/.test(which)) return { kind: 'sheet', file, title, sheets: [{ name: 'Loans and advances', heading: 'Staff loans and salary advances on 22/12/2026', lines: ['Loans in the loan book. No interest is charged.'], cols: [{ t: 'Registry number' }, { t: 'Name' }, { t: 'Type' }, { t: 'Paid out' }, money('Amount'), money('Monthly'), { t: 'Repayments made', w: 18 }, money('Outstanding balance'), money('Overdue'), { t: 'Status' }, { t: 'Ends' }], rows: Object.values(LOAN_BOOK).map((r) => { const l = schedule(r); return [r.registry, r.name, r.kind, r.paidOn, r.amount, r.monthly, `${l.made} of ${r.months}`, l.left, l.overdue.reduce((x, y) => x + y.amount, 0), l.status, l.ends] }) }] }
  if (/^Cooperative/.test(which)) return { kind: 'sheet', file, title, sheets: [{ name: 'Trial balance', heading: 'McGeorge Staff Cooperative · deductions against payments', cols: [{ t: 'Month' }, money('Savings deducted'), money('Loan repayments'), money('Total deducted'), money('Paid to the society'), money('Difference'), { t: 'Paid on' }], rows: [['October 2026', 990000, 320000, 1310000, 1310000, 0, '23/10/2026'], ['November 2026', 1015000, 320000, 1335000, 1335000, 0, '27/11/2026'], ['December 2026', 1035000, 320000, 1355000, 0, 1355000, 'With the December pay run']] }] }
  if (/^Payroll summary/.test(which)) return { kind: 'sheet', file: 'Payroll_summary_by_month_2026.xlsx', title: 'Payroll summary by month · 2026', sheets: [{ name: 'By month', heading: 'McGeorge Consulting Ltd · payroll by month', cols: [{ t: 'Month' }, { t: 'Reference' }, { t: 'Staff', f: 'int' }, money('Gross pay'), money('Deductions'), money('Net pay'), { t: 'Paid on' }], rows: [['December 2026', 'MCG/FIN/2026/471', 207, 74060224.07, 14997747.18, 59062476.89, '24/12/2026'], ...PAST_RUNS.map((r) => [r.name, r.ref, Number(r.staff), num(r.gross), Math.round((num(r.gross) - num(r.net)) * 100) / 100, num(r.net), r.paid])] }] }
  if (/^PAYE by state/.test(which)) return { kind: 'sheet', file: 'PAYE_by_state_2026.xlsx', title: 'PAYE by state', sheets: [{ name: 'By state', heading: 'PAYE (income tax) by state', cols: [{ t: 'Month' }, { t: 'State' }, { t: 'Staff', f: 'int' }, money('PAYE'), { t: 'Paid on' }, { t: 'Reference' }], rows: [['December 2026', 'Lagos', 150, 4384516.1, 'Due 10/01/2027', '—'], ['December 2026', 'Kano', 57, 2626561.76, 'Due 10/01/2027', '—'], ['November 2026', 'Lagos', 148, 3912400, '05/12/2026', 'LIRS-PAYE-5520194377'], ['November 2026', 'Kano', 57, 2148750, '09/12/2026', 'KIRS/PAYE/1126/88210']] }] }
  if (/^Headcount/.test(which)) return { ...(costXlsx(a, 'all,dec') as SheetDoc), file: 'Headcount_and_staff_cost_2026.xlsx', title: 'Headcount and staff cost · 2026' }
  if (/^Journals/.test(which)) return { kind: 'sheet', file: 'Journals_posted_2026.xlsx', title: 'Journals posted', sheets: [{ name: 'Journals', heading: 'Payroll journals posted to Workmerate ERP', cols: [{ t: 'Journal' }, { t: 'Date' }, { t: 'Description' }, money('Debits'), money('Credits'), { t: 'Status' }], rows: [['JV-2026-0347', '22/12/2026', 'December 2026 pay run', num(DEC_JOURNAL_TOTAL), num(DEC_JOURNAL_TOTAL), 'Posted'], ...SMALL_JV.map(([r, d, m, l]) => [r, d, m, l.reduce((x, y) => x + y[2], 0), l.reduce((x, y) => x + y[3], 0), 'Posted']), ...NOV_JV.map((j) => [j.ref, j.date, j.what, j.amount, j.amount, 'Posted'])] }] }
  return register('dec')
}

/* ---------------- Receipts and the audit pack ---------------- */
interface Paid { file: string; to: string; line: string; what: string; amount: string; on: string; ref: string; rows?: [string, string][] }
export const receipt = (r: Paid): PdfDoc => outside(r.file, 'Payment receipt', r.to, r.line, [
  { k: 'figure', label: 'Amount received', value: r.amount, sub: r.what },
  facts([['Received from', 'McGeorge Consulting Ltd · RC 1184207'], ['For', r.what], ['Paid on', r.on], ['Receipt number', r.ref], ['Paid through', 'GTBank ••••0917'], ...(r.rows ?? [])]),
  p('This receipt confirms that the payment above has been received.'),
], { ref: r.ref, date: r.on })
const KIRS: Paid = { file: 'KIRS receipt.pdf', to: 'Kano State Internal Revenue Service', line: 'Revenue House, Kano', what: 'PAYE (income tax) · November 2026 · 57 staff', amount: n2(2148750), on: '09/12/2026', ref: 'KIRS/PAYE/1126/88210' }
export const NOV_RECEIPTS: Paid[] = [
  { file: 'LIRS_receipt_Nov-2026.pdf', to: 'Lagos State Internal Revenue Service', line: 'Alausa, Ikeja, Lagos', what: 'PAYE (income tax) · November 2026 · 148 staff', amount: n2(3912900), on: '05/12/2026', ref: 'LIRS-PAYE-5520194377', rows: [['Includes', 'Bank charge of ₦500.00']] },
  { ...KIRS, file: 'KIRS_receipt_Nov-2026.pdf' },
  ...PFA_NOV.map(([n, s, a], i): Paid => ({ file: `${n.replace(/[^\w]+/g, '_')}_receipt_Nov-2026.pdf`, to: n, line: 'Pension fund administrator (PFA)', what: `Pension contributions · November 2026 · ${s} staff`, amount: n2(a), on: i > 3 ? '09/12/2026' : '02/12/2026', ref: `PCRS-MCG-112026-0417/${i + 1}` })),
  { file: 'FMBN_receipt_Nov-2026_NHF.pdf', to: 'Federal Mortgage Bank of Nigeria', line: 'National Housing Fund (NHF) collections', what: 'NHF contributions · November 2026 · 198 staff', amount: n2(640500), on: '22/12/2026', ref: 'FMBN/ECOL/221226/0091' },
  { file: 'NSITF_receipt_Nov-2026.pdf', to: 'Nigeria Social Insurance Trust Fund (NSITF)', line: 'Employee’s Compensation Scheme', what: 'Employer’s contribution · November 2026', amount: n2(684500), on: '01/12/2026', ref: 'NSITF/ECS/1126/30544' },
  { file: 'Cooperative_receipt_Nov-2026.pdf', to: 'McGeorge Staff Cooperative', line: 'Kano · 102 members', what: 'Savings and loan repayments · November 2026', amount: n2(1335000), on: '27/11/2026', ref: 'ZEN/TRF/27112026/4471' },
]
const NOV_JV: { ref: string; date: string; what: string; amount: number; dr: string; cr: string }[] = [
  { ref: 'JV-2026-0318', date: '24/11/2026', what: 'November 2026 pay run', amount: 74952500, dr: '6100 Salaries, 6110 employer pension, 6120 NSITF, 6130 ITF', cr: 'Net pay, PAYE, pension, NHF, NSITF, ITF, loans and cooperative' },
  { ref: 'JV-2026-0319', date: '25/11/2026', what: 'Payment entry · November salaries', amount: 54427550, dr: '2100 Net pay to staff', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0320', date: '02/12/2026', what: 'Pension paid · November', amount: 9240300, dr: '2220 Pension', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0321', date: '01/12/2026', what: 'NSITF paid · November', amount: 684500, dr: '2240 NSITF', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0322', date: '27/11/2026', what: 'Cooperative paid · November', amount: 1335000, dr: '2260 McGeorge Staff Cooperative', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0325', date: '05/12/2026', what: 'PAYE paid · Lagos · November', amount: 3912400, dr: '2210 PAYE · Lagos State IRS', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0326', date: '09/12/2026', what: 'PAYE paid · Kano · November', amount: 2148750, dr: '2211 PAYE · Kano State IRS', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0349', date: '22/12/2026', what: 'NHF paid · November', amount: 640500, dr: '2230 National Housing Fund (NHF)', cr: '1010 Bank · GTBank salaries' },
  { ref: 'JV-2026-0353', date: '23/12/2026', what: 'Bank charge on the Lagos PAYE payment', amount: 500, dr: '6900 Bank charges', cr: '1010 Bank · GTBank salaries' },
]
const jvPdf = (j: (typeof NOV_JV)[number]): PdfDoc => ({
  kind: 'pdf', look: 'report', file: `${j.ref}.pdf`, title: `${j.ref} · ${j.what}`, ref: j.ref, date: j.date,
  blocks: [{ k: 'table', cols: [{ t: 'Account', w: 3 }, { t: 'Debit', r: true }, { t: 'Credit', r: true }], rows: j.ref === 'JV-2026-0318' ? NOV_RUN_JV.map(([a, d, c]) => [a, d ? n2(d) : '', c ? n2(c) : '']) : [[j.dr, n2(j.amount), ''], [j.cr, '', n2(j.amount)]], total: ['Total', n2(j.amount), n2(j.amount)] }, facts([['Posted to', 'Workmerate ERP'], ['Posted on', j.date], ['Posted by', 'WorkMerate HR, automatically'], ['Approved by', j.ref === 'JV-2026-0318' ? 'Adebayo Okafor, Managing Director' : 'Chidi Nwosu, Finance manager']])],
})
const NOV_RUN_JV: [string, number, number][] = [['6100 Salaries and wages', 68450000, 0], ['6110 Employer pension (10%)', 5133500, 0], ['6120 Employee compensation (NSITF)', 684500, 0], ['6130 Industrial Training Fund (ITF), 1% a month', 684500, 0], ['2100 Net pay to staff', 0, 54427550], ['2210 PAYE (income tax) · Lagos State IRS', 0, 3912400], ['2211 PAYE · Kano State IRS', 0, 2148750], ['2220 Pension · 6 pension fund administrators', 0, 9240300], ['2230 National Housing Fund (NHF)', 0, 640500], ['2240 NSITF', 0, 684500], ['2250 ITF', 0, 684500], ['1310 Staff loans and advances repaid', 0, 1879000], ['2260 McGeorge Staff Cooperative', 0, 1335000]]
const reconciliation = (): PdfDoc => ({
  kind: 'pdf', look: 'report', file: 'Reconciliation_Nov-2026.pdf', title: 'Reconciliation · November 2026', sub: 'What the ledger says against what was paid', mark: 'Confidential',
  blocks: [
    { k: 'table', small: true, cols: [{ t: 'Account', w: 1.6 }, { t: 'In the ledger', r: true, w: 1.2 }, { t: 'Paid', r: true, w: 1.2 }, { t: 'Difference', r: true, w: 1 }, { t: 'Status', w: 0.9 }], rows: [['2210 PAYE · Lagos', n2(3912400), n2(3912900), minus(500), 'Explained'], ['2211 PAYE · Kano', n2(2148750), n2(2148750), n2(0), 'Matched'], ['2220 Pension', n2(9240300), n2(9240300), n2(0), 'Matched'], ['2230 National Housing Fund (NHF)', n2(640500), n2(640500), n2(0), 'Matched'], ['2240 NSITF', n2(684500), n2(684500), n2(0), 'Matched'], ['2250 Industrial Training Fund (ITF)', n2(684500), n2(0), n2(684500), 'Explained'], ['2260 Cooperative', n2(1335000), n2(1335000), n2(0), 'Matched']] },
    h('Differences explained'), { k: 'list', items: ['PAYE · Lagos: the bank took a ₦500.00 charge with the payment. Posted as JV-2026-0353.', 'ITF: set aside each month and paid once a year, by 01/04/2027.'] },
    { k: 'sign', who: [{ ...CHIDI, when: 'Closed 23/12/2026, 16:40' }] },
  ],
})
const approvalDoc = (file: string, title: string, rows: [string, string][], text: string, who: { name: string; role: string }, when: string): PdfDoc => ({ kind: 'pdf', look: 'report', file, title, mark: 'Confidential', blocks: [facts(rows), p(text), { k: 'sign', who: [{ ...who, when }] }] })
const auditPack: Make = (_a, which): ZipDoc => {
  if (which === 'oct') {
    const r = PAST_RUNS[1]
    const summary: PdfDoc = { kind: 'pdf', look: 'report', file: 'Pay_run_October_2026_summary.pdf', title: 'Pay run summary · October 2026', sub: `${r.staff} staff · paid ${r.paid}`, ref: r.ref, mark: 'Confidential', blocks: [{ k: 'figure', label: 'Net pay', value: r.net, sub: `${r.staff} staff` }, facts([['Gross pay', r.gross], ['Total deductions', n2(num(r.gross) - num(r.net))], ['Net pay', r.net], ['Paid on', r.paid], ['Closed', '13/11/2026 by Chidi Nwosu']]), { k: 'sign', who: [{ ...MD, when: '22/10/2026' }] }] }
    return { kind: 'zip', file: 'MCG_audit_pack_2026-10.zip', title: 'Audit pack · October 2026', files: [{ path: '1 Pay run/', doc: summary }, { path: '2 Reconciliation/', doc: { ...reconciliation(), file: 'Reconciliation_Oct-2026.pdf', title: 'Reconciliation · October 2026', blocks: [p('Every payable for October 2026 matched what was paid. There was nothing to explain.'), { k: 'sign', who: [{ ...CHIDI, when: 'Closed 13/11/2026' }] }] } }] }
  }
  const S = '3 Statutory schedules/', A = '6 Approvals/'
  return {
    kind: 'zip', file: 'MCG_audit_pack_2026-11.zip', title: 'Audit pack · November 2026', files: [
      { path: '1 Payroll register/', doc: register('nov') },
      ...NOV_JV.map((j) => ({ path: '2 Journals/', doc: jvPdf(j) })),
      { path: S, doc: paye('nov', false, 'LIRS_PAYE_Nov-2026.xlsx') }, { path: S, doc: paye('nov', true, 'KIRS_PAYE_Nov-2026.xlsx') }, { path: S, doc: pensionSchedule() }, { path: S, doc: nhfFile(_a, '') as TextDoc }, { path: S, doc: nsitfSchedule() },
      ...NOV_RECEIPTS.map((r) => ({ path: '4 Receipts/', doc: receipt(r) })),
      { path: '5 Reconciliation/', doc: reconciliation() },
      { path: A, doc: runSummary('nov') },
      { path: A, doc: approvalDoc('Finance_review_Nov-2026.pdf', 'Finance review', [['Pay run', 'November 2026 · MCG/FIN/2026/412'], ['Staff', '205'], ['Net pay', n2(54427550)], ['Checks', '0 to correct']], 'I have reviewed the November 2026 pay run against October. The changes are explained by new staff and approved pay changes.', CHIDI, '23/11/2026') },
      { path: A, doc: approvalDoc('Second_approval_MCG-FIN-2026-412.pdf', 'Second approval', [['Pay run', 'November 2026 · MCG/FIN/2026/412'], ['Net pay', n2(54427550)], ['Pay date', '25/11/2026']], 'I approve the November 2026 pay run for payment.', MD, '24/11/2026, 08:52') },
      { path: A, doc: approvalDoc('Pension_payment_approval_Nov-2026.pdf', 'Payment approval · pension', [['Amount', n2(9240300)], ['Paid to', '6 pension fund administrators through PCRS']], 'Approved for payment.', CHIDI, '01/12/2026, 16:20') },
      { path: A, doc: approvalDoc('NHF_payment_approval_Nov-2026.pdf', 'Payment approval · National Housing Fund (NHF)', [['Amount', n2(640500)], ['Paid to', 'Federal Mortgage Bank of Nigeria']], 'Approved for payment.', CHIDI, '21/12/2026') },
      { path: A, doc: approvalDoc('Explanation_PAYE_Lagos_500.pdf', 'Difference explained · PAYE Lagos', [['Difference', minus(500)], ['Journal', 'JV-2026-0353']], 'The bank took a ₦500.00 charge with the PAYE payment to Lagos State. It has been posted to bank charges.', CHIDI, '23/12/2026') },
      { path: A, doc: approvalDoc('Period_close_Nov-2026.pdf', 'Period closed · November 2026', [['Closed', '23/12/2026, 16:40'], ['Files in the pack', '34'], ['Auditor access', 'Oluwaseun Adebayo · read-only until 31/03/2027']], 'November 2026 is closed. Nothing dated in November can be changed now.', CHIDI, '23/12/2026, 16:40') },
    ],
  }
}
const receiptDoc: Make = (_a, which) => receipt(which === 'kirs' ? KIRS : NOV_RECEIPTS.find((r) => r.ref === which) ?? KIRS)

export const PAY = {
  register: ((_a, m) => register(mon(m))) as Make, 'run-summary': ((_a, m) => runSummary(mon(m))) as Make, 'bank-file': bankFile, 'nhf-file': nhfFile, 'paye-kano': ((): Doc => paye('nov', true, 'KIRS_PAYE_Nov-2026.xlsx')) as Make, h1, 'h1-summary': h1Summary,
  'jv-347': jv347, journals, 'cost-pdf': costPdf, 'cost-xlsx': costXlsx, report, 'audit-pack': auditPack, receipt: receiptDoc,
} satisfies Record<string, Make>
