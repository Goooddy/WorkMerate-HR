// What an employee can download: payslips, statements, letters, certificates and their own file.
import { currentBank } from '../../data/bank'
import { contractOf, grossOf, noticeText, type Contract } from '../../data/contracts'
import { pastYear } from '../../data/earlierPay'
import { PEOPLE, type PersonaId } from '../../data/people'
import { PENSION } from '../../screens/me/Me'
import { maskedTaxId as taxId, taxOffice } from '../../data/ids'
import { issuedLetters } from '../../data/mine'
import { months2026, sumOf } from '../../data/myPay'
import { NHF_NUMBER } from '../../data/nhf'
import { slipFor, type Slip } from '../../screens/pay/Payslips'
import { TRANSFER_LETTER } from '../../data/hrStaff'
import { actingData, actingMonths, aMonth, isActing, letterDate, payMonth } from '../../data/acting'
import { fullName } from '../../data/live'
import { OUTCOMES } from '../../screens/notes/ComesToHer'
import { coopFor } from '../../screens/coop/Cooperative'
import type { Block, SheetDoc } from '../types'
import { CHIDI, IBRAHIM, MD, facts, h, letter, mask, minus, n2, outside, p, type DocCtx, type Make, type Pair, type PdfDoc } from './base'

const name = (a: DocCtx) => `${a.person.first} ${a.person.last}`
const who = (a: DocCtx): Pair[] => [['Name', name(a)], ['Staff ID', a.person.staffId], ['Job', a.person.title], ['Department', `${a.person.dept} · ${a.person.location}`]]
const text = (x: unknown) => String(x)
const pfaName = (id: PersonaId) => `${PENSION[id].pfa} Pension Managers`.replace('Pension Pension', 'Pension').replace('Pensure Pension Managers', 'Pensure')
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/* ---------------- Payslip ---------------- */
export function payslipDoc(m: Slip, id: PersonaId): PdfDoc {
  const P = PEOPLE[id], pen = PENSION[id]
  const lines = (ls: Slip['earnings'], total: [string, string], head: string): Block => ({ k: 'table', cols: [{ t: head, w: 2.2 }, { t: 'Amount', w: 1.2, r: true }], rows: ls.map((l) => [text(l.k), l.v]), total })
  const notes = [...m.earnings, ...m.deductions].filter((l) => l.note).map((l) => `${text(l.k)}: ${l.note}`)
  return {
    kind: 'pdf', look: 'report', file: `Payslip_${P.first}_${P.last}_${m.name}_${m.year}${m.single ? '_single' : ''}.pdf`, title: `Payslip · ${m.name} ${m.year}`, mark: 'Private and confidential',
    watermark: m.reversed ? 'REVERSED' : m.preview ? 'PREVIEW' : undefined,
    blocks: [
      facts([['Name', `${P.first} ${P.last}`], ['Staff ID', P.staffId], ['Job', P.title], ['Department', `${P.dept} · ${P.location}`], ['Grade', m.grade ?? pen.grade], ['Pay date', m.paidFull], ['Paid into', m.bank ?? 'GTBank ••••4412'], ['Pension', `${pen.pfa} · ${mask(pen.pin)}`], ['Tax paid to', id === 'halima' ? 'Kano State IRS' : taxOffice(id).replace('Internal Revenue Service', 'IRS')], ['Tax ID', taxId(id)]], 2),
      { k: 'two', a: [lines(m.earnings, ['Gross pay', m.gross], 'Earnings')], b: [lines(m.deductions, ['Total deductions', m.total], 'Deductions')] },
      { k: 'figure', label: 'Net pay', value: m.net, sub: `Paid into ${m.bank ?? 'GTBank ••••4412'} on ${m.paidFull}` },
      p(m.foot),
      ...(notes.length ? [h('What the lines mean'), { k: 'list', items: notes } as Block] : []),
      { k: 'p', muted: true, t: 'Made by WorkMerate HR, so it needs no signature. Questions about your pay: contact payroll in the app under Me › Ask a question.' },
    ],
  }
}
const payslip: Make = (a, id) => {
  return payslipDoc(slipFor(a.s, id)!, a.s.persona)
}

/* ---------------- Tax summary for 2025 (the Personal Income Tax Act still applied) ---------------- */
const tax2025: Make = (a) => {
  const c = contractOf(a.s.flags, a.s.persona)
  const base = { kind: 'pdf', look: 'report', file: `Tax_summary_2025_${name(a).replace(' ', '_')}.pdf`, title: 'Tax summary 2025', sub: 'Year ended 31/12/2025', mark: 'Private and confidential' } as const
  const joined = c?.start.slice(6) ?? ''
  if (!c?.pay || joined > '2025') return { ...base, blocks: [facts(who(a), 2), { k: 'note', title: 'No pay in 2025', t: `You joined McGeorge on ${c?.start ?? 'a later date'}, so there is no pay or tax to show for 2025. Your first summary covers 2026.` }] }
  const months = joined === '2025' ? 13 - Number(c.start.slice(3, 5)) : 12
  const { pay, allowance, pension, nhf, relief, taxable, tax, bands: used } = pastYear(c, months)
  const bands = used.map((b, i) => [`${i ? 'Next' : 'First'} ${n2(b.amount)}`, `${Math.round(b.rate * 100)}%`, n2(b.tax)])
  return {
    ...base,
    blocks: [
      facts([...who(a), ['Tax office', taxOffice(a.s.persona)], ['Tax ID', taxId(a.s.persona)]], 2),
      { k: 'table', title: 'Pay and reliefs', cols: [{ t: 'Item', w: 3 }, { t: 'Amount', w: 1.2, r: true }], rows: [[`Pay for ${months} months`, n2(pay)], ...(allowance ? [['Leave allowance, December', n2(allowance)]] : []), ['Pension (8%)', minus(pension)], ...(nhf ? [['National Housing Fund (NHF), 2.5% of basic', minus(nhf)]] : []), ['Consolidated relief allowance', minus(relief)]], total: ['Taxable pay', n2(taxable)] },
      { k: 'table', title: 'How the tax was calculated', cols: [{ t: 'Taxable pay', w: 2 }, { t: 'Rate', w: 1, r: true }, { t: 'Tax', w: 1.2, r: true }], rows: bands, total: ['PAYE (income tax) for 2025', '', n2(tax)] },
      { k: 'figure', label: 'Tax paid for you in 2025', value: n2(tax), sub: `Paid to ${taxOffice(a.s.persona)} by McGeorge Consulting Ltd` },
      { k: 'note', title: 'Rules used', t: 'The Personal Income Tax Act applied to 2025. From 01/01/2026 your tax is calculated under the Nigeria Tax Act 2025.' },
      { k: 'sign', who: [{ ...IBRAHIM, when: 'Issued 30/01/2026' }] },
    ],
  }
}

