// Managing Director (MD) portal sample data (Figma "Role · MD" pages 1–6). Story day Tuesday 22/12/2026.
// Every second approval the MD gives is described here once: the page, the two (or three) dialogs and the
// result screens. Wording and figures are copied from the Figma frames (M3, M7–M22, M31).

export type MdGroup = 'Finance' | 'People'
export type MdChoice = 'approved' | 'rejected' | 'returned'

export interface Minute { who: string; role: string; badge: 'Created' | 'Approved' | 'Minuted'; when: string; text?: string }
export interface MdDialog {
  /** button on the page and in the dialog */
  button: string
  title: string
  text: string
  /** text area label; left out when the dialog only confirms */
  label?: string
  value?: string
  required?: boolean
  /** result screen: {text} is the minute or reason, {at} the story time */
  head: string
  result: string
  rows: [string, string][]
  tone?: 'success' | 'error' | 'warning'
}
export interface MdItem {
  key: string
  group: MdGroup
  /** Approvals, Memos, Admin users or People: the section the page sits in */
  section: 'Approvals' | 'Memos' | 'Admin users' | 'People'
  title: string
  /** list line under the title */
  line: string
  /** list badge while waiting */
  since: string
  sinceTone?: string
  /** page subtitle */
  sub: string
  alert?: { title?: string; text: string; tone?: 'info' | 'warning' | 'error' }
  head?: { label: string; rows: [string, string][] }
  rows?: [string, string][]
  extra?: { label: string; rows: [string, string][] }
  checks?: { title: string; sub?: string }[]
  minutes?: Minute[]
  minutesTitle?: string
  /** blue note at the bottom */
  note?: string
  approve: MdDialog
  reject: MdDialog
  back?: MdDialog
  /** a named concern: a message that keeps it open; approve closes it and there is no reject */
  reply?: MdDialog
  /** story time of the decision */
  at: string
  /** Done tab line (Figma M1 · 09) */
  done: string
  doneBadge?: string
  /** linked HR approval (hr:dec:<id>) */
  hr?: string
  /** the HR minute and time to keep when the MD decides an item HR never touched in this demo */
  hrMinute?: [string, string]
  /** decided in the base story before 22/12 (shown in Done unless reopened) */
  base?: MdChoice
  /** waiting in the base story on 22/12 */
  open?: boolean
}

const HALIMA_ROW = 'Halima Bello · Customer service officer · Operations, Kano · MCG-0187'
const MD = 'Adebayo Okafor'

