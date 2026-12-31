// HR manager portal (Figma: "Role · HR manager" pages 1–7). Sample data only. Funke Adeyemi, HR manager, Lagos HQ.
// Home and Approvals are a snapshot of Monday 07/12/2026. Where a screen shows a figure, the screen wins.

/* ---------------- Approvals (H8 · 04 and the H2/H4/H10/H12/H13/H15/H1/H16 detail screens) ---------------- */

export type HrBlock =
  | { t: 'head'; label: string; value: string; sub: string }
  | { t: 'section'; title: string; rows: [string, string][] }
  | { t: 'checks'; title: string; items: { ok: boolean; title: string; sub?: string }[] }
  | { t: 'alert'; text: string }

export interface HrDialog {
  title: string
  text: string
  label: string
  /** typed in the Figma frame, so the demo matches word for word */
  value?: string
  required?: boolean
  button: string
}

export interface HrResult {
  title: string
  text: string
  rows: [string, string][]
  /** extra button under "Back to approvals" */
  more?: { label: string; to?: string; toast?: string; doc?: 'probation-letter' }
}

export type HrGroup = 'Leave' | 'Loans' | 'Staff changes' | 'Probation' | 'Hiring' | 'Transfers' | 'Training' | 'Memos' | 'Letters' | 'Questions and concerns' | 'Accounts'
export const HR_GROUPS: HrGroup[] = ['Leave', 'Loans', 'Staff changes', 'Probation', 'Hiring', 'Transfers', 'Training', 'Memos', 'Letters', 'Questions and concerns', 'Accounts']

export interface HrItem {
  id: string
  group: HrGroup
  who: string
  initials: string
  /** under the name on the detail page */
  role: string
  line: string
  date: string
  /** phone top bar and computer page title */
  topTitle: string
  status: string
  blocks: HrBlock[]
  approveLabel: string
  /** Figma has only the not-approved path (car loan, 15/12) */
  noApprove?: boolean
  approve: HrDialog
  /** a named concern: a message that keeps it open; approve closes it */
  reply?: HrDialog
  rejectLabel?: string
  reject?: HrDialog
  /** what the reject/send-back/return is called in the result and in the Done list */
  rejectWord?: 'rejected' | 'returned'
  approved: HrResult
  rejected?: HrResult
  approvedToast: string
  rejectedToast?: string
  /** after HR approves, the MD gives the second approval */
  toMd?: boolean
  /** recorded leave can be recorded together (H8 · 09) */
  bulk?: string
  /** employee request in the shared store that this decision updates */
  reqId?: string
  /** opens another page instead of the approval detail (letters, account requests) */
  opens?: string
  /** time on the result screen (brief §6) */
  at: string
  /** Done tab line once decided */
  done: { approved: string; rejected?: string; md?: { approved: string; rejected: string } }
}

const HALIMA_ROLE = 'Customer service officer · Operations, Kano'
const BACK_RECORD = 'Halima, Bala and payroll are notified. Her balance and the team calendar update now.'

