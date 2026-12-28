// Leave balances and history for each demo person (Figma E3). New bookings come from the requests store.
import type { AppState } from '../store/app'
import type { PersonaId } from './people'
import type { Req } from './requests'

export interface Taken { kind: string; dates: string; days: string }
export interface LeaveBase {
  annualTotal: number
  annualLeft: number
  sick: [number, number]
  casual: [number, number]
  taken: Taken[]
  note?: string
}

const BASE: Record<PersonaId, LeaveBase> = {
  halima: {
    annualTotal: 20, annualLeft: 14, sick: [11, 12], casual: [3, 5],
    taken: [
      { kind: 'Annual leave', dates: '06/10 – 10/10/2026', days: '5 days' },
      { kind: 'Casual leave', dates: '17/09 – 18/09/2026', days: '2 days' },
      { kind: 'Sick leave', dates: '14/07/2026', days: '1 day' },
      { kind: 'Annual leave', dates: '20/04/2026', days: '1 day' },
    ],
  },
  aisha: { annualTotal: 13, annualLeft: 13, sick: [12, 12], casual: [5, 5], taken: [], note: 'Annual leave is counted from your start date, 04/05/2026.' },
  peace: { annualTotal: 11, annualLeft: 8, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '02/11 – 04/11/2026', days: '3 days' }], note: 'Annual leave is counted from your start date, 18/06/2026.' },
  kunle: {
    annualTotal: 20, annualLeft: 11, sick: [12, 12], casual: [5, 5],
    taken: [
      { kind: 'Annual leave', dates: '10/08 – 14/08/2026', days: '5 days' },
      { kind: 'Annual leave', dates: '02/03 – 05/03/2026', days: '4 days' },
    ],
  },
  // The 5 days left are the 5 unused days paid in his final settlement (TUNDE_SETTLE in pay.ts)
  tunde: {
    annualTotal: 20, annualLeft: 5, sick: [11, 12], casual: [5, 5],
    taken: [
      { kind: 'Annual leave', dates: '13/07 – 31/07/2026', days: '15 days' },
      { kind: 'Sick leave', dates: '02/02/2026', days: '1 day' },
    ],
  },
  // D8 · 02: Ngozi has 12 of 20 annual and 3 of 5 casual; sick is 11 of 12 because 1 day is in her history
  ngozi: {
    annualTotal: 20, annualLeft: 12, sick: [11, 12], casual: [3, 5],
    taken: [
      { kind: 'Annual leave', dates: '06/10 – 10/10/2026', days: '5 days' },
      { kind: 'Sick leave', dates: '14/07/2026', days: '1 day' },
      { kind: 'Casual leave', dates: '21/05 – 22/05/2026', days: '2 days' },
      { kind: 'Annual leave', dates: '13/04 – 15/04/2026', days: '3 days' },
    ],
  },
  bala: {
    annualTotal: 20, annualLeft: 10, sick: [12, 12], casual: [5, 5],
    taken: [
      { kind: 'Annual leave', dates: '03/08 – 14/08/2026', days: '10 days' },
    ],
  },
  // H17 · 05: Funke has 7 days of 2026 annual leave left
  funke: {
    annualTotal: 20, annualLeft: 7, sick: [12, 12], casual: [5, 5],
    taken: [
      { kind: 'Annual leave', dates: '07/09 – 18/09/2026', days: '10 days' },
      { kind: 'Annual leave', dates: '13/04 – 15/04/2026', days: '3 days' },
    ],
  },
  // R15 · 07: Tolulope has 7 days of 2026 annual leave left
  tolulope: {
    annualTotal: 20, annualLeft: 7, sick: [12, 12], casual: [5, 5],
    taken: [
      { kind: 'Annual leave', dates: '10/08 – 21/08/2026', days: '10 days' },
      { kind: 'Annual leave', dates: '06/04 – 08/04/2026', days: '3 days' },
    ],
  },
  // Payroll and finance (F13 · 15): Ibrahim's own leave goes to Chidi Nwosu
  ibrahim: {
    annualTotal: 20, annualLeft: 9, sick: [12, 12], casual: [4, 5],
    taken: [
      { kind: 'Annual leave', dates: '13/07 – 27/07/2026', days: '11 days' },
      { kind: 'Casual leave', dates: '02/03/2026', days: '1 day' },
    ],
  },
  chidi: { annualTotal: 24, annualLeft: 10, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '03/08 – 20/08/2026', days: '14 days' }] },
  adebayo: { annualTotal: 30, annualLeft: 24, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '06/07 – 13/07/2026', days: '6 days' }] },
  olumide: { annualTotal: 30, annualLeft: 24, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '06/07 – 13/07/2026', days: '6 days' }] },
  yetunde: { annualTotal: 20, annualLeft: 10, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '03/08 – 14/08/2026', days: '10 days' }] },
  chiamaka: { annualTotal: 20, annualLeft: 9, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '03/08 – 17/08/2026', days: '11 days' }] },
  amaka: { annualTotal: 20, annualLeft: 10, sick: [12, 12], casual: [5, 5], taken: [{ kind: 'Annual leave', dates: '03/08 – 14/08/2026', days: '10 days' }] },
  oluwaseun: { annualTotal: 0, annualLeft: 0, sick: [0, 0], casual: [0, 0], taken: [] },
  platform: { annualTotal: 0, annualLeft: 0, sick: [0, 0], casual: [0, 0], taken: [] },
  emekan: { annualTotal: 0, annualLeft: 0, sick: [0, 0], casual: [0, 0], taken: [] },
  zainab: {
    annualTotal: 20, annualLeft: 15, sick: [12, 12], casual: [4, 5],
    taken: [
      { kind: 'Annual leave', dates: '08/06 – 12/06/2026', days: '5 days' },
      { kind: 'Casual leave', dates: '17/03/2026', days: '1 day' },
    ],
  },
}

