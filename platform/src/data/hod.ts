// Head of department portal (Figma: "Role · Head of department" pages 1–4). Sample data only.
// Ngozi Eze (Head of Sales) carries Home, Team, Hiring and Memos; Bala Usman (Head of Operations, Halima's
// manager) carries Approvals and Performance, as the Figma frames do. Where a screen shows a figure, the screen wins.

export type HodId = 'ngozi' | 'bala'

/* ---------------- Approvals (D1 · 01 and the D2/D4/D6/D7 detail screens) ---------------- */

export type Block =
  | { t: 'leaveHead'; kind: string; dates: string; sub: string; now?: string; after?: string }
  | { t: 'moneyHead'; label: string; amount: string; sub: string }
  | { t: 'heading'; text: string }
  | { t: 'rows'; rows: [string, string][] }
  | { t: 'checks'; items: { ok: boolean; title: string; sub?: string }[] }
  | { t: 'alert'; tone: 'info' | 'warning'; title?: string; text: string }
  | { t: 'note'; title: string; text: string }
  | { t: 'receipt' }

export interface Dialog {
  title: string
  text: string
  label: string
  /** prefilled text for the demo, as in Figma */
  value?: string
  placeholder?: string
  required?: boolean
  button: string
}

export interface ApItem {
  id: string
  owner: HodId
  group: string
  who: string
  initials: string
  role: string
  /** list line under the name */
  line: string
  /** sent date in the list */
  date: string
  /** phone top bar title on the detail page */
  topTitle: string
  /** shown in Home › Waiting on you */
  home?: { req: string; reqSub: string; mobileTitle: string; mobileSub: string; waiting: string; waitingShort: string }
  /** routine leave can be approved together (D1 · 69) */
  bulk?: boolean
  bulkLabel?: string
  blocks: Block[]
  /** an optional minute on the page itself; Approve then acts straight away */
  minute?: { label: string; value: string }
  /** Approve opens a dialog first (leave, resignation) */
  approve?: Dialog
  reject?: Dialog
  approveLabel?: string
  /** Figma has only the not-approved path (car loan, 17/12) */
  noApprove?: boolean
  approvedToast: string
  rejectedToast: string
  /** where the person lands after deciding */
  after?: string
  /** employee request in the shared store that this decision updates */
  reqId?: string
}

/** Ngozi's minute on Aisha's maternity leave (D2 · 11, E3 · 19). */
export const AISHA_MINUTE = 'Congratulations, Aisha. Musa Bello will manage your Kano accounts while you are away.'
const BALA_LEAVE_CHECK = 'Halima and Aminat will be notified. HR receives a copy and the team calendar updates.'

