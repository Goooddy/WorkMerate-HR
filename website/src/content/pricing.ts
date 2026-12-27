import { BookOpen, Plug, Plus, Users } from 'lucide-react'
import { HR, parent } from '@/config'

/** TODO: placeholder for the demo, until the real annual discount is agreed. Percent off 12 months when paid once a year. Every price and sentence follows it. */
export const ANNUAL_DISCOUNT = 5
export type Plan = { name: string; bestFor: string; price?: number; button: { label: string; href: string }; recommended?: boolean; plus?: string; included: string[]; soon?: string[] }

const demo = { label: 'Book a demo', href: `${HR}/demo` }
/** Feature names are short and in Title Case, with small words such as "and" in lower case.
 *  Move a line between plans by moving it between these lists. The layout follows. */
export const plans: Plan[] = [
  {
    name: 'Essentials', bestFor: '0–50 staff', price: 1500, button: demo,
    included: ['Core HR and Self-Service', 'E-Memo and QR-Verified Letters', 'Attendance and Leave Management', 'Payroll with PAYE, Pension, NHF, NSITF and ITF', 'Statutory Schedule', 'State-Based PIT Return Filing', 'Compliance Status', 'Payroll Accounting', 'Multi-Level Approval'],
  },
  {
    name: 'Growth', bestFor: '51–200 staff', price: 2500, button: demo, recommended: true, plus: 'Everything in Essentials, plus',
    included: ['Salary Advances and Loans', 'Staff Cooperative', 'Phone Clock-In by Location and Biometric Attendance', 'Full Recruitment', 'Employee Relations and Exit', 'Schedules for Every State', 'Journals by Cost Centre', 'Unlimited Approval Levels', 'Audit Pack and Auditor Access'],
  },
  {
    name: 'Compliance', bestFor: '201+ staff', price: 4500, button: demo, plus: 'Everything in Growth, plus',
    included: ['Approval Delegation and Escalation'],
    soon: ['Compliance Vault', 'Tender Pack', 'Shareable Compliance Link', 'Contribution Passport', 'Compliance Risk Score'],
  },
  {
    name: 'Enterprise and State', bestFor: 'Groups, state governments and parastatals', button: { label: 'Talk to sales', href: parent('/contact-us') }, plus: 'Everything in Compliance, plus',
    included: ['Custom Workflows'], soon: ['Multiple Companies', 'State Edition', 'On-Premise Hosting'],
  },
]
/** The lowest plan price, for "Plans start at" sentences. */
export const startingPrice = `₦${Math.min(...plans.flatMap(p => p.price ?? [])).toLocaleString('en-NG')}`
export const extras = [
  { icon: Plug, title: 'Implementation', text: 'A one-time fee for setup and data migration, quoted after a short review of your size and data.' },
  { icon: Plus, title: 'Add-ons', text: 'Fleet, visitor front desk and staff ID cards. Talk to sales.' },
  { icon: BookOpen, title: 'WorkMerate ERP clients', text: 'Already on WorkMerate ERP? Payroll entries post straight to your accounts. Ask us about pricing for existing clients.' },
  { icon: Users, title: 'Consultants and accountants', text: 'Refer clients or resell WorkMerate HR and earn commission. Talk to us.' },
]
export const faqs = [
  { q: 'How is the price worked out?', a: 'Per active employee on your payroll, per month or per year.' },
  { q: 'Is there a setup fee?', a: 'Yes, a one-time implementation fee that depends on your plan, your size and how much data we move across.' },
  { q: 'Can we pay yearly?', a: `Yes. Pay for 12 months at once and get ${ANNUAL_DISCOUNT}% off. Choose Annual at the top of this page to see the prices.` },
  { q: 'Do we need WorkMerate ERP?', a: 'No. WorkMerate HR works on its own and exports payroll journals for QuickBooks, Sage or Xero. If you use WorkMerate ERP, journals post to your accounts automatically.' },
  { q: 'Where is our data stored?', a: 'In a Nigerian data centre, in a separate database for your organisation.' },
  { q: 'Can we move up a plan later?', a: 'Yes. Features outside your plan show as locked in the app, with a way to upgrade.' },
]
