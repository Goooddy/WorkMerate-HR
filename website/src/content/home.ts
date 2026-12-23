import type { HomeIconName } from '@/components/home-icons'

/** Wording of the demo WorkMerate homepage, from workmeraterp.com.ng on 23/12/2026. */
export type Feature = { icon: HomeIconName; title: string; text: string }

export const uniqueness = [
  'Scalable ERP built for Nigeria’s evolving tax landscape',
  'Automated compliance and audit-ready system',
  'Seamlessly enabled e‑invoicing',
  'Integrate your operations in one platform',
]

export const howItWorks = [
  { title: 'Set Up Your Business & Tax Profile', text: 'Provide company info, tax categories, branches, teams, and workflows. WorkMerate aligns with your structure and compliance.' },
  { title: 'Link Organisational Operations with Financials', text: 'Integrate accounting, tax, e-invoicing, payroll, inventory, and reporting in one system. Everything syncs seamlessly.' },
  { title: 'Automate Financial Transactions & Taxes', text: 'WorkMerate automates VAT, invoicing, and payroll tasks. Fewer errors and faster processing ensure compliance.' },
  { title: 'Track Compliance & Performance in Real Time', text: 'Track tax obligations, payments, filings, finances, stock, and employee activities from dashboards. Get insights to help SMEs avoid penalties and improve decisions.' },
  { title: 'Scale as Your Business Grows', text: 'Add more users, departments, branches, or tax modules anytime. WorkMerate grows with your SME or enterprise, no need to switch systems.' },
]

export const intelligentErp: Feature[] = [
  { icon: 'shield', title: 'Nigeria Tax Compliance', text: 'Align with VAT rules and e-invoicing standards. No extra software needed.' },
  { icon: 'cloud', title: 'Flexible Deployment Options', text: 'Select the configuration that suits your business best: cloud or on premise.' },
  { icon: 'lock', title: 'Enterprise-Grade Security', text: 'Data is protected by encryption, access controls, and secure storage.' },
  { icon: 'record', title: 'Seamless Fiscalization', text: 'Electronically record, secure and report business transaction in real time' },
]

export const endorsements = [
  { quote: 'With this ERP, we cut spreadsheets and save 20 hours weekly. Audit trails are quicker and clearer.', name: 'Engr. Oriade Ebenezer', role: 'Founder, Awesomeux Technology', photo: 'oriade-ebenezer' },
  { quote: 'The perfect POS for Nigerian SMEs—built for our network realities. Sales continue even during downtime.', name: 'Mariam Ibrahim', role: 'Founder, Fluttertech', photo: 'mariam-ibrahim' },
  { quote: 'WorkMerate unified inventory across all 12 branches. Our reporting is now real-time and far more accurate.', name: 'Engr. Adepoju Emmanuel', role: 'CEO, Emalex Ltd.', photo: 'adepoju-emmanuel' },
]

export const integrations: Feature[] = [
  { icon: 'people', title: 'Customer Service, Sales & Productivity Integrations', text: 'Unify operations for a better experience. WorkMerate integrates with Google Workspace and CRM.' },
  { icon: 'chart', title: 'Accounting & Finance Integrations', text: 'Keep financial records accurate. WorkMerate supports bank imports and automated matching, reducing errors.' },
  { icon: 'terminal', title: 'Hardware & POS Integrations', text: 'Manage operations with reliable hardware. WorkMerate offers affordable POS devices.' },
  { icon: 'card', title: 'Payment Gateway enabled', text: 'Enable secure payments across channels. WorkMerate connects to bank transfers and debit cards.' },
]
