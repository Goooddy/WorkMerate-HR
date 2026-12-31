// Requests are shared between the employee and (later) the approver portals.
// The prototype panel's "Decide waiting requests" changes `status`, which is what an
// approver would do. `waitingOn` names who acts next.
import type { PersonaId } from './people'

export type ReqStatus = 'draft' | 'waiting' | 'approved' | 'rejected' | 'returned' | 'done' | 'cancelled'
export type ReqType = 'leave' | 'loan' | 'advance' | 'letter' | 'expense' | 'training' | 'details' | 'concern' | 'cooperative' | 'bank' | 'overtime' | 'correction' | 'partner' | 'advance-repay' | 'withdrawal' | 'question' | 'rent' | 'relief' | 'acting' | 'other'

/** Loans and the cooperative are not on the Essentials plan, so these requests do not show there. */
const NOT_ESSENTIALS: ReqType[] = ['loan', 'advance', 'advance-repay', 'partner', 'cooperative', 'withdrawal']
export const onPlan = (r: { type: ReqType }, plan: string) => plan !== 'essentials' || !NOT_ESSENTIALS.includes(r.type)

export interface Req {
  id: string
  persona: PersonaId
  type: ReqType
  title: string
  sub: string
  status: ReqStatus
  created: string
  waitingOn?: string
  rejectReason?: string
  returnReason?: string
  decidedAt?: string
  /** link to the request's own page */
  to?: string
  data?: Record<string, unknown>
}

export function initialRequests(): Req[] {
  // Figma E1 · 10 / Requests list
  return [
    {
      id: 'BNK-0412', persona: 'halima', type: 'bank', title: 'Bank account change', sub: 'To Access Bank ••••7781 · sent 02/12',
      status: 'waiting', created: '02/12/2026', waitingOn: 'With HR', to: '/requests/BNK-0412', data: { decideOnView: true, from: 'GTBank ••••4412', to: 'Access Bank ••••7781', name: 'HALIMA BELLO', sentAt: '02/12/2026, 19:42', hrChecked: 'Funke Adeyemi · 03/12/2026, 10:15', wrongName: 'HALIMA B. MUSA' },
      rejectReason: 'Please call Halima on the number in her record to confirm this change, then resubmit it.',
      returnReason: 'Please upload a bank letter or statement dated in the last 3 months.',
    },
    {
      id: 'LN-0311', persona: 'halima', type: 'loan', title: 'Staff loan', sub: '₦600,000 over 12 months · sent 01/12',
      status: 'waiting', created: '01/12/2026', waitingOn: 'Manager', to: '/requests/LN-0311',
      data: { decideOnView: true, amount: 600000, months: 12, monthly: 50000, purpose: 'Rent', sentAt: '01/12/2026, 09:40', stage: 'manager' },
      rejectReason: 'This year’s loan budget has been fully allocated. You may reapply from 05/01/2027.',
      returnReason: 'Please tell us what the loan is for.',
    },
    {
      id: 'TR-0077', persona: 'halima', type: 'training', title: 'Training: CRM admin', sub: 'Sent to Bala Usman 03/12',
      status: 'waiting', created: '03/12/2026', waitingOn: 'Manager', to: '/requests/TR-0077', data: { decideOnView: true, course: 'crm', when: 'February 2027' },
      rejectReason: 'CRM admin training will be scheduled for March, after the year-end close.',
      returnReason: 'Please add the course dates.',
    },
    {
      id: 'EX-0202', persona: 'halima', type: 'expense', title: 'Hotel · Abuja client visit', sub: '₦45,000.00 · sent 02/12', status: 'waiting', created: '02/12/2026', waitingOn: 'Bala Usman', to: '/requests/EX-0202',
      data: { decideOnView: true, type: 'Hotel', amount: 45000, date: '01/12/2026', purpose: 'Client visit · FCT Water Board pitch', sentAt: '02/12/2026, 17:05', big: false, receipt: 'SS-0040911' },
      rejectReason: 'FCT Water Board paid for this hotel, so McGeorge cannot refund it as well.',
    },
    // Kunle's hotel claim waits on Ngozi Eze (Head of department · Approvals, ex-kunle): her decision lands here.
    {
      id: 'EX-0303', persona: 'kunle', type: 'expense', title: 'Hotel · Abuja client visit', sub: '₦120,000.00 · sent 03/12', status: 'waiting', created: '03/12/2026', waitingOn: 'Ngozi Eze', to: '/requests/EX-0303',
      data: { type: 'Hotel', amount: 120000, date: '02/12/2026', purpose: 'Client visit · FCT Water Board pitch', sentAt: '03/12/2026, 18:20', big: true, receipt: 'SS-0041287' },
      rejectReason: 'FCT Water Board paid for this hotel, so McGeorge cannot refund it as well.',
    },
    // Kunle's casual leave, as Ngozi sees it on her team pages (TEAM_LEAVE in hod.ts)
    { id: 'LV-1127', persona: 'kunle', type: 'leave', title: 'Casual leave · 1 day', sub: '11/12 · approved', status: 'approved', created: '27/11/2026', to: '/requests/LV-1127', data: { kind: 'casual', from: '11/12/2026', to: '11/12/2026', days: 1, cover: 'Chiamaka Okeke', phone: '+234 803 412 7781', sentAt: '27/11/2026, 11:15' } },
    { id: 'EX-0125', persona: 'halima', type: 'expense', title: 'Transport · Kaduna branch', sub: '₦12,500.00 · paid 25/11', status: 'approved', created: '20/11/2026', to: '/requests/EX-0125', data: { type: 'Transport and fuel', amount: 12500, date: '19/11/2026', purpose: 'Kaduna branch visit', paid: '25/11/2026' } },
    { id: 'EX-1014', persona: 'halima', type: 'expense', title: 'Lunch · team training', sub: '₦8,000.00 · 14/10', status: 'rejected', created: '14/10/2026', to: '/requests/EX-1014', data: { type: 'Meals with clients', amount: 8000, date: '14/10/2026', purpose: 'Team training' }, rejectReason: 'Lunch during in-house training is already provided, so it cannot be claimed.' },
    { id: 'LT-0145', persona: 'halima', type: 'letter', title: 'Employment letter', sub: 'Issued 20/11 · MCG/HR/2026/0145', status: 'done', created: '18/11/2026', to: '/requests/LT-0145' },
    { id: 'OT-0105', persona: 'halima', type: 'overtime', title: 'Overtime · 2 hours', sub: '05/11 · approved by Bala Usman', status: 'approved', created: '05/11/2026', to: '/requests/OT-0105' },
    { id: 'LV-1013', persona: 'halima', type: 'leave', title: 'Annual leave · 5 days', sub: '06/10 – 10/10 · approved', status: 'approved', created: '01/10/2026', to: '/requests/LV-1013' },
  ]
}

export const STATUS_LABEL: Record<ReqStatus, string> = {
  draft: 'Draft', waiting: 'Waiting', approved: 'Approved', rejected: 'Not approved', returned: 'Returned', done: 'Done', cancelled: 'Cancelled',
}
export const STATUS_TONE: Record<ReqStatus, string> = {
  draft: '', waiting: 'warning', approved: 'success', rejected: 'error', returned: 'warning', done: 'success', cancelled: '',
}

/** Who says no in the demo: approvers turn down Kunle's requests, so testers can see the "not approved" screens. */
export const outcomeFor = (p: PersonaId): ReqStatus => (p === 'kunle' ? 'rejected' : 'approved')

/** How long the faked approver takes, in milliseconds. */
export const DECIDE_AFTER = 20000