/* ---------------- Contributions and pension ---------------- */
const contributions: Make = (a) => {
  const ms = months2026(a.s).reverse()
  const t = (k: 'pension' | 'employer' | 'nhf' | 'paye') => n2(sumOf(ms, k))
  const no = NHF_NUMBER[a.s.persona]
  return {
    kind: 'pdf', look: 'report', file: `Contribution_statement_${ms[0]?.name ?? 'No'}-November_2026.pdf`, title: 'Contribution statement', sub: `${ms[0]?.name ?? 'January'} to November 2026`, mark: 'Private and confidential',
    blocks: [
      facts([...who(a), ['Pension company', pfaName(a.s.persona)], ['RSA PIN', mask(PENSION[a.s.persona].pin)], ...(no && sumOf(ms, 'nhf') ? [['NHF number', `••••${no}`]] as Pair[] : []), ['Tax office', taxOffice(a.s.persona)]], 2),
      { k: 'table', small: true, cols: [{ t: 'Month', w: 1.3 }, { t: 'Pension, you 8%', r: true, w: 1.3 }, { t: 'Pension, McGeorge 10%', r: true, w: 1.5 }, { t: 'National Housing Fund (NHF)', r: true, w: 1.4 }, { t: 'PAYE (income tax)', r: true, w: 1.3 }, { t: 'Status', w: 1.2 }],
        rows: ms.map((m) => [`${m.name} 2026`, n2(m.pension), n2(m.employer), n2(m.nhf), n2(m.paye), m.name === 'November' ? 'Not confirmed' : 'Confirmed']), total: ['Total', t('pension'), t('employer'), t('nhf'), t('paye'), ''] },
      { k: 'note', title: 'What “confirmed” means', t: 'The pension fund administrator (PFA), the Federal Mortgage Bank or the tax office has confirmed receiving the money. If a month stays unconfirmed for long, inform HR.' },
      { k: 'p', muted: true, t: 'Made by WorkMerate HR on 04/12/2026 from McGeorge’s payment receipts.' },
    ],
  }
}
const pensionStatement: Make = (a) => {
  const P = PENSION[a.s.persona]
  const ms = months2026(a.s).reverse()
  const you = sumOf(ms, 'pension'), co = sumOf(ms, 'employer')
  const sent = (i: number) => `0${i % 2 ? 4 : 2}/${String(i + 2).padStart(2, '0')}/2026`
  return {
    kind: 'pdf', look: 'report', file: `Pension_statement_2026_${name(a).replace(' ', '_')}.pdf`, title: 'Pension statement', sub: `${ms[0]?.name ?? 'January'} to November 2026`, mark: 'Private and confidential',
    blocks: [
      facts([...who(a), ['Pension company', pfaName(a.s.persona)], ['RSA PIN', mask(P.pin)]], 2),
      { k: 'figure', label: 'Paid into your pension in 2026', value: n2(you + co), sub: `You ${n2(you)} · McGeorge ${n2(co)}` },
      { k: 'table', cols: [{ t: 'Month', w: 1.4 }, { t: 'You (8%)', r: true }, { t: 'McGeorge (10%)', r: true, w: 1.2 }, { t: 'Total', r: true }, { t: 'Sent on', w: 1 }], rows: ms.map((m) => [`${m.name} 2026`, n2(m.pension), n2(m.employer), n2(m.pension + m.employer), sent(MONTHS.indexOf(m.name))]), total: ['Total', n2(you), n2(co), n2(you + co), ''] },
      { k: 'p', muted: true, t: 'This shows what McGeorge sent. It is not your account balance: your pension company sends you that, with any growth and charges.' },
    ],
  }
}
const pensionNotice: Make = (a) => {
  const P = PENSION[a.s.persona]
  return letter({
    ref: 'MCG/HR/2026/0165', date: '31/12/2026', title: 'Your pension after you leave McGeorge', file: 'Pension_notice.pdf', to: [name(a), a.person.staffId], close: 'We wish you well,',
    body: [
      p(`Dear ${a.person.first},`), p('Your Retirement Savings Account (RSA) belongs to you and moves with you. This letter has the details your next employer needs.'),
      facts([['Pension company', pfaName(a.s.persona)], ['RSA PIN', mask(P.pin)], ['Contributions since', P.since], ['Last contribution', a.s.persona === 'tunde' ? 'From your December 2026 pay, sent by 10/01/2027' : 'From your last pay']]),
      h('Next steps'), { k: 'list', items: ['Starting a new job: give your RSA PIN to your new employer. Do not open a new account.', 'If you are out of work: after 4 months without a job, PenCom rules let you ask your pension company for up to 25% of your balance.', 'Changed your phone or address: notify your pension company directly.'] },
    ],
  })
}