export const LEAVE_KINDS = [
  { value: 'annual', label: 'Annual leave' },
  { value: 'sick', label: 'Sick leave' },
  { value: 'casual', label: 'Casual leave' },
  { value: 'maternity', label: 'Maternity leave' },
  { value: 'exam', label: 'Exam leave' },
  { value: 'compassionate', label: 'Compassionate leave' },
]
export const kindLabel = (k: string) => LEAVE_KINDS.find((x) => x.value === k)?.label ?? 'Leave'

export const COVER_PEOPLE = [
  { value: 'Aminat Yusuf', label: 'Aminat Yusuf', sub: 'Customer service officer · in that week' },
  { value: 'Fatima Bako', label: 'Fatima Bako', sub: 'Customer service officer · in that week' },
  { value: 'Musa Danjuma', label: 'Musa Danjuma', sub: 'Customer service officer · off 21/12 – 23/12' },
  { value: 'Grace Adamu', label: 'Grace Adamu', sub: 'Supervisor · in that week' },
]

/** Heads of department pick from their own team (D8 · 02). */
export const HOD_COVER = {
  ngozi: [
    { value: 'Bisi Alade', label: 'Bisi Alade', sub: 'Sales supervisor · in that week' },
    { value: 'Chiamaka Okeke', label: 'Chiamaka Okeke', sub: 'Sales officer · in that week' },
  ],
  tolulope: [
    { value: 'Hauwa Sani', label: 'Hauwa Sani', sub: 'HR officer · in that week' },
  ],
  funke: [
    { value: 'Tolulope Ade', label: 'Tolulope Ade', sub: 'HR officer · in that week' },
  ],
  bala: [
    { value: 'Zainab Ibrahim', label: 'Zainab Ibrahim', sub: 'Customer service supervisor · in that week' },
    { value: 'Grace Adamu', label: 'Grace Adamu', sub: 'Supervisor · in that week' },
  ],
}

/** Leave requests sent in this demo that still hold days (waiting or approved). */
export function bookings(s: AppState): Req[] {
  return s.requests.filter((r) => r.persona === s.persona && r.type === 'leave' && r.data?.from && ['waiting', 'approved'].includes(r.status))
}

export function leaveFor(s: AppState) {
  const b = BASE[s.persona]
  // The HR manager's January 2027 leave comes out of her 2027 allowance, not this year's (H17 · 06).
  const held = (kind: string) => bookings(s).filter((r) => r.data?.kind === kind && !((s.persona === 'funke' || s.persona === 'tolulope' || s.persona === 'adebayo') && String(r.data?.from).endsWith('2027')))
  const used = (kind: string, approvedOnly = false) => held(kind).filter((r) => !approvedOnly || r.status === 'approved').reduce((n, r) => n + Number(r.data?.days ?? 0), 0)
  return {
    ...b,
    /** what the cards show: approved leave comes off, waiting leave doesn't yet */
    annualShown: b.annualLeft - used('annual', true),
    /** what is free to book: anything waiting or approved is held */
    annualFree: b.annualLeft - used('annual'),
    sickFree: b.sick[0] - used('sick'),
    casualFree: b.casual[0] - used('casual'),
    sickShown: b.sick[0] - used('sick', true),
    casualShown: b.casual[0] - used('casual', true),
    booked: bookings(s),
  }
}