export const HR_APPROVALS: HrItem[] = [
  {
    id: 'lv-halima', group: 'Leave', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE,
    line: 'Annual · 22/12 – 31/12 · record it', date: '04/12', topTitle: 'Leave to record', status: 'To record', bulk: 'Halima Bello (annual, 22/12 – 31/12)',
    blocks: [
      { t: 'head', label: 'Annual leave', value: '22/12/2026 – 31/12/2026', sub: '6 working days · back Mon 04/01/2027' },
      { t: 'section', title: 'Approved by her manager', rows: [['Approved by', 'Bala Usman, Head of Operations · 04/12/2026'], ['His minute', 'Approved. Please hand over the front desk to Aminat on 21/12.']] },
      { t: 'checks', title: 'Checked against her record', items: [
        { ok: true, title: 'Balance 14 → 8 days', sub: '20 days earned in 2026 · 6 taken before this' },
        { ok: true, title: '25/12 and 28/12 are public holidays', sub: 'They are not counted in the 6 days' },
        { ok: false, title: '3 of 7 in Customer service are away 28/12 – 31/12', sub: 'Bala saw this when he approved' },
      ] },
      { t: 'section', title: 'When you record it', rows: [['Her balance', 'Drops to 8 days'], ['Team calendar', 'Shows 22/12 – 31/12 for Halima'], ['Leave allowance', '₦186,000.00 with her December pay (10% of her annual basic)'], ['Covering', 'Aminat Yusuf'], ['Her phone while away', '+234 803 555 0199']] },
    ],
    approveLabel: 'Record leave',
    approve: { title: 'Record Halima’s leave', text: BACK_RECORD, label: 'Minute', value: 'Recorded. Allowance goes with December pay.', button: 'Record leave' },
    approved: { title: 'Halima’s leave is recorded', text: 'Her balance is now 8 days and the team calendar shows 22/12 – 31/12. Halima, Bala and payroll have been notified.',
      rows: [['Leave', 'Annual · 22/12/2026 – 31/12/2026 · 6 working days'], ['Approved by', 'Bala Usman (Head of Operations) · 04/12/2026'], ['Recorded by', 'Funke Adeyemi (HR) · 07/12/2026, 09:20'], ['Leave allowance', '₦186,000.00 with her December pay']],
      more: { label: 'View the team calendar', to: '/hr/leave' } },
    approvedToast: 'Halima’s leave is recorded. Halima, Bala and payroll have been notified.',
    at: '07/12/2026, 09:20', done: { approved: 'Annual · 22/12 – 31/12 · recorded' },
  },
  {
    id: 'lv-aisha', reqId: 'ML-0101', group: 'Leave', who: 'Aisha Lawal', initials: 'AL', role: 'Sales officer · Sales, Kano',
    line: 'Maternity · 16 weeks from 04/01/2027', date: '03/12', topTitle: 'Leave to record', status: 'To record', bulk: 'Aisha Lawal (maternity, from 04/01/2027)',
    blocks: [
      { t: 'head', label: 'Maternity leave', value: '04/01/2027 – 23/04/2027', sub: '16 weeks on full pay · back Mon 26/04/2027' },
      { t: 'section', title: 'Approved by her manager', rows: [['Approved by', 'Ngozi Eze, Head of Sales · 03/12/2026']] },
      { t: 'checks', title: 'Checked against her record and policy', items: [
        { ok: true, title: 'More than 6 months’ service', sub: 'Joined 04/05/2026 · 8 months by 04/01/2027' },
        { ok: true, title: 'Medical certificate attached', sub: 'Expected date of delivery 18/01/2027' },
        { ok: true, title: '16 weeks on full pay', sub: 'McGeorge policy · the Labour Act minimum is 12 weeks' },
      ] },
      { t: 'section', title: 'When you record it', rows: [['Pay', 'Full pay for 16 weeks · payroll is notified'], ['Annual leave', 'Not used · her days stay as they are'], ['Team calendar', 'Shows 04/01 – 23/04/2027 for Aisha']] },
    ],
    approveLabel: 'Record and notify payroll',
    approve: { title: 'Record Aisha’s maternity leave', text: 'Aisha, Ngozi and payroll are notified. Payroll keeps her on full pay for 16 weeks.', label: 'Minute', value: 'Recorded. Payroll: full pay to 23/04/2027.', button: 'Record and notify payroll' },
    approved: { title: 'Aisha’s maternity leave is recorded', text: 'Payroll keeps her on full pay from 04/01/2027 to 23/04/2027. Aisha and Ngozi have been notified.',
      rows: [['Leave', 'Maternity · 04/01/2027 – 23/04/2027 · 16 weeks'], ['Approved by', 'Ngozi Eze (Head of Sales) · 03/12/2026'], ['Recorded by', 'Funke Adeyemi (HR) · 07/12/2026, 09:25'], ['Back at work', 'Mon 26/04/2027']],
      more: { label: 'View the team calendar', to: '/hr/leave' } },
    approvedToast: 'Aisha’s maternity leave is recorded. Payroll has been notified.',
    at: '07/12/2026, 09:25', done: { approved: 'Maternity from 04/01/2027 · recorded' },
  },
  // H4 · 16 – 20 (Figma 17/12): Tolulope reports to Funke, so her leave comes to Funke, not to the MD.
  {
    id: 'lv-tolulope', group: 'Leave', who: 'Tolulope Ade', initials: 'TA', role: 'HR officer (recruitment) · Lagos HQ',
    line: 'Annual · 04/01 – 08/01/2027 · 5 days', date: '09/12', topTitle: 'Tolulope Ade’s annual leave', status: 'Awaiting your action',
    blocks: [
      { t: 'alert', text: 'Tolulope Ade · HR officer (recruitment) · Lagos HQ. She reports to you, so her leave comes to you, not to the MD.' },
      { t: 'head', label: 'Annual leave', value: '04/01 – 08/01/2027', sub: '5 working days · back at work Mon 11/01/2027' },
      { t: 'section', title: 'Her request', rows: [['Sent', '09/12/2026, 18:05'], ['2027 balance', '20 → 15 days'], ['Covering', 'Hauwa Sani (HR officer)'], ['That week', 'Khadija Umar starts on 04/01/2027. Tolulope runs her onboarding.']] },
      { t: 'alert', text: 'Hauwa Sani (HR officer) records it once you approve.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Approve Tolulope’s leave', text: 'Tolulope and Hauwa Sani are notified. Hauwa records it and Tolulope’s 2027 balance drops to 15 days.', label: 'Minute (optional)', value: '', button: 'Approve' },
    reject: { title: 'Reject Tolulope’s leave', text: 'Her 2027 balance stays at 20 days. She may request other dates.', label: 'Reason (Tolulope sees this)', required: true, value: 'Khadija Umar starts on 04/01 and you are running her onboarding. Please select dates after 15/01/2027.', button: 'Reject' },
    approved: { title: 'Tolulope’s leave is approved', text: 'Tolulope has been notified. Hauwa Sani (HR officer) records it next.',
      rows: [['Leave', 'Annual leave · 04/01 – 08/01/2027 · 5 working days'], ['Approved by', 'Funke Adeyemi (HR manager) · 10/12/2026, 08:30'], ['Records it', 'Hauwa Sani (HR officer)'], ['2027 balance', '15 days once recorded']] },
    rejected: { title: 'Tolulope’s leave is not approved', text: 'Tolulope has been notified and sees your reason. Her 2027 balance stays at 20 days.',
      rows: [['Your reason', 'Khadija Umar starts on 04/01 and you are running her onboarding. Please select dates after 15/01/2027.'], ['Decided by', 'Funke Adeyemi (HR manager) · 10/12/2026, 08:30'], ['2027 balance', '20 days']] },
    approvedToast: 'Tolulope’s leave is approved. Hauwa Sani records it next.',
    rejectedToast: 'Tolulope’s leave is not approved. She can see your reason.',
    at: '10/12/2026, 08:30', done: { approved: 'Annual · 04/01 – 08/01/2027 · approved', rejected: 'Annual · 04/01 – 08/01/2027 · not approved' },
  },
  {
    id: 'ln-halima', group: 'Loans', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE, reqId: 'LN-0311', toMd: true,
    line: 'Staff loan · ₦600,000 · 12 months', date: '04/12', topTitle: 'Loan request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Staff loan · for rent', value: '₦600,000', sub: '₦50,000 a month for 12 months, from January 2027. No interest.' },
      { t: 'section', title: 'Approved by her manager', rows: [['Approved by', 'Bala Usman, Head of Operations · 04/12/2026']] },
      { t: 'checks', title: 'Checked against her pay', items: [
        { ok: true, title: 'Repayment is 16% of her pay', sub: 'Limit 30% (₦93,000)' },
        { ok: true, title: 'All deductions within one-third', sub: '₦70,000 of ₦103,333, with her ₦20,000 cooperative savings' },
        { ok: true, title: 'No other active loan', sub: 'Last loan fully repaid 30/06/2025' },
        { ok: false, title: 'Her ₦2,400,000 car loan is also awaiting your action', sub: 'Approving both would take deductions to ₦136,666.67, over the ₦103,333 limit' },
      ] },
      { t: 'alert', text: 'After you, it goes to Adebayo Okafor (MD) for the second approval. Payroll then pays it into her account.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Approve Halima’s staff loan', text: 'It goes to Adebayo Okafor (MD) for the second approval. Halima sees each step.', label: 'Minute', value: 'Approved. Car loan to be reviewed separately.', button: 'Approve and send to MD' },
    reject: { title: 'Reject Halima’s staff loan', text: 'Halima sees your reason. Her car loan request is not affected.', label: 'Reason', required: true, value: 'This year’s loan budget has been fully allocated. You may reapply from 05/01/2027.', button: 'Reject loan' },
    approved: { title: 'Sent to the MD', text: 'Adebayo Okafor (MD) gives the second approval. Payroll then pays the loan into Halima’s account.',
      rows: [['Loan', 'Staff loan · ₦600,000 · ₦50,000 a month for 12 months'], ['Approved by', 'Bala Usman (04/12/2026) and you (07/12/2026, 09:30)'], ['Next', 'Second approval · Adebayo Okafor (MD)']] },
    rejected: { title: 'Staff loan not approved', text: 'Halima has been notified and sees your reason. No deduction will be made from her pay.',
      rows: [['Your reason', 'This year’s loan budget has been fully allocated. You may reapply from 05/01/2027.'], ['Her limit', 'Unchanged · ₦999,996 over 12 months']] },
    approvedToast: 'Staff loan sent to Adebayo Okafor (MD) for the second approval.',
    rejectedToast: 'Staff loan not approved. Halima can see your reason.',
    at: '07/12/2026, 09:30', done: { approved: 'Staff loan · approved · with the MD', rejected: 'Staff loan · not approved', md: { approved: 'Staff loan · approved · MD approved', rejected: 'Staff loan · the MD did not approve' } },
  },
  {
    id: 'car-halima', noApprove: true, group: 'Loans', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE, toMd: true,
    line: 'Car loan · ₦2,400,000 · 36 months', date: '04/12', topTitle: 'Car loan request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Car loan · buying a car', value: '₦2,400,000', sub: '₦66,666.67 a month for 36 months, from January 2027. No interest.' },
      { t: 'section', title: 'Approved by her manager', rows: [['Approved by', 'Bala Usman, Head of Operations · 04/12/2026']] },
      { t: 'checks', title: 'Checked against her pay', items: [
        { ok: true, title: 'Repayment is 22% of her pay', sub: 'Limit 30% (₦93,000)' },
        { ok: true, title: 'All deductions within one-third', sub: '₦86,666.67 of ₦103,333, with her ₦20,000 cooperative savings' },
        { ok: true, title: 'Guarantor accepted', sub: 'Zainab Ibrahim, customer service supervisor, accepted on 03/12' },
        { ok: false, title: 'Her ₦600,000 staff loan is also awaiting your action', sub: 'Approving both would take deductions to ₦136,666.67, over the ₦103,333 limit' },
      ] },
      { t: 'alert', text: 'After you, it goes to Adebayo Okafor (MD) for the second approval. Payroll then pays it into her account.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Approve Halima’s car loan', text: 'It goes to Adebayo Okafor (MD) for the second approval. Halima and Zainab see each step.', label: 'Minute', value: 'Approved. Staff loan held so her deductions stay within one-third.', button: 'Approve and send to MD' },
    reject: { title: 'Reject Halima’s car loan', text: 'Halima and Zainab see your reason.', label: 'Reason', required: true, value: 'Both loans together go over one-third of your pay. We have approved your staff loan; please reapply for the car loan from 01/07/2027.', button: 'Reject loan' },
    approved: { title: 'Sent to the MD', text: 'Adebayo Okafor (MD) gives the second approval. Payroll then pays the loan into Halima’s account.',
      rows: [['Loan', 'Car loan · ₦2,400,000 · ₦66,666.67 a month for 36 months'], ['Guarantor', 'Zainab Ibrahim'], ['Approved by', 'Bala Usman (04/12/2026) and you (07/12/2026, 09:35)'], ['Next', 'Second approval · Adebayo Okafor (MD)']] },
    rejected: { title: 'Car loan not approved', text: 'Halima and Zainab have been notified and see your reason.',
      rows: [['Your reason', 'Both loans together go over one-third of your pay. We have approved your staff loan; please reapply for the car loan from 01/07/2027.'], ['Her staff loan', '₦600,000 · approved, with the MD']] },
    approvedToast: 'Car loan sent to Adebayo Okafor (MD) for the second approval.',
    rejectedToast: 'Car loan not approved. Halima and Zainab can see your reason.',
    at: '07/12/2026, 09:35', done: { approved: 'Car loan · approved · with the MD', rejected: 'Car loan · not approved', md: { approved: 'Car loan · approved · MD approved', rejected: 'Car loan · the MD did not approve' } },
  },
  {
    id: 'ph-halima', group: 'Staff changes', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE,
    line: 'New phone number', date: '04/12', topTitle: 'Change request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Personal details · new phone number', value: '+234 812 334 9020', sub: 'Now +234 803 ••• 4521 · sent 04/12/2026' },
      { t: 'section', title: 'What changes', rows: [['Phone', '+234 803 ••• 4521 → +234 812 334 9020'], ['Address and next of kin', 'No change']] },
      { t: 'checks', title: 'Checks', items: [
        { ok: true, title: 'She confirmed the new number', sub: 'With a code texted to +234 812 334 9020' },
        { ok: true, title: 'No other staff member uses this number' },
      ] },
      { t: 'alert', text: 'We text her old and new numbers when you decide, so she would know if someone else requested this.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Approve Halima’s new phone number', text: 'Her record updates now. We text her old and new numbers.', label: 'Minute', value: 'Checked with Halima by phone.', button: 'Approve' },
    reject: { title: 'Reject Halima’s new phone number', text: 'Halima sees your reason. Her record keeps the old number.', label: 'Reason', required: true, value: 'We could not reach you on the new number. Call HR on +234 700 626 4367, then resubmit it.', button: 'Reject change' },
    approved: { title: 'Phone number updated', text: 'Halima’s record now shows +234 812 334 9020. We have sent a text message to her old and new numbers.',
      rows: [['Phone', '+234 812 334 9020'], ['Approved by', 'Funke Adeyemi (HR) · 07/12/2026, 09:40']] },
    rejected: { title: 'Phone number not changed', text: 'Halima keeps +234 803 ••• 4521 on her record and sees your reason.',
      rows: [['Your reason', 'We could not reach you on the new number. Call HR on +234 700 626 4367, then resubmit it.']] },
    approvedToast: 'Phone number updated. We have sent a text message to Halima’s old and new numbers.',
    rejectedToast: 'Phone number not changed. Halima can see your reason.',
    at: '07/12/2026, 09:40', done: { approved: 'New phone number · approved', rejected: 'New phone number · not changed' },
  },
  {
    id: 'ben-halima', group: 'Staff changes', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE,
    line: 'Beneficiaries · 3 people', date: '04/12', topTitle: 'Change request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Beneficiaries · group life cover', value: '3 people', sub: 'Leadway Assurance · policy MCG-GL-2026 · cover ₦11,160,000' },
      { t: 'section', title: 'What changes', rows: [['Now', 'Abdullahi Bello (spouse) 60% · Hauwa Bello (mother) 40%'], ['Requested change', 'Abdullahi Bello 50% · Hauwa Bello 30% · Amina Bello (daughter) 20%']] },
      { t: 'checks', title: 'Checks', items: [
        { ok: true, title: 'Shares add up to 100%' },
        { ok: false, title: 'Amina Bello is under 18', sub: 'Leadway pays a child’s share through an adult trustee' },
      ] },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Approve Halima’s beneficiaries', text: 'We send the new list to Leadway Assurance. Halima is notified.', label: 'Minute', value: 'Approved. Amina’s share is paid through her trustee.', button: 'Approve' },
    reject: { title: 'Reject Halima’s beneficiaries', text: 'Halima sees your reason. Her list stays as it is.', label: 'Reason', required: true, value: 'Amina is under 18. Name an adult trustee to receive her share.', button: 'Reject change' },
    approved: { title: 'Beneficiaries updated', text: 'The new list has gone to Leadway Assurance. Halima has been notified.',
      rows: [['Who receives it', 'Abdullahi Bello 50% · Hauwa Bello 30% · Amina Bello 20%, paid through her trustee'], ['Approved by', 'Funke Adeyemi (HR) · 08/12/2026, 10:05']] },
    rejected: { title: 'Beneficiaries not changed', text: 'Halima’s list stays as it is. She sees your reason and may resubmit it.',
      rows: [['Your reason', 'Amina is under 18. Name an adult trustee to receive her share.']] },
    approvedToast: 'Beneficiaries updated. The new list has gone to Leadway Assurance.',
    rejectedToast: 'Beneficiaries not changed. Halima can see your reason.',
    at: '08/12/2026, 10:05', done: { approved: 'Beneficiaries · approved', rejected: 'Beneficiaries · not changed' },
  },
  {
    id: 'hmo-halima', group: 'Staff changes', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE,
    line: 'HMO family · Abdullahi Bello', date: '05/12', topTitle: 'Change request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Health insurance (HMO) · add family', value: 'Abdullahi Bello', sub: 'Spouse · Hygeia HMO Silver · sent 05/12/2026' },
      { t: 'section', title: 'What she sent', rows: [['Date of birth', '12/08/1993'], ['His hospital', 'Kano Clinic, Zoo Road'], ['Proof', 'Marriage certificate.pdf · uploaded 05/12/2026']] },
      { t: 'checks', title: 'Checks', items: [
        { ok: true, title: 'Inside the enrolment window', sub: 'Open until 31/01/2027' },
        { ok: true, title: 'McGeorge pays for him', sub: 'Spouse and up to 4 children under 18 on the Silver plan' },
      ] },
    ],
    approveLabel: 'Approve', rejectLabel: 'Reject', rejectWord: 'rejected',
    approve: { title: 'Add Abdullahi to Halima’s HMO', text: 'We send his details to Hygeia. They text his member ID within 5 working days.', label: 'Minute', value: 'Certificate checked.', button: 'Approve and send to Hygeia' },
    reject: { title: 'Do not add Abdullahi yet', text: 'Halima sees your reason and can upload the proof again.', label: 'Reason', required: true, value: 'The marriage certificate is hard to read. Upload a clearer copy.', button: 'Do not add' },
    approved: { title: 'Abdullahi is added', text: 'Hygeia texts his member ID within 5 working days. Halima has been notified.',
      rows: [['Plan', 'Hygeia HMO · Silver · Kano Clinic, Zoo Road'], ['Approved by', 'Funke Adeyemi (HR) · 07/12/2026, 09:45']] },
    rejected: { title: 'Abdullahi not added yet', text: 'Halima sees your reason. Enrolment stays open until 31/01/2027.',
      rows: [['Your reason', 'The marriage certificate is hard to read. Upload a clearer copy.']] },
    approvedToast: 'Abdullahi is added to Halima’s HMO. Hygeia texts his member ID within 5 working days.',
    rejectedToast: 'Abdullahi not added yet. Halima can see your reason.',
    at: '07/12/2026, 09:45', done: { approved: 'HMO family · approved', rejected: 'HMO family · not added yet' },
  },
  {
    id: 'prob-peace', group: 'Probation', who: 'Peace Uche', initials: 'PU', role: 'Sales officer · Sales, Lagos',
    line: 'Confirm from 18/12/2026', date: '03/12', topTitle: 'Probation review', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Probation review', value: 'Confirm from 18/12/2026', sub: 'Ngozi Eze recommends confirming · sent 03/12/2026' },
      { t: 'section', title: 'Ngozi’s review', rows: [['Does the job well', '4 of 5'], ['Reliable', '4 of 5'], ['Works well with others', '5 of 5'], ['Comments (Peace sees these)', 'Strong start: opened 14 new retail accounts in Lekki.']] },
      { t: 'section', title: 'When you confirm', rows: [['Status', 'Permanent from 18/12/2026'], ['Confirmation letter', 'MCG/HR/2026/0181 · with a QR code, filed in her staff file'], ['Team list', '“On probation” is removed from her name']] },
    ],
    approveLabel: 'Confirm', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Confirm Peace Uche', text: 'Peace and Ngozi are notified, and the letter is issued with your signature.', label: 'Minute', value: 'Agreed with Ngozi’s review.', button: 'Confirm and issue letter' },
    reject: { title: 'Return the review to Ngozi', text: 'Ngozi sees what to correct. Peace is not notified until you confirm.', label: 'Corrections required', required: true, value: 'Add one area for Peace to develop next, so her first appraisal has a goal.', button: 'Return' },
    approved: { title: 'Peace Uche is confirmed', text: 'She is permanent from 18/12/2026. Her confirmation letter is filed and sent to her. Ngozi has been notified.',
      rows: [['Signed', 'Funke Adeyemi (HR) · 07/12/2026, 09:50']], more: { label: 'View the letter', doc: 'probation-letter' } },
    rejected: { title: 'Returned to Ngozi', text: 'Ngozi amends her review and resubmits it. Peace stays on probation until you confirm.',
      rows: [['Corrections required', 'Add one area for Peace to develop next, so her first appraisal has a goal.'], ['Probation ends', '18/12/2026']] },
    approvedToast: 'Peace Uche is confirmed. Her letter is filed and Ngozi has been notified.',
    rejectedToast: 'Review returned to Ngozi.',
    at: '07/12/2026, 09:50', done: { approved: 'Confirmed from 18/12/2026', rejected: 'Review returned to Ngozi' },
  },
  {
    id: 'req-029', group: 'Hiring', who: 'Ngozi Eze', initials: 'NE', role: 'Head of Sales · Lagos', toMd: true,
    line: 'Requisition · Sales officer, Kano', date: '04/12', topTitle: 'Job requisition', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Job requisition · memo MCG/SAL/2026/029', value: 'Sales officer · Grade 4 · Kano', sub: 'Needed from 01/02/2027 · replacing Tunde Bakare (leaving)' },
      { t: 'checks', title: 'Checked against the plan and budget', items: [
        { ok: true, title: 'An approved place is vacant', sub: 'Sales · Kano: 14 approved, 12 filled, 2 vacant' },
        { ok: true, title: 'Within the 2027 Sales salary budget', sub: 'Up to ₦3,360,000 a year for this role · ₦6,900,000 left' },
      ] },
      { t: 'section', title: 'From Ngozi', rows: [['Pay range', '₦200,000 – ₦280,000 a month · set by Grade 4'], ['Additional information for HR', 'Must speak Hausa and have field sales experience in Kano markets.']] },
      { t: 'alert', text: 'After you, it goes to Adebayo Okafor (MD). The job cannot be posted until he approves.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Approve Ngozi’s requisition', text: 'It goes to Adebayo Okafor (MD). You can post the job once he approves.', label: 'Minute', value: 'Approved. Advert to go on Jobberman and LinkedIn.', button: 'Approve and send to MD' },
    reject: { title: 'Return the requisition to Ngozi', text: 'Ngozi sees what to correct. Nothing goes to the MD until she resubmits it.', label: 'Corrections required', required: true, value: 'Add the main duties so I can write the job advert.', button: 'Return' },
    approved: { title: 'Sent to the MD', text: 'Adebayo Okafor (MD) approves it next. Ngozi has been notified. You can post the job once he approves.',
      rows: [['Memo', 'MCG/SAL/2026/029'], ['Approved by', 'Funke Adeyemi (HR) · 07/12/2026, 10:10'], ['Next', 'Adebayo Okafor (MD)']] },
    rejected: { title: 'Returned to Ngozi', text: 'Ngozi amends the requisition and resubmits it. It does not go to the MD until then.',
      rows: [['Corrections required', 'Add the main duties so I can write the job advert.'], ['Requisition', 'Sales officer · Grade 4 · Kano · from 01/02/2027']] },
    approvedToast: 'Requisition sent to Adebayo Okafor (MD). Ngozi has been notified.',
    rejectedToast: 'Requisition returned to Ngozi.',
    at: '07/12/2026, 10:10', done: { approved: 'Requisition · approved · with the MD', rejected: 'Requisition · returned to Ngozi', md: { approved: 'Requisition · approved · MD approved 08/12', rejected: 'Requisition · the MD did not approve' } },
  },
  // H1 · 17 – 21 (Figma 17/12): Khadija Umar's offer memo, after Ngozi approved it. The MD signs it next (MD portal).
  {
    id: 'offer-khadija', group: 'Hiring', who: 'Tolulope Ade', initials: 'TA', role: 'HR officer (recruitment) · Lagos HQ',
    line: 'Offer · Khadija Umar, Sales officer, Kano', date: '10/12', topTitle: 'Offer memo', status: 'Awaiting your action',
    blocks: [
      { t: 'section', title: 'Memo', rows: [['Memo', 'MCG/HRM/2026/446 · 10/12/2026, 09:40'], ['From', 'Tolulope Ade, HR officer'], ['Through', 'Ngozi Eze, Head of Sales (approved 10:15) · Funke Adeyemi, HR manager (you)'], ['To', 'Adebayo Okafor, Managing Director (MD)'], ['Subject', 'Offer of employment: Khadija Umar, Sales officer, Kano']] },
      { t: 'section', title: 'The offer', rows: [['Start date', 'Monday 04/01/2027'], ['Grade and step', 'Grade 4 · Step 1'], ['Reports to', 'Ngozi Eze, Head of Sales'], ['Probation', '6 months'], ['Pay a month', 'Basic ₦100,000 · housing ₦50,000 · transport ₦30,000 · motorbike allowance ₦20,000 · gross ₦200,000.00'], ['Reply by', '18/12/2026']] },
      { t: 'checks', title: 'Checked', items: [
        { ok: true, title: 'Inside the Grade 4 band (₦200,000 – ₦280,000)', sub: 'Matches what she requested' },
        { ok: true, title: 'Credential checks · 3 of 3 confirmed', sub: 'Degree, National Youth Service Corps (NYSC) certificate and reference' },
      ] },
      { t: 'section', title: 'Minutes and letter', rows: [['Ngozi’s minute', 'Agreed. Khadija starts on the Sabon Gari route.'], ['Offer letter', 'Khadija Umar.pdf · draft · receives its QR code when the MD approves']] },
    ],
    approveLabel: 'Approve and sign', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Approve and sign the offer', text: 'Your signature is on file (Funke Adeyemi). It goes to Adebayo Okafor (MD) next. Khadija is not notified until he signs.', label: 'Minute (optional)', value: '', button: 'Approve and sign' },
    reject: { title: 'Return the offer', text: 'Tolulope amends and resubmits it. It comes back through Ngozi, then you.', label: 'Changes required', required: true, value: 'State in the letter that the motorbike allowance stops if she moves off a field route.', button: 'Return' },
    approved: { title: 'Offer approved', text: 'It goes on to Adebayo Okafor (MD), who signs the letter. Tolulope can see where it is.',
      rows: [['Memo', 'MCG/HRM/2026/446'], ['You signed', '10/12/2026, 11:05'], ['Next', 'Adebayo Okafor (MD)']] },
    rejected: { title: 'Returned to Tolulope', text: 'The offer does not go to the MD until Tolulope amends and resubmits it. Khadija is not notified.',
      rows: [['Memo', 'MCG/HRM/2026/446'], ['Returned', '10/12/2026, 11:05'], ['Changes required', 'State in the letter that the motorbike allowance stops if she moves off a field route.']] },
    approvedToast: 'Offer approved and signed. It goes to Adebayo Okafor (MD) next.',
    rejectedToast: 'Offer returned to Tolulope.',
    at: '10/12/2026, 11:05', done: { approved: 'Offer · approved · with the MD', rejected: 'Offer · returned to Tolulope' },
  },
  {
    id: 'tf-fatima', group: 'Transfers', who: 'Fatima Bako', initials: 'FB', role: 'Customer service officer · Operations, Kano · MCG-0203', toMd: true,
    line: 'Transfer · Kano → Lagos HQ', date: '04/12', topTitle: 'Transfer request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Transfer · from 01/02/2027', value: 'Kano → Lagos HQ', sub: 'Requested by Bala Usman · memo MCG/HRM/2026/437' },
      { t: 'section', title: 'What changes on 01/02/2027', rows: [['Branch and department', 'Operations · Kano → Operations · Lagos HQ'], ['Line manager', 'Bala Usman → Kemi Adebayo'], ['Income tax (PAYE)', 'Stays with Kano State Internal Revenue Service until she updates her home address to Lagos'], ['Clock-in site', 'Kano branch, Bompai Road → Lagos HQ, Victoria Island'], ['Leave approver', 'Kemi Adebayo · requests still waiting move too'], ['Pay', 'Grade 5 · Step 1 · no change · plus ₦150,000.00 relocation allowance with January pay']] },
      { t: 'checks', title: 'Checks', items: [
        { ok: true, title: 'Lagos Operations has an approved vacant place', sub: '55 of 57 filled' },
        { ok: true, title: 'Same grade and pay', sub: 'Grade 5 · Step 1' },
        { ok: false, title: 'Her leave on 14/12 – 18/12 is still waiting', sub: 'Bala can approve it separately' },
      ] },
      { t: 'section', title: 'Reason (from Bala Usman)', rows: [['Reason', 'Lagos customer desk is two people short; Fatima asked to move to be nearer family.']] },
      { t: 'alert', text: 'After you, it goes to Adebayo Okafor (MD). Her transfer letter is issued once he approves.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Approve Fatima’s transfer', text: 'It goes to Adebayo Okafor (MD). Her letter is issued once he approves.', label: 'Minute', value: 'Approved. Kemi to set her roster before 01/02.', button: 'Approve and send to MD' },
    // Not designed: Return is on the page but has no flow in Figma (RESERVATIONS #121)
    reject: { title: 'Return Fatima’s transfer to Bala', text: 'Bala sees what to correct. Nothing goes to the MD until he resubmits it.', label: 'Corrections required', required: true, value: '', button: 'Return to Bala' },
    approved: { title: 'Sent to the MD', text: 'Adebayo Okafor (MD) approves it next. Bala and Fatima have been notified.',
      rows: [['Transfer', 'Fatima Bako · Operations, Kano → Operations, Lagos HQ · from 01/02/2027'], ['Approved by', 'Funke Adeyemi (HR) · 09/12/2026, 11:05'], ['After the MD', 'Transfer letter MCG/HR/2026/0176 is issued with a QR code']] },
    rejected: { title: 'Returned to Bala', text: 'Bala corrects the request and resubmits it. It does not go to the MD until then.', rows: [] },
    approvedToast: 'Fatima’s transfer sent to Adebayo Okafor (MD).',
    rejectedToast: 'Fatima’s transfer returned to Bala.',
    at: '09/12/2026, 11:05', done: { approved: 'Transfer · approved · with the MD', rejected: 'Transfer · returned to Bala', md: { approved: 'Transfer · approved · MD approved 10/12', rejected: 'Transfer · the MD did not approve' } },
  },
  {
    id: 'tf-halima', group: 'Transfers', who: 'Halima Bello', initials: 'HB', role: 'Customer service officer · Operations, Kano · MCG-0187', toMd: true,
    line: 'Transfer · Kano → Lagos HQ', date: '04/12', topTitle: 'Transfer request', status: 'Awaiting your action',
    blocks: [
      { t: 'head', label: 'Transfer · from 01/02/2027', value: 'Kano → Lagos HQ', sub: 'Requested by Bala Usman · memo MCG/HRM/2026/438' },
      { t: 'section', title: 'What changes on 01/02/2027', rows: [['Branch and department', 'Operations · Kano → Operations · Lagos HQ'], ['Line manager', 'Bala Usman → Kemi Adebayo'], ['Income tax (PAYE)', 'Stays with Kano State Internal Revenue Service until she updates her home address to Lagos'], ['Clock-in site', 'Kano branch, Bompai Road → Lagos HQ, Victoria Island'], ['Leave approver', 'Kemi Adebayo · requests still waiting move too'], ['Pay', 'Grade 5 · Step 2 · no change']] },
      { t: 'checks', title: 'Checks', items: [
        { ok: true, title: 'Lagos Operations has an approved vacant place', sub: '56 of 57 filled, counting Fatima' },
        { ok: true, title: 'Same grade and pay', sub: 'Grade 5 · Step 2' },
        { ok: true, title: 'Her leave 22/12 – 31/12 is recorded', sub: 'It stays as it is' },
      ] },
      { t: 'section', title: 'Reason (from Bala Usman)', rows: [['Reason', 'The Lagos desk needs someone who knows the CRM well; Halima agreed to move.']] },
      { t: 'alert', text: 'After you, it goes to Adebayo Okafor (MD). Her transfer letter is issued once he approves.' },
    ],
    approveLabel: 'Approve', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Approve Halima’s transfer', text: 'It goes to Adebayo Okafor (MD). Her letter is issued once he approves.', label: 'Minute', value: 'Approved. She starts the CRM admin course in February.', button: 'Approve and send to MD' },
    reject: { title: 'Return Halima’s transfer to Bala', text: 'Bala sees what to correct. Nothing goes to the MD until he resubmits it.', label: 'Corrections required', required: true, value: '', button: 'Return to Bala' },
    approved: { title: 'Sent to the MD', text: 'Adebayo Okafor (MD) approves it next. Bala and Halima have been notified.',
      rows: [['Transfer', 'Halima Bello · Operations, Kano → Operations, Lagos HQ · from 01/02/2027'], ['Approved by', 'Funke Adeyemi (HR) · 09/12/2026, 11:10'], ['After the MD', 'Transfer letter MCG/HR/2027/0012 is issued with a QR code']] },
    rejected: { title: 'Returned to Bala', text: 'Bala corrects the request and resubmits it. It does not go to the MD until then.', rows: [] },
    approvedToast: 'Halima’s transfer sent to Adebayo Okafor (MD).',
    rejectedToast: 'Halima’s transfer returned to Bala.',
    at: '09/12/2026, 11:10', done: { approved: 'Transfer · approved · with the MD', rejected: 'Transfer · returned to Bala', md: { approved: 'Transfer · approved · MD approved', rejected: 'Transfer · the MD did not approve' } },
  },
  {
    id: 'trn-halima', group: 'Training', who: 'Halima Bello', initials: 'HB', role: HALIMA_ROLE, reqId: 'TR-0077',
    line: 'CRM admin course · book her place', date: '04/12', topTitle: 'Training request', status: 'Book her place',
    blocks: [
      { t: 'head', label: 'Training · CRM admin', value: 'Online on McTechy', sub: 'February 2027 · 4 weeks, 2 hours a week' },
      { t: 'section', title: 'Approved by her manager', rows: [['Approved by', 'Bala Usman, Head of Operations · 04/12/2026'], ['His minute', 'Approved. Please proceed.'], ['Her reason', 'So I can train the Lagos customer desk on the CRM after their move.']] },
    ],
    approveLabel: 'Book her place',
    approve: { title: 'Book her place', text: '', label: 'Minute', button: 'Book her place' },
    approved: { title: 'Halima’s place is booked', text: 'She receives the joining link by email. Bala and Halima have been notified.',
      rows: [['Course', 'CRM admin · online on McTechy'], ['Starts', '01/02/2027 · 2 hours a week for 4 weeks'], ['Joining link', 'Sent to her work email'], ['Booked by', 'Funke Adeyemi (HR) · 07/12/2026, 10:30']] },
    approvedToast: 'Halima’s place is booked. Bala and Halima have been notified.',
    at: '07/12/2026, 10:30', done: { approved: 'CRM admin course · booked' },
  },
  {
    id: 'memo-087', group: 'Memos', who: 'Zainab Ibrahim', initials: 'ZI', role: 'Customer service supervisor · Operations', toMd: true,
    line: 'Memo · Temporary staff for December', date: '04/12', topTitle: 'Internal Memo', status: 'Awaiting your action', blocks: [],
    approveLabel: 'Approve', rejectLabel: 'Return', rejectWord: 'returned',
    approve: { title: 'Approve and sign', text: 'You are approving “Temporary staff for December” (₦195,000.00). It goes to Adebayo Okafor (MD) next.', label: 'Add a minute', value: 'Supported. Within the 2026 budget for temporary staff.', button: 'Approve and sign' },
    reject: { title: 'Return for correction', text: 'The memo goes back to Zainab Ibrahim to correct. It comes back to you when she resubmits it.', label: 'Corrections required', required: true, value: 'Please confirm the agency checks references before the officer starts.', button: 'Return to sender' },
    approved: { title: 'Approved and sent on', text: 'It now goes to Adebayo Okafor (MD). Zainab Ibrahim and Funke Adeyemi have been notified.',
      rows: [['Registry number', 'MCG/OPS/2026/087'], ['Signed', '07/12/2026, 10:20'], ['Next step', 'MD approval · Adebayo Okafor']], more: { label: 'View the signed memo', to: '/hr/memos/087' } },
    rejected: { title: 'Returned to Zainab', text: 'Zainab Ibrahim corrects and resubmits it. It comes back through Bala Usman, then you.',
      rows: [['Corrections required', 'Please confirm the agency checks references before the officer starts.'], ['Memo', 'MCG/OPS/2026/087 · Temporary staff for December']] },
    approvedToast: 'Memo approved and sent on to Adebayo Okafor (MD).',
    rejectedToast: 'Memo returned to Zainab Ibrahim to correct.',
    at: '07/12/2026, 10:20', done: { approved: 'Temporary staff for December · signed', rejected: 'Temporary staff for December · returned to Zainab' },
  },
  {
    id: 'lt-musa', group: 'Letters', who: 'Musa Danjuma', initials: 'MD', role: 'Customer service officer · Operations, Kano', opens: '/hr/letters/musa',
    line: 'Employment letter · with salary', date: '03/12', topTitle: 'Letter request', status: 'Awaiting your action', blocks: [],
    approveLabel: 'Approve and issue', approve: { title: '', text: '', label: '', button: '' },
    approved: { title: '', text: '', rows: [] }, approvedToast: '', at: '03/12/2026, 09:20', done: { approved: 'Employment letter · issued', rejected: 'Employment letter · returned' },
  },
  {
    id: 'acc-hauwa', group: 'Accounts', who: 'Hauwa Sani', initials: 'HS', role: 'HR officer · Kano', opens: '/hr/staff/accounts',
    line: 'Account request · checks passed', date: '02/12', topTitle: 'Account request', status: 'Awaiting your action', blocks: [],
    approveLabel: 'Approve', approve: { title: '', text: '', label: '', button: '' },
    approved: { title: '', text: '', rows: [] }, approvedToast: '', at: '', done: { approved: 'Account request · approved', rejected: 'Account request · declined' },
  },
]

