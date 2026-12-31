// HR, head of department and recruitment files: staff lists, records, letters, the case file, memos and CVs.
import { contractOf, grossOf, newStaff, noticeText, type Contract } from '../../data/contracts'
import { LEFT, directory, hrReport, timesheetRows, type HrReportKind } from '../../data/directory'
import { claimBy, injuryOf, injuryTitle, notifyBy, type Injury } from '../../data/injuries'
import { MEMO_087 } from '../../data/hod'
import { fullTeam } from '../../data/hodRoster'
import { APPEAL, CERT_TEXT, HEARING, KUNLE_REPLY, NGOZI_MINUTE, QUERY } from '../../data/hrCases'
import { beneficiariesNow, beneficiaryText } from '../../data/beneficiaries'
import { detailsNow, homeAddress, recordHistory } from '../../data/details'
import { HALIMA_HISTORY, STAFF } from '../../data/hrStaff'
import { ATT_LOOK, BALANCES, LEAVE_REQS, OUTCOMES, RATING_WORDS, SALES_BALANCES, SALES_SICK_BALANCES, SICK_BALANCES, SKILLS, SKILLS_COLS, SURVEY, TIMESHEET } from '../../data/hrWork'
import { audienceLabel, fullLog, hrDocs, memoLog, stepOf } from '../../data/memos'
import { AI_CV, CANDS, OFFER_REF, PROFILES, STAGE_WORD, payFor } from '../../data/rec'
import { LETTER_REF, letterFor, wordingKey } from '../../screens/hr/Letters'
import { newLetters } from '../../data/hrLetters'
import type { Block, SheetDoc, TextDoc, ZipDoc } from '../types'
import { FUNKE, MD, facts, h, letter, minus, n2, num, outside, p, slug, type DocCtx, type Make, type Pair, type PdfDoc } from './base'
import { attendanceRecord, contractDoc, nysc, outcomeLetter, uni } from './employee'
import { roster } from './roster'

const csv = (file: string, title: string, cols: string[], rows: (string | number)[][]): TextDoc => ({ kind: 'text', file, title, cols, rows })


/* ---------------- Staff ---------------- */
/** Every active person: the ones in the story with their HR details, then the rest of the payroll. */
const staffList: Make = (a): TextDoc => csv('McGeorge_staff_list_2026-12-07.csv', 'Staff list', ['Staff ID', 'Name', 'Job', 'Department', 'Branch', 'Grade', 'Joined', 'Status', 'Monthly gross', 'Bank account'],
  directory(a.s.flags).map((r) => [r.staffId, r.name, r.title, r.dept, r.branch, r.grade, r.joined, r.status, 'Hidden', 'Hidden']).sort((x, y) => x[1].localeCompare(y[1])))