export const APPROVALS: ApItem[] = [
  // ---- Bala Usman (Head of Operations) · D1 · 01
  {
    id: 'lv-fatima', owner: 'bala', group: 'Leave', who: 'Fatima Bako', initials: 'FB', role: 'Customer service officer · Kano',
    line: 'Annual · 14/12 – 18/12 · 5 days', date: '30/11', topTitle: 'Leave request', bulk: true, bulkLabel: 'Fatima Bako (5 days)',
    blocks: [
      { t: 'leaveHead', kind: 'Annual leave', dates: '14/12/2026 – 18/12/2026', sub: '5 working days · back Mon 21/12/2026', now: '11 days', after: '6 days' },
      { t: 'note', title: 'Her 2026 leave', text: '20 days earned · 9 taken · 11 left. Up to 5 unused days carry into 2027.' },
      { t: 'rows', rows: [['Covering', 'Musa Danjuma'], ['Phone while away', '+234 803 555 0144'], ['Requested', '30/11, 14:20']] },
    ],
    approve: { title: 'Approve Fatima’s leave', text: 'Fatima and Musa will be notified. HR receives a copy and the team calendar updates.', label: 'Minute', value: '', placeholder: 'e.g. Approved. Have a pleasant leave.', button: 'Approve leave' },
    reject: { title: 'Reject Fatima’s leave', text: 'Fatima will see your reason. Her balance stays at 11 days.', label: 'Reason', value: '', required: true, button: 'Reject leave' },
    approvedToast: 'Leave approved. Fatima Bako has been notified, and the days are on the team calendar.',
    rejectedToast: 'Leave rejected. Fatima Bako can see your reason.',
  },
  {
    id: 'lv-halima', owner: 'bala', group: 'Leave', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'Annual · 22/12 – 31/12 · 6 days', date: '03/12', topTitle: 'Leave request',
    blocks: [
      { t: 'leaveHead', kind: 'Annual leave', dates: '22/12/2026 – 31/12/2026', sub: '6 working days · back Mon 04/01/2027', now: '14 days', after: '8 days' },
      { t: 'alert', tone: 'warning', title: '3 of 7 in Customer service will be away', text: 'Musa Lawal and Joy Eke are also off 28/12 – 31/12. Aminat Yusuf is covering Halima and is at work all those days.' },
      { t: 'note', title: 'Her 2026 leave', text: '20 days earned · 6 taken · 14 left. Up to 5 unused days carry into 2027.' },
      { t: 'rows', rows: [['Covering', 'Aminat Yusuf'], ['Phone while away', '+234 803 555 0199'], ['Requested', '03/12, 10:05']] },
    ],
    approve: { title: 'Approve Halima’s leave', text: BALA_LEAVE_CHECK, label: 'Minute', value: 'Approved. Please hand over the front desk to Aminat on 21/12.', button: 'Approve leave' },
    reject: { title: 'Reject Halima’s leave', text: 'Halima will see your reason. Her balance stays at 14 days.', label: 'Reason', value: 'Year-end close needs the full team on 28–31/12. Could you take 04/01 – 13/01 instead?', required: true, button: 'Reject leave' },
    approvedToast: 'Leave approved. Halima Bello has been notified, and the days are on the team calendar.',
    rejectedToast: 'Leave rejected. Halima Bello can see your reason.',
  },
  {
    id: 'lv-musa', owner: 'bala', group: 'Leave', who: 'Musa Danjuma', initials: 'MD', role: 'Customer service officer · Kano',
    line: 'Casual · Fri 11/12 · 1 day', date: '04/12', topTitle: 'Leave request', bulk: true, bulkLabel: 'Musa Danjuma (1 day)',
    blocks: [
      { t: 'rows', rows: [['Leave', 'Casual leave · Fri 11/12/2026 · 1 day'], ['Balance', '3 casual days now · 2 after this'], ['Team that day', 'No one else in Customer service is off'], ['Reason', 'Family event in Zaria']] },
    ],
    minute: { label: 'Minute', value: '' },
    reject: { title: 'Reject Musa’s leave', text: 'Musa will see your reason. His balance stays at 3 casual days.', label: 'Reason', value: '', required: true, button: 'Reject leave' },
    approvedToast: 'Leave approved. Musa Danjuma has been notified.',
    rejectedToast: 'Leave rejected. Musa Danjuma can see your reason.',
  },
  {
    id: 'tc-halima', owner: 'bala', group: 'Time and overtime', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'Time correction · Tue 24/11 · 08:21 to 08:00', date: '25/11', topTitle: 'Time correction',
    blocks: [
      { t: 'rows', rows: [
        ['Day', 'Tue 24/11/2026 · shift 08:00 – 17:00, 15 minutes’ grace'],
        ['The app recorded', 'In 08:21 (late) · out 17:30 · from the app at the Kano branch'],
        ['Requested change', 'Clock-in at 08:00 instead of 08:21'],
        ['Her note', 'The gate reader was down. I signed the paper register at 07:58. Zainab was at the desk. Photo of the register attached.'],
      ] },
      { t: 'checks', items: [
        { ok: true, title: 'Photo of the paper register attached' },
        { ok: false, title: 'Late twice in November, counting this day', sub: 'A third late day alerts you.' },
      ] },
    ],
    minute: { label: 'Minute', value: 'Reader was down that morning, register confirms 07:58.' },
    reject: { title: 'Keep Halima’s time as 08:21', text: 'Halima will see your reason. The day stays late. Lateness is not deducted from her pay.', label: 'Reason', value: 'The reader was working that morning and the register shows 08:19.', required: true, button: 'Keep 08:21' },
    approvedToast: 'Time corrected. Halima’s 24/11 now counts as on time.',
    rejectedToast: 'Kept 08:21. Halima Bello can see your reason.',
  },
  {
    id: 'ot-halima', owner: 'bala', group: 'Time and overtime', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'Overtime · 2 h 10 min on Thu 03/12', date: '03/12', topTitle: 'Overtime',
    blocks: [
      { t: 'rows', rows: [
        ['Day', 'Thu 03/12/2026 · shift 08:00 – 17:00'],
        ['Clocked', 'In 07:52 · out 19:10 (app, at the Kano branch)'],
        ['Requested', '2 h 10 min at 1.5× · about ₦5,724.00'],
        ['Reason', 'Month-end customer calls backlog.'],
      ] },
      { t: 'checks', items: [
        { ok: true, title: 'Clock-out matches the hours requested' },
        { ok: true, title: 'First overtime this month · limit 40 hours' },
      ] },
    ],
    minute: { label: 'Minute', value: 'Thank you for clearing the month-end backlog.' },
    // Copy audit #16: formal policy wording
    reject: { title: 'Reject Halima’s overtime', text: 'Halima will see your reason. The 2 h 10 min stay on her timesheet but are not paid.', label: 'Reason', value: 'Overtime must be approved by your manager before the shift.', required: true, button: 'Reject overtime' },
    approvedToast: 'Overtime approved. It goes into the December pay run.',
    rejectedToast: 'Overtime rejected. Halima Bello can see your reason.',
  },
  {
    id: 'ln-halima', owner: 'bala', group: 'Loans', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'Staff loan · ₦600,000 · 12 months', date: '01/12', topTitle: 'Loan request', reqId: 'LN-0311',
    blocks: [
      { t: 'moneyHead', label: 'Staff loan · for rent', amount: '₦600,000.00', sub: '₦50,000.00 a month for 12 months, from January 2027. No interest.' },
      { t: 'heading', text: 'Checked against her pay' },
      { t: 'checks', items: [
        { ok: true, title: 'Repayment is 16% of her pay', sub: 'Limit 30%' },
        { ok: true, title: 'All deductions within one-third', sub: '₦70,000.00 of ₦103,333.33' },
        { ok: true, title: 'No other active loan', sub: 'Last loan fully repaid 30/06/2025' },
        { ok: false, title: 'Her ₦2,400,000.00 car loan is also awaiting your action', sub: 'Approving both would take deductions to ₦136,666.67, over the ₦103,333.33 limit' },
      ] },
      { t: 'alert', tone: 'info', text: 'After you, it goes to Funke Adeyemi (HR) and then Adebayo Okafor (MD).' },
    ],
    reject: { title: 'Reject Halima’s loan', text: 'Halima will see your reason. Nothing is taken from her pay.', label: 'Reason', value: 'Please see me first. A smaller loan of ₦300,000.00 may cover the rent; please resubmit for that amount.', required: true, button: 'Reject loan' },
    approvedToast: 'Loan approved. It goes to Funke Adeyemi (HR) next.',
    rejectedToast: 'Loan rejected. Halima Bello can see your reason.',
  },
  {
    id: 'car-halima', owner: 'bala', noApprove: true, group: 'Loans', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'Car loan · ₦2,400,000 · 36 months', date: '03/12', topTitle: 'Car loan request',
    blocks: [
      { t: 'moneyHead', label: 'Car loan · buying a car', amount: '₦2,400,000.00', sub: '₦66,666.67 a month for 36 months, from January 2027. No interest.' },
      { t: 'heading', text: 'Checked against her pay' },
      { t: 'checks', items: [
        { ok: true, title: 'Repayment is 22% of her pay', sub: 'Limit 30% (₦93,000.00)' },
        { ok: true, title: 'All deductions within one-third', sub: '₦86,666.67 of ₦103,333.33, with her ₦20,000.00 cooperative savings' },
        { ok: true, title: 'Guarantor accepted', sub: 'Zainab Ibrahim, customer service supervisor, accepted on 03/12' },
        { ok: false, title: 'Her ₦600,000.00 staff loan is also awaiting your action', sub: 'Approving both would take deductions to ₦136,666.67, over the ₦103,333.33 limit' },
      ] },
      { t: 'alert', tone: 'info', text: 'After you, it goes to Funke Adeyemi (HR) and then Adebayo Okafor (MD).' },
    ],
    reject: { title: 'Reject Halima’s car loan', text: 'Halima will see your reason. Her staff loan request is not affected.', label: 'Reason', value: 'Please choose the staff loan or the car loan. Together they go over the one-third limit.', required: true, button: 'Reject loan' },
    approvedToast: 'Car loan approved. It goes to Funke Adeyemi (HR) next.',
    rejectedToast: 'Car loan rejected. Halima Bello can see your reason.',
  },
  {
    id: 'tr-halima', owner: 'bala', group: 'Training', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Kano',
    line: 'CRM admin course · February 2027', date: '03/12', topTitle: 'Training request', reqId: 'TR-0077',
    blocks: [
      { t: 'rows', rows: [
        ['Course', 'CRM admin · online on McTechy'],
        ['When', 'February 2027 · 4 weeks, 2 hours a week'],
        ['Reason', 'So I can train the Lagos customer desk on the CRM after their move.'],
        ['After you', 'HR books her place and adds it to her record'],
      ] },
      { t: 'checks', items: [
        { ok: true, title: 'In the 2027 training plan for Operations' },
        { ok: true, title: 'Counts as Industrial Training Fund (ITF) evidence', sub: 'Attendance and the certificate are saved automatically.' },
      ] },
    ],
    minute: { label: 'Minute', value: 'Approved. Please proceed.' },
    // Copy audit #17: formal decision note
    reject: { title: 'Reject Halima’s training request', text: 'Halima will see your reason and may request another month.', label: 'Reason', value: 'CRM admin training will be scheduled for March, after the year-end close.', required: true, button: 'Reject request' },
    approvedToast: 'Training approved. HR will book Halima’s place.',
    rejectedToast: 'Training request rejected. Halima Bello can see your reason.',
  },
  {
    id: 'memo-087', owner: 'bala', group: 'Memos', who: 'Zainab Ibrahim', initials: 'ZI', role: 'Customer service supervisor · Operations',
    line: 'Memo · Temporary staff for December', date: 'Today', topTitle: 'Internal Memo', blocks: [],
    approvedToast: 'Memo approved and signed. It goes to Funke Adeyemi (HR) next.',
    rejectedToast: 'Memo rejected. Zainab Ibrahim can see your reason.',
  },

  // ---- Ngozi Eze (Head of Sales) · D1 · 03 Waiting on you
  // D2 · 10 – 12 (Figma 17/12): Ngozi approves Aisha's maternity leave; HR then records it (H4 lv-aisha).
  {
    id: 'ml-aisha', owner: 'ngozi', reqId: 'ML-0101', group: 'Leave', who: 'Aisha Lawal', initials: 'AL', role: 'Sales officer · Sales, Kano',
    line: 'Maternity · 04/01 – 23/04/2027 · 16 weeks', date: '01/12', topTitle: 'Maternity leave',
    blocks: [
      { t: 'rows', rows: [['Leave', 'Maternity leave · 04/01/2027 – 23/04/2027 · 16 weeks'], ['Back at work', 'Mon 26/04/2027'], ['Pay', 'Full pay for 16 weeks (McGeorge policy)'], ['Sent', '01/12/2026, 10:20'], ['Medical certificate', 'Attached · only HR can open it']] },
      { t: 'alert', tone: 'info', text: 'After you approve, Funke Adeyemi (HR) records it and notifies payroll.' },
    ],
    approve: { title: 'Approve Aisha’s maternity leave', text: 'Funke Adeyemi (HR) records it and notifies payroll. Aisha will be notified.', label: 'Minute (optional · Aisha sees this)', value: AISHA_MINUTE, button: 'Approve' },
    approvedToast: 'Maternity leave approved. Funke Adeyemi (HR) records it next.',
    rejectedToast: '',
  },
  {
    id: 'lv-chiamaka', owner: 'ngozi', group: 'Leave', who: 'Chiamaka Okeke', initials: 'CO', role: 'Sales officer · Lagos',
    line: 'Annual · 21/12 – 23/12 · 3 days', date: '02/12', topTitle: 'Leave request',
    home: { req: 'Leave · 3 days', reqSub: '21/12 – 23/12/2026', mobileTitle: 'Leave · Chiamaka Okeke', mobileSub: '3 days · 21/12 – 23/12', waiting: '2 days', waitingShort: '2 days' },
    blocks: [
      { t: 'leaveHead', kind: 'Annual leave', dates: '21/12/2026 – 23/12/2026', sub: '3 working days · back Thu 24/12/2026', now: '9 days', after: '6 days' },
      { t: 'alert', tone: 'warning', title: '9 of 61 Lagos staff would be off', text: 'McGeorge requires at least 50 in Lagos before Christmas. Bisi Alade is covering Chiamaka and is at work all those days.' },
      { t: 'note', title: 'Her 2026 leave', text: '20 days earned · 11 taken · 9 left. Up to 5 unused days carry into 2027.' },
      { t: 'rows', rows: [['Covering', 'Bisi Alade'], ['Phone while away', '+234 802 610 4482'], ['Requested', '02/12, 09:15']] },
    ],
    approve: { title: 'Approve Chiamaka’s leave', text: 'Chiamaka and Bisi will be notified. HR receives a copy and the team calendar updates.', label: 'Minute', value: '', placeholder: 'e.g. Approved. Please hand over your accounts to Bisi.', button: 'Approve leave' },
    reject: { title: 'Reject Chiamaka’s leave', text: 'Chiamaka will see your reason. Her balance stays at 9 days.', label: 'Reason', value: '', required: true, button: 'Reject leave' },
    approvedToast: 'Leave approved. Chiamaka Okeke has been notified, and the days are on the team calendar.',
    rejectedToast: 'Leave rejected. Chiamaka Okeke can see your reason.',
    after: '/hod',
  },
  {
    id: 'ex-kunle', owner: 'ngozi', reqId: 'EX-0303', group: 'Expenses', who: 'Kunle Adebisi', initials: 'KA', role: 'Sales officer, Lagos',
    line: 'Hotel · ₦120,000.00 · Abuja', date: '03/12', topTitle: 'Expense',
    home: { req: 'Expense · ₦120,000.00', reqSub: 'Hotel in Abuja · 2 nights', mobileTitle: 'Expense · Kunle Adebisi', mobileSub: '₦120,000.00 · hotel in Abuja', waiting: '1 day', waitingShort: '1 day' },
    blocks: [
      { t: 'receipt' },
      { t: 'checks', items: [
        { ok: true, title: 'Within policy', sub: 'Hotel limit ₦60,000.00 a night' },
        { ok: true, title: 'Not claimed before', sub: 'Receipt SS-0041287' },
        { ok: true, title: 'He was away on those days', sub: 'Recorded at a customer site, Abuja, 01–02/12' },
      ] },
    ],
    minute: { label: 'Minute', value: 'Approved. Receipts verified.' },
    reject: { title: 'Reject Kunle’s claim', text: 'Kunle will see your reason. Nothing is paid.', label: 'Reason', value: 'FCT Water Board paid for this hotel, so McGeorge cannot refund it as well.', required: true, button: 'Reject claim' },
    approvedToast: 'Expense approved. It goes to Finance next, as it is over ₦100,000.00.',
    rejectedToast: 'Expense rejected. Kunle Adebisi can see your reason.',
    after: '/hod',
  },
  {
    id: 'ot-yusuf', owner: 'ngozi', group: 'Time and overtime', who: 'Yusuf Garba', initials: 'YG', role: 'Sales officer · Kano',
    line: 'Overtime · 2 hours on Thu 03/12', date: '04/12', topTitle: 'Overtime',
    home: { req: 'Overtime · 2 hours', reqSub: 'Thursday 03/12', mobileTitle: 'Overtime · Yusuf Garba', mobileSub: '2 hours · Thursday 03/12', waiting: '5 hours', waitingShort: '5 h' },
    blocks: [
      { t: 'rows', rows: [
        ['Day', 'Thu 03/12/2026 · shift 08:00 – 17:00'],
        ['Clocked', 'In 07:58 · out 19:02 (app, at Kantin Kwari market)'],
        ['Requested', '2 hours at 1.5× · about ₦5,288.00'],
        ['Reason', 'Year-end stock count with Dangote distributors.'],
      ] },
      { t: 'checks', items: [
        { ok: true, title: 'Clock-out matches the hours requested' },
        { ok: true, title: 'Second overtime this month · 4 of 40 hours used' },
      ] },
    ],
    minute: { label: 'Minute', value: '' },
    reject: { title: 'Reject Yusuf’s overtime', text: 'Yusuf will see your reason. The 2 hours stay on his timesheet but are not paid.', label: 'Reason', value: '', required: true, button: 'Reject overtime' },
    approvedToast: 'Overtime approved. It goes into the December pay run.',
    rejectedToast: 'Overtime rejected. Yusuf Garba can see your reason.',
    after: '/hod',
  },
  {
    id: 'rs-tunde', owner: 'ngozi', group: 'Resignations', who: 'Tunde Bakare', initials: 'TB', role: 'Sales officer · Kano',
    line: 'Resignation · last day Thu 31/12', date: '01/12', topTitle: 'Resignation',
    home: { req: 'Resignation · Tunde Bakare', reqSub: 'Last working day 31/12/2026', mobileTitle: 'Resignation · Tunde Bakare', mobileSub: 'Last working day 31/12/2026', waiting: '3 days', waitingShort: '3 days' },
    blocks: [],
    minute: { label: 'Minute', value: 'Thank you, Tunde. Please let us plan the Kano handover this week.' },
    approveLabel: 'Accept resignation',
    approvedToast: 'Resignation accepted. Tunde’s clearance has started and HR is notified.',
    rejectedToast: '',
    after: '/hod',
  },
]

