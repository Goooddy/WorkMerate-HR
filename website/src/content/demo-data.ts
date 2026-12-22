import { Banknote, Calendar, Check, CircleAlert, FileText, Landmark, Percent, ShieldCheck, TriangleAlert, User, type LucideIcon } from 'lucide-react'

/** Sample data inside the product shots. The people are sample staff, not customers. */

/** TODO: the company name is still to be approved for public use. */
export const COMPANY = 'McGeorge Consulting Ltd'

export type Tone = 'ok' | 'warn' | 'bad' | 'neutral'
export type Row = { icon: LucideIcon; iconTone?: 'ok' | 'warn' | 'bad'; title: string; detail: string; badge: string; tone: Tone; marker?: 1 | 2 | 3 }
export type Fact = [label: string, value: string]
export type Stat = { label: string; value: string; note: string; short?: string }
export type Cell = string | { badge: string; tone: Tone }
/** `phone` lists the two columns that stay on a phone. */
export type TableData = { head: string[]; rows: Cell[][]; widths: string; right?: number[]; phone: [number, number]; journal?: boolean }

const paid: Row[] = [
  { icon: Landmark, title: 'PAYE (income tax) · Lagos · ₦3,912,400.00', detail: 'Paid 05/12/2026 · LIRS-PAYE-5520194377', badge: 'Confirmed', tone: 'ok' },
  { icon: Landmark, title: 'Pension · 6 PFAs · ₦9,240,300.00', detail: 'Paid 02/12/2026 through PenCom’s PCRS', badge: 'Confirmed', tone: 'ok' },
]

export const heroStatus: Row[] = [
  ...paid,
  { icon: Landmark, title: 'NHF · ₦640,500.00', detail: 'National Housing Fund · due 25/12/2026', badge: 'Due soon', tone: 'warn' },
  { icon: ShieldCheck, title: 'ITF compliance certificate', detail: 'Valid until 31/03/2027', badge: 'Valid', tone: 'ok' },
]

export const preRun: { label: string; rows: Row[] }[] = [
  {
    label: 'Must fix before you submit',
    rows: [
      { icon: CircleAlert, iconTone: 'bad', title: 'Missing RSA PIN · Bello Sule', detail: 'His pension can’t go to a PFA without it.', badge: '1 staff', tone: 'bad' },
      { icon: CircleAlert, iconTone: 'bad', title: 'PFA doesn’t match RSA PIN · Hauwa Sani', detail: 'The PFA will reject this pension payment.', badge: '1 staff', tone: 'bad' },
      { icon: CircleAlert, iconTone: 'bad', title: 'Two staff share one bank account', detail: 'Possible typing mistake or ghost worker.', badge: '2 staff', tone: 'bad' },
    ],
  },
  { label: 'Look at these', rows: [{ icon: TriangleAlert, iconTone: 'warn', title: 'Pay changed by more than 20%', detail: '31 get leave allowance this month.', badge: '33 staff', tone: 'warn' }] },
  { label: 'Passed', rows: [{ icon: Check, iconTone: 'ok', title: 'Deductions within one-third of pay', detail: 'Loans and cooperative stay under one-third.', badge: '207 staff', tone: 'ok' }] },
]

export const requisition = {
  top: [['Memo', 'MCG/SAL/2026/029'], ['Raised by', 'Ngozi Eze, Head of Sales · 04/12/2026'], ['Pay range', '₦180,000 – ₦230,000 a month']] as Fact[],
  rows: [
    { icon: Check, iconTone: 'ok', title: 'Funke Adeyemi (HR) approved', detail: '07/12/2026, 10:10', badge: 'Approved', tone: 'ok' },
    { icon: Check, iconTone: 'ok', title: 'Adebayo Okafor (MD) approved', detail: '08/12/2026', badge: 'Approved', tone: 'ok' },
  ] as Row[],
  bottom: [['Headcount', '14 approved · 12 filled · 2 vacant'], ['Budget', '₦6,900,000 left in the 2027 Sales salary budget']] as Fact[],
}