/** The report on the HR Reports page, with the same filters. */
const reportOf = (a: DocCtx, arg: string) => { const [kind, dept, branch] = arg.split('|'); return { r: hrReport(a.s.flags, kind as HrReportKind, dept, branch), where: `${dept === 'all' ? 'All departments' : dept} · ${branch === 'all' ? 'all branches' : branch}` } }
const hrReportXlsx: Make = (a, arg): SheetDoc => {
  const { r, where } = reportOf(a, arg)
  const v = (x: string, i: number) => (r.right.includes(i) && /^[\d,]+$/.test(x) ? Number(x.replace(/,/g, '')) : x)
  return { kind: 'sheet', file: `HR_report_${slug(r.title)}_2026.xlsx`, title: `${r.title} · ${r.when}`, sheets: [{ name: r.title, heading: `${r.title} · ${r.when}`, lines: [where], cols: r.cols.map((t, i) => ({ t, w: t === 'Who' ? 60 : undefined, f: r.right.includes(i) && r.rows.every((x) => /^[\d,]+$/.test(x[i])) ? ('int' as const) : undefined })), rows: r.rows.map((x) => x.map(v)), total: r.total?.map(v) }] }
}
const hrReportPdf: Make = (a, arg): PdfDoc => {
  const { r, where } = reportOf(a, arg)
  return { kind: 'pdf', look: 'report', file: `HR_report_${slug(r.title)}_2026.pdf`, title: r.title, sub: `${r.when} · ${where}`, mark: 'Confidential · HR', blocks: [
    facts(r.figures, 2), { k: 'table', small: true, cols: r.cols.map((t, i) => ({ t, r: r.right.includes(i), w: t === 'Who' ? 3 : i === 0 ? 1.5 : 1 })), rows: r.rows, total: r.total }, ...(r.note ? [{ k: 'note', t: r.note } as Block] : []),
  ] }
}
const teamList: Make = (_, who): TextDoc => csv(who === 'bala' ? 'Operations_team_list_2026-12-07.csv' : 'Sales_team_list_2026-12-07.csv', 'Your team', ['Name', 'Job', 'Branch', 'Joined', 'Annual leave left', 'Status'], fullTeam(who === 'bala' ? 'bala' : 'ngozi').map((m) => [m.name, m.title, m.branch, m.joined, m.left, m.status]))
/** Staff without a contract page in the prototype: their record comes from the directory. */
const fromDirectory = (f: DocCtx['s']['flags'], id: string): Contract | undefined => {
  const r = [...directory(f), ...LEFT].find((x) => x.id === id)
  return r && { ...r, ref: `CT-${r.staffId.slice(4)}`, type: r.staffId === 'Contract staff' ? 'Fixed term' : 'Permanent', start: r.joined, notice: '1 month', status: 'Running', log: [...(r.status === 'Left' ? [[LEFT.find((x) => x.id === id)!.last, 'Left McGeorge', r.name] as [string, string, string]] : []), [r.joined, 'Signed, contract running', r.name]] }
}
const staffRecord: Make = (a, id): PdfDoc => {
  const c = contractOf(a.s.flags, id) ?? fromDirectory(a.s.flags, id) ?? contractOf(a.s.flags, 'halima')!
  const hal = c.id === 'halima'
  return {
    kind: 'pdf', look: 'report', file: `Staff_record_${slug(c.name)}.pdf`, title: 'Staff record', sub: c.name, mark: 'Confidential · HR',
    blocks: [
      h('Job'), facts([['Name', c.name], ['Staff ID', c.staffId], ['Job', c.title], ['Department', c.dept], ['Branch', c.branch], ['Grade', c.grade], ['Joined', c.start], ['Contract', `${c.type} · ${noticeText(c.notice)}`]], 2),
      ...(hal ? [h('Personal'), facts([['Home address', homeAddress(detailsNow(a.s, 'halima'))], ['Next of kin', detailsNow(a.s, 'halima').kin], ['Beneficiaries', beneficiaryText(beneficiariesNow(a.s, 'halima'))], ['Guarantors', 'Musa Bello and Aisha Lawal']], 2)] : []),
      h('Pay and IDs'), facts([['Monthly gross', 'Hidden'], ['Bank account', 'Hidden'], ['Bank Verification Number (BVN)', 'Hidden'], ['National Identification Number (NIN)', 'Hidden'], ['Tax ID', 'Hidden'], ['Retirement Savings Account (RSA) PIN', 'Hidden']], 2),
      h('Contract history'), { k: 'table', cols: [{ t: 'Date', w: 0.8 }, { t: 'Activity', w: 2.6 }, { t: 'By', w: 1.2 }], rows: c.log },
      ...(hal ? [h('Changes to the record'), { k: 'table', small: true, cols: [{ t: 'When', w: 0.8 }, { t: 'Description', w: 1 }, { t: 'Change', w: 2.4 }, { t: 'Approved by', w: 1.6 }], rows: [...recordHistory(a.s, 'halima'), ...HALIMA_HISTORY].map((r) => [r.when, r.what, r.change === 'Hidden · Show' ? 'Hidden' : r.change, r.approved]) } as Block] : []),
      { k: 'note', title: 'Hidden values', t: 'Pay, bank and ID numbers stay hidden in downloads. HR can show them in the app, with a reason that goes in the audit log.' },
    ],
  }
}
const history: Make = (a): TextDoc => csv('Change_history_Halima_Bello.csv', 'Change history · Halima Bello', ['When', 'Description', 'Change', 'Done by', 'Method', 'Approved by'], [...recordHistory(a.s, 'halima'), ...HALIMA_HISTORY].map((r) => [r.when, r.what, r.change === 'Hidden · Show' ? 'Hidden' : r.change, r.by, r.how, r.kind === 'bank' && (a.s.flags['hr:dec:bank-halima'] as { status?: string } | undefined)?.status === 'approved' ? 'Funke Adeyemi, then MD' : r.approved]))

const IMPORT_COLS = ['First name*', 'Last name*', 'Phone*', 'Personal email', 'Date of birth*', 'Home address*', 'State*', 'Job*', 'Department*', 'Branch*', 'Manager*', 'Grade and step*', 'Start date*', 'Contract type*', 'Contract ends', 'Bank*', 'Account number*', 'BVN*', 'NIN*', 'Pension company', 'RSA PIN', 'Tax ID', 'Opening leave (days)']
const importTemplate: Make = (): SheetDoc => ({ kind: 'sheet', file: 'WorkMerate_staff_import_template.xlsx', title: 'Staff import template', sheets: [
  { name: 'Staff', cols: IMPORT_COLS.map((t) => ({ t, w: Math.max(14, t.length + 2) })), rows: [['Example', 'Person', '+234 800 000 0000', 'example@example.com', '01/01/1990', '1 Example Street', 'Lagos', 'Contract driver', 'Operations', 'Lagos HQ', 'Tayo Ogunleye', 'Grade 3 · Step 1', '04/01/2027', 'Fixed term', '31/12/2027', 'GTBank', '0000000000', '00000000000', '00000000000', '', '', '', 0]] },
  { name: 'How to fill it in', cols: [{ t: 'Column', w: 26 }, { t: 'What to enter', w: 90 }], rows: [['Columns with *', 'Must be filled in. Delete the example row before you upload.'], ['Dates', 'DD/MM/YYYY'], ['Phone', 'Start with +234'], ['Account number', '10 digits. We check the name with the bank.'], ['BVN and NIN', '11 digits each'], ['Contract type', 'Permanent, Probation or Fixed term. Fixed term needs an end date.'], ['Tax ID', 'Leave it empty if you do not have it yet. Payroll is notified to follow up.'], ['Most rows', '500 in one file'], ['Staff ID', 'Do not add one. WorkMerate HR gives the next free number.']] },
] })
const importFix: Make = (): SheetDoc => ({ kind: 'sheet', file: 'Contract drivers December 2026 - rows to correct.xlsx', title: 'Rows to correct', sheets: [{ name: 'Rows to correct', heading: 'Contract drivers December 2026.xlsx · 2 of 12 rows require review', cols: [{ t: 'Row', f: 'int', w: 7 }, { t: 'Name' }, { t: 'Column' }, { t: 'File contents' }, { t: 'Issue', w: 52 }, { t: 'Next steps', w: 52 }, { t: 'Imported?' }], rows: [[7, 'Musa Garba', 'Tax ID', 'Empty', 'No tax ID', 'He can be added now. Add the tax ID to his record later.', 'Yes'], [11, 'Sani Abdullahi', 'Account number', '••••3318', 'This bank account is already used by another staff member', 'Check the account with him, correct the row and upload it again.', 'No']] }] })