export const GROUP_ORDER = ['Leave', 'Time and overtime', 'Expenses', 'Loans', 'Training', 'Resignations', 'Improvement plans', 'Memos']

/** Approvals · Done (D1 · 13), Bala */
export const DONE_BALA = [
  { group: 'Leave', who: 'Joy Eke', initials: 'JE', line: 'Annual · 07/12 – 09/12 · Approved 28/11', date: '28/11', tone: 'success', status: 'Approved' },
  { group: 'Leave', who: 'Aminat Yusuf', initials: 'AY', line: 'Casual · Fri 27/11 · Approved 26/11', date: '26/11', tone: 'success', status: 'Approved' },
  { group: 'Time and overtime', who: 'Musa Lawal', initials: 'ML', line: 'Overtime · 3 h on 02/12 · Approved 03/12', date: '03/12', tone: 'success', status: 'Approved' },
  { group: 'Time and overtime', who: 'Joy Eke', initials: 'JE', line: 'Time correction · Mon 16/11 · Not approved 17/11', date: '17/11', tone: 'error', status: 'Not approved' },
  { group: 'Loans', who: 'Musa Lawal', initials: 'ML', line: 'Salary advance · ₦150,000 · Approved 20/11', date: '20/11', tone: 'success', status: 'Approved' },
]
export const DONE_NGOZI = [
  { group: 'Leave', who: 'Kunle Adebisi', initials: 'KA', line: 'Casual · Fri 11/12 · Approved 30/11', date: '30/11', tone: 'success', status: 'Approved' },
  { group: 'Leave', who: 'Bisi Alade', initials: 'BA', line: 'Annual · 14/12 – 18/12 · Approved 27/11', date: '27/11', tone: 'success', status: 'Approved' },
  { group: 'Expenses', who: 'Aisha Lawal', initials: 'AL', line: 'Transport · ₦8,500.00 · Approved 25/11', date: '25/11', tone: 'success', status: 'Approved' },
]