/* ---------------- Loans and cooperative ---------------- */
const loanPast: Make = (a) => ({
  kind: 'pdf', look: 'report', file: 'Staff_loan_statement_2024-2025.pdf', title: 'Staff loan statement', sub: 'Closed · fully repaid 30/06/2025', mark: 'Private and confidential',
  blocks: [
    facts([...who(a), ['Loan', n2(240000)], ['Interest', 'None'], ['Paid to you', '05/07/2024'], ['Repayments', '12 of ₦20,000.00']], 2),
    { k: 'table', cols: [{ t: 'No.', w: 0.5 }, { t: 'Taken from pay', w: 2 }, { t: 'Amount', r: true }, { t: 'Outstanding balance', r: true }], rows: Array.from({ length: 12 }, (_, i) => [String(i + 1), `${MONTHS[(6 + i) % 12]} ${i < 6 ? 2024 : 2025}`, n2(20000), n2(240000 - 20000 * (i + 1))]), total: ['', 'Total repaid', n2(240000), n2(0)] },
    { k: 'figure', label: 'Balance', value: n2(0), sub: 'You have no outstanding balance on this loan' }, { k: 'sign', who: [{ ...CHIDI, when: 'Closed 30/06/2025' }] },
  ],
})
const SOCIETY = { name: 'McGeorge Staff Cooperative', line: 'Kano · run by staff, for staff · 102 members' }
export function coopStatement(o: { name: string; staffId: string; balance: number; monthly: number; since: string; dividend: number; final?: number; bank?: string }): PdfDoc {
  const hist: [string, string, number][] = [['November 2026', 'Saving from pay', o.monthly], ['October 2026', 'Saving from pay', o.monthly], ['September 2026', 'Saving from pay', o.monthly], ['August 2026', 'Saving from pay', o.monthly], ['August 2026', 'Dividend for 2025', o.dividend], ['July 2026', 'Saving from pay', o.monthly], ['June 2026', 'Saving from pay', o.monthly]].filter((x) => x[2]) as [string, string, number][]
  let bal = o.final ?? o.balance
  const rows = hist.map(([m, w, n]) => { const r = [m, w, n2(n), n2(bal)]; bal -= n; return r })
  rows.push(['Before June 2026', 'Balance brought forward', '', n2(bal)])
  rows.reverse()
  if (o.final !== undefined) rows.push(['December 2026', 'All savings paid out on leaving', minus(o.final), n2(0)])
  return {
    kind: 'pdf', look: 'report', issuer: SOCIETY, file: `Cooperative_${o.final !== undefined ? 'final_' : ''}statement_${o.name.replace(' ', '_')}.pdf`, title: o.final !== undefined ? 'Final statement' : 'Member statement', sub: 'McGeorge Staff Cooperative · 2026', mark: 'Private and confidential',
    blocks: [
      facts([['Member', o.name], ['Staff ID', o.staffId], ['Member since', o.since], ['Monthly saving', n2(o.monthly)]], 2),
      { k: 'table', cols: [{ t: 'Month', w: 1.3 }, { t: 'Description', w: 2 }, { t: 'Amount', r: true }, { t: 'Balance', r: true }], rows },
      o.final !== undefined ? { k: 'figure', label: 'Paid to you', value: n2(o.final), sub: `Into ${o.bank ?? 'your bank account'} by 19/12/2026` } : { k: 'figure', label: 'Your savings', value: n2(o.balance), sub: `You must keep at least ${n2(50000)} in while you are a member` },
      { k: 'p', muted: true, t: o.final !== undefined ? 'Your membership has ended. Your share of the 2026 dividend is paid to you when the society declares it.' : 'Savings are repaid when you withdraw or leave. Dividends are declared each year at the general meeting.' },
      { k: 'sign', who: [{ name: 'Yetunde Bakare', role: 'Cooperative secretary', when: 'McGeorge Staff Cooperative' }] },
    ],
  }
}
const coop: Make = (a, arg) => {
  const c = coopFor(a.s, arg === 'final') ?? { balance: 0, monthly: 0, since: '12/2026', dividend: 0 }
  if (arg === 'final') {
    const out = a.s.requests.find((r) => r.persona === a.s.persona && r.type === 'cooperative' && r.data?.kind === 'leave' && r.status === 'approved')
    return coopStatement({ name: name(a), staffId: a.person.staffId, balance: 0, monthly: c.monthly, since: c.since, dividend: c.dividend, final: Number(out?.data?.amount ?? c.balance), bank: currentBank(a.s) })
  }
  return coopStatement({ name: name(a), staffId: a.person.staffId, ...c })
}
const coopRules: Make = () => ({
  kind: 'pdf', look: 'report', issuer: SOCIETY, file: 'McGeorge_Staff_Cooperative_rules.pdf', title: 'Society rules', sub: 'A short guide for members',
  blocks: [
    h('Joining'), { k: 'list', items: ['Any confirmed member of McGeorge staff can join.', 'You sign a form that lets payroll take your saving from your pay each month.'] },
    h('Saving'), { k: 'list', items: ['Save from ₦5,000 to ₦100,000 a month.', 'You can change the amount. The secretary approves it and it starts with the next pay run.', 'Keep at least ₦50,000 in while you are a member.'] },
    h('Borrowing'), { k: 'list', items: ['Borrow up to twice your savings.', 'Interest is 5% flat on the amount you borrow.', 'Repay over up to 24 months, from your pay.', 'Two members guarantee each loan. A guarantor cannot leave until the loan is repaid.'] },
    h('Withdrawals and leaving'), { k: 'list', items: ['You can withdraw anything above the ₦50,000 minimum.', 'If you leave the society, all your savings are repaid within 14 days, as long as you have no society loan and guarantee no one.', 'If you leave McGeorge, the society pays your savings to you directly.'] },
    h('Dividend'), p('Each year members share the society’s surplus. The amount is agreed at the general meeting.'),
    { k: 'sign', who: [{ name: 'Yetunde Bakare', role: 'Cooperative secretary' }, { name: 'Chiamaka Okeke', role: 'Cooperative treasurer' }] },
  ],
})