/* ---------------- Performance and learning ---------------- */
const outcomes: Make = (): SheetDoc => ({ kind: 'sheet', file: 'Appraisal_outcomes_2026.xlsx', title: 'Appraisal outcomes 2026', sheets: [
  { name: 'Summary', heading: '2026 annual appraisal · outcomes', lines: ['Memo MCG/HRM/2026/431 to Adebayo Okafor'], cols: [{ t: 'Outcome' }, { t: 'Staff', f: 'int' }, { t: 'Change in monthly pay', f: 'money', w: 22 }, { t: 'From' }], rows: OUTCOMES.map((o) => [o[0], Number(o[1]), num(o[2]), o[3]]), total: ['All', 196, 975000, 'After the MD signs'] },
  { name: 'By person', cols: [{ t: 'Staff ID' }, { t: 'Name' }, { t: 'Department' }, { t: 'Rating' }, { t: 'What it means' }, { t: 'Outcome' }], rows: outcomeRows() },
] })
function outcomeRows() {
  const ls = roster('dec').filter((l) => !['Hauwa Sani', 'Bello Sule', 'Tunde Bakare', 'Peter Okon', 'Adebayo Okafor', 'Olumide Bankole', 'Peace Uche', 'Aisha Lawal', 'Emeka Obi', 'Funke Adeyemi', 'Sani Abdullahi'].includes(l.name)).slice(0, 196)
  // 6 promotions, 41 steps, 143 no change and 6 plans, with Halima on a step and Kunle on a plan
  const pool = ls.filter((l) => l.name !== 'Halima Bello' && l.name !== 'Kunle Adebisi')
  const out = new Map<string, [number, string]>([['Halima Bello', [4, 'Step increase']], ['Kunle Adebisi', [2, 'Improvement plan · 3 months']]])
  pool.forEach((l, i) => { const k = (i * 71) % pool.length; out.set(l.name, k < 6 ? [5, 'Promotion'] : k < 46 ? [4, 'Step increase'] : k < 51 ? [2, 'Improvement plan · 3 months'] : [3, 'No change']) })
  return ls.map((l) => { const [r, o] = out.get(l.name)!; return [l.staffId, l.name, l.dept, r, RATING_WORDS[r], o] })
}
const skills: Make = (): SheetDoc => ({ kind: 'sheet', file: 'Skills_matrix_Operations_Kano.xlsx', title: 'Skills matrix · Operations, Kano', sheets: [{ name: 'Skills', heading: 'Skills · Operations, Kano', lines: ['0 Not yet developed · 1 Developing · 2 Proficient · 3 Expert'], cols: [{ t: 'Name' }, { t: 'Job' }, ...SKILLS_COLS.map((t) => ({ t, w: 24 })), { t: 'Gaps', f: 'int' as const }], rows: SKILLS.map(([n, r, v]) => [n, r, ...v, v.filter((x) => x.includes('needs')).length]) }] })
const survey: Make = (): SheetDoc => ({ kind: 'sheet', file: 'Survey_How_is_work_going_December_2026.xlsx', title: 'Staff engagement survey · December 2026', sheets: [
  { name: 'Results', heading: 'Staff engagement survey · December 2026', lines: ['138 of 205 answered (67%) · average out of 5 · groups with fewer than 5 answers are hidden'], cols: [{ t: 'Department' }, { t: 'Answered' }, { t: 'Workload is manageable', w: 24 }, { t: 'I have the tools I need', w: 24 }, { t: 'I would recommend working here', w: 26 }], rows: SURVEY.map((r) => [...r]) },
  { name: 'Comments', heading: 'Comments, without names', cols: [{ t: 'Comment', w: 100 }], rows: [['The Kano desk needs one more person in December.'], ['My laptop is slow when the CRM is open.'], ['I like that leave is approved in the app now.'], ['Please share the training plan earlier in the year.'], ['Overtime is paid on time, thank you.']] },
] })