/** H8 · 17: recorded for HR to note, and decided before 07/12. */
export const HR_DONE_BASE: { group: string; who: string; initials: string; line: string; date: string; status: string; tone: string }[] = [
  { group: 'For your information', who: 'Halima Bello', initials: 'HB', line: 'Stopped NHF from January 2027 · recorded', date: '05/12', status: 'Recorded', tone: 'info' },
  { group: 'For your information', who: 'Halima Bello', initials: 'HB', line: 'Additional pension ₦10,000 a month · recorded', date: '05/12', status: 'Recorded', tone: 'info' },
  { group: 'For your information', who: 'Halima Bello', initials: 'HB', line: 'Rent relief applied · checked by payroll', date: '08/12', status: 'Recorded', tone: 'info' },
  { group: 'Staff changes', who: 'Halima Bello', initials: 'HB', line: 'Bank account · checked · MD approved', date: '03/12', status: 'Approved', tone: 'success' },
]

/** Zainab's memo through Bala, then HR (H16 · 01). */
export const HR_MEMO_087 = {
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
  trail: [
    { who: 'Zainab Ibrahim', role: 'Customer service supervisor', badge: 'Created', when: '03/12/2026, 11:20', text: 'Agency quote and last December’s call volumes attached.' },
    { who: 'Bala Usman', role: 'Head of Operations', badge: 'Approved', when: '04/12/2026, 09:40', text: '' },
  ],
}

