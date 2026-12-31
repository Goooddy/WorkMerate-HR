// 2026 goals, skills and the online course for each role (Figma E12 and E14 show Halima's). The managers and office roles
// have no Figma frame for theirs, so these follow what each job does in the prototype (RESERVATIONS, 31/12).
import type { PersonaId } from './people'

export interface Goal { k: string; title: string; target: number; now?: number; text?: string; state: string; tone: string }
export interface ReviewGoal { k: string; title: string; sub: string }
interface RoleGoals { link: string; goals: Goal[]; review: ReviewGoal[]; hint: string; note: string }

const SERVICE: RoleGoals = {
  link: 'linked to Operations’ goal: faster customer service',
  goals: [
    { k: 'calls', title: 'Answer calls within 3 rings', target: 90, now: 86, state: 'On target', tone: 'info' },
    { k: 'complaints', title: 'Close complaints within 48 hours', target: 95, now: 97, state: 'Above target', tone: 'success' },
    { k: 'crm', title: 'Learn CRM admin', target: 0, text: 'Course booked for February 2027', state: 'Scheduled', tone: '' },
  ],
  review: [
    { k: 'g1', title: 'Resolve calls on first contact', sub: 'Target: 85% of calls resolved without a callback' },
    { k: 'g2', title: 'Fewer escalations', sub: 'Target: under 10 complaints a month sent to a supervisor' },
    { k: 'g3', title: 'Train two new staff on the CRM', sub: 'Fatima Bako and one more by September' },
  ],
  hint: 'Hit 88% first-call resolution from June. I would like the CRM admin course so I can train the Lagos team.',
  note: 'The new call queue screen helped. Busy days are Mondays.',
}
/** Two measured goals and one learning goal, in the same shape as the designed page. */
const role = (link: string, a: [string, number, number, string], b: [string, number, number, string], hint: string, note: string, learn = 'Complete the data protection course'): RoleGoals => ({
  link, hint, note,
  goals: [
    { k: 'a', title: a[0], target: a[1], now: a[2], state: 'On target', tone: 'info' },
    { k: 'b', title: b[0], target: b[1], now: b[2], state: 'Above target', tone: 'success' },
    { k: 'learn', title: learn, target: 0, text: 'Online on McTechy · in progress', state: 'Scheduled', tone: '' },
  ],
  review: [{ k: 'g1', title: a[0], sub: a[3] }, { k: 'g2', title: b[0], sub: b[3] }, { k: 'g3', title: learn, sub: 'Target: completed by 31/01/2027' }],
})
const MANAGING = role('linked to the company’s goal: grow in Lagos and Kano', ['Meet the 2026 company plan', 95, 92, 'Target: 95% of the plan approved by the board'], ['Decide requests within 2 working days', 90, 94, 'Target: 90% of approvals decided on time'], 'The Kano branch met its plan. I would like more time with each head of department in 2027.', 'December closing is on schedule.')
const ROLE: Partial<Record<PersonaId, RoleGoals>> = {
  ngozi: role('linked to the company’s goal: grow in Lagos and Kano', ['Reach the 2026 sales target', 95, 91, 'Target: 95% of the annual sales target'], ['Complete team appraisals on time', 90, 96, 'Target: 90% of reviews sent by the due date'], 'Kano sales grew every quarter. I would like one more supervisor for the Lagos team.', 'December orders are strong in both branches.'),
  bala: role('linked to the company’s goal: faster customer service', ['Resolve complaints within 48 hours', 95, 93, 'Target: 95% across the Kano desk'], ['Full cover on every shift', 90, 95, 'Target: 90% of shifts with full cover'], 'Cover was full on most shifts from June. I would like a second supervisor in Kano.', 'The new roster has helped on Mondays.'),
  funke: role('linked to the company’s goal: the right people in every role', ['Fill open roles within 45 days', 90, 86, 'Target: 90% of approved requisitions'], ['Appraisals completed by 31/12/2026', 95, 97, 'Target: 95% of staff reviewed'], 'All policies were reviewed this year. I would like support with training records in 2027.', 'Most of the open roles are in Kano.'),
  tolulope: role('linked to Human resources’ goal: fill open roles faster', ['Shortlist candidates within 10 working days', 90, 87, 'Target: 90% of jobs, counted from the closing date'], ['Reply to every applicant', 95, 98, 'Target: 95% of applicants answered'], 'Every applicant had a reply from July. I would like training on structured interviews.', 'Kano interviews were scheduled within a week.'),
  ibrahim: role('linked to Finance’s goal: correct pay, on time', ['Prepare the pay run 5 days before pay day', 95, 92, 'Target: 95% of months in 2026'], ['Payslips with no correction', 99, 100, 'Target: 99% of payslips'], 'No payslip was corrected after June. I would like a course on the 2026 tax rules.', 'November was ready six days early.'),
  chidi: role('linked to the company’s goal: strong financial control', ['Close the month within 5 working days', 95, 92, 'Target: 95% of months in 2026'], ['Statutory payments made on time', 99, 100, 'Target: 99% of remittances'], 'All remittances were on time. I would like to complete the year-end close a week earlier.', 'The November close took five working days.'),
  adebayo: MANAGING, olumide: MANAGING,
  yetunde: role('linked to Operations’ goal: a well-run branch', ['Answer supply requests within 2 working days', 90, 87, 'Target: 90% of requests from the Kano branch'], ['Keep branch records up to date', 95, 98, 'Target: 95% of files checked each quarter'], 'All branch files were checked each quarter. I would like a course on records management.', 'Most requests come at the start of the month.'),
  chiamaka: role('linked to Sales’ goal: grow in Lagos', ['Reach the 2026 sales target', 95, 91, 'Target: 95% of the annual sales target'], ['Follow up every enquiry within 1 working day', 90, 94, 'Target: 90% of enquiries'], 'I followed up most enquiries on the same day. I would like the sales negotiation course.', 'Two large orders are expected this month.', 'Learn CRM admin'),
  amaka: role('linked to Human resources’ goal: full compliance', ['File every return before its due date', 100, 96, 'Target: 100% of statutory returns'], ['Certificates renewed on time', 95, 100, 'Target: 95% of certificates'], 'Every certificate was renewed on time. I would like a course on the new tax law.', 'The ITF return needed one more document.'),
}
export const goalsOf = (p: PersonaId) => ROLE[p] ?? SERVICE