/* ---------------- Leave and attendance ---------------- */
const leaveCsv: Make = (_a, tab): TextDoc => tab === 'balances'
  ? csv('Leave_balances_2026.csv', 'Leave balances 2026', ['Team', 'Leave type', 'Name', 'Days a year', 'Taken', 'Booked', 'Left', 'Note'], ([['Customer service · Kano', 'Annual', BALANCES], ['Customer service · Kano', 'Sick', SICK_BALANCES], ['Sales · Kano', 'Annual', SALES_BALANCES], ['Sales · Kano', 'Sick', SALES_SICK_BALANCES]] as const).flatMap(([team, type, rows]) => rows.map((b) => [team, type, ...b.slice(1)])))
  : csv('Leave_December_2026.csv', 'Leave · December 2026', ['Name', 'Where', 'Leave', 'Dates', 'Working days', 'With', 'Status'], [...LEAVE_REQS.map((r) => [r.who, r.where, r.kind, r.dates, r.days, r.by ? r.by[1] : '—', r.status]), ['Musa Lawal', 'Operations · Kano', 'Annual leave', '28/12 – 31/12/2026', '3', '—', 'Approved'], ['Joy Eke', 'Customer service · Kano', 'Annual leave', '28/12 – 31/12/2026', '3', '—', 'Approved'], ['Grace Adamu', 'Operations · Kano', 'Annual leave', '07/12 – 11/12/2026', '5', '—', 'Approved']])
/** Today's clock-ins: 176 in, of whom 14 late, 6 not in yet, 9 on leave, and 14 who weren't expected yet. */
const clockins: Make = (): TextDoc => {
  const look = new Map(ATT_LOOK.map((r) => [r[1], r])), ls = roster('nov')
  let late = 0, out = 0, leave = 0, off = 0
  return csv('Clock-ins_2026-12-07.csv', 'Clock-ins · Monday 07/12/2026', ['Staff ID', 'Name', 'Department', 'Shift', 'Clocked in', 'Method', 'Status'], ls.map((l, i) => {
    const own = look.get(l.name), base = [l.staffId, l.name, l.dept]
    if (own) return [...base, own[4], own[5].split(' · ')[0], own[5].split(' · ')[1] ?? '', own[6]]
    if (l.name === 'Halima Bello') return [...base, '08:00 – 17:00', '07:52', 'app', 'On time']
    if (i % 19 === 4 && leave < 9) { leave++; return [...base, '08:00 – 17:00', '—', '', 'On leave'] }
    if (i % 37 === 6 && out < 5) { out++; return [...base, '08:00 – 17:00', '—', '', 'Not in, no leave'] }
    if (i % 14 === 9 && off < 14) { off++; return [...base, '13:00 – 21:00', '—', '', 'Shift has not started'] }
    if (i % 13 === 2 && late < 13) { late++; return [...base, '08:00 – 17:00', `08:${16 + (i % 24)}`, 'app', `Late ${16 + (i % 24)} min`] }
    return [...base, '08:00 – 17:00', `07:${String(38 + (i % 21)).padStart(2, '0')}`, l.dept.includes('Kano') && i % 2 ? 'fingerprint' : 'app', 'On time']
  }))
}
const timesheet: Make = (): TextDoc => csv('Timesheet_2026-11-21_to_2026-12-20.csv', 'Timesheet · 21/11 – 20/12/2026', ['Name', 'Where', 'Days worked', 'Late days', 'Absent days', 'Overtime approved', 'Overtime waiting', 'Status'], timesheetRows().map((r) => r.slice(2)))

/* ---------------- Letters ---------------- */
const hrLetter: Make = (a, id): PdfDoc => {
  const own = newLetters(a.s.flags).find((x) => x.id === id)
  if (own) return { ...letter({ ref: own.ref, date: own.date, title: own.subject, to: [...own.to], body: [p('Dear Sir or Madam,'), ...own.body.split(/\n+/).map(p)] }), ...(own.withdrawn ? { watermark: 'WITHDRAWN' } : {}) }
  const l = letterFor(id), st = a.s.flags[`hr:ltr:${id}`] as { status?: string } | undefined, issued = !!st || id === 'halima'
  const ref = LETTER_REF[id]
  return { ...letter({ ref, date: '20/11/2026', title: l.subject, to: [...l.to], draft: !issued, body: [p('Dear Sir or Madam,'), p((a.s.flags['hr:' + wordingKey(id)] as string | undefined) ?? l.body)] }), ...(st?.status === 'withdrawn' ? { watermark: 'WITHDRAWN' } : {}) }
}
const serviceCert: Make = (a, text): PdfDoc => letter({ ref: 'MCG/HR/2026/0164', date: '31/12/2026', title: 'Certificate of service', to: ['To whom it may concern'], body: (text || CERT_TEXT).split(/ (?=He resigned|We wish)/).map(p) })

