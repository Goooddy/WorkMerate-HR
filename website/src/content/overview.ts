import { EyeOff, FileText, Lock, QrCode, ScrollText, Server, ShieldCheck } from 'lucide-react'
import { HR } from '@/config'

export const problem = {
  title: 'Deducted is not the same as remitted',
  body: 'Pension money goes missing between payslip and account, and most of it comes from errors software can catch before payroll runs: wrong RSA PINs, PIN and PFA mismatches, and missing schedules.',
  cards: [
    { figure: '₦99.28 billion', text: 'of pension contributions deducted from salaries had not been credited to workers’ accounts as of March 2026.' },
    { figure: 'Nearly 70%', text: 'of that backlog sits with private firms.' },
    { figure: '250 fake teaching certificates', text: 'turned up in a single TRCN recruitment exercise.' },
  ],
}
export const differences = [
  { icon: ShieldCheck, title: 'Compliance proof, built in', body: 'Every statutory deduction is scheduled, remitted and reconciled, and every naira posts to your books. One page shows what’s paid, what’s due and what’s overdue.', link: 'See compliance', href: `${HR}/compliance` },
  { icon: FileText, title: 'HR that runs on memos', body: 'Requests and decisions move as formal memos with To, Through and From, minutes that can’t be edited, acting-officer delegation and registry numbers.', link: 'See how memos work', href: `${HR}/compliance#memos` },
  { icon: QrCode, title: 'Letters anyone can verify', body: 'Offer, employment, reference and exit letters carry a QR code. A bank, embassy or new employer scans it and sees in seconds that the letter is genuine.', link: 'See verified letters', href: `${HR}/compliance#letters` },
]
export const lifecycle = [
  ['Plan the workforce', 'plan'], ['Hire', 'hire'], ['Onboard', 'onboard'], ['Employee records', 'records'],
  ['Time and leave', 'time-and-leave'], ['Pay and benefits', 'pay'], ['Employee relations', 'relations'], ['Exit', 'exit'],
].map(([title, id]) => ({ title, href: `${HR}/features#${id}` }))
export const payrollChecks = ['Missing or invalid RSA PINs', 'PFA mismatches', 'Missing bank details or tax IDs', 'Duplicate bank accounts', 'Negative net pay', 'Large changes from last month']
export const sectors = ['Government contractors', 'Suppliers to banks, oil and gas firms and pension operators', 'Security and facility-management firms', 'Private schools', 'Hospitals', 'Universities']
export const roles = [
  ['MD', 'A compliance dashboard, and approvals from a phone'],
  ['HR team', 'Every action on record, and letters issued in minutes'],
  ['Payroll and finance', 'Payroll that posts itself to the books, and statutory payables that reconcile'],
  ['Heads of department', 'Approve, minute and delegate from a phone'],
  ['Employees', 'Payslips, leave, loans and verified letters in self-service'],
]
export const integrations = ['Bank payment files', 'Statutory schedules', 'Pension providers', 'Biometric attendance', 'QuickBooks · Sage · Xero']
export const security = [
  { icon: Server, text: 'Hosted in a Nigerian data centre, with a separate database for each client' },
  { icon: EyeOff, text: 'Salary, BVN and bank details masked unless someone needs to see them, with every reveal logged' },
  { icon: Lock, text: 'Two-factor sign-in for admins, HR and payroll staff' },
  { icon: ScrollText, text: 'An audit log that cannot be edited, payroll and tax records kept for at least six years, and consent records under the Nigeria Data Protection Act 2023' },
]
/** Overview and Features share this closing band. */
export const closing = {
  title: 'See WorkMerate HR run a pay run, end to end',
  body: 'We’ll walk you through a memo approval, a QR-verified letter, and a pay run with second approval and the journal it posts.',
}
