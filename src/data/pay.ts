// Payroll and finance sample data (Figma "Role · Payroll and finance"). Where a screen shows a figure, the screen wins.

/** The December pay run journal (F1 · 32, M2 · 06). [account, debit, credit] */
export const DEC_JOURNAL: [string, string, string][] = [
  ['6100 Salaries and wages', '₦74,060,224.07', ''],
  ['6110 Employer pension (10%)', '₦5,160,602.27', ''],
  ['6120 Employee compensation (NSITF)', '₦740,602.24', ''],
  ['6130 Industrial Training Fund (ITF), 1% a month', '₦740,602.24', ''],
  ['2100 Net pay to staff', '', '₦59,062,476.89'],
  ['2210 PAYE (income tax) · Lagos State IRS', '', '₦4,384,516.10'],
  ['2211 PAYE · Kano State IRS', '', '₦2,626,561.76'],
  ['2220 Pension · 6 pension fund administrators', '', '₦9,289,084.09'],
  ['2230 National Housing Fund (NHF)', '', '₦644,187.50'],
  ['2240 NSITF', '', '₦740,602.24'],
  ['2250 ITF', '', '₦740,602.24'],
  ['1310 Staff loans and advances repaid', '', '₦1,859,000.00'],
  ['2260 McGeorge Staff Cooperative', '', '₦1,355,000.00'],
]
export const DEC_JOURNAL_TOTAL = '₦80,702,030.82'

export const RUN_NOTE = 'Leave allowance for 31 staff on annual leave this month and overtime for 23 staff are included. Bello Sule’s and Hauwa Sani’s details were corrected today.'

/** Pay runs list (F7 · 02). */
export const PAST_RUNS = [
  { id: 'nov', name: 'November 2026', ref: 'MCG/FIN/2026/412', gross: '₦68,450,000.00', staff: '205', net: '₦54,427,550.00', paid: '25/11/2026' },
  { id: 'oct', name: 'October 2026', ref: 'MCG/FIN/2026/377', gross: '₦67,040,500.00', staff: '201', net: '₦53,307,550.00', paid: '23/10/2026' },
  { id: 'sep', name: 'September 2026', ref: 'MCG/FIN/2026/341', gross: '₦66,480,000.00', staff: '199', net: '₦52,860,300.00', paid: '25/09/2026' },
]

/** "Look at these" on the pre-run checks (F1 · 02). */
export const LOOK_AT: { title: string; sub: string; count: string }[] = [
  { title: 'Pay effect from a disciplinary outcome · Kunle Adebisi', sub: '5 days’ unpaid suspension, 14/12 – 18/12/2026 (letter MCG/HR/2026/0152): −₦63,636.36.', count: '1 staff' },
  { title: 'Bank account changed since November · Halima Bello', sub: 'Access Bank ••••7781, approved by the Managing Director (MD) on 04/12. The name matches.', count: '1 staff' },
  { title: 'New staff · Hauwa Sani and Bello Sule', sub: 'Joined 01/12/2026, so they are paid for the full month. HR’s checks passed.', count: '2 staff' },
  { title: 'Leaving · Tunde Bakare', sub: 'Last day 31/12/2026. Full December pay here; his final settlement is paid separately.', count: '1 staff' },
  { title: 'Overtime approved by heads of department · 23 staff', sub: '₦412,860.43 from the locked timesheet (21/11 – 20/12).', count: '23 staff' },
  { title: 'Pay changed by more than 20% · 33 staff', sub: '31 are on annual leave this month and get leave allowance (₦4,836,000.00). Open the register to see each change.', count: '33 staff' },
]

export const RUN_TOTALS: [string, string][] = [
  ['Gross pay', '₦74,060,224.07'],
  ['PAYE (income tax)', '₦7,011,077.86'],
  ['Pension (8%)', '₦4,128,481.82'],
  ['National Housing Fund (NHF, 2.5%)', '₦644,187.50'],
  ['Loans and cooperative', '₦3,214,000.00'],
]

/** Register (F1 · 26). tone: rise (blue), fall (amber), none (grey). */
export const REGISTER: { name: string; dept: string; nov: string; dec: string; change: string; why: string; tone: 'info' | 'warning' | '' | 'brand'; groups: string[] }[] = [
  { name: 'Halima Bello', dept: 'Operations · Kano', nov: '₦233,270.50', dec: '₦390,484.53', change: '+67.4%', why: 'Leave allowance ₦186,000.00, overtime ₦5,724.43; paid to Access Bank', tone: 'info', groups: ['more20'] },
  { name: 'Kunle Adebisi', dept: 'Sales · Lagos', nov: '₦233,324.00', dec: '₦184,273.09', change: '−21.0%', why: 'Unpaid suspension 14/12 – 18/12', tone: 'warning', groups: ['more20', 'hr'] },
  { name: 'Tunde Bakare', dept: 'Sales · Kano', nov: '₦187,740.00', dec: '₦207,740.00', change: '+10.7%', why: 'Loan repayment stopped; ₦60,000.00 goes to his final settlement', tone: 'info', groups: ['leaving'] },
  { name: 'Hauwa Sani', dept: 'HR · Kano', nov: '—', dec: '₦221,862.25', change: 'New', why: 'Joined 01/12/2026', tone: 'brand', groups: ['new'] },
  { name: 'Bello Sule', dept: 'Operations · Kano', nov: '—', dec: '₦113,870.00', change: 'New', why: 'Joined 01/12/2026', tone: 'brand', groups: ['new'] },
  { name: 'Ngozi Eze', dept: 'Sales · Lagos', nov: '₦605,018.00', dec: '₦605,018.00', change: 'No change', why: '—', tone: '', groups: [] },
]

export const PFAS = ['Stanbic IBTC Pension Managers', 'ARM Pension Managers', 'Leadway Pensure', 'Premium Pension', 'Access-ARM Pensions', 'Crusader Sterling Pensions']
export const BANKS = ['Access Bank', 'First Bank', 'GTBank', 'Stanbic IBTC Bank', 'UBA', 'Zenith Bank']

/** One-off payments (F3 · 02). */
export const ONE_OFFS = [
  { name: 'Ngozi Eze', dept: 'Sales · Lagos', what: 'Bonus · third-quarter sales target', amount: '₦300,000.00', on: '27/11/2026', status: 'Paid · MD approved' },
  { name: 'Grace Adamu', dept: 'Operations · Kano', what: 'Allowance · hospital bill refund', amount: '₦38,500.00', on: '20/11/2026', status: 'Paid' },
]

/** Leavers (F7 · 03). */
export const LEAVERS = [
  { name: 'Chika Nnamdi', role: 'Contract driver · Lagos', last: '30/11/2026', settle: '₦96,400.00', loan: '₦60,000.00', status: 'Paid 04/12/2026' },
  { name: 'Sunday Okon', role: 'Driver · Lagos', last: '30/11/2026', settle: '₦0.00', loan: '₦120,000.00', status: 'Refund due' },
  { name: 'Joy Etim', role: 'Sales officer · Lagos', last: '30/09/2026', settle: '₦204,150.00', loan: 'None', status: 'Paid 06/10/2026' },
]

export const TUNDE_SETTLE: [string, string][] = [
  ['Unused leave · 5 days', '₦59,090.91'],
  ['Gratuity · 4 full years (half a month’s basic each)', '₦260,000.00'],
]