/* ---------------- Memo waiting on Bala (D1 · 22 – D1 · 33) ---------------- */
export const MEMO_087 = {
  ref: 'MCG/OPS/2026/087',
  title: 'Temporary staff for December',
  rows: [
    ['From', 'Zainab Ibrahim, Customer service supervisor · Operations'],
    ['To', 'Adebayo Okafor, Managing Director'],
    ['Through', 'Bala Usman (Head of Operations), then Funke Adeyemi (HR)'],
    ['Date', '03/12/2026'],
  ] as [string, string][],
  body: [
    'Calls to the Kano customer desk go up by about 40% in December, with salary week and the holidays. Three of our 7 officers are on leave between 21/12 and 31/12.',
    'I request one temporary customer service officer from 14/12/2026 to 15/01/2027, through our usual staffing agency. The agency quotes ₦195,000.00 for the period.',
    'Please approve by 10/12 so the agency can send someone for training on 14/12.',
  ],
  files: [
    { name: 'Agency quote – Crestline Staffing.pdf', meta: 'PDF · 112 KB' },
    { name: 'Call volumes – Kano desk, December 2025.xlsx', meta: 'XLSX · 24 KB' },
  ],
  signed: { by: 'Zainab Ibrahim', when: '03/12/2026, 11:20 · signature verified' },
  trail: [{ who: 'Zainab Ibrahim', role: 'Customer service supervisor', action: 'Created', when: '03/12/2026, 11:20', text: 'Agency quote and last December’s call volumes attached.' }],
  ask: 'Through you · ₦195,000.00 for one temporary officer',
}

export const FORWARD_TO = [
  { value: 'Kemi Adebayo', label: 'Kemi Adebayo', sub: 'Customer service supervisor · Lagos' },
  { value: 'Tayo Ogunleye', label: 'Tayo Ogunleye', sub: 'Operations supervisor · Lagos HQ' },
  { value: 'Funke Adeyemi', label: 'Funke Adeyemi', sub: 'HR manager' },
  { value: 'Chidi Nwosu', label: 'Chidi Nwosu', sub: 'Finance manager' },
]

