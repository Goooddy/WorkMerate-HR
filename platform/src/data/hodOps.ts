// Head of department · Bala Usman's side of Team, Team leave, Attendance and Hiring. Figma draws these pages with Ngozi's
// Sales team only; the people, dates and balances here follow his approvals (hod.ts) and HR's calendar (hrWork.ts).
import { ATTENDANCE, LEAVE_CALENDAR, OVERTIME_CLAIMS, POSITIONS, REASONS, REQUISITIONS, TEAM, TEAM_LEAVE, TEAM_LEAVE_TAKEN, type HodId, type Member } from './hod'

type Leave = (typeof TEAM_LEAVE)[number] & { to?: string }
type Cal = (typeof LEAVE_CALENDAR)[number] & { to?: string }
type Att = (typeof ATTENDANCE)[number]
type Pos = (typeof POSITIONS)[number]

const OPS_TEAM: Member[] = [
  { id: 'zainab', name: 'Zainab Ibrahim', initials: 'ZI', title: 'Customer service supervisor', branch: 'Kano', joined: '11/09/2022', left: '15 days', status: 'Active' },
  { id: 'halima', name: 'Halima Bello', initials: 'HB', title: 'Customer service officer', branch: 'Kano', joined: '06/03/2023', left: '14 days', status: 'Active' },
  { id: 'fatima', name: 'Fatima Bako', initials: 'FB', title: 'Customer service officer', branch: 'Kano', joined: '10/01/2025', left: '11 days', status: 'Active' },
  { id: 'musa', name: 'Musa Danjuma', initials: 'MD', title: 'Customer service officer', branch: 'Kano', joined: '03/02/2025', left: '18 days', status: 'Active' },
  { id: 'aminat', name: 'Aminat Yusuf', initials: 'AY', title: 'Customer service officer', branch: 'Kano', joined: '05/08/2022', left: '16 days', status: 'Active' },
  { id: 'joy', name: 'Joy Eke', initials: 'JE', title: 'Customer service officer', branch: 'Kano', joined: '22/04/2024', left: '2 days', status: 'Active' },
  { id: 'musal', name: 'Musa Lawal', initials: 'ML', title: 'Operations officer', branch: 'Kano', joined: '19/01/2020', left: '4 days', status: 'Active' },
  { id: 'grace', name: 'Grace Adamu', initials: 'GA', title: 'Supervisor', branch: 'Kano', joined: '09/06/2020', left: '5 days', status: 'Active' },
  { id: 'sani', name: 'Sani Abdullahi', initials: 'SA', title: 'Driver', branch: 'Kano', joined: '10/01/2015', left: '6 days', status: 'On leave today' },
  { id: 'sunday', name: 'Sunday Okon', initials: 'SO', title: 'Driver', branch: 'Lagos HQ', joined: '17/02/2019', left: '7 days', status: 'On leave today' },
]
const cs = 'Customer service officer · Kano'
const OPS_LEAVE: Leave[] = [
  { who: 'Sani Abdullahi', role: 'Driver · Kano', kind: 'Annual leave', dates: '30/11 – 04/12/2026', days: '5', daysLong: '5 days', branch: 'Kano', status: 'Currently on leave', tone: 'info', when: 'upcoming' },
  { who: 'Sunday Okon', role: 'Driver · Lagos', kind: 'Annual leave', dates: '02/12 – 04/12/2026', days: '3', daysLong: '3 days', branch: 'Lagos', status: 'Currently on leave', tone: 'info', when: 'upcoming' },
  { who: 'Joy Eke', role: cs, kind: 'Annual leave', dates: '07/12 – 09/12/2026', days: '3', daysLong: '3 days', branch: 'Kano', status: 'Approved', tone: 'success', when: 'upcoming' },
  { who: 'Musa Danjuma', role: cs, kind: 'Casual leave', dates: '11/12/2026', days: '1', daysLong: '1 day', branch: 'Kano', status: 'Awaiting your action', tone: 'warning', when: 'waiting', to: '/hod/approvals/lv-musa' },
  { who: 'Fatima Bako', role: cs, kind: 'Annual leave', dates: '14/12 – 18/12/2026', days: '5', daysLong: '5 days', branch: 'Kano', status: 'Awaiting your action', tone: 'warning', when: 'waiting', to: '/hod/approvals/lv-fatima' },
  { who: 'Halima Bello', role: cs, kind: 'Annual leave', dates: '22/12 – 31/12/2026', days: '6', daysLong: '6 days', branch: 'Kano', status: 'Awaiting your action', tone: 'warning', when: 'waiting', to: '/hod/approvals/lv-halima' },
  { who: 'Musa Lawal', role: 'Operations officer · Kano', kind: 'Annual leave', dates: '29/12 – 31/12/2026', days: '3', daysLong: '3 days', branch: 'Kano', status: 'Approved', tone: 'success', when: 'upcoming' },
  { who: 'Joy Eke', role: cs, kind: 'Annual leave', dates: '29/12 – 31/12/2026', days: '3', daysLong: '3 days', branch: 'Kano', status: 'Approved', tone: 'success', when: 'upcoming' },
]
const OPS_TAKEN: Leave[] = [
  { who: 'Aminat Yusuf', role: cs, kind: 'Casual leave', dates: '27/11/2026', days: '1', daysLong: '1 day', branch: 'Kano', status: 'Taken', tone: '', when: 'taken' },
  { who: 'Zainab Ibrahim', role: 'Customer service supervisor · Kano', kind: 'Annual leave', dates: '08/06 – 12/06/2026', days: '5', daysLong: '5 days', branch: 'Kano', status: 'Taken', tone: '', when: 'taken' },
]
const holiday = (day: string) => LEAVE_CALENDAR.find((c) => c.when === day)!
const OPS_CALENDAR: Cal[] = [
  { when: 'Mon 30/11 – Fri 04/12', what: 'Sani Abdullahi · annual leave · Kano', status: 'Currently on leave', tone: 'info' },
  { when: 'Wed 02/12 – Fri 04/12', what: 'Sunday Okon · annual leave · Lagos', status: 'Currently on leave', tone: 'info' },
  { when: 'Mon 07/12 – Wed 09/12', what: 'Joy Eke · annual leave · Kano', status: 'Approved', tone: 'success' },
  { when: 'Fri 11/12', what: 'Musa Danjuma · casual leave · Kano', status: 'Awaiting your action', tone: 'warning', to: '/hod/approvals/lv-musa' },
  { when: 'Mon 14/12 – Fri 18/12', what: 'Fatima Bako · annual leave · Kano', status: 'Awaiting your action', tone: 'warning', to: '/hod/approvals/lv-fatima' },
  { when: 'Tue 22/12 – Thu 31/12', what: 'Halima Bello · annual leave · Kano', status: 'Awaiting your action', tone: 'warning', to: '/hod/approvals/lv-halima' },
  holiday('Fri 25/12'), holiday('Mon 28/12'),
  { when: 'Tue 29/12 – Thu 31/12', what: 'Musa Lawal and Joy Eke · annual leave · Kano', status: 'Approved', tone: 'success' },
  holiday('Fri 01/01/2027'),
]
const OPS_LATE: Att[] = [
  { who: 'Joy Eke', initials: 'JE', branch: 'Kano', time: '08:24', what: 'Late by 9 minutes after grace', status: 'Late', tone: 'warning', kind: 'late' },
]
const ok = (who: string, initials: string, time: string): Att => ({ who, initials, branch: 'Kano', time, what: time > '08:00' ? 'On time, within grace' : 'On time', status: 'On time', tone: 'success', kind: 'ok' })
const away = (who: string, initials: string, branch: string, what: string): Att => ({ who, initials, branch, time: '—', what, status: 'On leave', tone: 'info', kind: 'leave' })
const OPS_ON_TIME: Att[] = [
  ok('Zainab Ibrahim', 'ZI', '07:49'), ok('Halima Bello', 'HB', '08:02'), ok('Fatima Bako', 'FB', '07:55'), ok('Musa Danjuma', 'MD', '07:58'), ok('Aminat Yusuf', 'AY', '07:51'), ok('Musa Lawal', 'ML', '08:04'), ok('Grace Adamu', 'GA', '08:06'),
  away('Sani Abdullahi', 'SA', 'Kano', 'Annual leave 30/11 – 04/12'), away('Sunday Okon', 'SO', 'Lagos HQ', 'Annual leave 02/12 – 04/12'),
]
const SALES_ON_TIME: Att[] = [
  { who: 'Bisi Alade', initials: 'BA', branch: 'Lagos HQ', time: '07:52', what: 'On time', status: 'On time', tone: 'success', kind: 'ok' },
  { who: 'Chiamaka Okeke', initials: 'CO', branch: 'Lagos HQ', time: '07:58', what: 'On time', status: 'On time', tone: 'success', kind: 'ok' },
  { who: 'Kunle Adebisi', initials: 'KA', branch: 'Lagos HQ', time: '08:09', what: 'On time, within grace', status: 'On time', tone: 'success', kind: 'ok' },
  { who: 'Aisha Lawal', initials: 'AL', branch: 'Kano', time: '07:55', what: 'On time', status: 'On time', tone: 'success', kind: 'ok' },
  { who: 'Yusuf Garba', initials: 'YG', branch: 'Kano', time: '—', what: 'Annual leave 03/12 – 09/12', status: 'On leave', tone: 'info', kind: 'leave' },
]
const OPS_OT: typeof OVERTIME_CLAIMS = [
  { who: 'Halima Bello', initials: 'HB', branch: 'Kano', time: '19:10', what: '2 h 10 min on Thu 03/12 · awaiting your action', status: 'Awaiting your action', tone: 'warning', kind: 'ot', to: '/hod/approvals/ot-halima' },
]
const OPS_POSITIONS: Pos[] = [
  { value: 'op-oo', label: 'Operations officer · Grade 5', sub: '2 vacant places at Lagos HQ', branch: 'Lagos HQ', approved: 57, filled: 55, vacant: 2, budget: '₦3,900,000.00', left: '₦7,800,000.00', pay: '₦285,000.00 – ₦325,000.00 a month', grade: 'Grade 5', role: 'Operations staff' },
  { value: 'op-cs', label: 'Customer service officer · Grade 4', sub: 'No vacant place · contact HR to add one', branch: 'Kano', approved: 7, filled: 7, vacant: 0, budget: '₦3,360,000.00', left: '₦7,800,000.00', pay: '₦200,000.00 – ₦280,000.00 a month', grade: 'Grade 4', role: 'Customer service officers' },
]
const OPS_REQS = [
  { role: 'Store keeper', where: 'Kano · Grade 3', places: '1', req: 'Approved 20/11/2026', job: 'Posted · 9 applicants', stage: 'Open for applications', tone: 'success', mobileSub: 'Kano · Grade 3 · approved 20/11/2026 · posted, 9 applicants', titleM: 'Store keeper · 1 place' },
]