/* ---------------- Training certificates ---------------- */
const COURSES: Record<string, { t: string; by: string; line: string; date: string; ref: string; sign: string; role: string }> = {
  crm: { t: 'CRM admin basics', by: 'McTechy', line: 'Online course · 5 lessons and a quiz', date: '04/12/2026', ref: 'MCT-2026-11873', sign: 'McTechy Learning', role: 'Course provider' },
  data: { t: 'Data protection basics', by: 'McTechy', line: 'Online course · 5 lessons and a quiz', date: '04/12/2026', ref: 'MCT-2026-11902', sign: 'McTechy Learning', role: 'Course provider' },
  ethics: { t: 'Workplace ethics', by: 'McTechy', line: 'Classroom course · 1 day', date: '20/06/2025', ref: 'MCT-2025-04431', sign: 'McTechy Learning', role: 'Course provider' },
  care: { t: 'Customer care basics', by: 'McTechy', line: 'Classroom course · 2 days', date: '20/06/2025', ref: 'MCT-2025-04416', sign: 'McTechy Learning', role: 'Course provider' },
  fire: { t: 'Fire safety', by: 'McGeorge Consulting Ltd', line: 'In-house course · half a day', date: '15/03/2024', ref: 'MCG/TRN/2024/018', sign: 'Funke Adeyemi', role: 'HR manager' },
}
const trainingCert: Make = (a, id) => {
  const c = COURSES[id] ?? COURSES.crm
  return {
    kind: 'pdf', look: 'certificate', file: `Certificate_${c.t.replace(/ /g, '_')}.pdf`, title: 'Certificate of completion', ref: c.ref, date: c.date, issuer: id === 'fire' ? undefined : { name: c.by, line: 'Training provider' },
    blocks: [{ k: 'p', t: 'This is to certify that' }, { k: 'p', bold: true, t: name(a) }, { k: 'p', t: `completed ${c.t}${id === 'crm' || id === 'data' ? ` with ${a.s.flags[`${a.s.persona}:courseScore`] ?? 4} out of 5 in the final quiz` : ''}.` }, { k: 'p', muted: true, t: `${c.line} · counts as Industrial Training Fund (ITF) training evidence` }, { k: 'sign', who: [{ name: c.sign, role: c.role, when: c.date }] }],
  }
}

/* ---------------- Letters to the employee ---------------- */
/** The letters HR has issued to someone, from their own contract. */
const issuedLetter: Make = (a, id) => {
  const c = contractOf(a.s.flags, a.s.persona)
  const full = name(a), pay = c?.pay ? n2(grossOf(c.pay)) : 'set out in your contract'
  const file = (n: string) => issuedLetters(a.s).find((l) => l.id === n)!
  const start = c?.start ?? '06/03/2023', title = c?.title ?? a.person.title, branch = a.person.location
  if (id === '0172') return letter({
    ref: file('0172').ref, date: file('0172').date, title: 'Offer of employment', to: [full], file: 'Letter 0172.pdf',
    body: [p(`Dear ${a.person.first},`), p(`We are pleased to offer you the role of ${title} at McGeorge Consulting Ltd, starting on ${start}. You will work at our ${branch} and report to ${a.person.manager}, ${a.person.managerTitle}.`),
      facts([['Role', title], ['Department', a.person.dept], ['Place of work', branch], ['Start date', start], ['Probation', '6 months'], ['Annual leave', '20 working days'], ['Notice after probation', '1 month']]), p('Your pay is set out in the salary structure sent with this letter. Please bring your certificates, two guarantor forms and proof of identity on your first day.')],
  })
  if (id === '0311') return letter({
    ref: file('0311').ref, date: file('0311').date, title: 'Confirmation of appointment', to: [full, a.person.staffId], file: 'Letter 0311.pdf',
    body: [p(`Dear ${a.person.first},`), p(`We are pleased to inform you that you have completed your probation. Your appointment as ${title} is confirmed from ${file('0311').date} and you are now a permanent member of staff.`), p('From this date either side gives one month’s notice. All your other terms stay the same.'), p('Thank you for your work so far.')],
  })
  const ready = id === '0145'
  const req = ready ? a.s.requests.find((r) => r.persona === a.s.persona && r.type === 'letter' && r.status === 'done') : undefined
  const d = req?.data ?? {}
  const kind = String(d.kind ?? 'employment'), purpose = String(d.purpose ?? 'Bank loan').toLowerCase()
  const salary = d.salary !== false
  const ref = ready ? 'MCG/HR/2026/0145' : 'MCG/HR/2026/0098'
  return letter({
    ref, date: ready ? '20/11/2026' : '12/06/2026', title: kind === 'reference' ? `Reference: ${full}` : `Employment confirmation: ${full}`, file: ready ? 'Letter 0145.pdf' : 'Letter 0098.pdf',
    to: ready && d.addressedTo ? String(d.addressedTo).split(/,\s*/) : ready && a.s.persona === 'halima' ? ['The Branch Manager', 'GTBank, Bompai Road, Kano'] : ['To whom it may concern'],
    body: kind === 'reference'
      ? [p(`${full} has worked for McGeorge Consulting Ltd as a ${title} at our ${branch} since ${start}. ${a.person.first} is reliable and works well with customers and the team, and we recommend them without reservation.`), p('Please contact us if you need anything else.')]
      : [p(`This is to confirm that ${full} has worked for McGeorge Consulting Ltd since ${start} as a ${title} at our ${branch}, on a ${(c?.type ?? 'Permanent').toLowerCase()}, full-time contract.`), ...(ready && salary ? [p(`Gross pay is ${pay} a month.`)] : []), p(`${ready ? `This letter was requested for a ${purpose}.` : 'This letter was issued at the employee’s request.'} Please contact us if you need anything else.`)],
  })
}
export const outcomeLetter: Make = (_a, kind) => {
  const o = OUTCOMES[kind as keyof typeof OUTCOMES] ?? OUTCOMES.warning
  return letter({
    ref: o.ref, date: '10/12/2026', title: o.title, file: o.file, to: ['Kunle Adebisi', 'MCG-0149 · Sales, Lagos HQ'], mark: 'Private and confidential',
    body: [p('Dear Kunle,'), p(o.text), facts([...o.rows.map((r) => [r[0], r[1]] as Pair), ['Reason', 'Absent on 24/11 and 25/11/2026 without permission'], ['Hearing', '09/12/2026, chaired by Chidi Nwosu']]),
      ...(kind === 'warning' ? [p('Any further absence without permission in that time may lead to a final written warning.')] : []),
      h('Your right to appeal'), p(`You can appeal to the Managing Director, Adebayo Okafor, by ${o.by}, in the app or in writing. State why you think the decision is wrong and add anything that supports you.`)],
  })
}
export const attendanceRecord: Make = () => ({
  kind: 'pdf', look: 'report', file: 'Attendance 24–25 Nov 2026.pdf', title: 'Attendance record', sub: 'Kunle Adebisi · 23/11 to 27/11/2026', mark: 'Confidential · HR evidence',
  blocks: [
    facts([['Name', 'Kunle Adebisi'], ['Staff ID', 'MCG-0149'], ['Site', 'Lagos HQ, Victoria Island'], ['Shift', 'Day · 08:00 – 17:00']], 2),
    { k: 'table', cols: [{ t: 'Date', w: 1.4 }, { t: 'Clocked in' }, { t: 'Clocked out' }, { t: 'Leave or note', w: 1.8 }, { t: 'Result', w: 1.6 }], rows: [['Mon 23/11/2026', '08:04', '17:02', '—', 'Present'], ['Tue 24/11/2026', '—', '—', 'No leave requested', 'Absent without permission'], ['Wed 25/11/2026', '—', '—', 'No leave requested', 'Absent without permission'], ['Thu 26/11/2026', '08:11', '17:05', '—', 'Present'], ['Fri 27/11/2026', '07:58', '17:01', '—', 'Present']] },
    { k: 'note', title: 'Source', t: 'Clock-ins on the WorkMerate HR app, checked against the Lagos HQ site. Leave requests were checked on 02/12/2026, 09:10.' },
    { k: 'sign', who: [{ name: 'Funke Adeyemi', role: 'HR manager', when: '02/12/2026' }] },
  ],
})
const stepLetter: Make = () => letter({
  ref: 'MCG/HR/2027/0007', date: '12/01/2027', title: 'Step increase', file: 'Step increase letter MCG-HR-2027-0007.pdf', to: ['Halima Bello', 'MCG-0187 · Operations, Kano branch'],
  body: [p('Dear Halima,'), p('Following your 2026 appraisal, rated 4 (Exceeds expectations), we are pleased to move you up one step from 01/01/2027.'), facts([['Grade', 'Grade 5 · Step 2 to Grade 5 · Step 3'], ['Monthly gross pay', '₦310,000.00 to ₦351,000.00, including the 2027 pay rise'], ['From', '01/01/2027'], ['Approved by', 'Adebayo Okafor, Managing Director']]), p('Your job and other terms stay the same. Thank you for a strong year.')],
})
const transferLetter: Make = () => letter({
  ref: 'MCG/HR/2027/0012', date: '15/01/2027', title: 'Transfer to Lagos HQ', file: 'MCG-HR-2027-0012.pdf', to: ['Halima Bello', 'MCG-0187 · Operations, Kano branch'],
  body: [p('Dear Halima,'), p('We confirm your transfer from the Kano branch to Lagos HQ from 01/02/2027.'), facts([['New place of work', 'Lagos HQ, Victoria Island'], ['Department', 'Operations · customer service'], ['New manager', 'Kemi Adebayo, Customer service supervisor'], ['Grade and pay', 'Grade 5 · Step 2, no change'], ['Leave', 'Leave you have booked stays booked'], ['Tax', 'Stays with Kano State until you update your home address']]), p('Please inform HR if any of these details are incorrect.')],
})
export const transferFatima: Make = () => letter({ ref: 'MCG/HR/2026/0176', date: '10/12/2026', title: 'Transfer to Lagos HQ', to: ['Ms Fatima Bako', 'MCG-0203'], body: [p('Dear Fatima,'), p(TRANSFER_LETTER.body)] })
export const probationLetter: Make = (_a, id) => {
  const x = id === 'aisha'
    ? { ref: 'MCG/HR/2026/0149', date: '04/11/2026', name: 'Aisha Lawal', first: 'Aisha', at: 'MCG-0231 · Sales, Kano branch', from: '04/11/2026', marks: ['4', '5', '4'], said: 'Knows the Kano markets well and keeps her visit records up to date.' }
    : { ref: 'MCG/HR/2026/0181', date: '07/12/2026', name: 'Peace Uche', first: 'Peace', at: 'MCG-0262 · Sales, Lagos HQ', from: '18/12/2026', marks: ['4', '4', '5'], said: 'Strong start: opened 14 new retail accounts in Lekki.' }
  return letter({
    ref: x.ref, date: x.date, title: 'Confirmation of appointment', to: [x.name, x.at],
    body: [p(`Dear ${x.first},`), p(`We are pleased to inform you that your probation is complete. Your appointment as Sales officer is confirmed and you are a permanent member of staff from ${x.from}.`), facts([['Does the job well', `${x.marks[0]} of 5`], ['Reliable', `${x.marks[1]} of 5`], ['Works well with others', `${x.marks[2]} of 5`], ['Your manager said', x.said]]), p('From that date either side gives one month’s notice. All your other terms stay the same.')],
  })
}

