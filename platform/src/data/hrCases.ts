// HR manager · page 6 story data (Figma "Role · HR manager · 6 · Employee relations and exit").
import type { Tone } from './hrStaff'

export const CASES = [
  { id: 'joy', initials: 'JE', who: 'Joy Eke', where: 'Customer service · Kano', kind: 'Disciplinary case', about: 'Cash shortage at the front desk, 18/11', next: 'Panel hearing 08/12, 14:00', status: 'Panel booked', tone: 'info' as Tone },
  { id: 'musa', initials: 'ML', who: 'Musa Lawal', where: 'Customer service · Kano', kind: 'Query', about: 'Late 6 times in November', next: 'Decide by 07/12', status: 'Replied', tone: 'warning' as Tone },
  { id: 'kunle', initials: 'KA', who: 'Kunle Adebisi', where: 'Sales · Lagos HQ', kind: 'Disciplinary case', about: 'Absent without permission, 24–25/11', next: 'Hearing 09/12, 10:00', status: 'Hearing booked', tone: 'info' as Tone },
]
export const GRIEVANCES = [
  { from: 'Anonymous', fromSub: 'Report code WB-7Q4K-2M', what: 'Report of wrongdoing', whatSub: 'Only the MD can open this', sent: '03/12/2026', by: ['AO', 'Adebayo Okafor', 'Managing Director'], status: 'Restricted', tone: 'neutral' as Tone },
  { from: 'Aminat Yusuf', fromSub: 'Customer service · Kano', what: 'Grievance · workload', whatSub: 'Covering two desks since October', sent: '27/11/2026', by: ['FA', 'Funke Adeyemi', 'HR manager'], status: 'Meeting 07/12', tone: 'info' as Tone },
]
export const CIRCULARS = [
  ['Staff engagement survey', 'Answer by 11/12/2026', 'All staff · 205', '01/12/2026', '138 answered', 'Open', 'info'],
  ['Christmas closure: 24/12 to 01/01', 'MCG/ADM/2026/044', 'All staff · 205', '25/11/2026', '198 of 205', '7 not yet', 'warning'],
  ['Overtime policy from 01/12/2026', 'MCG/HR/2026/0158', 'All staff · 205', '19/11/2026', '205 of 205', 'All confirmed', 'success'],
  ['Kano generator hours', 'Read only', 'Kano branch · 64', '10/11/2026', '—', 'Sent', 'neutral'],
]
export const NEW_CIRCULAR = {
  title: 'New closing time for the Kano branch from 04/01/2027',
  body: 'From Monday 04/01/2027 the Kano branch will close at 17:30 instead of 17:00, Monday to Friday. Shift times change to 08:30 – 17:30. Your pay does not change. Speak to your head of department if this causes a problem for you.',
}
export const NOT_CONFIRMED = [
  ['ML', 'Musa Lawal', 'Kano branch', 'Customer service', 'Opened 02/12, not confirmed'],
  ['JE', 'Joy Eke', 'Kano branch', 'Customer service', 'Not opened'],
  ['IY', 'Ibrahim Yakubu', 'Kano branch', 'Sales', 'Not opened · no app, SMS sent'],
  ['FB', 'Fatima Bako', 'Kano branch', 'Customer service', 'Opened 03/12, not confirmed'],
]

/* Kunle's case (H6 · 02 – 05, 12 – 20) */
export const QUERY = {
  subject: 'Absent without permission on 24/11 and 25/11/2026',
  body: 'Our records show you did not clock in on Tuesday 24/11 or Wednesday 25/11/2026, and no leave was requested or approved. Please explain in writing why you were absent.',
}
export const KUNLE_REPLY = 'I travelled to Ibadan for a family emergency on 23/11 and had no network to call. I am sorry I did not request leave before going.'
export const NGOZI_MINUTE = 'No call or message reached me on either day. Two customer visits had to be moved.'
export const HEARING = {
  said: 'He travelled to Ibadan on 23/11 for a family emergency and could not reach anyone. He accepts he should have called or messaged before leaving and says it will not happen again.',
  found: 'He was absent for two working days without asking or telling his manager. The reason was genuine but he had time to send a message. First offence in 3 years.',
}
export const PANEL_DECISIONS = ['No action', 'Written warning', 'Final written warning', 'Suspension without pay', 'Demotion by two steps', 'Dismissal']
export const WARNING_LETTER = 'After the disciplinary hearing on 09/12/2026, the panel found that you were absent from work on 24/11 and 25/11/2026 without permission and without telling your manager. This letter is a written warning. It stays on your file for 12 months, until 10/12/2027. Any further absence without permission in that time may lead to a final written warning. You can appeal to the Managing Director by Thursday 17/12/2026, in the app or in writing.'
export const APPEAL = {
  words: 'I was absent on 24/11 and 25/11 because my mother was admitted to hospital in Ibadan. I called Ngozi on 24/11 and have the hospital note.',
  upheld: 'The hospital note confirms the emergency and Ngozi was notified that morning.',
  notUpheld: 'The note covers 24/11 but not 25/11, when you did not call in.',
}