/* ---------------- Kunle's case file ---------------- */
const caseFile: Make = (a): PdfDoc => {
  const appeal = a.s.flags['hr:dec:appeal-kunle'] as { md?: string } | undefined
  const o = outcomeLetter(a, 'warning') as PdfDoc
  return {
    kind: 'pdf', look: 'report', file: 'Case_file_Kunle_Adebisi_2026.pdf', title: 'Case file', sub: 'Kunle Adebisi · absent without permission', ref: 'MCG/HR/2026/0151', mark: 'Confidential · HR and panel only',
    blocks: [
      facts([['Name', 'Kunle Adebisi'], ['Staff ID', 'MCG-0149'], ['Job', 'Sales officer · Lagos HQ'], ['Manager', 'Ngozi Eze, Head of Sales'], ['Opened', '02/12/2026'], ['Closed', '10/12/2026, 09:05'], ['Outcome', 'Written warning'], ['Appeal', appeal?.md ? 'Decided by the MD on 14/12/2026' : 'Sent to the MD on 11/12/2026']], 2),
      h('File contents'), { k: 'list', num: true, items: ['The query · 02/12/2026', 'His reply and his manager’s minute', 'Attendance record', 'Hearing minutes · 09/12/2026', 'Outcome letter MCG/HR/2026/0151', 'The appeal · 11/12/2026'] },
      { k: 'break' }, h('1. The query'), facts([['Reference', 'MCG/HRM/2026/402'], ['From', 'Funke Adeyemi, HR manager'], ['Subject', QUERY.subject]]), p(QUERY.body),
      h('2. His reply'), p(`“${KUNLE_REPLY}”`), { k: 'note', title: 'Minute by Ngozi Eze, Head of Sales', t: NGOZI_MINUTE },
      h('3. Attendance record'), ...(attendanceRecord(a, '') as PdfDoc).blocks.filter((b) => b.k === 'table'),
      h('4. Hearing minutes'), facts([['Held', '09/12/2026, 10:00'], ['Chair', 'Chidi Nwosu, Finance manager'], ['Panel', 'Chidi Nwosu, Funke Adeyemi and one other member']]), p(`What Kunle said: ${HEARING.said}`), p(`What the panel found: ${HEARING.found}`), p('Decision: written warning, for 12 months.'),
      { k: 'break' }, h('5. Outcome letter'), ...o.blocks.filter((b) => b.k !== 'qr'),
      h('6. The appeal'), p(`“${APPEAL.words}”`), facts([['Sent', '11/12/2026, 10:00'], ['Attached', 'Hospital note'], ['To', 'Adebayo Okafor, Managing Director']]),
    ],
  }
}

