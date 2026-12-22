export type DemoKind = 'demo' | 'health-check'
export const needs = ['A product demo', 'A free compliance health check', 'Enterprise or State pricing', 'HR for my WorkMerate ERP account']
export const versions: Record<DemoKind, { title: string; body: string; submit: string; need: string }> = {
  demo: { title: 'Book a WorkMerate HR demo', body: 'Tell us about your organisation and we’ll show you WorkMerate HR on the workflows that matter to you.', submit: 'Request my demo', need: needs[0] },
  'health-check': { title: 'Book your free compliance health check', body: 'We’ll review your pension remittances and certificates with you and show you where the gaps are.', submit: 'Book my health check', need: needs[1] },
}
export const cover = ['A memo approved from request to registry number', 'A QR-verified letter, scanned live on a phone', 'A pay run with pre-run checks and second approval', 'The compliance status page']
export const staffSizes = ['Fewer than 30', '30–80', '81–300', '301–1,000', 'More than 1,000']
export const sectorOptions = ['Government contractor', 'Supplier to banks, oil and gas or pension operators', 'Security or facility management', 'School', 'Hospital', 'University', 'State government or parastatal', 'Other']
export const systems = ['Paper and spreadsheets', 'Another HR system', 'A payroll consultant', 'Other']
export const states = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']
