import type { TagName } from '@/components/ui'

export type Stage = { id: string; nav: string; title: string; tags: TagName[]; included: string[]; note?: string; difference: string }

export const stages: Stage[] = [
  {
    id: 'plan', nav: 'Plan', title: 'Plan the workforce', tags: ['Available'],
    included: ['Company, branch and department structure with an org chart', 'Grades and steps with salary bands', 'Approved headcount', 'Your employer profile with RC number, TIN, state tax IDs, PFA employer code and NSITF and ITF numbers'],
    difference: 'A job requisition is raised as a memo, checked against headcount and budget, and approved before anyone posts the job',
  },
  {
    id: 'hire', nav: 'Hire', title: 'Hire the right people', tags: ['Available', 'Growth plan and up'],
    included: ['Careers page with links to share on WhatsApp, LinkedIn or Jobberman', 'Candidate portal', 'Applicant pipeline board', 'Interview scheduling and scorecards', 'Staff referrals'],
    difference: 'Credential checks recorded for every candidate, and offer letters issued with a QR code that candidates accept online',
  },
  {
    id: 'onboard', nav: 'Onboard', title: 'Onboard without the paperwork chase', tags: ['Available'],
    included: ['Checklists by job type', 'Documents uploaded and the contract and NDA signed online', 'Assets issued', 'Health insurance and group life enrolment', 'System invitation sent automatically'],
    difference: 'BVN, NIN, RSA PIN, PFA, tax ID and bank account checked before the first payroll',
  },
  {
    id: 'records', nav: 'Records', title: 'One file for every employee', tags: ['Available'],
    included: ['Profile tabs from personal details to discipline and documents', 'Staff directory', 'Licence expiry alerts', 'Medical details visible only to the HR staff you name', 'Import from spreadsheets when you switch'],
    difference: 'Every change keeps the old and new value, who approved it and when it takes effect',
  },
  {
    id: 'time-and-leave', nav: 'Time and leave', title: 'Attendance and leave, by the law', tags: ['Available'],
    included: ['Web clock-in', 'Shifts, late and absence rules and overtime approval', 'Timesheets', 'Every leave type with accrual and carry-forward', 'Leave allowance paid through payroll', 'Team leave calendar and public holidays'],
    note: 'Phone clock-in inside a set location and biometric import: Growth plan and up',
    difference: 'Legal minimums built in for annual, sick and maternity leave, and leave approved through the memo chain',
  },
  {
    id: 'pay', nav: 'Pay', title: 'Payroll under the 2025 tax act', tags: ['Available'],
    included: ['Salary structures with every allowance', 'PAYE under the Nigeria Tax Act 2025 with rent relief, worked out cumulatively and assigned to the state where each employee lives', 'Pension, NHF (opt-in for private-sector staff), NSITF and ITF', 'Pay prorated for joiners and leavers', 'Payslips with each deduction explained in plain words'],
    difference: 'Pre-run checks, a second approval that shows the journal first, and a period that locks once approved',
  },
  {
    id: 'loans', nav: 'Loans', title: 'Salary advances, loans and the staff cooperative', tags: ['Available', 'Growth plan and up'],
    included: ['Salary advances showing the most an employee can take, with no interest or fee', 'Staff loan products', 'Cooperative savings, loans approved by the society’s officers, and member statements'],
    difference: 'Every deduction kept within the legal one-third limit, and every naira reconciled',
  },
  {
    id: 'books', nav: 'Books', title: 'Payroll that posts itself', tags: ['Available'],
    included: ['Each pay item mapped to a ledger account and cost centre once', 'A balanced journal posted for every approved run, payment, remittance, loan and settlement', 'Month-end reconciliation and close', 'An audit pack per period', 'Journal export for QuickBooks, Sage or Xero'],
    note: 'Journals by cost centre and the audit pack: Growth plan and up',
    difference: 'Statutory payables reconcile to what was paid, and a difference blocks the month-end close until it’s explained',
  },
  {
    id: 'statutory', nav: 'Statutory', title: 'Statutory schedules and remittance', tags: ['Available'],
    included: ['Monthly PAYE, pension, NHF and NSITF schedules in each authority’s upload format', 'Pension remitted through an approved provider', 'A remittance register with receipts', 'Reminders before every deadline', 'Annual PAYE returns', 'The annual ITF payment', 'Certificate expiry alerts'],
    note: 'One state on Essentials',
    difference: 'A compliance status page showing what’s paid, what’s due and what’s overdue',
  },
  {
    id: 'relations', nav: 'Relations', title: 'Employee relations on the record', tags: ['Available', 'Growth plan and up'],
    included: ['Queries with response deadlines', 'Warnings and disciplinary cases with panel minutes and appeals', 'Grievances and anonymous whistleblowing', 'Circulars with read confirmation'],
    difference: 'A memo trail built to hold up at the National Industrial Court, with pay effects sent straight to payroll',
  },
  {
    id: 'exit', nav: 'Exit', title: 'Clean exits', tags: ['Available', 'Growth plan and up'],
    included: ['Resignation with notice period', 'Clearance checklist', 'Final settlement including leave pay, gratuity, loan and cooperative balances and severance', 'RSA transfer notice'],
    difference: 'System access removed automatically when clearance is signed off, and QR-verified exit letters',
  },
  {
    id: 'grow', nav: 'Grow', title: 'Probation, performance and more', tags: ['Coming soon'],
    included: ['Probation reviews', 'KPIs and appraisals', 'Promotions', 'Training records kept as ITF evidence', 'Transfers and acting appointments', 'Full benefits', 'AI recruitment', 'A staff assistant'],
    difference: 'Every outcome approved through a memo, with a QR-verified letter',
  },
]