/* ---------------- Home (H8 · 01 computer, H8 · 02 phone) ---------------- */

export const HR_HOME = {
  meta: 'Monday 07/12/2026 · 207 staff at McGeorge Consulting Ltd',
  kpis: { leave: 9, staff: 207, late: 14 },
  /** Waiting on you: the four oldest that need her first (H8 · 02) */
  waiting: [
    { id: 'lv-halima', title: 'Leave to record · Halima Bello', sub: 'Annual · 22/12 – 31/12 · Bala Usman approved', age: '3 days' },
    { id: 'ln-halima', title: 'Staff loan · Halima Bello', sub: '₦600,000.00 · 12 months · Bala Usman approved', age: '3 days' },
    { id: 'prob-peace', title: 'Probation · Peace Uche', sub: 'Confirm from 18/12 · from Ngozi Eze', age: '4 days' },
    { id: 'memo-087', title: 'Memo · Temporary staff for December', sub: 'Zainab Ibrahim · through Bala Usman', age: '3 days' },
    { id: 'car-halima', title: 'Car loan · Halima Bello', sub: '₦2,400,000.00 · 36 months · Bala Usman approved', age: '3 days' },
    { id: 'lv-aisha', title: 'Leave to record · Aisha Lawal', sub: 'Maternity · from 04/01/2027 · Ngozi Eze approved', age: '4 days' },
  ],
  comingUp: [
    { key: 'peace', title: 'Peace Uche’s probation ends 18/12', sub: 'Ngozi Eze’s review came 03/12', to: '/hr/approvals/prob-peace', icon: 'UserCheck' },
    { key: 'tunde', title: 'Tunde Bakare leaves on 31/12', sub: 'Clearance 4 of 6 done', to: '/hr/exit/tunde', icon: 'UserMinus' },
    { key: 'appraisal', title: 'Manager appraisal reviews due 18/12', sub: '2026 appraisal · Operations and Finance still open', to: '/hr/performance', icon: 'Star' },
  ],
}