export const pipeline = [
  { stage: 'Applied · 21', people: [['Bilkisu Sani', 'Careers page'], ['Usman Garba', 'Jobberman'], ['Rahama Idris', 'LinkedIn']] },
  { stage: 'Screened · 8', people: [['Musa Lawan', '01/12'], ['Sadiq Musa', '01/12'], ['Blessing Okoro', '30/11']] },
  { stage: 'Interview · 5', people: [['Khadija Umar', '09:00'], ['Aminu Bello', '10:00'], ['Ibrahim Yakubu', '11:00']] },
]

export const onboarding: { label: string; rows: Row[] }[] = [
  {
    label: 'Starting soon',
    rows: [
      { icon: User, title: 'Ifeoma Chukwu', detail: 'Accountant, Lagos HQ · starts 04/01/2027', badge: 'Not started', tone: 'neutral' },
      { icon: User, title: 'Khadija Umar', detail: 'Sales officer, Kano · starts 04/01/2027', badge: 'Not started', tone: 'neutral' },
    ],
  },
  { label: 'In progress', rows: [{ icon: User, title: 'Hauwa Sani', detail: 'HR officer, Kano · started 01/12/2026', badge: '5 of 7', tone: 'warn' }] },
  { label: 'Done this year', rows: [{ icon: User, title: 'Aisha Lawal', detail: 'Added to payroll 28/04/2026', badge: 'Done', tone: 'ok' }] },
]

export const profile = {
  facts: [['Line manager', 'Bala Usman, Head of Operations'], ['Grade', 'Grade 5 · Step 2'], ['Employment', 'Permanent · confirmed 04/09/2023'], ['Monthly gross', '₦•••,••• · Show'], ['Bank', 'GTBank · ••••4412']] as Fact[],
  rows: [
    { icon: Check, iconTone: 'ok', title: 'BVN and NIN checked', detail: 'Pension PIN, PFA and tax ID also match', badge: 'Complete', tone: 'ok' },
    { icon: Calendar, title: 'Medical certificate', detail: 'Expires 06/03/2027', badge: 'Expiring', tone: 'warn' },
  ] as Row[],
}

export const leave = {
  approved: [{ icon: Check, iconTone: 'ok', title: 'Bala Usman approved leave for Halima Bello', detail: 'Memo MCG/HRM/2026/389 is filed in her staff file', badge: 'Filed', tone: 'ok' }] as Row[],
  bars: [
    { name: 'Halima Bello', from: 22, to: 31, label: 'Annual' },
    { name: 'Musa Lawal', from: 28, to: 31, label: 'Annual' },
    { name: 'Joy Eke', from: 28, to: 31, label: 'Annual' },
    { name: 'Grace Adamu', from: 7, to: 11, label: 'Taken' },
    { name: 'Fatima Bako', from: 14, to: 18, label: 'Waiting' },
  ],
  note: '25/12 Christmas Day · 28/12 Boxing Day. Days off on public holidays aren’t taken from anyone’s balance.',
}

/** The phone version of the pay run approval. Wider screens show the real screen grab. */
export const payRun = {
  stats: [{ label: 'Net pay', value: '₦59.06 million', note: '207 staff · paid on 24/12/2026' }, { label: 'Change', value: '+8.2%', note: 'Since November' }] as Stat[],
  journal: {
    head: ['Account', 'Debit', 'Credit'], widths: '1fr 130px 130px', right: [1, 2], phone: [0, 1], journal: true,
    rows: [['6100 Salaries and wages', '₦74,060,224.07', ''], ['6110 Employer pension (10%)', '₦5,160,602.27', ''], ['2100 Net pay to staff', '', '₦59,062,476.89'], ['2210 PAYE · Lagos State IRS', '', '₦4,384,516.10'], ['2220 Pension · 6 PFAs', '', '₦9,289,084.09']],
  } as TableData,
}

export const loans = {
  stats: [{ label: 'Out on loan', value: '₦18,450,000', note: '34 running' }, { label: 'Each month', value: '₦1,879,000', note: 'From November pay' }, { label: 'To pay out', value: '₦600,000', note: 'Approved by the MD' }] as Stat[],
  rows: [{ icon: Banknote, title: 'Halima Bello · Staff loan', detail: '₦600,000 · 12 months · ₦50,000 a month · no interest', badge: 'Pay out', tone: 'warn' }] as Row[],
}

