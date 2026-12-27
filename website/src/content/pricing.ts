import { BookOpen, Plug, Plus, Users } from 'lucide-react'
import { HR, parent } from '@/config'

export const MIN_STAFF = 30
/** TODO: placeholder for the demo, until the real annual discount is agreed. Percent off 12 months when paid once a year. Every price and sentence follows it. */
export const ANNUAL_DISCOUNT = 5
export type Plan = { name: string; bestFor: string; price?: number; button: { label: string; href: string }; recommended?: boolean; plus?: string; included: string[]; soon?: string[] }

const demo = { label: 'Book a demo', href: `${HR}/demo` }
/** Move a line between plans by moving it between these lists. The layout follows. */
export const plans: Plan[] = [
  {
    name: 'Essentials', bestFor: '30 to 80 staff in one state', price: 1500, button: demo,
    included: ['Core HR and self-service', 'E-Memo and QR-verified letters', 'Attendance and Leave Management', 'Payroll with PAYE under the Nigeria Tax Act 2025, pension, NHF, NSITF and ITF', 'Statutory schedules for one state', 'The compliance status page', 'Payroll Accounting', 'Multi-Level Approval'],
  },
  {
    name: 'Growth', bestFor: '50 to 300 staff across several branches', price: 2850, button: demo, recommended: true, plus: 'Everything in Essentials, plus',
    included: ['Salary advances and loans', 'The staff cooperative', 'Phone clock-in inside a set location and biometric attendance', 'Full recruitment', 'Employee relations and exit', 'Schedules for every state', 'Journals by cost centre', 'Unlimited approval levels', 'The audit pack and auditor access'],
  },
  {
    name: 'Compliance', bestFor: '200+ staff and groups that must prove compliance', price: 4500, button: demo, plus: 'Everything in Growth, plus',
    included: ['Delegation and escalation when approvals wait too long'],
    soon: ['Compliance vault', 'Tender pack', 'Shareable compliance link', 'Contribution passport', 'Compliance risk score'],
  },
  {
    name: 'Enterprise and State', bestFor: 'Groups, state governments and parastatals', button: { label: 'Talk to sales', href: parent('/contact-us') }, plus: 'Everything in Compliance, plus',
    included: ['Custom workflows'], soon: ['Multiple companies', 'The state edition', 'On-premise hosting'],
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
  { q: 'How is the price worked out?', a: 'Per active employee on your payroll, per month or per year. Every plan has a 30-employee minimum.' },
  { q: 'Is there a setup fee?', a: 'Yes, a one-time implementation fee that depends on your plan, your size and how much data we move across.' },
  { q: 'Can we pay yearly?', a: `Yes. Pay for 12 months at once and get ${ANNUAL_DISCOUNT}% off. Choose Annual at the top of this page to see the prices.` },
  { q: 'Do we need WorkMerate ERP?', a: 'No. WorkMerate HR works on its own and exports payroll journals for QuickBooks, Sage or Xero. If you use WorkMerate ERP, journals post to your accounts automatically.' },
  { q: 'Where is our data stored?', a: 'In a Nigerian data centre, in a separate database for your organisation.' },
  { q: 'Can we move up a plan later?', a: 'Yes. Features outside your plan show as locked in the app, with a way to upgrade.' },
]