/* ---------------- Acting officer (D1 · 47 – D1 · 51) ---------------- */
export const ACTING = {
  bala: [
    { value: 'Zainab Ibrahim', label: 'Zainab Ibrahim', sub: 'Customer service supervisor · in the office on these dates' },
    { value: 'Aminat Yusuf', label: 'Aminat Yusuf', sub: 'Customer service officer · in the office on these dates' },
    { value: 'Fatima Bako', label: 'Fatima Bako', sub: 'Customer service officer' },
    { value: 'Halima Bello', label: 'Halima Bello', sub: 'Customer service officer · on leave 22/12 – 31/12' },
  ],
  ngozi: [
    { value: 'Bisi Alade', label: 'Bisi Alade', sub: 'Sales supervisor · in the office on these dates' },
    { value: 'Kunle Adebisi', label: 'Kunle Adebisi', sub: 'Sales officer · in the office on these dates' },
    { value: 'Chiamaka Okeke', label: 'Chiamaka Okeke', sub: 'Sales officer · on leave 21/12 – 23/12' },
  ],
}
/** HR manager's acting officer (not designed for HR yet: the HOD form is reused, RESERVATIONS #122). */
export const ACTING_HR = [
  { value: 'Tolulope Ade', label: 'Tolulope Ade', sub: 'HR officer · in the office on these dates' },
  { value: 'Hauwa Sani', label: 'Hauwa Sani', sub: 'HR officer, Kano · started 01/12' },
]

export const ACTING_SCOPES = [
  { key: 'memos', label: 'Approve and sign memos', on: true },
  { key: 'leave', label: 'Approve leave requests', on: true },
  { key: 'ot', label: 'Approve overtime and expenses', on: true },
  { key: 'loans', label: 'Approve loans', on: false },
]

/* ---------------- Home (D1 · 03 / D1 · 09) ---------------- */
export const HOD_HOME = {
  ngozi: { meta: 'Friday 04/12/2026 · Sales · 93 staff in Lagos and Kano', off: ['4', '1 on leave · 3 sick'], late: ['2', 'Both in Kano'], roles: ['2', 'Sales officers, Kano'] },
  bala: { meta: 'Friday 04/12/2026 · Operations · 87 staff in Kano and Lagos', off: ['3', '2 on leave · 1 sick'], late: ['1', 'Kano customer desk'], roles: ['1', 'Store keeper, Kano'] },
}

/* ---------------- Team (D1 · 05 / D1 · 10) ---------------- */
export interface Member { id: string; name: string; initials: string; title: string; branch: 'Lagos HQ' | 'Kano'; joined: string; left: string; status: 'Active' | 'On probation' | 'On leave today' | 'Leaving 31/12' | 'Suspended'; to?: string }
export const TEAM: Member[] = [
  { id: 'bisi', name: 'Bisi Alade', initials: 'BA', title: 'Sales supervisor', branch: 'Lagos HQ', joined: '11/02/2019', left: '12 days', status: 'Active' },
  { id: 'chiamaka', name: 'Chiamaka Okeke', initials: 'CO', title: 'Sales officer', branch: 'Lagos HQ', joined: '07/07/2022', left: '9 days', status: 'Active' },
  { id: 'kunle', name: 'Kunle Adebisi', initials: 'KA', title: 'Sales officer', branch: 'Lagos HQ', joined: '15/03/2021', left: '11 days', status: 'Active' },
  { id: 'peace', name: 'Peace Uche', initials: 'PU', title: 'Sales officer', branch: 'Lagos HQ', joined: '18/06/2026', left: '8 days', status: 'On probation' },
  { id: 'aisha', name: 'Aisha Lawal', initials: 'AL', title: 'Sales officer', branch: 'Kano', joined: '04/05/2026', left: '13 days', status: 'Active' },
  { id: 'yusuf', name: 'Yusuf Garba', initials: 'YG', title: 'Sales officer', branch: 'Kano', joined: '21/09/2020', left: '15 days', status: 'On leave today' },
  { id: 'tunde', name: 'Tunde Bakare', initials: 'TB', title: 'Sales officer', branch: 'Kano', joined: '08/01/2022', left: '5 days', status: 'Leaving 31/12' },
]
export const STATUS_TONE: Record<string, string> = { Active: 'success', 'On probation': 'warning', 'On leave today': 'info', Suspended: 'error', 'Leaving 31/12': 'neutral', Leaving: 'neutral' }

/** D1 · 79 Team member: Kunle in full; others built from the same pattern. */
export const MEMBER_DETAIL: Record<string, { manager: string; grade: string; email: string; phone: string; leave: string; time: string; expenses: string; appraisal: string; plan?: boolean }> = {
  kunle: { manager: 'Bisi Alade, Sales supervisor', grade: 'Grade 5', email: 'kunle.adebisi@mcgeorgeconsulting.com', phone: '+234 803 412 7781', leave: '11 days of annual leave left · casual leave on 11/12 approved', time: 'On time 18 of 20 days · late twice', expenses: '1 awaiting your action · ₦120,000.00 hotel', appraisal: 'Self-review sent 30/11 · your review due 18/12', plan: true },
}

/* ---------------- Team leave (D1 · 06 / D1 · 82) ---------------- */
export const TEAM_LEAVE = [
  { who: 'Yusuf Garba', role: 'Sales officer · Kano', kind: 'Annual leave', dates: '03/12 – 09/12/2026', days: '5', daysLong: '5 days', branch: 'Kano', status: 'Currently on leave', tone: 'info', when: 'upcoming' },
  { who: 'Chiamaka Okeke', role: 'Sales officer · Lagos', kind: 'Annual leave', dates: '21/12 – 23/12/2026', days: '3', daysLong: '3 days', branch: 'Lagos', status: 'Awaiting your action', tone: 'warning', when: 'waiting', to: '/hod/approvals/lv-chiamaka' },
  { who: 'Bisi Alade', role: 'Sales supervisor · Lagos', kind: 'Annual leave', dates: '14/12 – 18/12/2026', days: '5', daysLong: '5 days', branch: 'Lagos', status: 'Approved', tone: 'success', when: 'upcoming' },
  { who: 'Kunle Adebisi', role: 'Sales officer · Lagos', kind: 'Casual leave', dates: '11/12/2026', days: '1', daysLong: '1 day', branch: 'Lagos', status: 'Approved', tone: 'success', when: 'upcoming' },
  { who: 'Aisha Lawal', role: 'Sales officer · Kano', kind: 'Maternity leave', dates: '04/01 – 23/04/2027', days: '16 weeks', daysLong: '16 weeks', branch: 'Kano', status: 'Approved', tone: 'success', when: 'upcoming' },
]
export const TEAM_LEAVE_TAKEN = [
  { who: 'Peace Uche', role: 'Sales officer · Lagos', kind: 'Annual leave', dates: '02/11 – 04/11/2026', days: '3', daysLong: '3 days', branch: 'Lagos', status: 'Taken', tone: '', when: 'taken' },
  { who: 'Tunde Bakare', role: 'Sales officer · Kano', kind: 'Annual leave', dates: '13/07 – 31/07/2026', days: '15', daysLong: '15 days', branch: 'Kano', status: 'Taken', tone: '', when: 'taken' },
]
export const LEAVE_CALENDAR = [
  { when: 'Thu 03/12 – Wed 09/12', what: 'Yusuf Garba · annual leave · Kano', status: 'Currently on leave', tone: 'info' },
  { when: 'Fri 11/12', what: 'Kunle Adebisi · casual leave · Lagos', status: 'Approved', tone: 'success' },
  { when: 'Mon 14/12 – Fri 18/12', what: 'Bisi Alade · annual leave · Lagos', status: 'Approved', tone: 'success' },
  { when: 'Mon 21/12 – Wed 23/12', what: 'Chiamaka Okeke · annual leave · Lagos', status: 'Awaiting your action', tone: 'warning', to: '/hod/approvals/lv-chiamaka' },
  { when: 'Fri 25/12', what: 'Christmas Day · public holiday', status: 'Holiday', tone: 'neutral' },
  { when: 'Mon 28/12', what: 'Boxing Day · public holiday', status: 'Holiday', tone: 'neutral' },
  { when: 'Fri 01/01/2027', what: 'New Year’s Day · public holiday', status: 'Holiday', tone: 'neutral' },
  { when: 'Mon 04/01/2027', what: 'Aisha Lawal starts 16 weeks of maternity leave · Kano', status: 'Approved', tone: 'success' },
]