/* ---------------- Memos and what's attached to them ---------------- */
const memo087: Make = (a): PdfDoc => {
  const log = memoLog(a.s.flags), step = stepOf(log), last = log.map((e) => e.k).lastIndexOf('resent')
  const signed = log.slice(last + 1).filter((e) => e.k === 'approved')
  const WORD = { created: 'Created', minute: 'Minute', forwarded: 'Forwarded', approved: 'Approved and signed', returned: 'Returned', rejected: 'Rejected', resent: 'Resubmitted' }
  return {
    kind: 'pdf', look: 'report', file: 'MCG-OPS-2026-087.pdf', title: 'Internal Memo', sub: MEMO_087.title, ref: MEMO_087.ref, mark: 'Internal', watermark: step === 'signed' ? undefined : step === 'rejected' ? 'NOT APPROVED' : 'NOT YET APPROVED',
    blocks: [
      facts([...MEMO_087.rows, ['Subject', MEMO_087.title]]), ...MEMO_087.body.map(p),
      facts([['Attachments', MEMO_087.files.map((f) => f.name).join('; ')]]),
      { k: 'sign', who: [{ name: 'Zainab Ibrahim', role: 'Customer service supervisor', when: '03/12/2026, 11:20' }, ...signed.map((e) => ({ name: e.who, role: e.role, when: e.at }))] },
      h('Minute trail'), { k: 'table', small: true, cols: [{ t: 'When', w: 1.1 }, { t: 'Name', w: 1.5 }, { t: 'Description', w: 1.1 }, { t: 'Minute', w: 3 }], rows: fullLog(log).map((e) => [e.at, `${e.who}, ${e.role}`, WORD[e.k] + (e.to ? ` to ${e.to}` : ''), e.text ?? '—']) },
    ],
  }
}
const quote: Make = (): PdfDoc => ({
  kind: 'pdf', look: 'outside', file: 'Agency quote – Crestline Staffing.pdf', title: 'Quotation', issuer: { name: 'Crestline Staffing', line: 'Temporary and contract staff · Kano' }, ref: 'CS/Q/2026/318', date: '02/12/2026', to: ['Zainab Ibrahim', 'McGeorge Consulting Ltd, Bompai Road, Kano'],
  blocks: [{ k: 'table', cols: [{ t: 'Description', w: 3 }, { t: 'Quantity', r: true, w: 0.8 }, { t: 'Amount', r: true, w: 1.2 }], rows: [['Temporary customer service officer, 14/12/2026 – 15/01/2027', '1', n2(170000)], ['Agency fee, with reference checks', '1', n2(25000)]], total: ['Total for the period', '', n2(195000)] }, h('Terms'), { k: 'list', items: ['The price is fixed for the period and includes the officer’s pay and insurance.', 'A replacement is sent within 2 working days if the officer cannot work.', 'Payment is due 14 days after the invoice.', 'This quotation is valid until 12/12/2026.'] }, { k: 'sign', who: [{ name: 'Crestline Staffing', role: 'Client services', when: '02/12/2026' }] }],
})
const callVolumes: Make = (): SheetDoc => {
  const days = Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => { const w = new Date(2025, 11, d).getDay(); return w !== 0 && w !== 6 && ![25, 26].includes(d) })
  const rows = days.map((d) => { const base = 84 + ((d * 17) % 13), n = Math.round(base * (d >= 22 ? 1.62 : d >= 15 ? 1.4 : 1.18)), miss = Math.round(n * (d >= 22 ? 0.17 : 0.08)); return [`${String(d).padStart(2, '0')}/12/2025`, n, n - miss, miss, d >= 22 ? 4 : 7, Math.round((n - miss) / (d >= 22 ? 4 : 7))] })
  const t = (i: number) => rows.reduce((x, r) => x + Number(r[i]), 0)
  return { kind: 'sheet', file: 'Call volumes – Kano desk, December 2025.xlsx', title: 'Call volumes · Kano desk, December 2025', sheets: [{ name: 'December 2025', heading: 'Calls to the Kano customer desk · December 2025', lines: ['About 40% more calls than a usual month'], cols: [{ t: 'Date' }, { t: 'Calls', f: 'int' }, { t: 'Answered', f: 'int' }, { t: 'Missed', f: 'int' }, { t: 'Officers on duty', f: 'int', w: 18 }, { t: 'Calls per officer', f: 'int', w: 18 }], rows, total: ['Total', t(1), t(2), t(3), '', ''] }] }
}
/** A file HR attached to a memo or circular. Known names get their own document; others say what they are. */
const attachment: Make = (a, arg) => {
  const [n, file] = arg.split('|'), d = hrDocs(a.s.flags).find((x) => x.n === n), name = file || d?.file || 'Attachment.pdf'
  if (/\.xlsx?$/i.test(name)) return { kind: 'sheet', file: name, title: name, sheets: [{ name: 'Sheet1', heading: name.replace(/\.\w+$/, ''), lines: [d ? `Attached to ${d.ref}` : ''], cols: [{ t: 'Item' }, { t: 'Details' }], rows: [['Attached by', 'Funke Adeyemi, HR manager'], ['Sent to', d ? audienceLabel(d.to) : 'Staff'], ['Date', d?.date ?? '—']] }] }
  return { kind: 'pdf', look: 'report', file: name.replace(/\.\w+$/, '') + '.pdf', title: name.replace(/\.\w+$/, ''), sub: d ? `Attached to ${d.kind === 'circular' ? 'circular' : 'memo'} ${d.ref}` : undefined, blocks: [facts([['Subject', d?.subject ?? '—'], ['From', 'Funke Adeyemi, HR manager'], ['Sent to', d ? audienceLabel(d.to) : '—'], ['Date', d ? `${d.date}, ${d.time}` : '—']]), ...(d?.body ?? '').split(/\n+/).filter(Boolean).map(p), { k: 'note', title: 'The attached file', t: 'This prototype keeps the name of a file you attach, not the file itself. In the real product this window shows the file HR attached.' }] }
}
const memo031: Make = (): PdfDoc => ({
  kind: 'pdf', look: 'report', file: 'MCG-SAL-2026-031.pdf', title: 'Internal Memo', sub: 'Sales team end-of-year review day', ref: 'MCG/SAL/2026/031', mark: 'Internal',
  blocks: [facts([['From', 'Ngozi Eze, Head of Sales'], ['To', 'Adebayo Okafor, Managing Director'], ['Through', 'Funke Adeyemi (HR)'], ['Date', '16/12/2026'], ['Subject', 'Sales team end-of-year review day']]),
    p('I request approval to hold the sales team’s end-of-year review day at Lagos HQ, with the Kano team joining by video.'), p('We will look at 2026 results against target, agree the 2027 routes and share what worked. Two officers stay on the customer line, so no visit is missed.'),
    { k: 'sign', who: [{ name: 'Ngozi Eze', role: 'Head of Sales', when: '16/12/2026' }, { name: 'Funke Adeyemi', role: 'Acting MD, 15/12/2026 – 02/01/2027, for Adebayo Okafor', when: '17/12/2026, 08:40' }] }, { k: 'note', title: 'Signed on the MD’s behalf', t: 'Adebayo Okafor gave Funke Adeyemi this authority while on leave. The hand-over is in the audit log.' }],
})