export interface HrTask { id: string; title: string; sub: string; badge: string; tone: string; to: string; group: string; homeSub?: string }
/** H8 · 18 My tasks */
export const HR_TASKS: HrTask[] = [
  { id: 'query', group: 'This week', title: 'Decide on Kunle Adebisi’s query', homeSub: 'He replied 04/12/2026, 15:20', sub: 'He replied 04/12/2026, 15:20 · Employee relations', badge: 'New', tone: 'info', to: '/hr/relations/kunle' },
  { id: 'post-job', group: 'This week', title: 'Post the Kano sales officer job', sub: 'Once the MD approves Ngozi’s requisition · Recruitment', badge: 'Waiting', tone: 'neutral', to: '/hr/recruitment' },
  { id: 'hauwa', group: 'Onboarding', title: 'Hauwa Sani · HR officer, Kano', sub: 'Started 01/12 · 5 of 7 tasks done', badge: '5/7', tone: 'neutral', to: '/hr/onboarding' },
  { id: 'ifeoma', group: 'Onboarding', title: 'Ifeoma Chukwu · Accountant, Lagos HQ', sub: 'Starts 04/01/2027 · offer accepted', badge: '0/7', tone: 'neutral', to: '/hr/onboarding' },
  { id: 'absent', group: 'Time and pay', title: 'Confirm 2 absent days · Emeka Obi', homeSub: 'Timesheets lock 20/12', sub: 'Timesheets lock 20/12', badge: 'Due 20/12', tone: 'warning', to: '/hr/attendance?tab=timesheets' },
  { id: 'balance', group: 'Performance', title: 'Balance Operations and Finance ratings', sub: 'Manager reviews are due 18/12', badge: 'Due 21/12', tone: 'warning', to: '/hr/performance/appraisal/balance' },
  { id: 'exit-int', group: 'Leaving', title: 'Book Tunde Bakare’s exit interview', homeSub: 'Clearance 4 of 6 done', sub: 'Clearance 4 of 6 done · last day 31/12', badge: 'Due 29/12', tone: 'warning', to: '/hr/exit/tunde' },
  { id: 'cert', group: 'Leaving', title: 'Issue Tunde’s certificate of service', sub: 'When clearance is complete', badge: '31/12', tone: 'neutral', to: '/hr/exit/tunde/certificate' },
]
export const HR_HOME_TASKS = ['query', 'absent', 'exit-int']

