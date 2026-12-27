// HR manager · page 5 story data (Figma "Role · HR manager · 5 · Leave, attendance, performance and learning").
// Copied from the frames; where a screen shows a figure, the screen wins.
import type { Tone } from './hrStaff'

/* ---------------- Leave (H4 · 01 – 06) ---------------- */
/** Customer service · Kano, December 2026. Bars are [from, to, kind]. */
export const CAL_TEAM: { id: string; initials: string; name: string; bars: [number, number, 'Annual' | 'Taken' | 'Waiting'][] }[] = [
  { id: 'halima', initials: 'HB', name: 'Halima Bello', bars: [[22, 31, 'Annual']] },
  { id: 'aminat', initials: 'AY', name: 'Aminat Yusuf', bars: [] },
  { id: 'musal', initials: 'ML', name: 'Musa Lawal', bars: [[28, 31, 'Annual']] },
  { id: 'joy', initials: 'JE', name: 'Joy Eke', bars: [[28, 31, 'Annual']] },
  { id: 'grace', initials: 'GA', name: 'Grace Adamu', bars: [[7, 11, 'Taken']] },
  { id: 'fatima', initials: 'FB', name: 'Fatima Bako', bars: [[14, 18, 'Waiting']] },
  { id: 'musad', initials: 'MD', name: 'Musa Danjuma', bars: [] },
]
export const DEC_HOLIDAYS = [25, 28]
export const LEAVE_REQS = [
  { initials: 'FB', who: 'Fatima Bako', where: 'Customer service · Kano', kind: 'Annual leave', dates: '14/12 – 18/12/2026', days: '5', by: ['BU', 'Bala Usman', 'Head of Operations'], status: 'Waiting 3 days', tone: 'warning' as Tone },
  { initials: 'CU', who: 'Chioma Udeh', where: 'Sales · Kano', kind: 'Sick leave', dates: '02/12 – 03/12/2026 · note attached', days: '2', by: ['NE', 'Ngozi Eze', 'Head of Sales'], status: 'Waiting 1 day', tone: 'warning' as Tone },
  { initials: 'HB', who: 'Halima Bello', where: 'Customer service · Kano', kind: 'Annual leave', dates: '22/12 – 31/12/2026', days: '6', by: null, status: 'Approved 04/12', tone: 'success' as Tone },
  { initials: 'KO', who: 'Aisha Lawal', where: 'Sales · Kano', kind: 'Maternity leave', dates: '04/01 – 23/04/2027 · 16 weeks', days: '80', by: ['FA', 'Funke Adeyemi', 'HR · you'], status: 'Needs HR', tone: 'warning' as Tone, to: '/hr/approvals/lv-aisha' },
]
export const BALANCES = [
  ['HB', 'Halima Bello', 20, 6, 6, 8, 'On track'], ['AY', 'Aminat Yusuf', 20, 4, 0, 16, '16 days unused'], ['ML', 'Musa Lawal', 20, 12, 4, 4, 'On track'],
  ['JE', 'Joy Eke', 16, 10, 4, 2, 'On track'], ['KA', 'Grace Adamu', 20, 15, 0, 5, 'On track'], ['FB', 'Fatima Bako', 20, 9, 5, 6, '1 waiting'], ['MD', 'Musa Danjuma', 20, 2, 0, 18, '18 days unused'],
] as const
/** Sick leave for the same staff: 12 working days a year, a doctor's note after 2 days. */
export const SICK_BALANCES = [
  ['HB', 'Halima Bello', 12, 1, 0, 11, 'On track'], ['AY', 'Aminat Yusuf', 12, 2, 0, 10, 'On track'], ['ML', 'Musa Lawal', 12, 0, 0, 12, 'On track'],
  ['JE', 'Joy Eke', 12, 3, 0, 9, 'On track'], ['KA', 'Grace Adamu', 12, 0, 0, 12, 'On track'], ['FB', 'Fatima Bako', 12, 1, 0, 11, 'On track'], ['MD', 'Musa Danjuma', 12, 2, 0, 10, 'On track'],
] as const
/** Sales · Kano. Aisha and Tunde follow leave.ts; Yusuf follows his team page (TEAM in hod.ts) and is on day 3 of 5 on 07/12. */
export const SALES_BALANCES = [
  ['AL', 'Aisha Lawal', 13, 0, 0, 13, '13 days unused'], ['CU', 'Chioma Udeh', 20, 14, 0, 6, 'On track'], ['MB', 'Musa Bello', 20, 16, 0, 4, 'On track'],
  ['TB', 'Tunde Bakare', 20, 15, 0, 5, 'Leaving 31/12'], ['YG', 'Yusuf Garba', 20, 3, 2, 15, 'On leave today'],
] as const
export const SALES_SICK_BALANCES = [
  ['AL', 'Aisha Lawal', 12, 0, 0, 12, 'On track'], ['CU', 'Chioma Udeh', 12, 0, 0, 12, '1 waiting'], ['MB', 'Musa Bello', 12, 1, 0, 11, 'On track'],
  ['TB', 'Tunde Bakare', 12, 1, 0, 11, 'Leaving 31/12'], ['YG', 'Yusuf Garba', 12, 0, 0, 12, 'On track'],
] as const