/* ---------------- Recruitment ---------------- */
const candidates: Make = (_a, arg): TextDoc => {
  // The third part holds people who joined from the talent pool, who are not in the sample list.
  const [job, only, more] = arg.split('|'), ids = only ? new Set(only.split(',')) : undefined
  const role = job === '093' ? 'Store_keeper' : 'Sales_officer'
  return csv(`Candidates_${role}_Kano_${job}.csv`, 'Candidates', ['Name', 'Now', 'Stage', 'Source', 'Last update'], CANDS.filter((c) => c.job === job && c.stage !== 'rejected' && (!ids || ids.has(c.id))).map((c) => [c.name, c.now, STAGE_WORD[c.stage], c.source, c.meta]).concat(more ? JSON.parse(more) as string[][] : []))
}
const cv: Make = (_a, arg): PdfDoc => {
  const [id, file] = arg.split('|')
  const c = CANDS.find((x) => x.id === id), prof = PROFILES[id]
  const own = id === 'aisha' ? { name: 'Aisha Lawal', now: 'Sales assistant, Sahad Stores, Kano · 2 years', lives: 'Kano · Nassarawa Local Government Area (LGA)' } : undefined
  const name = own?.name ?? c?.name ?? id.replace(/ CV.*$/, '')
  const rows = Object.fromEntries(prof?.rows ?? []), now = own?.now ?? rows.Now ?? c?.now ?? 'Sales representative'
  const [what, , ...rest] = now.split(/, | · /), place = now.split(/, | · /)[1] ?? 'Kano'
  return {
    kind: 'pdf', look: 'outside', file: file || prof?.cv[0] || `${name} CV.pdf`, title: name, issuer: { name: 'Curriculum vitae', plain: true, line: rows['Lives in'] ?? own?.lives ?? 'Kano' }, sub: `${what} · ${place}`,
    blocks: [
      h('Profile'), p(`Sales professional who knows the Kano markets well. Used to route selling, cash collection and managing retail customers in Hausa and English.`),
      h('Work'), facts([['Now', `${what}, ${place}${rest.length ? ` · ${rest[rest.length - 1]}` : ''}`], ['Before that', 'Sales assistant, Kano · 2 years']]),
      h('Education'), facts(id === 'khadija' ? [['2019', 'B.Sc. Business Administration, Bayero University, Kano'], ['NYSC', 'Discharged 2020 · Kaduna']] : id === 'aisha' ? [['2021', 'B.Sc. Marketing, Bayero University, Kano'], ['NYSC', 'Discharged 2022']] : [[AI_CV[0][0], 'Diploma in Marketing, Kano State Polytechnic'], ['NYSC', 'Discharged']]),
      h('Skills'), { k: 'list', items: ['Route selling and new accounts', 'Cash collection and daily reports', 'Hausa and English', ...(id === 'khadija' ? ['Riding a motorbike, with a valid licence'] : [])] },
      h('References'), p('Given when asked.'),
    ],
  }
}
/** A certificate a candidate sent with an application. */
const candidateFile: Make = (_a, arg): PdfDoc => {
  const [id, file] = arg.split('|'), who = CANDS.find((x) => x.id === id)?.name ?? PROFILES[id]?.cv[0].replace(/ CV.*$/, '') ?? 'Candidate', pdf = file.replace(/\.\w+$/, '.pdf')
  if (/NYSC/.test(file)) return nysc(pdf, who, '2019/2020')
  if (/Diploma/.test(file)) return uni(pdf, who, 'National Diploma in Marketing', 'Kano State Polytechnic', '2020')
  return uni(pdf, who, 'B.Sc. Business Administration', 'Bayero University, Kano', '2019')
}
type Who = keyof typeof OFFER_REF
interface OfferIn { stage: string; terms: { grade: string; start: string; reportsTo: string; probation: string; route?: string; reply: string } }
const offer: Make = (a: DocCtx, arg): PdfDoc => {
  const [w, mode] = arg.split('|') as [Who, string?], ref = OFFER_REF[w], name = w === 'khadija' ? 'Khadija Umar' : 'Aminu Bello'
  const o = a.s.flags[`rec:offer:${w}`] as OfferIn | undefined
  const t = o?.terms ?? { grade: 'Grade 4 · Step 1', start: '04/01/2027', reportsTo: 'Ngozi Eze · Head of Sales', probation: '6 months', reply: '17/12/2026' }
  const pay = payFor(t.grade), draft = mode === 'draft'
  return letter({
    ref: ref.letter, date: draft ? 'When approved' : '10/12/2026', title: `Offer of employment: Sales officer, Kano`, file: `Offer letter · ${name}.pdf`.replace(' · ', ' - '), to: [name, 'Kano'], draft, by: MD, mark: 'Private and confidential',
    body: [
      p(`Dear ${name.split(' ')[0]},`), p(`We are pleased to offer you the job of Sales officer, ${t.grade}, in Kano, from Monday ${t.start}. You will report to ${t.reportsTo.replace(' · ', ', ')}.${t.route ? ` Your sales route is ${t.route}.` : ''}`),
      { k: 'table', cols: [{ t: 'Monthly pay', w: 3 }, { t: 'Amount', r: true }], rows: pay.lines, total: ['Gross pay', n2(pay.gross)] },
      facts([['Probation', `${t.probation}, with 2 weeks’ notice`], ['After that', '1 month’s notice on either side'], ['Leave', '20 working days a year'], ['Pension', 'You pay 8% and McGeorge pays 10%'], ['Reply by', t.reply]], 2),
      p('The motorbike allowance is paid while you work on a field route. This offer depends on your certificates and references being confirmed.'), p('To accept, open the link in your email and sign before the reply date.'),
    ],
  })
}