/* ---------------- Notifications (S3 · 20) ---------------- */
export const HR_NOTES = [
  { id: 'hr1', icon: 'Stamp', title: 'Halima Bello’s leave is ready to record', sub: 'Bala Usman approved 22/12 – 31/12 · 04/12', time: '04/12/2026', unread: true, to: '/hr/approvals/lv-halima', ap: 'lv-halima' },
  { id: 'hr2', icon: 'Gavel', title: 'Kunle Adebisi replied to his query', sub: 'Absent without permission, 24/11 and 25/11 · 04/12, 15:20', time: '04/12/2026', unread: true, to: '/hr/relations/kunle' },
  { id: 'hr3', icon: 'Briefcase', title: 'Ngozi Eze sent a job requisition', sub: 'Sales officer · Kano · memo MCG/SAL/2026/029', time: '04/12/2026', unread: true, to: '/hr/approvals/req-029', ap: 'req-029' },
  { id: 'hr4', icon: 'Bank', title: 'Halima Bello stopped NHF from January 2027', sub: 'Recorded for your information · 05/12, 18:55', time: '05/12/2026', to: '/hr/approvals?tab=done' },
  { id: 'hr5', icon: 'CheckCircle', title: 'Adebayo Okafor approved Halima’s bank change', sub: 'Access Bank ••••7781 from the December pay run · 04/12', time: '04/12/2026', to: '/hr/staff/halima' },
  { id: 'hr6', icon: 'FileText', title: 'Ngozi Eze read “Appraisal outcomes 2026: Sales”', sub: 'MCG/HR/2026/0170 · confirmed 04/12', time: '04/12/2026', to: '/hr/memos/sent' },
]