export const HOD_TEAM = {
  ngozi: {
    dept: 'Sales', head: 'Ngozi Eze, Head of Sales', team: TEAM, leave: TEAM_LEAVE as Leave[], taken: TEAM_LEAVE_TAKEN as Leave[], calendar: LEAVE_CALENDAR as Cal[], late: ATTENDANCE, onTime: SALES_ON_TIME, ot: OVERTIME_CLAIMS,
    staff: { all: 90, 'Lagos HQ': 61, Kano: 29 }, active: 87, onLeave: 1, order: 'Lagos 61, Kano 29',
    att: { in: 79, expected: 86, late: 'Both in Kano', off: ['4', '1 on leave · 3 sick'] },
    waitLeave: 'lv-chiamaka', leaveAlert: '21/12 to 23/12: 9 of 61 Lagos staff would be off if you approve Chiamaka Okeke. McGeorge requires at least 50 in Lagos before Christmas.',
    positions: POSITIONS, reasons: REASONS, reqs: REQUISITIONS, ref: 'MCG/SAL/2026/029', hiring: 'Sales has 2 vacant approved places for 2026, both in Kano. Requesting more goes to the MD through the 2027 headcount plan.',
    no: 'Hold Kano hiring until the January sales review. Share Tunde’s accounts between Aisha and Yusuf for now.', again: 'After the sales review on 15/01/2027',
  },
  bala: {
    dept: 'Operations', head: 'Bala Usman, Head of Operations', team: OPS_TEAM, leave: OPS_LEAVE, taken: OPS_TAKEN, calendar: OPS_CALENDAR, late: OPS_LATE, onTime: OPS_ON_TIME, ot: OPS_OT,
    staff: { all: 41, 'Lagos HQ': 10, Kano: 31 }, active: 39, onLeave: 2, order: 'Kano 31, Lagos 10',
    att: { in: 38, expected: 38, late: 'Kano customer desk', off: ['3', '2 on leave · 1 sick'] },
    waitLeave: 'lv-halima', leaveAlert: '28/12 to 31/12: 3 of 7 in Customer service would be away if you approve Halima Bello. Aminat Yusuf covers her.',
    positions: OPS_POSITIONS, reasons: REASONS.filter((r) => r.value !== 'tunde' && r.value !== 'newacc'), reqs: OPS_REQS, ref: 'MCG/OPS/2026/101', hiring: 'Operations has 2 vacant approved places for 2026, both at Lagos HQ. Requesting more goes to the MD through the 2027 headcount plan.',
    no: 'Hold new roles in Operations until the January budget review.', again: 'After the budget review in January 2027',
  },
} satisfies Record<HodId, unknown>
export const ALL_POSITIONS: Pos[] = [...POSITIONS, ...OPS_POSITIONS]