export const journal = {
  facts: [['Balanced', 'Debits ₦80,702,030.82 = credits ₦80,702,030.82']] as Fact[],
  table: {
    head: ['Account and cost centre', 'Debit', 'Credit'], widths: '1fr 122px 122px', right: [1, 2], phone: [0, 1], journal: true,
    rows: [['6100 Salaries · Sales · Lagos', '₦21,604,000.00', ''], ['6100 Salaries · Operations · Kano', '₦19,884,000.00', ''], ['6110 Employer pension', '₦5,160,602.27', ''], ['2100 Net pay payable', '', '₦59,062,476.89'], ['2220 Pension payable', '', '₦9,289,084.09']],
  } as TableData,
}

const confirmed: Cell = { badge: 'Confirmed', tone: 'ok' }
export const remittances: TableData = {
  head: ['Remittance', 'Amount', 'Due', 'Status'], widths: '1fr 110px 80px 100px', right: [1], phone: [0, 3],
  rows: [['PAYE · Lagos', '₦3,912,400.00', '10/12/2026', confirmed], ['PAYE · Kano', '₦2,148,750.00', '10/12/2026', confirmed], ['Pension · 6 PFAs', '₦9,240,300.00', '04/12/2026', confirmed], ['NHF', '₦640,500.00', '25/12/2026', { badge: 'Due soon', tone: 'warn' }], ['NSITF', '₦684,500.00', '31/12/2026', confirmed]],
}

export const caseFile: Row[] = [
  { icon: FileText, title: 'Query issued', detail: '02/12/2026, 09:30 · reply by 04/12/2026, 17:00', badge: 'Sent', tone: 'neutral' },
  { icon: User, title: 'Reply received', detail: '04/12/2026, 15:20 · 1 attachment', badge: 'Replied', tone: 'ok' },
  { icon: FileText, title: 'Line manager added a minute', detail: '04/12/2026, 16:05', badge: 'Minute', tone: 'neutral' },
  { icon: Calendar, title: 'Panel hearing', detail: '09/12/2026, 10:00 · Board room, Lagos', badge: 'Next', tone: 'warn' },
]

export const exit = {
  table: {
    head: ['Item', 'Who clears it', 'Status'], widths: '1fr 130px 150px', phone: [0, 2],
    rows: [['Laptop and charger', 'IT', { badge: 'Returned 03/12', tone: 'ok' }], ['Staff loan · ₦60,000', 'Payroll', { badge: 'Moved to settlement', tone: 'ok' }], ['Cooperative · ₦145,000', 'Secretary', { badge: 'Society pays it', tone: 'ok' }], ['ID card and office key', 'Admin', { badge: 'On 31/12', tone: 'neutral' }]],
  } as TableData,
  facts: [['Net to pay', '₦212,290.91'], ['Status', 'Draft · needs second approval']] as Fact[],
}

export const appraisal = {
  stats: [{ label: 'In this cycle', value: '198', note: 'Staff' }, { label: 'Self-reviews', value: '131', note: 'Sent' }, { label: 'Manager reviews', value: '64', note: 'Done' }] as Stat[],
  table: {
    head: ['Department', 'Self-reviews', 'Status'], widths: '1fr 90px 100px', phone: [0, 2],
    rows: [['Sales', '58 of 86', { badge: 'Behind', tone: 'warn' }], ['Operations', '60 of 91', { badge: 'On track', tone: 'ok' }], ['Finance', '8 of 13', { badge: 'Behind', tone: 'warn' }]],
  } as TableData,
}

/** The phone version of the MD's home page. Wider screens show the real screen grab. */
export const mdHome = {
  stats: [{ label: 'Staff', value: '207', note: 'Lagos 148 · Kano 59' }, { label: 'Payroll cost', value: '₦74.06 million', note: 'Up 8.2% on November' }] as Stat[],
  groups: [
    {
      label: 'Waiting on you',
      rows: [
        { icon: Banknote, title: 'Pay run · December 2026', detail: 'Second approval · reviewed by Chidi Nwosu', badge: 'Pay day 24/12', tone: 'warn' },
        { icon: FileText, title: 'Requisition · Sales supervisor', detail: 'Ngozi Eze · Lagos HQ · Grade 6', badge: 'Since 02/12', tone: 'bad' },
      ],
    },
    { label: 'Remittances due this week', rows: [{ icon: Landmark, title: 'NHF for November · ₦640,500.00', detail: 'Due 25/12/2026', badge: 'This week', tone: 'warn' }] },
    { label: 'Compliance alerts', rows: [{ icon: ShieldCheck, title: 'Form H1 for Kano State (2026)', detail: 'Annual PAYE return · due 31/01/2027', badge: 'To fix', tone: 'warn' }] },
  ] as { label: string; rows: Row[] }[],
}