/* ---------------- Search (S9 · 03) ---------------- */
export const HR_SEARCH_HALIMA = {
  staff: [{ title: 'Halima Bello', sub: 'Customer service officer · Operations, Kano · MCG-0187', to: '/hr/staff/halima' }],
  requests: [
    { title: 'Annual leave · 22/12 – 31/12', sub: 'Bala approved · awaiting your action to record', ap: 'lv-halima', status: 'Waiting', tone: 'warning' },
    { title: 'Staff loan · ₦600,000', sub: 'Awaiting your action', ap: 'ln-halima', status: 'Waiting', tone: 'warning' },
    { title: 'Car loan · ₦2,400,000', sub: 'Awaiting your action', ap: 'car-halima', status: 'Waiting', tone: 'warning' },
    { title: 'Bank account · Access Bank ••••7781', sub: 'Checked by you · with the MD', to: '/hr/staff/halima', status: 'With the MD', tone: 'neutral' },
    { title: 'CRM admin course', sub: 'Bala approved · book her place', ap: 'trn-halima', status: 'Waiting', tone: 'warning' },
  ],
  letters: [
    { title: 'Employment letter · MCG/HR/2026/0145', sub: 'Issued 20/11/2026 · for a bank loan', to: '/hr/letters?tab=issued' },
    { title: 'Appraisal 2026 · self-review', sub: 'Sent 04/12/2026 · Bala reviews by 18/12', to: '/hr/performance' },
  ],
}