export const MD_ITEMS: MdItem[] = [
  /* ---------------- Money (page 2) ---------------- */
  {
    key: 'loan', group: 'Finance', section: 'Approvals', title: 'Staff loan · Halima Bello', line: '₦600,000.00 over 12 months · from Funke Adeyemi', since: 'Since 07/12',
    sub: 'Waiting for your second approval since 07/12/2026, 09:30', hr: 'ln-halima', hrMinute: ['Approved. Car loan to be reviewed separately.', '07/12/2026, 09:30'], base: 'approved',
    head: { label: 'Staff loan · for rent', rows: [['Amount', '₦600,000.00'], ['Repayments', '₦50,000.00 a month for 12 months'], ['Starts', 'January 2027 pay'], ['Interest', 'None']] },
    rows: [['Name', HALIMA_ROW], ['Checked against her pay', '₦50,000.00 a month is 16.1% of her ₦310,000.00 gross pay (limit: one-third)'], ['Pay to', 'Access Bank ••••7781 · HALIMA BELLO · after payroll’s payout check'], ['Memo', 'MCG/FIN/2026/433']],
    minutes: [
      { who: 'Halima Bello', role: 'Customer service officer', badge: 'Created', when: '01/12/2026, 18:05', text: 'Please help with my rent for 2027.' },
      { who: 'Bala Usman', role: 'Head of Operations', badge: 'Approved', when: '04/12/2026', text: 'Approved.' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '07/12/2026, 09:30', text: 'Approved. Car loan to be reviewed separately.' },
    ],
    note: 'You give the second approval. Payroll then checks the payout and pays it into her account.',
    approve: { button: 'Approve and sign', title: 'Approve Halima’s staff loan', text: 'Payroll pays it after Chidi Nwosu checks the payout. Halima sees each step.', label: 'Your minute (optional)', value: 'Approved. Repayments are well within one-third of her pay.',
      head: 'Staff loan approved', result: 'Ibrahim Musa (payroll) prepares the payout and Chidi Nwosu checks it. Halima has been notified.', rows: [['Registry number', 'MCG/FIN/2026/433'], ['Signed', '{at}'], ['Your minute', '{text}']] },
    reject: { button: 'Reject', title: 'Reject Halima’s staff loan', text: 'Halima, Bala Usman and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'New staff loans wait for the 2027 budget, approved in January. Please reapply from 05/01/2027.',
      head: 'Staff loan not approved', result: 'Halima, Bala Usman and Funke Adeyemi have been notified. Nothing is paid.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '08/12/2026, 08:40', done: '₦600,000.00 over 12 months · approved 08/12/2026',
  },
  {
    key: 'emeka', group: 'Finance', section: 'Approvals', title: 'Salary advance · Emeka Obi', line: '₦150,000.00 · from Funke Adeyemi', since: 'Since 16/12',
    sub: 'Waiting for your second approval since 16/12/2026, 14:10', base: 'approved',
    head: { label: 'Salary advance', rows: [['Amount', '₦150,000.00'], ['Repayments', '3 × ₦50,000.00 from January 2027 pay'], ['Other advance', 'June 2026 · ₦50,000.00 outstanding']] },
    rows: [['Name', 'Emeka Obi · Store assistant · Operations, Kano'], ['Limit', 'Up to one month’s pay. With the June balance he would owe ₦200,000.00, within his limit'], ['Pay to', 'First Bank ••••5521 · EMEKA OBI · after payroll’s payout check']],
    minutes: [
      { who: 'Bala Usman', role: 'Head of Operations', badge: 'Approved', when: '15/12/2026, 10:05', text: 'Approved.' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '16/12/2026, 14:10', text: 'Approved. Second advance this year; within policy.' },
    ],
    note: 'You give the second approval. Payroll prepares the payout and Chidi Nwosu checks it.',
    approve: { button: 'Approve and sign', title: 'Approve Emeka’s advance', text: 'Payroll prepares the payout and Chidi Nwosu checks it. Emeka sees each step.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Salary advance approved', result: 'Ibrahim Musa (payroll) prepares the payout and Chidi Nwosu checks it. Emeka has been notified.', rows: [['Signed', '{at}'], ['Next', 'Payout check by Chidi Nwosu']] },
    reject: { button: 'Reject', title: 'Reject Emeka’s advance', text: 'Emeka, Bala Usman and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'He still owes ₦50,000.00 from June. That balance must be repaid first.',
      head: 'Salary advance not approved', result: 'Emeka, Bala Usman and Funke Adeyemi have been notified. Nothing is paid.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '18/12/2026, 14:20', done: '₦150,000.00 · approved 18/12/2026',
  },
  {
    key: 'bank', group: 'Finance', section: 'Approvals', title: 'Bank change · Halima Bello', line: 'GTBank → Access Bank ••••7781 · from Funke Adeyemi', since: 'Since 03/12',
    sub: 'Waiting for your second approval since 03/12/2026, 10:15', hr: 'bank-halima', hrMinute: ['', '03/12/2026, 10:15'], base: 'approved',
    alert: { title: 'Waiting for second approval', text: 'Her salary will continue to be paid to GTBank ••••4412 until you decide.', tone: 'warning' },
    rows: [['Name', HALIMA_ROW], ['From', 'GTBank ••••4412 · HALIMA BELLO'], ['To', 'Access Bank ••••7781 · HALIMA BELLO'], ['Used from', 'December 2026 pay run (24/12), if approved by 15/12/2026']],
    checks: [
      { title: 'Account name matches her record', sub: 'Checked with the bank (NIBSS name check) on 02/12/2026' },
      { title: 'She confirmed it with a code', sub: 'Sent to +234 803 ••• 4521, the number on her record' },
      { title: 'No other bank change in the last 12 months' },
    ],
    minutes: [
      { who: 'Halima Bello', role: 'Customer service officer', badge: 'Created', when: '02/12/2026, 19:42' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '03/12/2026, 10:15' },
    ],
    approve: { button: 'Approve', title: 'Approve Halima’s new bank account', text: 'From the December pay run her salary will be paid to Access Bank ••••7781. She receives an SMS.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Bank change approved', result: 'From the December pay run, Halima’s salary will be paid to Access Bank ••••7781. She and payroll have been notified.', rows: [['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['Signed', '{at}'], ['First pay to the new account', '24/12/2026']] },
    reject: { button: 'Reject', title: 'Reject the new bank account', text: 'Halima and Funke Adeyemi see your reason. Her salary account does not change.', label: 'Reason (needed)', required: true, value: 'Please call Halima on the number in her record to confirm this change, then resubmit it.',
      head: 'Bank change not approved', result: 'Halima’s salary will continue to be paid to GTBank ••••4412. She and Funke Adeyemi have been notified.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '04/12/2026, 08:30', done: 'GTBank → Access Bank ••••7781 · approved 04/12/2026',
  },
  /* ---------------- People (page 3) ---------------- */
  {
    key: 'sup', group: 'People', section: 'Approvals', title: 'Requisition · Sales supervisor', line: 'Ngozi Eze · Lagos HQ · Grade 6 · ₦4,050,000 a year over budget', since: 'Since 02/12', sinceTone: 'error',
    sub: 'Awaiting your action since 02/12/2026 · over budget, so you decide', open: true,
    alert: { title: 'No vacant place and ₦4,050,000 a year over budget', text: 'Only you can approve a role the budget does not cover.', tone: 'warning' },
    rows: [['Raised by', 'Ngozi Eze, Head of Sales · 02/12/2026'], ['Role', 'Sales supervisor · Sales · Lagos HQ · Grade 6 · 1 place'], ['Reason', 'New role · more Lagos accounts'], ['Needed from', '01/02/2027'], ['Pay range', '₦380,000 – ₦450,000 a month (Grade 6)']],
    extra: { label: 'Budget', rows: [['Up to a year for this role', '₦5,400,000'], ['Left in the 2027 Sales salary budget', '₦1,350,000'], ['Over budget', '₦4,050,000 a year']] },
    approve: { button: 'Approve', title: 'Approve the Sales supervisor role', text: 'The 2027 Sales salary budget goes up by ₦4,050,000 a year. Tolulope Ade can post the job immediately.', label: 'Your minute (optional)', value: 'Approved. Finance to add ₦4,050,000 a year to the 2027 Sales salary budget.',
      head: 'Requisition approved', result: 'Ngozi Eze, Funke Adeyemi and Tolulope Ade have been notified. Chidi Nwosu sees the budget change.', rows: [['Decided', '{at}'], ['Budget', '2027 Sales salary budget up ₦4,050,000 a year'], ['Next', 'Tolulope Ade posts the job']] },
    reject: { button: 'Reject', title: 'Reject the Sales supervisor role', text: 'Ngozi Eze and Funke Adeyemi see your reason. The role is not added.', label: 'Reason (needed)', required: true, value: 'Not approved this year. The role will be reconsidered at the first-quarter review in April 2027.',
      head: 'Requisition not approved', result: 'Ngozi Eze and Funke Adeyemi have been notified. The job cannot be posted.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    back: { button: 'Return', title: 'Return it to Ngozi', text: 'Ngozi can amend and resubmit it. It stays off the jobs list until then.', label: 'Changes required (needed)', required: true, value: 'Show how the new Lagos accounts pay for this role, then resubmit it.',
      head: 'Returned to Ngozi', result: 'Ngozi Eze can amend and resubmit it. Funke Adeyemi has been notified.', rows: [['Changes required', '{text}'], ['Returned', '{at}']], tone: 'warning' },
    at: '22/12/2026, 09:20', done: 'Ngozi Eze · Grade 6 · decided 22/12/2026',
  },
  {
    key: 'req029', group: 'People', section: 'Approvals', title: 'Requisition · Sales officer, Kano', line: 'MCG/SAL/2026/029 · from Funke Adeyemi', since: 'Since 07/12',
    sub: 'MCG/SAL/2026/029 · awaiting your action since 07/12/2026, 10:10', hr: 'req-029', hrMinute: ['Approved.', '07/12/2026, 10:10'], base: 'approved',
    alert: { text: 'A vacant place and inside the budget.', tone: 'info' },
    rows: [['Role', 'Sales officer · Sales · Kano · Grade 4 · 1 place'], ['Replaces', 'Tunde Bakare, leaving 31/12/2026'], ['Places in Kano Sales', '14 approved · 12 filled · 2 vacant'], ['Pay range', '₦200,000 – ₦280,000 a month (Grade 4)'], ['Budget', 'Up to ₦3,360,000 a year · ₦6,900,000 left in the 2027 Sales salary budget']],
    minutes: [
      { who: 'Ngozi Eze', role: 'Head of Sales', badge: 'Created', when: '04/12/2026, 11:20', text: 'Replaces Tunde Bakare, who leaves on 31/12/2026.' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '07/12/2026, 10:10', text: 'Approved.' },
    ],
    approve: { button: 'Approve', title: 'Approve requisition 029', text: 'Tolulope Ade can post the job once you approve.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Requisition approved', result: 'Ngozi Eze, Funke Adeyemi and Tolulope Ade have been notified.', rows: [['Registry number', 'MCG/SAL/2026/029'], ['Signed', '{at}'], ['Next', 'Tolulope Ade posts the job (posted 09/12/2026)']] },
    reject: { button: 'Reject', title: 'Reject requisition 029', text: 'Ngozi Eze and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'Musa Bello is taking over Tunde’s accounts. Kano’s January performance will be reviewed first.',
      head: 'Requisition not approved', result: 'Ngozi Eze and Funke Adeyemi have been notified. The job is not posted.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '08/12/2026, 08:55', done: 'MCG/SAL/2026/029 · approved 08/12/2026',
  },
  {
    key: 'offer', group: 'People', section: 'Approvals', title: 'Offer · Khadija Umar', line: 'Memo MCG/HRM/2026/446 · from Funke Adeyemi', since: 'Since 10/12',
    sub: 'Memo MCG/HRM/2026/446 · awaiting your action since 10/12/2026, 11:10', base: 'approved',
    rows: [['Job', 'Sales officer · Sales · Kano · Grade 4 · Step 1'], ['Pay', '₦200,000 a month'], ['Starts', '04/01/2027'], ['From', 'Requisition MCG/SAL/2026/021 · 2 places'], ['Reply by', '18/12/2026, if approved today']],
    minutes: [
      { who: 'Tolulope Ade', role: 'HR officer', badge: 'Created', when: '10/12/2026, 10:30', text: 'Kano interviews on 09/12. Top score on the panel.' },
      { who: 'Ngozi Eze', role: 'Head of Sales', badge: 'Approved', when: '10/12/2026, 10:50', text: 'Approved.' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '10/12/2026, 11:10', text: 'Approved. Inside the Grade 4 band.' },
    ],
    approve: { button: 'Approve and sign', title: 'Approve and sign the offer', text: 'The offer letter MCG/HR/2026/0188 goes to Khadija by email and text, with a QR code.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Offer approved and sent', result: 'Khadija has the letter with its QR code. Tolulope Ade, Ngozi Eze and Funke Adeyemi have been notified.', rows: [['Letter', 'MCG/HR/2026/0188 · check code R8K2QM'], ['Approved', '{at}'], ['Reply by', '18/12/2026']] },
    reject: { button: 'Reject', title: 'Reject the offer', text: 'Nothing is sent to Khadija. Tolulope Ade, Ngozi Eze and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'Hold this offer until the January sales review on 15/01/2027.',
      head: 'Offer not approved', result: 'Nothing was sent to Khadija. Tolulope Ade, Ngozi Eze and Funke Adeyemi have been notified.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '10/12/2026, 15:20', done: 'Memo MCG/HRM/2026/446 · approved 10/12/2026, 15:20',
  },
  {
    key: 'fatima', group: 'People', section: 'Approvals', title: 'Transfer · Fatima Bako', line: 'Kano → Lagos HQ from 01/02/2027 · memo MCG/HRM/2026/437 · from Funke Adeyemi', since: 'Since 09/12',
    sub: 'Memo MCG/HRM/2026/437 · awaiting your action since 09/12/2026, 11:05', hr: 'tf-fatima', hrMinute: ['', '09/12/2026, 11:05'], base: 'approved',
    rows: [['Name', 'Fatima Bako · Customer service officer · Operations, Kano'], ['Move', 'Operations · Kano → Operations · Lagos HQ · from 01/02/2027'], ['Line manager', 'Bala Usman → Kemi Adebayo'], ['Grade and pay', 'No change'], ['Requested by', 'Bala Usman · memo MCG/HRM/2026/437']],
    minutes: [
      { who: 'Bala Usman', role: 'Head of Operations', badge: 'Created', when: 'Memo MCG/HRM/2026/437' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '09/12/2026, 11:05' },
    ],
    approve: { button: 'Approve', title: 'Approve Fatima’s transfer', text: 'Her transfer letter MCG/HR/2026/0176 is issued with a QR code. Her record changes on 01/02/2027.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Transfer approved', result: 'Fatima, Bala Usman, Kemi Adebayo and Funke Adeyemi have been notified.', rows: [['Letter', 'MCG/HR/2026/0176'], ['Approved', '{at}'], ['Record changes', '01/02/2027']] },
    reject: { button: 'Reject', title: 'Reject Fatima’s transfer', text: 'Fatima, Bala Usman and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'Kano is short of staff until the new hires start. This will be reviewed in March 2027.',
      head: 'Transfer not approved', result: 'Fatima stays in Kano. She, Bala Usman and Funke Adeyemi have been notified.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '10/12/2026, 09:30', done: 'Kano → Lagos HQ from 01/02/2027 · approved 10/12/2026',
  },
  {
    key: 'halima-tf', group: 'People', section: 'Approvals', title: 'Transfer · Halima Bello', line: 'Kano → Lagos HQ from 01/02/2027 · memo MCG/HRM/2026/438 · from Funke Adeyemi', since: 'Since 09/12', sinceTone: 'error',
    sub: 'Memo MCG/HRM/2026/438 · awaiting your action since 09/12/2026, 11:10', hr: 'tf-halima', hrMinute: ['', '09/12/2026, 11:10'], open: true,
    rows: [['Name', 'Halima Bello · Customer service officer · Operations, Kano'], ['Move', 'Operations · Kano → Operations · Lagos HQ · from 01/02/2027'], ['Line manager', 'Bala Usman → Kemi Adebayo'], ['Grade and pay', 'No change'], ['Requested by', 'Bala Usman · memo MCG/HRM/2026/438']],
    minutes: [
      { who: 'Bala Usman', role: 'Head of Operations', badge: 'Created', when: 'Memo MCG/HRM/2026/438' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '09/12/2026, 11:10' },
    ],
    approve: { button: 'Approve', title: 'Approve Halima’s transfer', text: 'Her transfer letter MCG/HR/2027/0012 is issued with a QR code. Her record changes on 01/02/2027.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Transfer approved', result: 'Halima, Bala Usman, Kemi Adebayo and Funke Adeyemi have been notified.', rows: [['Letter', 'MCG/HR/2027/0012'], ['Approved', '{at}'], ['Record changes', '01/02/2027']] },
    reject: { button: 'Reject', title: 'Reject Halima’s transfer', text: 'Halima, Bala Usman and Funke Adeyemi see your reason.', label: 'Reason (needed)', required: true, value: 'Kano is short of staff until the new hires start. This will be reviewed in March 2027.',
      head: 'Transfer not approved', result: 'Halima stays in Kano. She, Bala Usman and Funke Adeyemi have been notified.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '15/01/2027, 09:20', done: 'Kano → Lagos HQ from 01/02/2027 · decided 15/01/2027',
  },
  {
    key: 'memo087', group: 'People', section: 'Memos', title: 'Temporary staff for December', line: 'MCG/OPS/2026/087 · ₦195,000.00 · through Bala Usman and Funke Adeyemi', since: 'Sign',
    sub: 'MCG/OPS/2026/087 · to you, through Bala Usman and Funke Adeyemi', hr: 'memo-087', hrMinute: ['', '07/12/2026, 10:20'], base: 'approved',
    rows: [['From', 'Zainab Ibrahim, Customer service supervisor · Operations'], ['To', 'Adebayo Okafor, Managing Director'], ['Through', 'Bala Usman (Head of Operations), then Funke Adeyemi (HR)'], ['Date', '03/12/2026'], ['Cost', '₦195,000.00 · two temporary staff for the Kano desk from 14/12/2026'], ['Attached', 'Agency quote – Crestline Staffing.pdf · Call volumes – Kano desk, December 2025.xlsx']],
    minutesTitle: 'Minute trail',
    minutes: [
      { who: 'Zainab Ibrahim', role: 'Customer service supervisor', badge: 'Created', when: '03/12/2026' },
      { who: 'Bala Usman', role: 'Head of Operations', badge: 'Approved', when: '04/12/2026, 09:40' },
      { who: 'Funke Adeyemi', role: 'HR manager', badge: 'Approved', when: '07/12/2026, 10:20' },
    ],
    approve: { button: 'Approve and sign', title: 'Approve and sign', text: 'Your signature on file is added. Zainab, Bala Usman and Funke Adeyemi are notified.', label: 'Your minute (optional)', value: 'Approved. Two staff from 14/12 to 31/12 only.',
      head: 'Memo approved and signed', result: 'Zainab Ibrahim, Bala Usman and Funke Adeyemi have been notified.', rows: [['Registry number', 'MCG/OPS/2026/087'], ['Signed', '{at}']] },
    reject: { button: 'Return', title: 'Return for correction', text: 'It goes back to Zainab Ibrahim. Bala Usman and Funke Adeyemi see your reason.', label: 'Changes required (needed)', required: true, value: 'Get a second agency quote, then resubmit it.',
      head: 'Memo returned', result: 'Zainab Ibrahim can amend and resubmit it through Bala and Funke.', rows: [['Changes required', '{text}'], ['Returned', '{at}']], tone: 'warning' },
    at: '08/12/2026, 08:50', done: 'MCG/OPS/2026/087 · ₦195,000.00 · signed 08/12/2026, 08:50', doneBadge: 'Signed',
  },
  {
    key: 'apr', group: 'People', section: 'Memos', title: '2026 appraisal outcomes', line: 'MCG/HRM/2026/431 · from Funke Adeyemi · 47 pay changes', since: 'Sign',
    sub: 'MCG/HRM/2026/431 · from Funke Adeyemi · your signature is also the second approval for the pay changes', hr: 'apr-memo', hrMinute: ['Ratings balanced across departments.', '05/01/2027, 16:10'],
    head: { label: 'Outcomes from 01/01/2027', rows: [['Promotion · 6 staff', '+₦360,000.00 a month'], ['Step increase · 41 staff', '+₦615,000.00 a month'], ['No change · 143 staff', '—'], ['Improvement plan · 6 staff', 'from 04/01/2027'], ['All · 196 staff', '+₦975,000.00 a month']] },
    rows: [['Results shared', '12/01/2027'], ['Letters', 'Each pay change is confirmed by a letter with a QR code (for example Halima Bello’s step increase, MCG/HR/2027/0007)'], ['Payroll', 'Pay changes go into January 2027 pay']],
    minutes: [{ who: 'Funke Adeyemi', role: 'HR manager', badge: 'Created', when: '05/01/2027, 16:10', text: 'Ratings balanced across departments.' }],
    approve: { button: 'Approve and sign', title: 'Approve and sign the outcomes', text: 'This is also the second approval for the 47 pay changes. Results go to staff on 12/01/2027.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Outcomes approved and signed', result: 'Funke Adeyemi has been notified. Payroll receives the 47 pay changes for January.', rows: [['Registry number', 'MCG/HRM/2026/431'], ['Signed', '{at}'], ['Results shared', '12/01/2027']] },
    reject: { button: 'Return', title: 'Return for correction', text: 'It goes back to Funke Adeyemi. Results are not shared until you sign.', label: 'Changes required (needed)', required: true, value: 'Show the cost by department before I sign.',
      head: 'Memo returned', result: 'Funke Adeyemi can amend and resubmit it. Results are not shared yet.', rows: [['Changes required', '{text}'], ['Returned', '{at}']], tone: 'warning' },
    at: '07/01/2027, 10:00', done: 'MCG/HRM/2026/431 · 47 pay changes', doneBadge: 'Signed',
  },
  {
    key: 'ngozi-leave', group: 'People', section: 'Approvals', title: 'Leave · Ngozi Eze', line: 'Annual · 29/12 – 31/12/2026 · 3 working days', since: 'Since 04/12',
    sub: 'Heads of department send their own leave to you · sent 04/12/2026, 11:30',
    rows: [['Name', 'Ngozi Eze · Head of Sales · Lagos HQ'], ['Leave', 'Annual · 29/12/2026 – 31/12/2026 · 3 working days (01/01 is a public holiday)'], ['Balance', '12 → 9 days'], ['Covering', 'Bisi Alade · Sales supervisor'], ['Phone while away', '+234 803 412 4521']],
    note: 'After you approve, Funke Adeyemi (HR) records it.',
    approve: { button: 'Approve', title: 'Approve Ngozi’s leave', text: 'Ngozi and Funke Adeyemi are notified. Her team’s approvals wait unless she hands them over.', label: 'Your minute (optional)', value: 'Approved. Have a pleasant leave.',
      head: 'Leave approved', result: 'Ngozi Eze has been notified. Funke Adeyemi (HR) records it next.', rows: [['Leave', '29/12/2026 – 31/12/2026 · 3 working days'], ['Approved', '{at}']] },
    reject: { button: 'Reject', title: 'Reject Ngozi’s leave', text: 'Ngozi sees your reason. Her balance does not change.', label: 'Reason (needed)', required: true, value: 'Sales closes the year on 30/12. Please take 04/01 – 06/01/2027 instead.',
      head: 'Leave not approved', result: 'Ngozi Eze has been notified. Her balance stays at 12 days.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '07/12/2026, 08:45', done: 'Annual · 29/12 – 31/12/2026',
  },
  {
    key: 'funke-leave', group: 'People', section: 'Approvals', title: 'Leave · Funke Adeyemi', line: 'Annual · 18/01 – 22/01/2027 · 5 working days', since: 'Since 07/12',
    sub: 'The HR manager sends her own leave to you · sent 07/12/2026, 12:15',
    rows: [['Name', 'Funke Adeyemi · HR manager · Lagos HQ'], ['Leave', 'Annual · 18/01/2027 – 22/01/2027 · 5 working days'], ['2027 balance', '20 → 15 days'], ['Covering', 'Tolulope Ade · HR officer'], ['Phone while away', '+234 802 ••• 7316']],
    note: 'After you decide, Hauwa Sani (HR officer) records it. Funke never records her own leave.',
    approve: { button: 'Approve', title: 'Approve Funke’s leave', text: 'Funke and Hauwa Sani are notified.', label: 'Your minute (optional)', value: 'Approved.',
      head: 'Leave approved', result: 'Funke Adeyemi has been notified. Hauwa Sani (HR officer) records it next.', rows: [['Leave', '18/01/2027 – 22/01/2027 · 5 working days'], ['Approved', '{at}']] },
    reject: { button: 'Reject', title: 'Reject Funke’s leave', text: 'Funke sees your reason. Her balance does not change.', label: 'Reason (needed)', required: true, value: 'The year-end audit runs from 18/01 to 22/01. Please select dates in February.',
      head: 'Leave not approved', result: 'Funke Adeyemi has been notified. Her 2027 balance stays at 20 days.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '08/12/2026, 09:00', done: 'Annual · 18/01 – 22/01/2027',
  },
  {
    key: 'appeal', group: 'People', section: 'Approvals', title: 'Appeal · Kunle Adebisi', line: 'Written warning MCG/HR/2026/0151 · from Funke Adeyemi', since: 'Since 11/12',
    sub: 'Against written warning MCG/HR/2026/0151 · sent 11/12/2026, 14:10 · only you decide appeals', hr: 'appeal-kunle', hrMinute: ['', '11/12/2026, 14:10'], base: 'approved',
    rows: [['Name', 'Kunle Adebisi · Sales · Lagos HQ'], ['Against', 'Written warning MCG/HR/2026/0151, on file until 10/12/2027'], ['Hearing', 'Wed 09/12/2026, 10:00 · memo MCG/HRM/2026/411 · Chidi Nwosu chaired'], ['His appeal', '“I was absent on 24/11 and 25/11 because my mother was admitted to hospital in Ibadan. I called Ngozi on 24/11 and have the hospital note.”'], ['Evidence', 'Hospital note, Ibadan.pdf']],
    note: 'Funke Adeyemi sent the case file: the appeal, the panel’s minutes, the hearing letter and Kunle’s evidence. The warning stays on file until you decide.',
    approve: { button: 'Uphold the appeal', title: 'Uphold Kunle’s appeal', text: 'The written warning is removed from his file. Kunle, Ngozi Eze and Funke Adeyemi are notified.', label: 'Your minute (needed)', required: true, value: 'The hospital note confirms the emergency and Ngozi was notified that morning.',
      head: 'Appeal upheld', result: 'The written warning has been removed from Kunle’s file. Kunle, Ngozi Eze and Funke Adeyemi have been notified.', rows: [['Your minute', '{text}'], ['Decided', '{at}'], ['Case', 'Closed']] },
    reject: { button: 'Keep the panel’s decision', title: 'Keep the panel’s decision', text: 'The written warning stays on his file until 10/12/2027. Kunle, Ngozi Eze and Funke Adeyemi are notified.', label: 'Your minute (needed)', required: true, value: 'The note covers 24/11 but not 25/11, when you did not call in.',
      head: 'Panel’s decision kept', result: 'The written warning stays on Kunle’s file until 10/12/2027. Kunle, Ngozi Eze and Funke Adeyemi have been notified.', rows: [['Your minute', '{text}'], ['Decided', '{at}'], ['Case', 'Closed']], tone: 'success' },
    at: '14/12/2026, 11:30', done: 'Written warning MCG/HR/2026/0151 · decided 14/12/2026, 11:30', doneBadge: 'Decided',
  },
  /* ---------------- Admin accounts (M3, M21) ---------------- */
  {
    key: 'hauwa', group: 'People', section: 'Admin users', title: 'Admin account · Hauwa Sani', line: 'HR officer · Kano · requested by Funke Adeyemi · 02/12', since: 'Waiting',
    sub: 'Requested by Funke Adeyemi, HR manager · 02/12/2026',
    rows: [['Name', 'Hauwa Sani · HR officer · Kano · MCG-0264 · joined 01/12/2026'], ['Role', 'HR officer (admin)'], ['Access granted', 'Kano staff only: records, leave, attendance, hiring, letters'], ['Access restricted', 'Pay, bank details and IDs']],
    checks: [{ title: 'Her phone code matched her record' }, { title: 'Two-factor sign-in is on' }],
    approve: { button: 'Approve', title: 'Give Hauwa admin access?', text: 'She can start once you approve. Every change she makes is in the audit log.',
      head: 'Account approved', result: 'Hauwa Sani can now use her HR officer access. She has been notified.', rows: [['Role', 'HR officer (admin) · Kano branch only'], ['Approved', '{at}']] },
    reject: { button: 'Decline', title: 'Decline Hauwa’s admin access', text: 'Funke Adeyemi sees your reason. Hauwa keeps her employee access.', label: 'Reason (needed)', required: true, value: 'Give her employee access for her first month, then submit the request again.',
      head: 'Account declined', result: 'Declined. Funke Adeyemi can see your reason. Hauwa keeps her employee access.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '03/12/2026, 09:15', done: 'HR officer (admin) · Kano · approved 03/12/2026', base: 'approved',
  },
  {
    key: 'yetunde', group: 'People', section: 'Admin users', title: 'Admin account · Yetunde Bakare', line: 'Cooperative secretary · requested by Funke Adeyemi · 01/12', since: 'Waiting',
    sub: 'Requested by Funke Adeyemi, HR manager · 01/12/2026',
    rows: [['Name', 'Yetunde Bakare · Cooperative secretary · Lagos HQ'], ['Role', 'Cooperative secretary (admin)'], ['Access granted', 'Cooperative only: members, savings, loans and remittances'], ['Access restricted', 'Pay, bank details and IDs']],
    checks: [{ title: 'Her phone code matched her record' }, { title: 'Two-factor sign-in is on' }],
    approve: { button: 'Approve', title: 'Give Yetunde admin access?', text: 'She can start once you approve. Every change she makes is in the audit log.',
      head: 'Account approved', result: 'Yetunde Bakare can now use her cooperative access. She has been notified.', rows: [['Role', 'Cooperative secretary (admin) · cooperative only'], ['Approved', '{at}']] },
    reject: { button: 'Decline', title: 'Decline Yetunde’s admin access', text: 'Funke Adeyemi sees your reason. Yetunde keeps her employee access.', label: 'Reason (needed)', required: true, value: '',
      head: 'Account declined', result: 'Declined. Funke Adeyemi can see your reason. Yetunde keeps her employee access.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '03/12/2026, 09:20', done: 'Cooperative only · approved 03/12/2026', base: 'approved',
  },
  {
    key: 'oluwaseun', group: 'People', section: 'Admin users', title: 'Admin account · Oluwaseun Adebayo', line: 'Auditor (read only) · PKF · requested by Chidi Nwosu · 30/11', since: 'Waiting',
    sub: 'Requested by Chidi Nwosu, Finance manager · 30/11/2026',
    rows: [['Name', 'Oluwaseun Adebayo · Auditor · PKF'], ['Role', 'Auditor (read only) · until 31/03/2027'], ['Access granted', 'Payroll, accounting and compliance · read only'], ['Cannot do', 'Approve, pay, change or download staff IDs']],
    checks: [{ title: 'His email code matched' }, { title: 'Two-factor sign-in is on' }],
    approve: { button: 'Approve', title: 'Give Oluwaseun read-only access?', text: 'Access ends on 31/03/2027 automatically. Every page he opens is in the audit log.',
      head: 'Account approved', result: 'Oluwaseun Adebayo can now use his read-only access until 31/03/2027. Chidi Nwosu has been notified.', rows: [['Role', 'Auditor (read only) · until 31/03/2027'], ['Approved', '{at}']] },
    reject: { button: 'Decline', title: 'Decline Oluwaseun’s access', text: 'Chidi Nwosu sees your reason.', label: 'Reason (needed)', required: true, value: '',
      head: 'Account declined', result: 'Declined. Chidi Nwosu can see your reason.', rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '03/12/2026, 09:25', done: 'Auditor (read only) · approved 03/12/2026', base: 'approved',
  },
]

/** Done tab rows from the base story that aren't one of the items above (M1 · 09). */
export const MD_DONE_EXTRA = [{ key: 'training', title: 'Training plan 2027', line: 'Budget ₦4,800,000.00 · approved 03/12/2026', badge: 'Approved', at: '03/12/2026' }]

/** Order of the Done list (M1 · 09), newest first. */
export const MD_DONE_ORDER = ['emeka', 'appeal', 'offer', 'fatima', 'loan', 'req029', 'memo087', 'bank', 'training']

/* ---------------- Report of wrongdoing (M22) ---------------- */
export const WB = {
  code: 'WB-7Q4K-2M',
  rows: [['About', 'Fraud or theft'], ['Description of the incident', '“Cash from the front desk float is being moved to a personal account at the end of some days. I can share dates.”']] as [string, string][],
  replies: [
    { who: 'Anonymous', role: 'Sender', badge: 'Created', when: '03/12/2026' },
    { who: MD, role: 'Managing Director', badge: 'Minuted', when: '05/12/2026', text: 'An investigation has started. Please share the dates if you can.' },
    { who: 'Anonymous', role: 'Sender', badge: 'Minuted', when: '05/12/2026', text: 'The dates were 18/11, 25/11 and 02/12.' },
  ] as Minute[],
  reply: 'Thank you. The dates helped. We have changed how the float is counted.',
  close: 'Two people now count the float at the end of each day, and the matter is with the auditors.',
  at: '18/12/2026, 16:00',
}

/* ---------------- Compliance (M5) ---------------- */
export const MD_REMITTANCES: { title: string; sub: string; status: string; tone: string; due?: boolean }[] = [
  { title: 'PAYE (income tax) · Lagos · ₦3,912,400.00', sub: 'Paid 05/12/2026 · LIRS-PAYE-5520194377', status: 'Confirmed', tone: 'success' },
  { title: 'PAYE · Kano · ₦2,148,750.00', sub: 'Paid 09/12/2026 · KIRS/PAYE/1126/88210', status: 'Confirmed', tone: 'success' },
  { title: 'Pension · 6 PFAs · ₦9,240,300.00', sub: 'Paid 02/12/2026 through PenCom’s PCRS', status: 'Confirmed', tone: 'success' },
  { title: 'NHF · ₦640,500.00', sub: 'National Housing Fund · due 25/12, Christmas Day, so pay by 24/12 · with Chidi Nwosu', status: 'Due', tone: 'warning', due: true },
  { title: 'NSITF · ₦684,500.00', sub: 'Paid 01/12/2026', status: 'Confirmed', tone: 'success' },
]
export const MD_CERTS = [
  { key: 'nsitf', title: 'NSITF compliance certificate', sub: 'Renewed 08/12/2026 · Amaka Obi', status: 'Valid', tone: 'success' },
  { key: 'pension', title: 'Pension compliance certificate', sub: 'Valid until 31/12/2026 · renewal sent 15/12 · Amaka Obi', status: 'Renewing', tone: 'warning' },
  { key: 'itf', title: 'ITF compliance certificate', sub: 'Valid until 31/03/2027 · ITF 2026 paid 28/03/2026', status: 'Valid', tone: 'success' },
]
export const MD_RETURNS = [
  { title: 'Form H1 · Lagos State (2026)', sub: 'Annual PAYE return · filed 21/12/2026', status: 'Filed', tone: 'success' },
  { title: 'Form H1 · Kano State (2026)', sub: 'Outstanding corrections · due 31/01/2027 · Ibrahim Musa', status: 'To correct', tone: 'warning' },
]

/* ---------------- Company rules (M4) ---------------- */
export const MD_SECOND = [
  ['Pay run before pay-out', 'Finance review by Chidi Nwosu, then Adebayo Okafor (MD) or Olumide Bankole (Executive Director)'],
  ['Bank account changes', 'Adebayo Okafor (MD) or Olumide Bankole (Executive Director)'],
  ['Adding someone to payroll', 'Adebayo Okafor (MD) or Olumide Bankole (Executive Director)'],
  ['Pay changes and salary structures', 'Adebayo Okafor (MD) or Olumide Bankole (Executive Director)'],
  ['Loan and advance payouts', 'Chidi Nwosu (finance controller)'],
  ['Final settlements', 'Adebayo Okafor (MD) or Olumide Bankole (Executive Director)'],
  ['Statutory payments', 'Chidi Nwosu (finance controller)'],
]
export const MD_LIMITS = (oneOff: string, to: string) => [
  ['Staff loans and salary advances', 'Also go to Adebayo Okafor (MD), any amount'],
  ['Staff loan', 'Not allowed above ₦1,000,000'],
  ['Salary advance', 'Not allowed above one month’s pay'],
  ['Overtime above 40 hours in a month', 'Also goes to Funke Adeyemi (HR)'],
  ['Offer outside the pay band', 'Also goes to Adebayo Okafor (MD), any amount'],
  [`One-off payment above ₦${oneOff}`, `Also goes to ${to}`],
  ['Expense claim above ₦100,000', 'Also goes to Chidi Nwosu (Finance)'],
]
export const MD_RULE_TO = [
  { value: 'Adebayo Okafor (MD)', label: 'Adebayo Okafor (MD)' },
  { value: 'Olumide Bankole (Executive Director)', label: 'Olumide Bankole (Executive Director)' },
  { value: 'Chidi Nwosu (Finance manager)', label: 'Chidi Nwosu (Finance manager)' },
]

/* ---------------- Admin users (M23) ---------------- */
export const MD_ADMINS: { key: string; name: string; title: string; sub: string; badge?: string; tone?: string }[] = [
  { key: 'adebayo', name: 'Adebayo Okafor', title: 'Managing Director', sub: 'Client super admin · you', badge: 'Super admin', tone: 'success' },
  { key: 'olumide', name: 'Olumide Bankole', title: 'Executive Director', sub: 'Client super admin', badge: 'Super admin', tone: 'success' },
  { key: 'funke', name: 'Funke Adeyemi', title: 'HR manager', sub: 'HR manager (admin) · all staff' },
  { key: 'tolulope', name: 'Tolulope Ade', title: 'HR officer', sub: 'Recruitment' },
  { key: 'hauwa', name: 'Hauwa Sani', title: 'HR officer', sub: 'Kano staff only · approved 03/12/2026' },
  { key: 'ibrahim', name: 'Ibrahim Musa', title: 'Payroll officer', sub: 'Payroll' },
  { key: 'chidi', name: 'Chidi Nwosu', title: 'Finance manager', sub: 'Finance controller' },
  { key: 'yetunde', name: 'Yetunde Bakare', title: 'Cooperative secretary', sub: 'Cooperative only' },
  { key: 'amaka', name: 'Amaka Obi', title: 'Compliance officer', sub: 'Compliance and vault' },
  { key: 'oluwaseun', name: 'Oluwaseun Adebayo', title: 'Auditor, PKF', sub: 'Read only · until 31/03/2027', badge: 'Time-limited', tone: 'warning' },
]

/* ---------------- Reports (M25) ---------------- */
export const MD_REPORTS: [string, string, string?][] = [
  ['Payroll register', 'Every employee’s pay, month by month'],
  ['Payroll cost by department and pay item', 'Gross, employer costs, by cost centre', '/md/reports/cost'],
  ['Variance month on month', 'What changed and why'],
  ['Statutory liabilities and their age', 'Amounts owed to each authority, by age'],
  ['Loan and advance ageing', 'Balances by age of loan'],
  ['Cooperative trial balance', 'Deductions against what was paid to the society'],
]
export const MD_COST: [string, string, string, string][] = [
  ['Sales · Lagos', '62', '₦21,604,000.00', '₦1,620,300.00'],
  ['Sales · Kano', '31', '₦9,822,000.00', '₦736,650.00'],
  ['Operations · Kano', '57', '₦19,884,000.00', '₦1,491,300.00'],
  ['Other departments', '57', '₦22,750,224.07', '₦1,312,352.27'],
]

/* ---------------- Audit log (M26) ---------------- */
export const MD_AUDIT: { title: string; sub: string; key?: string }[] = [
  { key: 'rule', title: 'You changed the one-off payment limit to ₦500,000', sub: '22/12/2026, 10:05 · signed' },
  { key: 'support', title: 'You allowed WorkMerate support in for 4 hours', sub: '22/12/2026, 09:25 · ticket WM-SUP-20418' },
  { key: 'run', title: 'You approved the December 2026 pay run', sub: '22/12/2026, 09:05 · MCG/FIN/2026/471' },
  { title: 'You approved Emeka Obi’s salary advance', sub: '18/12/2026, 14:20' },
  { title: 'You decided Kunle Adebisi’s appeal', sub: '14/12/2026, 11:30' },
  { title: 'You approved Hauwa Sani’s admin account', sub: '03/12/2026, 09:15' },
]

/* ---------------- Memos (M1 · 24, 29, 31) ---------------- */
export const MD_CIRCULAR = {
  ref: 'MCG/ADM/2026/208', title: 'New closing time for the Kano branch from 04/01/2027',
  says: 'From Monday 04/01/2027 the Kano branch will close at 17:30 instead of 17:00, Monday to Friday. Shift times change to 08:30 – 17:30. Pay does not change.',
  notYet: [['Aminat Yusuf', 'Customer service · Kano · opened 03/12, not confirmed'], ['Yusuf Garba', 'Sales · Kano · on leave 03/12 – 09/12, not opened']] as [string, string][],
}

/* ---------------- Support access (M27) ---------------- */
export const MD_VISITS: [string, string][] = [
  ['14/10/2026, 10:12 – 12:05 · Tolu Adewale', 'Read only · Payroll › Pay runs › September (6 pages) · WM-SUP-19702'],
  ['02/03/2026, 15:40 – 16:31 · Emeka Nnaji', 'Read only · Settings › Statutory (3 pages) · WM-SUP-15231'],
]

/* ---------------- Tender packs (M6) ---------------- */
/** When WorkMerate support's access ends, for the time they asked for (allowed at 09:25). */
export const supportUntil = (how = '4 hours') => (how === '2 hours' ? '11:25' : how === '1 working day' ? '09:25 on 23/12/2026' : '13:25')
export const TENDER = {
  title: 'FCT Water Board · consultancy services', to: 'procurement@fctwaterboard.gov.ng', until: '18/12/2026', at: '09/12/2026, 16:20',
  reason: 'Use the audited 2025 accounts, not the draft.',
}

/* ---------------- Notifications (M1 · 12/13) ---------------- */
export const MD_NOTES_BASE = [
  { id: 'md-n-run', icon: 'Stamp', title: 'December pay run is ready for your second approval', sub: 'Chidi Nwosu reviewed it · 17:20', time: '21/12/2026', to: '/md/approvals/md-run', group: 'Yesterday · 21/12/2026', unread: true, key: 'run' },
  { id: 'md-n-settle', icon: 'UserMinus', title: 'Tunde Bakare’s final settlement needs your second approval', sub: 'From Ibrahim Musa · 14:30', time: '21/12/2026', to: '/md/approvals/md-settle', group: 'Yesterday · 21/12/2026', unread: true, key: 'settle' },
  { id: 'md-n-nhf', icon: 'Bank', title: 'NHF for November is due on 25/12', sub: 'Chidi Nwosu is approving it · 11:20', time: '21/12/2026', to: '/md/compliance', group: 'Yesterday · 21/12/2026', unread: true },
  { id: 'md-n-sup', icon: 'HourglassMedium', title: 'The Sales supervisor requisition has waited 19 days', sub: 'Reminder · 08:00', time: '21/12/2026', to: '/md/approvals/sup', group: 'Yesterday · 21/12/2026', unread: false, key: 'sup' },
  { id: 'md-n-emeka', icon: 'CheckCircle', title: 'You approved Emeka Obi’s salary advance', sub: '18/12/2026', time: '18/12/2026', to: '/md/approvals?tab=done', group: 'Earlier', unread: false },
  { id: 'md-n-nsitf', icon: 'Certificate', title: 'NSITF certificate renewed', sub: 'Amaka Obi uploaded it · 08/12/2026', time: '08/12/2026', to: '/md/compliance/nsitf', group: 'Earlier', unread: false },
]