export const actingLetter: Make = (a, id) => {
  const r = a.s.requests.find((x) => x.id === id && isActing(x))!
  const d = actingData(r), ms = actingMonths(d), first = d.name.split(' ')[0]
  return letter({
    ref: d.letter, date: letterDate(d), title: 'Acting appointment', to: [d.name, d.staffId],
    body: [p(`Dear ${first},`), p(`We are pleased to appoint you to act as ${d.title}, ${d.where.replace(' · ', ', ')}, from ${d.from} to ${d.to}. You will report to ${fullName(r.persona)}, ${PEOPLE[r.persona].title}.`),
      facts([['Position', d.title], ['Department and branch', d.where], ['Start date', d.from], ['End date', d.to], ['Acting allowance', `${aMonth(d)}, taxed`], ['First paid with', `${payMonth(ms[0].pay)} pay`]]),
      p('The allowance is paid on top of your normal pay for the acting period only. A part month is paid by the day. Your own position, grade and other terms stay the same, and you return to them after the end date unless we write to you again.'), p('Thank you for taking on this responsibility.')],
  })
}

/* ---------------- Contract ---------------- */
export function contractDoc(c: Contract): PdfDoc {
  const file = `Contract_${c.name.replace(/ /g, '_')}_${c.ref}.pdf`
  const signed = !!c.signed && c.status !== 'New'
  const until = c.type === 'Permanent' ? 'No end date' : c.end ?? '—'
  return {
    kind: 'pdf', look: 'report', file, title: 'Contract of employment', sub: `${c.name} · ${c.title}`, ref: c.ref, mark: 'Private and confidential', watermark: signed ? c.status === 'Cancelled' ? 'CANCELLED' : undefined : 'NOT SIGNED',
    blocks: [
      p(`This contract is between McGeorge Consulting Ltd (RC 1184207), Victoria Island, Lagos (“McGeorge”) and ${c.name}${/^MCG/.test(c.staffId) ? ` (${c.staffId})` : ''} (“you”).`),
      h('1. Your job'), facts([['Position', c.title], ['Department', c.dept], ['Place of work', c.branch === 'Kano' ? 'Kano branch, Bompai Road' : 'Lagos HQ, Victoria Island'], ['Contract type', c.type], ['Starts', c.start], [c.type === 'Probation' ? 'Probation ends' : 'Ends', until]]),
      h('2. Your pay'),
      ...(c.pay ? [{ k: 'table', cols: [{ t: `Monthly pay · ${c.grade}`, w: 3 }, { t: 'Amount', r: true }], rows: [['Basic', n2(c.pay.basic)], ['Housing', n2(c.pay.housing)], ['Transport', n2(c.pay.transport)], ['Other allowances', n2(c.pay.other)]], total: ['Gross pay', n2(grossOf(c.pay))] } as Block, p('Pay goes into your bank account by the 25th of each month, after PAYE (income tax), pension and any deductions you have agreed to.')] : [p('Your pay is set by the board and recorded in a separate letter.')]),
      h('3. Hours'), p('You work 40 hours a week, Monday to Friday, with a one-hour break each day. Overtime must be agreed with your manager first.'),
      h('4. Leave'), p('You receive 20 working days of paid annual leave a year, plus public holidays. Sick, maternity and other leave follow the staff handbook.'),
      h('5. Pension'), p('You pay 8% and McGeorge pays 10% of your basic, housing and transport pay into your Retirement Savings Account, under the Pension Reform Act 2014.'),
      h('6. Confidentiality'), p('You keep McGeorge’s and its clients’ information private, during and after your employment. Personal data is handled under the Nigeria Data Protection Act 2023.'),
      h('7. Notice'), p(`Either side can end this contract with ${noticeText(c.notice)} in writing, or pay instead of notice. McGeorge can end it without notice for gross misconduct, after a fair hearing.`),
      h('8. Law'), p('This contract follows the laws of the Federal Republic of Nigeria. It replaces any earlier agreement about your employment.'),
      { k: 'sign', who: [{ name: 'Funke Adeyemi', role: 'HR manager, for McGeorge Consulting Ltd', when: signed ? c.signed : 'Date:', blank: !signed }, { name: c.name, role: 'Employee', when: signed ? c.signed : 'Date:', blank: !signed }] },
    ],
  }
}
const contract: Make = (a, id) => contractDoc(contractOf(a.s.flags, id || a.s.persona) ?? contractOf(a.s.flags, 'halima')!)