/* Exit (H14, H7) */
export const EXITS = [
  { id: 'tunde', who: 'Tunde Bakare', role: 'Sales officer · Kano', how: 'Resignation', last: '31/12/2026', settle: '₦212,290.91 · draft', status: 'Clearance 4 of 6', tone: 'warning' as Tone, to: '/hr/exit/tunde' },
  { id: 'sani', who: 'Sani Abdullahi', role: 'Driver · Kano', how: 'Retirement at 60', last: '28/02/2027', settle: 'Not started', status: 'Starts 01/01/2027', tone: 'info' as Tone, to: '/hr/exit/sani' },
  { id: 'peter', who: 'Peter Okon', role: 'Sales officer · Lagos', how: 'Dismissal', last: 'Pending panel', settle: '—', status: 'Panel 15/12/2026', tone: 'error' as Tone, to: '/hr/exit/start' },
  { id: 'chika', who: 'Chika Nnamdi', role: 'Contract driver · Lagos', how: 'Contract ended', last: '30/11/2026', settle: '₦96,400.00 · paid', status: 'Closed', tone: 'neutral' as Tone, to: '' },
]
export const CLEARANCE = [
  ['Laptop and charger', 'IT · Musa Garba', 'Returned 03/12', 'success'],
  ['Staff loan · ₦60,000', 'Payroll · Ibrahim Musa', 'Moved to settlement', 'success'],
  ['Cooperative · ₦145,000', 'Secretary · Yetunde Bakare', 'Society pays it', 'success'],
  ['Customer list handover', 'Sales · Ngozi Eze', 'Done 04/12', 'success'],
  ['ID card and office key', 'Admin · Kano branch', 'On 31/12', 'neutral'],
  ['Exit interview', 'HR · Funke Adeyemi', 'Not booked · optional', 'neutral'],
]
export const ACCESS_ENDS = ['WorkMerate HR account closed on every device', 'Removed from approval chains (none today)', 'Workmerate ERP access request sent to IT', 'Payslips and letters stay downloadable for him by email request']
export const CERT_TEXT = 'This is to certify that Mr Tunde Bakare (MCG-0166) was employed by McGeorge Consulting Ltd from 05/12/2022 to 31/12/2026. During this time he worked as a Sales officer in our Kano branch. He resigned of his own accord and has completed his clearance. We wish him the best in his future endeavours.'
export const RETIRE_CHECKLIST = [
  [true, 'Retirement notice sent', 'To Sani · 01/09/2026, six months before'],
  [true, 'Pension company notified', 'Leadway Pensure · retirement benefit forms sent 02/09/2026'],
  [false, 'Handover of vehicle KAN 312 XY', 'Transport · Bala Usman · due 26/02/2027'],
  [false, 'Long service award', '25-year award not reached · 20-year award paid 2024'],
  [false, 'Final settlement', 'Pay to 28/02, unused leave, gratuity per company policy'],
  [false, 'Retirement letter and certificate of service', 'After clearance'],
] as [boolean, string, string][]

/* Joy's and Musa's case files (no Figma frame; the same steps as Kunle's) */
export type StaffCaseId = 'joy' | 'musa'
export const STAFF_CASES: Record<StaffCaseId, { title: string; memo: string; sent: string; query: string; replied: string; reply: string; file?: [string, string]; minuted: string; minute: string; facts: [string, string][]; hearing?: { when: string; where: string } }> = {
  joy: {
    title: 'cash shortage at the front desk', memo: 'MCG/HRM/2026/389', sent: '20/11/2026, 10:10',
    query: 'The front desk cash count on 18/11/2026 was ₦42,500.00 short at the end of your shift. Please explain the difference in writing by 24/11/2026.',
    replied: '23/11/2026, 14:35', reply: 'I handed the drawer to a colleague during my break and did not count it when I returned. I should have counted it. I did not take any money.', file: ['Cash sheet 18-11-2026.pdf', 'PDF · 212 KB'],
    minuted: '24/11/2026, 09:20', minute: 'The handover was not signed, which the cash procedure requires. Joy has had no earlier shortage.',
    facts: [['Amount', '₦42,500.00'], ['Date and shift', '18/11/2026 · 08:00 – 17:00'], ['Cash handover form', 'Not signed'], ['Earlier cases', 'None']],
    hearing: { when: 'Tue 08/12/2026, 14:00', where: 'Meeting room, Kano office' },
  },
  musa: {
    title: 'late 6 times in November', memo: 'MCG/HRM/2026/398', sent: '01/12/2026, 11:05',
    query: 'Our records show that you clocked in late on 6 working days in November 2026. Please explain in writing by 03/12/2026.',
    replied: '03/12/2026, 16:10', reply: 'My wife was in hospital from 09/11 and I took our children to school each morning. I should have told my manager and asked for a later shift.',
    minuted: '04/12/2026, 08:50', minute: 'Musa stayed late on four of those days. A later shift is possible until the end of January.',
    facts: [['Late days', '6 of 21 in November 2026'], ['Average delay', '34 minutes'], ['October', '1 late day'], ['Earlier cases', 'None']],
  },
}