/* ---------------- Attendance (D1 · 07) ---------------- */
export const ATTENDANCE = [
  { who: 'Musa Bello', initials: 'MB', branch: 'Kano', time: '08:41', what: '26 min late · 3rd time this month', status: 'Late', tone: 'warning', kind: 'late' },
  { who: 'Ruth Danladi', initials: 'RD', branch: 'Kano', time: '08:22', what: 'Late by 7 minutes after grace', status: 'Late', tone: 'warning', kind: 'late' },
  { who: 'Femi Ojo', initials: 'FO', branch: 'Lagos HQ', time: '—', what: 'No clock-in, no leave booked', status: 'Not in yet', tone: 'error', kind: 'missing' },
  { who: 'Sade Ogun', initials: 'SO', branch: 'Lagos HQ', time: '—', what: 'No clock-in, no leave booked', status: 'Not in yet', tone: 'error', kind: 'missing' },
  { who: 'Emeka Nnaji', initials: 'EN', branch: 'Lagos HQ', time: '09:05', what: 'Recorded by you · phone had no data', status: 'Recorded by manager', tone: 'info', kind: 'manual' },
]
export const OVERTIME_CLAIMS = [
  { who: 'Yusuf Garba', initials: 'YG', branch: 'Kano', time: '19:02', what: '2 hours on Thu 03/12 · awaiting your action', status: 'Awaiting your action', tone: 'warning', kind: 'ot', to: '/hod/approvals/ot-yusuf' },
]

/* ---------------- Hiring (D1 · 08, D3) ---------------- */
export const POSITIONS = [
  { value: 'so5', label: 'Sales officer · Grade 4', sub: '2 vacant places in Kano', branch: 'Kano', approved: 14, filled: 12, vacant: 2, budget: '₦3,360,000.00', left: '₦6,900,000.00', pay: '₦200,000.00 – ₦280,000.00 a month', grade: 'Grade 4', role: 'Sales officers' },
  { value: 'se6', label: 'Sales executive · Grade 6', sub: '1 vacant place at Lagos HQ', branch: 'Lagos HQ', approved: 8, filled: 7, vacant: 1, budget: '₦3,240,000.00', left: '₦6,900,000.00', pay: '₦220,000.00 – ₦270,000.00 a month', grade: 'Grade 6', role: 'Sales executives' },
  { value: 'sso7', label: 'Senior sales officer · Grade 7', sub: 'No vacant place · contact HR to add one', branch: 'Lagos HQ', approved: 4, filled: 4, vacant: 0, budget: '₦3,600,000.00', left: '₦1,350,000.00', pay: '₦260,000.00 – ₦300,000.00 a month', grade: 'Grade 7', role: 'Senior sales officers', over: '₦2,250,000.00' },
  { value: 'ss8', label: 'Sales supervisor · Grade 6', sub: 'No vacant place · contact HR to add one', branch: 'Lagos HQ', approved: 3, filled: 3, vacant: 0, budget: '₦5,400,000.00', left: '₦1,350,000.00', pay: '₦380,000.00 – ₦450,000.00 a month', grade: 'Grade 6', role: 'Sales supervisors', over: '₦4,050,000.00' },
]
export const REASONS = [
  { value: 'tunde', label: 'Replacing Tunde Bakare (leaving)', sub: 'Leaves 31/12/2026 · his place opens then' },
  { value: 'left', label: 'Replacing someone who has left', sub: 'Choose from leavers in the last 6 months' },
  { value: 'new', label: 'New role in the approved plan', sub: 'Uses a vacant place in the 2026 plan' },
  { value: 'newacc', label: 'New role · more Lagos accounts', sub: 'Needs a new place in the plan' },
  { value: 'cover', label: 'Cover for long leave', sub: 'Fixed term, up to 6 months' },
]
export const REQUISITIONS = [
  { role: 'Sales officer', where: 'Kano · Grade 4', places: '2', req: 'Approved 14/08/2026', job: 'Posted · 38 applicants', stage: 'Interviews 09/12', tone: 'info', mobileSub: 'Kano · Grade 4 · approved 14/08/2026 · posted, 38 applicants', titleM: 'Sales officer · 2 places', to: '/hod/scorecard' },
  { role: 'Sales supervisor', where: 'Lagos HQ · Grade 6', places: '1', req: 'With the MD since 02/12/2026', job: 'Not posted yet', stage: 'Waiting for approval', tone: 'warning', mobileSub: 'Lagos HQ · Grade 6 · with the MD since 02/12/2026 · not posted yet', titleM: 'Sales supervisor · 1 place' },
  { role: 'Sales officer', where: 'Lagos HQ · Grade 4', places: '1', req: 'Approved 03/03/2026', job: 'Closed', stage: 'Filled · Peace Uche', tone: 'success', mobileSub: 'Lagos HQ · Grade 4 · approved 03/03/2026 · closed, filled by Peace Uche', titleM: 'Sales officer · 1 place' },
]