/** Managers and office roles take the data protection course; staff who serve customers take CRM admin. */
export const OFFICE = new Set<PersonaId>(['ngozi', 'bala', 'funke', 'tolulope', 'ibrahim', 'chidi', 'adebayo', 'olumide', 'yetunde', 'amaka'])
export interface Course { id: 'crm' | 'data'; title: string; skill: string; lesson: string; quiz: { q: string; a: string[]; right: number }[] }
const CRM: Course = {
  id: 'crm', title: 'CRM admin basics', skill: 'CRM admin', lesson: 'Creating and closing a customer ticket · 12 minutes',
  quiz: [
    { q: 'Where do you log a new customer complaint?', a: ['As a new ticket in the CRM', 'In a WhatsApp group', 'On paper at the front desk', 'In an email to your manager'], right: 0 },
    { q: 'A customer’s problem is resolved but they have not replied. What should you do with the ticket?', a: ['Close it immediately', 'Mark it “Waiting for customer” and close it after 3 days', 'Leave it open until they reply', 'Delete it'], right: 1 },
    { q: 'Who can see a ticket marked “Internal note”?', a: ['Only staff', 'The customer', 'Everyone', 'No one'], right: 0 },
    { q: 'What should every ticket title say?', a: ['A brief summary of the customer’s problem', 'The customer’s phone number', 'Your name', 'The date'], right: 0 },
    { q: 'When should you escalate a ticket?', a: ['When it is past the 48-hour target', 'Never', 'Every Friday', 'When the customer is polite'], right: 0 },
  ],
}
const DATA: Course = {
  id: 'data', title: 'Data protection basics', skill: 'Data protection', lesson: 'Sharing staff records safely · 12 minutes',
  quiz: [
    { q: 'Who should be able to open a staff member’s pay record?', a: ['Only people whose work requires it', 'Everyone in the department', 'Any manager', 'Anyone who asks'], right: 0 },
    { q: 'A colleague asks you to send a staff list by personal email. What should you do?', a: ['Send it', 'Decline, and share it through the approved system', 'Send it with a password in the same email', 'Print it for them'], right: 1 },
    { q: 'You sent a file with personal details to the wrong person. What comes first?', a: ['Report it immediately', 'Wait for a reply', 'Delete your copy', 'Tell no one'], right: 0 },
    { q: 'How long should personal records be kept?', a: ['As long as the law and the policy require', 'For ever', 'One month', 'Until the cabinet is full'], right: 0 },
    { q: 'What can staff ask McGeorge for?', a: ['A copy of the data held about them', 'A colleague’s home address', 'Another person’s payslip', 'The payroll password'], right: 0 },
  ],
}
export const courseOf = (p: PersonaId) => (OFFICE.has(p) ? DATA : CRM)