/* ---------------- Leaving ---------------- */
export const settlement: Make = (a, arg) => ({
  kind: 'pdf', look: 'report', file: arg === 'payroll' ? 'Final_settlement_Tunde_Bakare.pdf' : 'Final_settlement_statement.pdf', title: 'Final settlement', sub: 'Tunde Bakare · last day 31/12/2026', mark: 'Private and confidential',
  blocks: [
    facts([['Name', 'Tunde Bakare'], ['Staff ID', 'MCG-0166'], ['Job', 'Sales officer · Kano branch'], ['Joined', '05/12/2022'], ['Last day', '31/12/2026'], ['Reason', 'Resignation'], ['Full years served', '4'], ['Monthly gross', n2(260000)]], 2),
    { k: 'table', cols: [{ t: 'Settlement due', w: 2 }, { t: 'How it is calculated', w: 3 }, { t: 'Amount', w: 1.2, r: true }], rows: [['Unused leave', '5 days × ₦11,818.18 a day (₦260,000.00 ÷ 22)', n2(59090.91)], ['Gratuity', '4 full years × ₦65,000.00 (half a month’s basic)', n2(260000)]], total: ['Total', '', n2(319090.91)] },
    { k: 'table', cols: [{ t: 'Deductions', w: 2 }, { t: 'How it is calculated', w: 3 }, { t: 'Amount', w: 1.2, r: true }], rows: [['PAYE (income tax) on gratuity', '18% of ₦260,000.00 under the Nigeria Tax Act 2025', minus(46800)], ['Staff loan balance', '3 repayments of ₦20,000.00 left', minus(60000)]], total: ['Total', '', minus(106800)] },
    { k: 'figure', label: arg === 'payroll' ? 'To pay' : 'You will receive', value: n2(212290.91), sub: 'Into Zenith Bank ••••6620 by 15/01/2027, after the MD approves' },
    { k: 'note', title: 'Paid separately', t: 'December salary is paid with the December pay run. The cooperative pays the ₦145,000.00 savings directly.' },
    { k: 'sign', who: [{ ...IBRAHIM, role: 'Payroll officer · prepared', when: '21/12/2026' }, { ...MD, role: 'Managing Director · approval', when: settleOk(a) ? 'Approved' : 'Waiting', blank: !settleOk(a) }] },
  ],
})
const settleOk = (a: DocCtx) => (a.s.flags['pay:dec:settle:md'] as { status?: string } | undefined)?.status === 'approved'