/* ---------------- Performance (D5 · 17), Bala ---------------- */
export const APPRAISALS = [
  { id: 'halima', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer', self: 'Sent 04/12', yours: 'Not started', due: '18/12', status: 'Your review', tone: 'warning', to: '/hod/performance/halima' },
  { id: 'fatima', who: 'Fatima Bako', initials: 'FB', role: 'Customer service officer', self: 'Not sent yet', yours: '—', due: '18/12', status: 'Waiting for Fatima', tone: '', mobileStatus: 'Waiting' },
  { id: 'musa', who: 'Musa Danjuma', initials: 'MD', role: 'Customer service officer', self: 'Sent 28/11', yours: 'Sent 02/12', due: 'Done', status: 'With HR', tone: 'info' },
  { id: 'zainab', who: 'Zainab Ibrahim', initials: 'ZI', role: 'Customer service supervisor', self: 'Sent 27/11', yours: 'Sent 01/12', due: 'Done', status: 'With HR', tone: 'info' },
]
/** D5 · 21 Ngozi's own Performance page (added to Figma 09/12) */
export const NGOZI_APPRAISALS = [
  { id: 'chiamaka', who: 'Chiamaka Okeke', initials: 'CO', role: 'Sales officer · Lagos HQ', self: 'Sent 01/12', yours: 'Not started', due: '18/12', status: 'Your review', tone: 'warning', mobileSub: 'Sales officer · self-review sent 01/12 · due 18/12' },
  { id: 'kunle', who: 'Kunle Adebisi', initials: 'KA', role: 'Sales officer · Lagos HQ', self: 'Sent 30/11', yours: 'Not started', due: '18/12', status: 'Your review', tone: 'warning', mobileSub: 'Sales officer · self-review sent 30/11 · due 18/12' },
  { id: 'aisha', who: 'Aisha Lawal', initials: 'AL', role: 'Sales officer · Kano', self: 'Sent 02/12', yours: 'Not started', due: '18/12', status: 'Your review', tone: 'warning', mobileSub: 'Sales officer · self-review sent 02/12 · due 18/12' },
  { id: 'yusuf', who: 'Yusuf Garba', initials: 'YG', role: 'Sales officer · Kano', self: 'Not sent yet', yours: '—', due: '18/12', status: 'Waiting for Yusuf', mobileStatus: 'Waiting', tone: '', mobileSub: 'Sales officer · on leave until 09/12 · self-review not sent yet' },
  { id: 'bisi', who: 'Bisi Alade', initials: 'BA', role: 'Sales supervisor · Lagos HQ', self: 'Sent 27/11', yours: 'Sent 03/12', due: 'Done', status: 'With HR', tone: 'info', mobileSub: 'Sales supervisor · self-review sent 27/11 · you: sent 03/12' },
  { id: 'peace', who: 'Peace Uche', initials: 'PU', role: 'Sales officer · Lagos HQ', self: '—', yours: '—', due: '—', status: 'Probation instead', mobileStatus: 'Probation', tone: 'neutral', mobileSub: 'Sales officer · on probation · reviewed through her probation review', to: '/hod/probation' },
]
/** Transfer form for Ngozi's team (no Figma of its own; follows Bala's D5 · 02). */
export const TRANSFER_STAFF_SALES = [
  { value: 'chiamaka', label: 'Chiamaka Okeke', sub: 'MCG-0211 · Sales officer · Lagos HQ' },
  { value: 'kunle', label: 'Kunle Adebisi', sub: 'MCG-0149 · Sales officer · Lagos HQ' },
  { value: 'aisha', label: 'Aisha Lawal', sub: 'MCG-0231 · Sales officer · Kano' },
  { value: 'yusuf', label: 'Yusuf Garba', sub: 'MCG-0119 · Sales officer · Kano' },
]
export const MOVE_TO_SALES = [
  { value: 'saleskano', label: 'Sales · Kano', sub: '2 vacant places at Grade 4' },
  { value: 'saleslag', label: 'Sales · Lagos HQ', sub: 'No vacant place at Grade 4', disabled: true },
  { value: 'opslag', label: 'Operations · Lagos HQ', sub: '2 vacant places at Grade 5 · 30 of 32 filled' },
]
export const NEW_MANAGER_SALES = [
  { value: 'Bisi Alade', label: 'Bisi Alade', sub: 'Sales supervisor · Lagos HQ' },
  { value: 'Kemi Adebayo', label: 'Kemi Adebayo', sub: 'Customer service supervisor · Lagos HQ' },
  { value: 'Ngozi Eze', label: 'Ngozi Eze (you)', sub: 'Head of Sales · stays their manager' },
]

export const HALIMA_GOALS = [
  { goal: 'First-call resolution', result: '88% from June (target 85%)', self: 4 },
  { goal: 'Fewer escalations', result: '7 a month on average (target under 10)', self: 4 },
  { goal: 'Train two new staff', result: 'Fatima Bako and Aminat Yusuf', self: 5 },
]
export const RATING_WORDS = ['', 'Unsatisfactory', 'Below expectations', 'Meets expectations', 'Exceeds expectations', 'Outstanding']

export const TRANSFER_STAFF = [
  { value: 'fatima', label: 'Fatima Bako', sub: 'MCG-0203 · Customer service officer · Kano' },
  { value: 'halima', label: 'Halima Bello', sub: 'MCG-0187 · Customer service officer · Kano' },
  { value: 'musa', label: 'Musa Danjuma', sub: 'Customer service officer · Kano' },
  { value: 'aminat', label: 'Aminat Yusuf', sub: 'Customer service officer · Kano' },
]
export const MOVE_TO = [
  { value: 'opslag', label: 'Operations · Lagos HQ', sub: '2 vacant places at Grade 5 · 30 of 32 filled' },
  { value: 'opskano', label: 'Operations · Kano', sub: 'Where she works now', disabled: true },
  { value: 'saleslag', label: 'Sales · Lagos HQ', sub: 'No vacant place at Grade 4', disabled: true },
  { value: 'saleskano', label: 'Sales · Kano', sub: 'No vacant place at Grade 4', disabled: true },
]
export const NEW_MANAGER = [
  { value: 'Kemi Adebayo', label: 'Kemi Adebayo', sub: 'Customer service supervisor · Lagos HQ' },
  { value: 'Tayo Ogunleye', label: 'Tayo Ogunleye', sub: 'Operations supervisor · Lagos HQ' },
  { value: 'Bala Usman', label: 'Bala Usman (you)', sub: 'Head of Operations · stays her manager' },
]

/* ---------------- Memos (D1 · 04 / D1 · 11), Ngozi ---------------- */
export const HOD_MEMOS = [
  { id: 'appraisal-outcomes', title: 'Appraisal outcomes 2026: Sales', meta: 'MCG/HR/2026/0170 · for your information', from: 'Funke Adeyemi', role: 'HR manager', initials: 'FA', date: '02/12/2026', status: 'Read and confirm', tone: 'warning', act: true, kind: 'hr' },
  { id: 'overtime-policy', title: 'Overtime policy 2026', meta: 'MCG/HR/2026/0158', from: 'Funke Adeyemi', role: 'HR manager', initials: 'FA', date: '19/11/2026', status: 'Confirmed', tone: 'success', kind: 'hr' },
  { id: 'christmas-closure', title: 'Christmas closure: 24/12/2026 to 01/01/2027', meta: 'MCG/ADM/2026/044 · circular', from: 'Adebayo Okafor', role: 'Managing Director', initials: 'AO', date: '25/11/2026', status: 'Confirmed', tone: 'success', kind: 'md' },
  { id: 'req-kano', title: 'Requisition: 2 sales officers, Kano', meta: 'MCG/SAL/2026/022 · you sent this', from: 'Adebayo Okafor', role: 'Managing Director', initials: 'AO', date: '14/08/2026', status: 'Approved', tone: 'success', kind: 'yours' },
]
export const OLD_HOD_MEMOS: Record<string, { body: string }> = {
  'overtime-policy': { body: 'From 01/12/2026, overtime must be approved by the line manager before the shift. Approved overtime is paid at 1.5× the hourly rate, up to 40 hours a month, with the next pay run. Heads of department see overtime claims under Approvals.' },
  'christmas-closure': { body: 'The office closes from Thursday 24/12/2026 and reopens on Monday 04/01/2027. 25/12, 28/12 and 01/01 are public holidays; the other days come from annual leave. Customer desks in Lagos and Kano keep a skeleton team; heads of department agree the rota by 11/12.' },
  'req-kano': { body: 'Request for two sales officers (Grade 4) for the Kano branch, to cover growth in Kantin Kwari and Sabon Gari markets. Approved by Funke Adeyemi (HR) on 12/08/2026 and Adebayo Okafor (MD) on 14/08/2026. Budget: up to ₦3,360,000.00 a year for each role.' },
}

/* ---------------- Notifications (D1 · 55) ---------------- */
export const HOD_NOTES = {
  bala: [
    { id: 'hb1', icon: 'Stamp', title: 'Leave request awaiting your action', sub: 'Fatima Bako · Annual · 14/12 – 18/12 · 5 days', time: '2 min ago', unread: true, to: '/hod/approvals/lv-fatima', ap: 'lv-fatima' },
    { id: 'hb2', icon: 'ChatText', title: 'Zainab Ibrahim sent you a memo', sub: '“Temporary staff for December” · ₦195,000.00', time: '1 h ago', unread: true, to: '/hod/approvals/memo-087', ap: 'memo-087' },
    { id: 'hb3', icon: 'PaperPlaneTilt', title: 'Overtime awaiting your action', sub: 'Halima Bello · 2 h 10 min on 03/12 · month-end calls', time: '3 h ago', unread: true, to: '/hod/approvals/ot-halima', ap: 'ot-halima' },
    { id: 'hb4', icon: 'Receipt', title: 'November payslip is ready', sub: 'Switch to My Space to see it', time: '25/11/2026', to: '@myspace' },
    { id: 'hb5', icon: 'Warning', title: 'Fatima Bako was late 3 times this month', sub: 'Attendance · Kano customer desk', time: '24/11/2026', to: '/hod/attendance' },
  ],
  ngozi: [
    { id: 'hn0', icon: 'Stamp', title: 'Tunde Bakare has resigned', sub: 'Last working day 31/12/2026 · accept it', time: '01/12/2026', unread: true, to: '/hod/approvals/rs-tunde', ap: 'rs-tunde' },
    { id: 'hn1', icon: 'Stamp', title: 'Expense claim awaiting your action', sub: 'Kunle Adebisi · ₦120,000.00 hotel in Abuja', time: '1 day ago', unread: true, to: '/hod/approvals/ex-kunle', ap: 'ex-kunle' },
    { id: 'hn2', icon: 'Star', title: 'Peace Uche’s probation ends 18/12', sub: 'Send your probation review to HR', time: '03/12/2026', unread: true, to: '/hod/probation' },
    { id: 'hn3', icon: 'FileText', title: 'HR memo: Appraisal outcomes 2026: Sales', sub: 'Please confirm by 11/12/2026', time: '02/12/2026', to: '/hod/memos/appraisal-outcomes' },
    { id: 'hn4', icon: 'Receipt', title: 'November payslip is ready', sub: 'Switch to My Space to see it', time: '25/11/2026', to: '@myspace' },
  ],
}

/** D7 · 03 clearance for Tunde */
export const CLEARANCE = [
  { title: 'Laptop and charger', sub: 'IT · returned 03/12', done: true },
  { title: 'Staff loan', sub: 'Payroll · ₦60,000.00 moves to his settlement', done: true },
  { title: 'Cooperative', sub: 'Secretary · ₦145,000.00 paid by the society', done: true },
  { title: 'Customer list handover', sub: 'Sales · you sign this off', done: false, yours: true },
  { title: 'ID card and office key', sub: 'Admin · on his last day', done: false },
  { title: 'Exit interview', sub: 'HR · booked for 29/12', done: false },
]

/** D5 · 18 Kunle's improvement plan */
export const KUNLE_PLAN = [
  { title: 'Be at his desk by 08:15', sub: 'Every working day · on time 19 of 20 days in January', status: 'On target', tone: 'success' },
  { title: 'Log every customer call in the CRM', sub: 'Checked weekly · 70% logged so far', status: 'Behind', tone: 'warning' },
  { title: 'Reach 90% of his sales target', sub: 'Each month · 92% in January', status: 'On target', tone: 'success' },
]

/** R2 · 01 scorecard criteria */
export const SCORE_CRITERIA = [
  { key: 'comm', title: 'Communication', sub: 'Explains clearly, listens, adapts to the customer' },
  { key: 'field', title: 'Field sales experience', sub: 'Has sold door to door or to shops and can show results' },
  { key: 'kano', title: 'Knows Kano markets', sub: 'Knows the main markets, traders and routes' },
  { key: 'hausa', title: 'Hausa fluency', sub: 'Can sell and negotiate in Hausa' },
]
export const PROBATION_CRITERIA = [
  { key: 'job', title: 'Does the job well', sub: 'Meets sales targets for a new officer' },
  { key: 'rel', title: 'Reliable', sub: 'On time, follows up with customers' },
  { key: 'team', title: 'Works well with others', sub: 'Team and customers' },
]