/* ---------------- Attendance (H5 · 01 – 10) ---------------- */
export const ATT_KPIS = [['Clocked in', '176 of 205', 'Expected today'], ['Late', '14', '+5 on last Monday'], ['Not in yet', '6', 'No leave booked'], ['On leave', '9', 'Approved']]
export const ATT_LOOK = [
  ['KA', 'Kunle Adebisi', 'Sales', 'Lagos HQ', '08:00 – 17:00', '08:41 · app', 'Late 41 min', 'warning'],
  ['EO', 'Emeka Obi', 'Operations', 'Kano branch', '07:00 – 15:00', '—', 'Not in, no leave', 'error'],
  ['GA', 'Grace Adamu', 'Operations', 'Kano branch', '08:00 – 17:00', '08:06 · fingerprint', 'Within 15 min grace', 'success'],
  ['TB', 'Tunde Bakare', 'Sales', 'Kano branch', '08:00 – 17:00', '08:02 · by Ngozi Eze', 'At a customer site', 'info'],
]
export const SHIFTS = [['Day', '08:00 – 17:00', '1 h break · 15 min grace'], ['Early', '07:00 – 15:00', '1 h break · 15 min grace'], ['Late', '13:00 – 21:00', '1 h break · 15 min grace'], ['Saturday', '09:00 – 13:00', 'No break']]
export const ROSTER_DAYS = ['Mon 07', 'Tue 08', 'Wed 09', 'Thu 10', 'Fri 11', 'Sat 12', 'Sun 13']
export const ROSTER: [string, string[]][] = [
  ['Halima Bello', ['Day', 'Day', 'Day', 'Day', 'Day', 'Off', 'Off']],
  ['Fatima Bako', ['Early', 'Early', 'Early', 'Early', 'Early', 'Saturday', 'Off']],
  ['Musa Danjuma', ['Late', 'Late', 'Late', 'Late', 'Late', 'Off', 'Off']],
  ['Grace Adamu', ['Day', 'Day', 'Leave', 'Leave', 'Day', 'Off', 'Off']],
  ['Emeka Obi', ['Early', 'Early', 'Early', 'Early', 'Early', 'Off', 'Off']],
  ['Zainab Ibrahim', ['Day', 'Day', 'Day', 'Day', 'Day', 'Saturday', 'Off']],
]
/** Timesheet rows: id, initials, name, where, worked, late, absent, ot approved, ot waiting, status */
export const TIMESHEET = [
  ['halima', 'HB', 'Halima Bello', 'Operations · Kano', '9 of 9', '0', '0', '—', '—', 'Ready'],
  ['kunle', 'KA', 'Kunle Adebisi', 'Sales · Lagos HQ', '9 of 9', '4', '0', '—', '—', '4 late days'],
  ['emeka', 'EO', 'Emeka Obi', 'Operations · Kano', '7 of 9', '1', '2', '—', '—', 'Confirm 2 absent days'],
  ['fatima', 'FB', 'Fatima Bako', 'Operations · Kano', '10 of 10', '0', '0', '—', '4 h · Bala Usman', 'Overtime waiting'],
  ['musa', 'MD', 'Musa Danjuma', 'Operations · Kano', '9 of 9', '0', '0', '1 h 30 min', '3 h · Bala Usman', 'Overtime waiting'],
  ['tunde', 'TB', 'Tunde Bakare', 'Sales · Kano', '9 of 9', '0', '0', '—', '—', 'Leaving 31/12'],
]
export const IMPORTS = [
  ['Kano · Bompai Road front door', 'ZKTeco K40', '03/12/2026, 19:00', '1,284', '1,279', '5 unknown IDs skipped'],
  ['Kano · Bompai Road front door', 'ZKTeco K40', '02/12/2026, 19:00', '1,301', '1,301', 'All matched'],
  ['Kano · warehouse', 'ZKTeco K40', '02/12/2026, 19:00', '212', '212', 'All matched'],
  ['Lagos HQ · reception', 'Uploaded by Funke Adeyemi', '30/11/2026, 10:12', '4,880', '4,872', '8 duplicates ignored'],
]
export const IMPORT_ROWS = [['4187', 'Halima Bello', '02/12 07:56'], ['4203', 'Fatima Bako', '02/12 06:51'], ['9104', 'Not matched', '02/12 07:02'], ['4166', 'Tunde Bakare', '02/12 07:59']]

