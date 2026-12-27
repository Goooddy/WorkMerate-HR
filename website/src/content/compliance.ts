import { Clock, Landmark, Percent, ShieldCheck } from 'lucide-react'

export const whyNow = [
  { icon: Percent, text: 'The Nigeria Tax Act 2025 took effect on 1 January 2026.' },
  { icon: Clock, text: 'PenCom now calculates late-remittance penalties automatically.' },
  { icon: Landmark, text: 'Pension, NSITF, ITF and tax clearance certificates are required to bid for government projects.' },
  { icon: ShieldCheck, text: 'Large buyers increasingly ask their suppliers for the same certificates.' },
]
export const callouts = [
  { n: 1, text: 'Paid and confirmed', badge: 'Green', tone: 'ok' },
  { n: 2, text: 'Due soon', badge: 'Amber', tone: 'warn' },
  { n: 3, text: 'Overdue or expired', badge: 'Red', tone: 'bad' },
] as const
/** Left edge and centre of the three badges, as a percentage of compliance-status.webp. */
export const markers = [{ n: 1, x: 40.7, y: 33.8 }, { n: 2, x: 87.2, y: 88.5 }, { n: 3, x: 41.7, y: 67.7 }]

export const obligations = [
  ['PAYE', 'Nigeria Tax Act 2025, in force from 1 January 2026', 'Calculates PAYE with rent relief by the cumulative method, assigns it to the state where each employee lives, exports schedules in each state’s upload format and prepares annual returns (Form H1) by 31 January'],
  ['Pension', '8% from the employee, 10% from the employer, on basic, housing and transport pay', 'Checks RSA PINs and PFAs before payroll, and remits validated schedules through an approved provider'],
  ['NHF', '2.5%: opt-in for private-sector staff, compulsory in the public sector', 'Records each private-sector employee’s choice, and deducts for every public-sector employee'],
  ['NSITF', '1% of monthly payroll; injuries reported within 7 days', 'Calculates the 1% and tracks injury reports with deadline reminders'],
  ['ITF', '1% of annual payroll, paid by 1 April the following year', 'Sets the amount aside monthly, flags whether you’re liable and tracks your certificate'],
  ['Group life insurance', 'Cover of at least three times annual total emolument', 'Tracks each policy, the cover per employee and the expiry date'],
  ['Health insurance', 'Employers with 5 or more staff enrol them in the state scheme', 'Records state scheme enrolment and private HMO cover'],
]
export const monthSteps = ['Schedules generated', 'Remittance approved', 'Paid, receipt uploaded', 'Status turns green', 'Payables reconciled', 'Month closed', 'Audit pack downloaded'].map(title => ({ title }))
export const memoSteps = [
  { title: 'Raise', body: 'Start a memo from an HR template: leave, loan, requisition, query.' },
  { title: 'Route', body: 'It moves To, Through and From the right officers, including acting officers.' },
  { title: 'Minute and approve', body: 'Each officer approves, returns or minutes it. Minutes can’t be edited once submitted.' },
  { title: 'File', body: 'The memo gets a registry number and is filed in the employee’s record automatically.' },
]
export const shareable = [
  ['Compliance vault', 'Every certificate, receipt, return and policy in one place'],
  ['Tender pack', 'Choose a tender’s requirements and download one bundle'],
  ['Shareable compliance link', 'A time-limited link for a buyer or auditor, which you can withdraw'],
  ['Contribution passport', 'Staff see each month’s pension, NHF and PAYE, and whether it was remitted, plus a compliance risk score on the MD’s dashboard'],
]