/* ---------------- Me and workspaces (H17 · 01, S6 · 01) ---------------- */
export const HR_SPACE_SUB = 'Human resources · all 207 staff'
export const HR_MY = { leave: '7 days' }

/** Staff HR can find from search (a few of the 207; the directory has the rest). */
export const HR_STAFF_SEARCH = [
  { title: 'Halima Bello', sub: 'Customer service officer · Operations, Kano · MCG-0187', to: '/hr/staff/halima' },
  { title: 'Kunle Adebisi', sub: 'Sales officer · Sales, Lagos HQ · MCG-0149', to: '/hr/staff/kunle' },
  { title: 'Tunde Bakare', sub: 'Sales officer · Sales, Kano · MCG-0166', to: '/hr/staff/tunde' },
  { title: 'Aisha Lawal', sub: 'Sales officer · Sales, Kano · MCG-0231', to: '/hr/staff/aisha' },
  { title: 'Zainab Ibrahim', sub: 'Customer service supervisor · Operations, Kano · MCG-0158', to: '/hr/staff/zainab' },
  { title: 'Fatima Bako', sub: 'Customer service officer · Operations, Kano · MCG-0203', to: '/hr/staff/fatima' },
  { title: 'Peace Uche', sub: 'Sales officer · Sales, Lagos HQ · on probation', to: '/hr/staff/peace' },
  { title: 'Ngozi Eze', sub: 'Head of Sales · Sales, Lagos HQ · MCG-0062', to: '/hr/staff/ngozi' },
  { title: 'Bala Usman', sub: 'Head of Operations · Operations, Kano · MCG-0044', to: '/hr/staff/bala' },
]

/** HR pages for search: title, path, section, keywords. */
export const HR_PAGES: [string, string, string, string][] = [
  ['Dashboard', '/hr', 'HR manager', 'home'],
  ['Approvals', '/hr/approvals', 'HR manager', 'waiting approve record'],
  ['My tasks', '/hr/tasks', 'HR manager', 'to do'],
  ['Memos', '/hr/memos', 'HR manager', 'internal memos memo circular inbox sent'],
  ['Staff', '/hr/staff', 'People', 'directory employees'],
  ['Contracts', '/hr/staff/contracts', 'People', 'contract probation permanent fixed term notice renew'],
  ['Recruitment', '/hr/recruitment', 'People', 'jobs hiring requisition offer'],
  ['Onboarding', '/hr/onboarding', 'People', 'new starter'],
  ['Leave', '/hr/leave', 'People', 'calendar balances holiday'],
  ['Attendance', '/hr/attendance', 'People', 'clock late rosters timesheets'],
  ['Performance and learning', '/hr/performance', 'People', 'appraisal probation training skills'],
  ['Employee relations', '/hr/relations', 'People', 'query hearing grievance circular'],
  ['Exit', '/hr/exit', 'People', 'leaving resignation clearance settlement'],
  ['Letters', '/hr/letters', 'Company', 'employment letter certificate'],
  ['Reports', '/hr/reports', 'Company', 'report'],
]

/** Halima's bank change (Staff › Change requests, H2 · 03): decided like an approval so the MD's second
 *  approval and her own request (BNK-0412) follow. Not one of the 15 in Approvals. */
export const HR_BANK_ITEM = { id: 'bank-halima', who: 'Halima Bello', line: 'Bank account change', reqId: 'BNK-0412', toMd: true, at: '03/12/2026, 10:20', path: '/hr/staff/changes/bank-halima' } as unknown as HrItem & { path: string }
/** Everything HR can send to the MD: the approvals plus the bank change. */
export const HR_MEMO_ITEM = { id: 'apr-memo', who: 'Appraisal outcomes', line: '2026 appraisal outcomes · memo MCG/HRM/2026/431', toMd: true, at: '03/12/2026, 11:00', path: '/hr/performance/appraisal' } as unknown as HrItem & { path: string }
/** Page 6: Kunle's appeal and the two exit settlements also go to the MD. */
const mdOnly = (id: string, who: string, line: string, at: string, path: string) => ({ id, who, line, toMd: true, at, path }) as unknown as HrItem & { path: string }
export const HR_APPEAL_ITEM = mdOnly('appeal-kunle', 'Kunle Adebisi', 'Appeal · written warning', '11/12/2026, 10:00', '/hr/relations/kunle/appeal')
export const HR_SETTLE_TUNDE = mdOnly('settle-tunde', 'Tunde Bakare', 'Final settlement · ₦212,290.91', '07/12/2026, 10:00', '/hr/exit/tunde')
export const HR_SETTLE_SANI = mdOnly('settle-sani', 'Sani Abdullahi', 'Retirement settlement', '07/12/2026, 10:00', '/hr/exit/sani')
export const HR_MD_ITEMS: (HrItem & { path?: string })[] = [...HR_APPROVALS, HR_BANK_ITEM, HR_MEMO_ITEM, HR_APPEAL_ITEM, HR_SETTLE_TUNDE, HR_SETTLE_SANI]