/* ---------------- Performance and learning (H10, H11, H12) ---------------- */
export const PROBATION = [
  ['Peace Uche', 'Sales officer · Lagos', '18/06/2026', '18/12/2026', 'Ngozi Eze · reminded 18/11', 'Review due · 14 days', 'warning'],
  ['Ibrahim Danjuma', 'Store keeper · Lagos', '03/08/2026', '03/02/2027', 'Bala Usman', 'Not due yet', 'neutral'],
  ['Hauwa Sani', 'HR officer · Kano', '01/12/2026', '01/06/2027', 'Funke Adeyemi', 'Not due yet', 'neutral'],
  ['Aisha Lawal', 'Sales officer · Kano', '04/05/2026', '04/11/2026', 'Ngozi Eze · 28/10', 'Confirmed 04/11', 'success'],
  ['Tobi Akinola', 'Driver · Lagos', '10/04/2026', '10/10/2026', 'Bala Usman · 02/10', 'Extended to 10/01/2027', 'info'],
]
export const APR_KPIS = [['In this cycle', '198'], ['Self-reviews sent', '131'], ['Manager reviews done', '64'], ['Not started', '65']]
export const APR_DEPTS = [
  ['Sales', '86', '58 of 86', '22 of 86', 'Ngozi Eze', 'Behind', 'warning'], ['Operations', '91', '60 of 91', '38 of 91', 'Bala Usman', 'On track', 'success'],
  ['Finance', '13', '8 of 13', '2 of 13', 'Chidi Nwosu', 'Behind', 'warning'], ['Human resources', '6', '5 of 6', '2 of 6', 'Funke Adeyemi', 'On track', 'success'],
  ['Management', '2', '—', '—', 'Board', 'Reviewed by the board', 'neutral'],
]
export const SPREAD = [
  ['Sales', 1, 6, 38, 29, 12, '3.5', 'Close to company'], ['Operations', 0, 2, 17, 46, 26, '4.1', 'Higher than others'], ['Finance', 0, 1, 7, 4, 1, '3.4', 'Close to company'],
  ['Human resources', 0, 0, 3, 2, 1, '3.7', 'Close to company'], ['Company', 1, 9, 65, 81, 40, '3.8', ''],
] as const
export const RATING_WORDS: Record<number, string> = { 1: 'Well below expectations', 2: 'Below expectations', 3: 'Meets expectations', 4: 'Exceeds expectations', 5: 'Outstanding' }
export const BALANCE_ROWS = [
  { id: 'halima', who: 'Halima Bello', role: 'Customer service officer', mgr: 4 },
  { id: 'musa', who: 'Musa Danjuma', role: 'Customer service officer', mgr: 4, suggest: 3, reason: 'Operations rated well above other departments. Musa’s escalations were over target from July to September.' },
  { id: 'grace', who: 'Grace Adamu', role: 'Supervisor', mgr: 5 },
]
export const OUTCOMES = [['Promotion', '6', '+₦360,000.00', '01/01/2027'], ['Step increase', '41', '+₦615,000.00', '01/01/2027'], ['No change', '143', '—', '—'], ['Improvement plan · 3 months', '6', '—', 'Starts 04/01/2027']]
export const KUNLE_TARGETS = [['Be at his desk by 08:15', 'On time 61 of 62 working days · met'], ['Log every customer call in the customer records system (CRM)', '96% logged in March · met'], ['Reach 90% of his sales target', '92% January · 94% February · 97% March · met']]
export const KUNLE_CHECKINS = [['31/01/2027', 'Good start on time-keeping. CRM logging is at 70%; aim for every call.'], ['28/02/2027', 'CRM logging is up to 91%. Please maintain this.'], ['31/03/2027 · final', 'All three targets met. I recommend closing the plan.']]
export const SKILLS_COLS = ['Customer records (CRM)', 'Complaint handling', 'Hausa', 'First aid', 'Forklift']
export const SKILLS: [string, string, string[]][] = [
  ['Halima Bello', 'Customer service officer', ['2 · needs 3', '3', '3', '1', '0']],
  ['Fatima Bako', 'Customer service officer', ['2', '2', '3', '0 · needs 1', '0']],
  ['Musa Danjuma', 'Customer service officer', ['1 · needs 2', '2', '3', '1', '0']],
  ['Emeka Obi', 'Store assistant', ['1', '1', '1', '0 · needs 1', '1 · needs 2']],
  ['Grace Adamu', 'Supervisor', ['3', '3', '3', '2', '0']],
]
export const TRAINING_PLAN = [
  ['CRM admin', 'Online on McTechy', 'Halima Bello and 5 more', 'Feb 2027', 180000, 'Saved automatically'],
  ['First aid at work', 'Red Cross, Kano', '3 staff, Kano', 'Jan 2027', 135000, 'Upload attendance list after'],
  ['Forklift safety', 'Accredited trainer', 'Emeka Obi', 'Mar 2027', 95000, 'Upload certificate after'],
  ['Sales negotiation', 'In-house · Ngozi Eze', 'All sales officers', 'Quarterly', 0, 'Attendance from the app'],
  ['Leadership for new heads', 'Lagos Business School', '2 heads of department', 'May 2027', 855000, 'Upload certificate after'],
] as [string, string, string, string, number, string][]
export const NEW_COURSE = { course: 'Fire safety and evacuation', provider: 'Lagos State Fire Service', who: 'All Lagos HQ staff · 148', when: 'March 2027', cost: '210000', evidence: 'Attendance list after' }
export const SURVEY = [
  ['Operations · Kano', '29 of 38', '2.9', '3.1', '3.8'], ['Operations · Lagos', '40 of 55', '3.4', '3.9', '4.0'], ['Sales', '52 of 90', '3.2', '3.6', '3.7'],
  ['Finance', '11 of 14', '3.6', '4.2', '4.1'], ['Human resources', '4 of 6', 'Fewer than 5 · hidden', '—', '—'], ['Everyone', '138 of 205', '3.2', '3.6', '3.9'],
]
