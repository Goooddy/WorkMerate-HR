import type { Metadata } from 'next'
import { startingPrice } from './pricing'

const page = (title: string, description: string): Metadata => ({ title, description, openGraph: { title, description, siteName: 'WorkMerate', locale: 'en_NG', type: 'website' } })

export const seo = {
  overview: page('WorkMerate HR – HR and payroll software with compliance built in', 'HR, payroll and compliance proof for Nigerian organisations: formal memos, QR-verified letters and payroll checked before it runs.'),
  features: page('WorkMerate HR features – recruitment, payroll, leave and exit', 'One system from vacancy to certificate of service, with every step on record.'),
  compliance: page('HR compliance for PAYE, pension, NSITF and ITF – WorkMerate HR', 'Track remittances, receipts and certificate expiry on one page, and issue letters anyone can verify.'),
  pricing: page(`WorkMerate HR pricing – from ${startingPrice} per employee per month`, 'Essentials, Growth, Compliance and Enterprise plans, priced per employee in naira.'),
  demo: page('Book a WorkMerate HR demo', 'See memos, verified letters and a pay run with second approval.'),
}