/* ---------------- Own file ---------------- */
/** Certificates from a university or the NYSC: framed like the paper ones, and marked as samples. */
const framed = (...x: Parameters<typeof outside>): PdfDoc => ({ ...outside(...x), look: 'certificate', watermark: 'SAMPLE' })
export const uni = (file: string, person: string, degree: string, school: string, year: string) => framed(file, degree, school, 'Office of the Registrar', [{ k: 'p', t: 'This is to certify that' }, { k: 'p', bold: true, t: person }, { k: 'p', t: `having met the requirements of the university was awarded the degree of ${degree}, Second Class Honours (Upper Division), in ${year}.` }, { k: 'sign', who: [{ name: 'Registrar', role: school, blank: true }, { name: 'Vice-Chancellor', role: school, blank: true }] }])
export const nysc = (file: string, person: string, year: string) => framed(file, 'Certificate of national service', 'National Youth Service Corps', 'Directorate headquarters, Abuja', [{ k: 'p', t: 'This is to certify that' }, { k: 'p', bold: true, t: person }, { k: 'p', t: `completed the one-year national service in ${year} and is discharged.` }, facts([['Certificate number', 'A00••••••'], ['Call-up number', 'NYSC/•••/••••/••••••'], ['Service year', year]])])
/* ---------------- What a new starter signs, with the contract ---------------- */
const nda = (a: DocCtx): PdfDoc => {
  const signed = !!contractOf(a.s.flags, a.s.persona)?.signed
  return {
    kind: 'pdf', look: 'report', file: 'Non-disclosure agreement.pdf', title: 'Non-disclosure agreement (NDA)', sub: `${name(a)} · ${a.person.title}`, mark: 'Private and confidential', watermark: signed ? undefined : 'NOT SIGNED',
    blocks: [
      p(`This agreement is between McGeorge Consulting Ltd (RC 1184207), Victoria Island, Lagos (“McGeorge”) and ${name(a)} (“you”).`),
      h('1. What is confidential'), p('Anything you learn at work that is not public. That includes customer names, orders and prices, the pay, health and personal details of staff, sales plans, tenders and contracts, and passwords.'),
      h('2. What you agree to'), { k: 'list', items: ['Use this information only to do your job.', 'Share it only with people who need it for their work.', 'Keep papers, phones and laptops safe, and report a loss the same day.', 'Return all company property on your last day, and keep no copies.'] },
      h('3. What you may still share'), p('You may share what is already public, and what a court or the law requires. Nothing here stops you from reporting a crime, a danger or a wrong, inside or outside McGeorge.'),
      h('4. How long it lasts'), p('From the day you sign until 2 years after you leave. Personal details of customers and staff stay private for good, under the Nigeria Data Protection Act 2023.'),
      h('5. If it is broken'), p('McGeorge may take disciplinary action after a fair hearing, and may ask a court to stop the sharing or to make good the loss.'),
      { k: 'sign', who: [{ name: 'Funke Adeyemi', role: 'HR manager, for McGeorge Consulting Ltd', when: signed ? contractOf(a.s.flags, a.s.persona)!.signed : 'Date:', blank: !signed }, { name: name(a), role: 'Employee', when: signed ? contractOf(a.s.flags, a.s.persona)!.signed : 'Date:', blank: !signed }] },
    ],
  }
}
const handbook = (): PdfDoc => ({
  kind: 'pdf', look: 'report', file: 'Staff handbook.pdf', title: 'Staff handbook', sub: 'How we work at McGeorge · 2026',
  blocks: [
    p('This handbook explains the rules and benefits that apply to everyone. Your contract comes first where the two differ. Contact HR if anything is not clear.'),
    h('Contents'), { k: 'list', num: true, items: ['Working hours and clocking in', 'Leave', 'Pay, pension and deductions', 'Loans and the cooperative', 'How we treat each other', 'Dealing with problems at work', 'Health and safety', 'Your information', 'Leaving McGeorge'] },
    { k: 'break' },
    h('1. Working hours and clocking in'), p('We work 40 hours a week, 08:00 to 17:00 from Monday to Friday, with a one-hour break. Clock in on the app or the fingerprint reader when you arrive and clock out when you leave. You are late after 15 minutes. Overtime must be approved by your manager.'),
    h('2. Leave'), { k: 'table', cols: [{ t: 'Leave', w: 1.2 }, { t: 'Days', w: 1.2 }, { t: 'How it works', w: 2.6 }], rows: [['Annual', '20 working days a year', 'Submit your request in the app. Your manager approves it.'], ['Sick', 'As your doctor advises', 'Notify your manager the same day and add a doctor’s note.'], ['Maternity and paternity', '16 weeks for mothers', 'Inform HR as early as you can. HR confirms paternity leave.'], ['Public holidays', 'As declared', 'They are not deducted from your annual leave.']] },
    h('3. Pay, pension and deductions'), p('You are paid by the 25th of each month and your payslip is in the app. PAYE (income tax) goes to the state where you live. You pay 8% into your pension and McGeorge pays 10%.'),
    h('4. Loans and the cooperative'), p('Confirmed staff can request a staff loan or a salary advance. Repayments never take more than a third of your pay. Any confirmed member of staff can join the staff cooperative.'),
    h('5. How we treat each other'), p('Treat colleagues and customers with respect. Harassment, bullying and discrimination are not accepted. Never give or take a bribe. You can raise a concern in the app without giving your name.'),
    h('6. Dealing with problems at work'), { k: 'list', num: true, items: ['HR sends you a query and you reply in writing.', 'If it is serious, a panel hears your side. You may bring a colleague.', 'You receive the outcome in a letter.', 'You can appeal to the Managing Director.'] },
    h('7. Health and safety'), p('Report every injury or danger the same day, however small. McGeorge must notify the Nigeria Social Insurance Trust Fund (NSITF) about a work injury within 7 days.'),
    h('8. Your information'), p('We keep only what we need to employ and pay you, under the Nigeria Data Protection Act 2023. You can see it, correct it and download it in the app under Me › Privacy and consent.'),
    h('9. Leaving McGeorge'), p('Give the notice in your contract, hand over your work and return company property. HR provides you with a final settlement, a pension notice and a certificate of service.'),
    { k: 'note', title: 'Questions', t: 'Contact HR in the app under Me › Ask a question.' },
  ],
})
export const ownFile: Make = (a, id) => {
  const me = name(a)
  if (id === 'bsc') return uni('B.Sc. Business Administration.pdf', me, 'B.Sc. Business Administration', 'Bayero University, Kano', '2017')
  if (id === 'nysc') return nysc('NYSC discharge certificate.pdf', me, '2017/2018')
  if (id === 'BSc Marketing certificate.pdf') return uni(id, me, 'B.Sc. Marketing', 'Bayero University, Kano', '2021')
  if (id === 'NYSC certificate.pdf') return nysc(id, me, '2021/2022')
  if (/photo.*\.(jpe?g|png)$/i.test(id)) return { kind: 'image', file: id, title: 'Passport photo' }
  if (id === 'Employment contract.pdf') return { ...contractDoc(contractOf(a.s.flags, a.s.persona)!), file: id }
  if (id === 'Non-disclosure agreement.pdf') return nda(a)
  if (id === 'Staff handbook.pdf') return handbook()
  const doc: PdfDoc = { kind: 'pdf', look: 'report', file: id.replace(/\.\w+$/, '') + '.pdf', title: id.replace(/\.\w+$/, ''), sub: `Uploaded by ${me}`, blocks: [{ k: 'note', title: 'Your upload', t: 'This prototype keeps the name of a file you add, not the file itself. In the real product this window shows the file you uploaded.' }] }
  return doc
}
const guarantorForm: Make = (a) => ({
  kind: 'pdf', look: 'report', file: 'McGeorge_guarantor_form.pdf', title: 'Guarantor form', sub: 'Print it, fill it in by hand, then upload a photo or scan', ref: 'MCG/HR/F-07',
  blocks: [
    { k: 'note', title: 'Who can sign', t: 'A civil servant of Grade 10 or above, or a business owner or professional, who has known the person for at least 3 years. Not a relative or a member of McGeorge staff.' },
    h('1. The new member of staff'), { k: 'facts', rows: [['Name', name(a)], ['Job', `${a.person.title}, ${a.person.location}`]] },
    h('2. The guarantor'), { k: 'fill', rows: [['Full name', 'Phone number'], ['Home address'], ['Job title', 'Employer or business name'], ['Work address'], ['Email', 'How many years have you known them?'], ['National Identification Number (NIN)', 'Type of ID attached']] },
    h('3. What you are agreeing to'), p(`I know ${name(a)} personally and believe them to be honest and of good character. If McGeorge Consulting Ltd asks, I will help to find them, and I accept responsibility for any loss they cause through dishonesty, up to 6 months of their gross pay.`),
    { k: 'fill', rows: [['Guarantor’s signature', 'Date'], ['Witness: name and phone number', 'Witness’s signature']] },
    h('Attach'), { k: 'list', items: ['One passport photograph of the guarantor, signed on the back', 'A copy of a valid ID: NIN slip, driver’s licence, voter’s card or passport', 'A copy of a work ID or business registration'] },
    h('For HR'), { k: 'fill', rows: [['Checked by', 'Phoned the guarantor on', 'Result']] },
  ],
})
const privacy: Make = (a) => ({
  kind: 'pdf', look: 'report', file: 'McGeorge_privacy_notice.pdf', title: 'How McGeorge uses your information', sub: 'Privacy notice for staff', date: 'In force since 01/01/2023',
  blocks: [
    p('McGeorge Consulting Ltd is responsible for the information it holds about you. This notice says what we keep, why, and what you can ask us to do.'),
    h('What we keep'), p('Your HR record, pay, bank details and IDs, leave and clock-in times. If you allow it, your location at the moment you clock in, never at any other time.'),
    h('Reason'), p('To pay you, meet tax and pension law, and run HR. We use it because we have a contract with you, because the law requires it, or because you agreed.'),
    h('Who can see it'), p('You, HR and payroll. Your manager sees your team work. We share what is needed with tax offices, your pension company, the Federal Mortgage Bank, insurers and your bank. We never sell it.'),
    h('How long'), p('Six years after you leave, as the law requires. Then we delete it.'),
    h('Your rights'), { k: 'list', items: ['View the information we hold about you', 'Correct anything that is wrong', 'Withdraw a consent you gave, such as location', 'Ask us to delete what we no longer need', 'Complain to the Nigeria Data Protection Commission (NDPC)'] },
    { k: 'note', title: 'Your data protection contact', t: 'Funke Adeyemi, HR manager. Ask in the app under Me › Ask a question. These rights come from the Nigeria Data Protection Act 2023.' },
    facts([['Agreed by', name(a)], ['Agreed on', PENSION[a.s.persona].since], ['Version', '1.0']]),
  ],
})
const myData: Make = (a) => {
  const c = contractOf(a.s.flags, a.s.persona)
  const mine = a.s.requests.filter((r) => r.persona === a.s.persona)
  const record: PdfDoc = { kind: 'pdf', look: 'report', file: '1_My_record.pdf', title: 'My record', sub: name(a), mark: 'Private and confidential', blocks: [facts([...who(a), ['Work email', a.person.email], ['Personal email', a.person.personalEmail || '—'], ['Phone', a.person.phone], ['Manager', `${a.person.manager}, ${a.person.managerTitle}`], ...(c ? [['Joined', c.start], ['Contract', c.type], ['Grade', c.grade]] as Pair[] : []), ['Pension', `${pfaName(a.s.persona)} · ${mask(PENSION[a.s.persona].pin)}`]]), { k: 'note', title: 'Pack contents', t: 'Your record, your requests, your contributions, your privacy notice and, once you have been paid, your latest payslip. Numbers such as your BVN and NIN stay partly hidden, in case someone else opens the file.' }] }
  const requests: SheetDoc = { kind: 'sheet', file: '2_My_requests.xlsx', title: 'My requests', sheets: [{ name: 'Requests', cols: [{ t: 'Number' }, { t: 'Request' }, { t: 'Details' }, { t: 'Status' }, { t: 'Sent' }], rows: mine.map((r) => [r.id, r.title, r.sub, r.status, r.created]) }] }
  const paid = months2026(a.s).length > 0
  const plain = (d: ReturnType<Make>, file: string) => ({ ...d, file }) as PdfDoc
  return { kind: 'zip', file: `My_data_${name(a).replace(' ', '_')}.zip`, title: 'My data', files: [{ path: '', doc: record }, { path: '', doc: requests }, ...(paid ? [{ path: '', doc: plain(contributions(a, ''), '3_My_contributions.pdf') }] : []), { path: '', doc: plain(privacy(a, ''), '4_Privacy_notice.pdf') }, ...(paid ? [{ path: '', doc: plain(payslip(a, a.s.persona === 'kunle' ? 'kunle-2026-12' : '2026-11'), '5_Latest_payslip.pdf') }] : [])] }
}

export const EMPLOYEE = {
  payslip, 'tax-2025': tax2025, contributions, 'pension-statement': pensionStatement, 'pension-notice': pensionNotice, 'loan-past': loanPast, coop, 'coop-rules': coopRules,
  'training-cert': trainingCert, letter: issuedLetter, outcome: outcomeLetter, attendance: attendanceRecord, 'step-letter': stepLetter, 'transfer-letter': transferLetter, 'transfer-fatima': transferFatima, 'acting-letter': actingLetter,
  'probation-letter': probationLetter, contract, settlement, 'own-file': ownFile, 'guarantor-form': guarantorForm, privacy, 'my-data': myData,
} satisfies Record<string, Make>