/* ---------------- Work injury case file ---------------- */
/** A case Amaka reported from the empty form. */
const ownInjury = (x: Injury): PdfDoc => ({
  kind: 'pdf', look: 'report', file: `Case_file_${x.ref.replace(/\//g, '-')}.pdf`, title: 'Work injury case file', sub: injuryTitle(x), ref: x.ref, mark: 'Confidential · health details',
  blocks: [
    facts([['Name', `${x.name} · ${x.unit}`], ['Where', [x.branch, x.place].filter(Boolean).join(' · ')], ['Injured', `${x.date}, ${x.time}`], ['Days off', x.from ? `${x.from}${x.to ? ` – ${x.to}` : ''}` : 'None recorded'], ['Hospital or clinic', x.hospital || 'None recorded'], ['Handled by', 'Amaka Obi, Compliance officer']], 2),
    { k: 'table', cols: [{ t: 'Step', w: 1.6 }, { t: 'When', w: 1.4 }, { t: 'Where it is', w: 1.6 }], rows: [['Reported in WorkMerate HR', '09/12/2026', 'Done'], ['NSITF notified (within 7 days)', x.notified ?? `Due ${notifyBy(x)}`, x.notified ? 'Done' : 'To submit'], ['Claim sent (within 21 days)', `Due ${claimBy(x)}`, 'Waiting'], ['NSITF decides', 'Usually within 30 days', 'Not started']] },
    { k: 'break' }, h('Accident notice (ECS.CCF01)'), facts([['Employer', 'McGeorge Consulting Ltd · RC 1184207'], ['Description of the incident', x.what], ['Witness', x.witness || 'None recorded'], ['Treatment', x.care || 'None recorded'], ['Notice sent to', `Nigeria Social Insurance Trust Fund (NSITF), ${x.branch.replace(' HQ', '')}`]]), { k: 'sign', who: [{ name: 'Amaka Obi', role: 'Compliance officer', when: x.notified ?? 'Not submitted yet' }] },
  ],
})
const injury: Make = (a, id) => { const x = injuryOf(a.s.flags, id); return x ? ownInjury(x) : emekaCase() }
const emekaCase = (): PdfDoc => ({
  kind: 'pdf', look: 'report', file: 'Case_file_MCG-CMP-2026-011.pdf', title: 'Work injury case file', sub: 'Emeka Obi · wrist injury on 02/12/2026', ref: 'MCG/CMP/2026/011', mark: 'Confidential · health details',
  blocks: [
    facts([['Name', 'Emeka Obi'], ['Where', 'Kano store room'], ['Injured', '02/12/2026'], ['Days off', '7 (03/12 – 09/12/2026)'], ['Doctor', 'Aminu Kano Teaching Hospital'], ['Handled by', 'Amaka Obi, Compliance officer']], 2),
    { k: 'table', cols: [{ t: 'Step', w: 1.6 }, { t: 'When', w: 1.4 }, { t: 'Where it is', w: 1.6 }], rows: [['Reported in WorkMerate HR', '03/12/2026', 'Done'], ['NSITF notified (within 7 days)', '04/12/2026', 'Done · receipt attached'], ['Claim sent (within 21 days)', 'Due 23/12/2026', 'Waiting'], ['NSITF decides', 'Usually within 30 days', 'Not started']] },
    h('Papers for the claim (ECS.CCF02)'), { k: 'table', cols: [{ t: 'Paper', w: 1.4 }, { t: 'Details', w: 2.4 }, { t: 'Status', w: 0.8 }], rows: [['Accident notice (ECS.CCF01)', 'Submitted 04/12/2026', 'In the file'], ['Doctor’s note', 'Aminu Kano Teaching Hospital', 'In the file'], ['Medical report', 'Requested from the hospital 07/12/2026', 'Waiting'], ['Emeka’s statement', 'Form sent to him in the app', 'Waiting']] },
    { k: 'break' }, h('Accident notice'), facts([['Employer', 'McGeorge Consulting Ltd · RC 1184207'], ['Description of the incident', 'A stack of boxes slipped while he was moving stock and he hurt his wrist.'], ['First aid', 'Given at the branch, then sent to hospital the same day'], ['Notice sent to', 'Nigeria Social Insurance Trust Fund (NSITF), Kano']]), { k: 'sign', who: [{ name: 'Amaka Obi', role: 'Compliance officer', when: '04/12/2026' }] },
  ],
})

const contracts: Make = (a, id) => contractDoc(contractOf(a.s.flags, id)!)
export const HR = {
  'staff-list': staffList, 'hr-report': hrReportXlsx, 'hr-report-pdf': hrReportPdf, 'team-list': teamList, 'staff-record': staffRecord, 'staff-history': history, 'import-template': importTemplate, 'import-fix': importFix, outcomes, skills, survey, 'leave-list': leaveCsv, 'clock-ins': clockins, timesheet,
  'hr-letter': hrLetter, 'service-cert': serviceCert, 'case-file': caseFile, 'memo-087': memo087, quote, 'call-volumes': callVolumes, attachment, 'memo-031': memo031, candidates, cv, 'candidate-file': candidateFile, offer, injury, 'staff-contract': contracts,
} satisfies Record<string, Make>