export const certificates: Row[] = [
  { icon: ShieldCheck, title: 'NSITF compliance certificate', detail: 'Renewed 08/12/2026', badge: 'Valid', tone: 'ok' },
  { icon: ShieldCheck, title: 'ITF compliance certificate', detail: 'Valid until 31/03/2027 · ITF 2026 paid 28/03/2026', badge: 'Valid', tone: 'ok' },
  { icon: ShieldCheck, title: 'Pension compliance certificate', detail: 'Valid until 31/12/2026 · renewal sent 15/12', badge: 'Due soon', tone: 'warn' },
  { icon: Percent, title: 'Form H1 · Lagos State (2026)', detail: 'Annual PAYE return · filed 21/12/2026', badge: 'Filed', tone: 'ok' },
]

/** The phone version of the compliance status page. Wider screens show the real screen grab. */
export const statusPage: { label: string; rows: Row[] }[] = [
  {
    label: 'November 2026 remittances',
    rows: [
      { ...paid[0], marker: 1 },
      { icon: Landmark, title: 'PAYE · Kano · ₦2,148,750.00', detail: 'Paid 09/12/2026 · KIRS/PAYE/1126/88210', badge: 'Confirmed', tone: 'ok' },
      paid[1],
      { icon: Landmark, title: 'NHF · ₦640,500.00', detail: 'National Housing Fund · was due 25/12/2026', badge: 'Overdue', tone: 'bad', marker: 3 },
      { icon: Landmark, title: 'NSITF · ₦684,500.00', detail: 'Paid 01/12/2026', badge: 'Confirmed', tone: 'ok' },
    ],
  },
  {
    label: 'Certificates',
    rows: [certificates[0], { icon: ShieldCheck, title: 'ITF compliance certificate', detail: 'Valid until 31/03/2027', badge: 'Valid', tone: 'ok' }],
  },
  {
    label: 'Annual returns',
    rows: [certificates[3], { icon: Percent, title: 'Form H1 · Kano State (2026)', detail: 'Still to fix · due 31/01/2027', badge: 'Due soon', tone: 'warn', marker: 2 }],
  },
]

export const deadlines: { day: number; name: string; detail: string; badge: string; tone: Tone }[] = [
  { day: 4, name: 'Pension', detail: 'Paid 02/12/2026', badge: 'Confirmed', tone: 'ok' },
  { day: 10, name: 'PAYE', detail: 'Paid 05/12 and 09/12/2026', badge: 'Confirmed', tone: 'ok' },
  { day: 25, name: 'NHF', detail: 'With finance for approval', badge: 'Due soon', tone: 'warn' },
  { day: 31, name: 'NSITF', detail: 'Paid 01/12/2026', badge: 'Confirmed', tone: 'ok' },
]

export const memo = {
  facts: [['To', 'Adebayo Okafor, Managing Director'], ['Through', 'Funke Adeyemi, HR manager'], ['From', 'Ngozi Eze, Head of Sales'], ['Reason', 'Replacing Tunde Bakare, who leaves on 31/12/2026']] as Fact[],
  trail: [
    { icon: Check, title: 'Ngozi Eze raised the memo', detail: '04/12/2026, 11:20', badge: 'Sent', tone: 'neutral' },
    { icon: Check, title: 'Funke Adeyemi (HR)', detail: '07/12/2026, 10:10', badge: 'Approved', tone: 'ok' },
    { icon: Check, title: 'Adebayo Okafor (MD)', detail: '08/12/2026', badge: 'Approved', tone: 'ok' },
  ] as Row[],
}
