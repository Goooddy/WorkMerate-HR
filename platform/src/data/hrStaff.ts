// HR manager · page 4 story data (Figma "Role · HR manager · 4 · Staff, onboarding, hiring and letters").
// Where a screen shows a figure, the screen wins: these are copied from the frames.

export type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral' | undefined

export interface StaffRow { id: string; initials: string; name: string; title: string; staffId: string; dept: string; branch: string; grade: string; joined: string; status: string; tone: Tone }

/** H2 · 01: the first page of the directory, A to Z. */
export const STAFF: StaffRow[] = [
  { id: 'aisha', initials: 'AL', name: 'Aisha Lawal', title: 'Sales officer', staffId: 'MCG-0231', dept: 'Sales', branch: 'Kano', grade: 'Grade 4 · Step 2', joined: '04/05/2026', status: 'Active', tone: 'success' },
  { id: 'adebayo', initials: 'AO', name: 'Adebayo Okafor', title: 'Managing Director', staffId: 'MCG-0001', dept: 'Management', branch: 'Lagos HQ', grade: 'Grade 12 · Step 1', joined: '02/01/2014', status: 'Active', tone: 'success' },
  { id: 'bala', initials: 'BU', name: 'Bala Usman', title: 'Head of Operations', staffId: 'MCG-0044', dept: 'Operations', branch: 'Kano', grade: 'Grade 9 · Step 3', joined: '15/08/2017', status: 'Active', tone: 'success' },
  { id: 'chidi', initials: 'CN', name: 'Chidi Nwosu', title: 'Finance manager', staffId: 'MCG-0058', dept: 'Finance', branch: 'Lagos HQ', grade: 'Grade 9 · Step 2', joined: '03/02/2018', status: 'Active', tone: 'success' },
  { id: 'fatima', initials: 'FB', name: 'Fatima Bako', title: 'Customer service officer', staffId: 'MCG-0203', dept: 'Operations', branch: 'Kano', grade: 'Grade 5 · Step 1', joined: '10/01/2025', status: 'Active', tone: 'success' },
  { id: 'funke', initials: 'FA', name: 'Funke Adeyemi', title: 'HR manager', staffId: 'MCG-0071', dept: 'Human resources', branch: 'Lagos HQ', grade: 'Grade 9 · Step 1', joined: '01/06/2019', status: 'Active', tone: 'success' },
  { id: 'halima', initials: 'HB', name: 'Halima Bello', title: 'Customer service officer', staffId: 'MCG-0187', dept: 'Operations', branch: 'Kano', grade: 'Grade 5 · Step 2', joined: '06/03/2023', status: 'Active', tone: 'success' },
  { id: 'zainab', initials: 'ZI', name: 'Zainab Ibrahim', title: 'Customer service supervisor', staffId: 'MCG-0158', dept: 'Operations', branch: 'Kano', grade: 'Grade 5 · Step 1', joined: '11/09/2022', status: 'Active', tone: 'success' },
  { id: 'ibrahim', initials: 'IM', name: 'Ibrahim Musa', title: 'Payroll officer', staffId: 'MCG-0112', dept: 'Finance', branch: 'Lagos HQ', grade: 'Grade 6 · Step 2', joined: '14/09/2021', status: 'Active', tone: 'success' },
  { id: 'kunle', initials: 'KA', name: 'Kunle Adebisi', title: 'Sales officer', staffId: 'MCG-0149', dept: 'Sales', branch: 'Lagos HQ', grade: 'Grade 4 · Step 4', joined: '20/07/2022', status: 'Active', tone: 'success' },
  { id: 'ngozi', initials: 'NE', name: 'Ngozi Eze', title: 'Head of Sales', staffId: 'MCG-0062', dept: 'Sales', branch: 'Lagos HQ', grade: 'Grade 9 · Step 1', joined: '11/04/2018', status: 'Active', tone: 'success' },
  { id: 'tunde', initials: 'TB', name: 'Tunde Bakare', title: 'Sales officer', staffId: 'MCG-0166', dept: 'Sales', branch: 'Kano', grade: 'Grade 4 · Step 3', joined: '05/12/2022', status: 'Leaving 31/12', tone: 'neutral' },
]

/** H2 · 06: joined this month. Bello Sule is the person added in H2 · 13. */
export const STAFF_NEW: StaffRow[] = [
  { id: 'hauwa', initials: 'HS', name: 'Hauwa Sani', title: 'HR officer', staffId: 'MCG-0264', dept: 'Human resources', branch: 'Kano', grade: 'Grade 5 · Step 1', joined: '01/12/2026', status: 'On probation', tone: 'warning' },
  { id: 'bello', initials: 'BS', name: 'Bello Sule', title: 'Driver', staffId: 'MCG-0265', dept: 'Operations', branch: 'Kano', grade: 'Grade 3 · Step 2', joined: '01/12/2026', status: 'On probation', tone: 'warning' },
]

/** H2 · 07 */
export const STAFF_LEAVING = [
  { id: 'tunde', initials: 'TB', name: 'Tunde Bakare', title: 'Sales officer', staffId: 'MCG-0166', dept: 'Sales · Kano', how: 'Resignation', last: '31/12/2026', status: 'Clearance 4 of 6', tone: 'warning' as Tone, to: '/hr/exit/tunde' },
  { id: 'peter', initials: 'PO', name: 'Peter Okon', title: 'Sales officer', staffId: 'MCG-0172', dept: 'Sales · Lagos', how: 'Dismissal (panel 15/12)', last: 'To be decided', status: 'Suspended', tone: 'error' as Tone, to: '/hr/relations' },
  { id: 'sani', initials: 'SA', name: 'Sani Abdullahi', title: 'Driver', staffId: 'MCG-0009', dept: 'Operations · Kano', how: 'Retirement at 60', last: '28/02/2027', status: 'Starts 01/01/2027', tone: 'info' as Tone, to: '/hr/exit/sani' },
]

/** H2 · 03: change requests. Halima's bank change is the full story; the other two are short. */
export interface ChangeReq { id: string; initials: string; who: string; line: string; date: string; title: string; sent: string; table: [string, string, string][]; checks: { ok: boolean; title: string; sub?: string }[]; note?: string; toMd?: boolean; reqId?: string }
export const CHANGE_REQS: ChangeReq[] = [
  {
    id: 'bank-halima', initials: 'HB', who: 'Halima Bello', line: 'Bank account · needs second approval', date: '02/12', toMd: true, reqId: 'BNK-0412',
    title: 'Halima Bello wants to change her bank account', sent: 'Sent from her phone on 02/12/2026, 19:42 · MCG-0187',
    table: [['Bank', 'GTBank', 'Access Bank'], ['Account number', '••••••4412', '••••••7781'], ['Account name', 'HALIMA BELLO', 'HALIMA BELLO']],
    checks: [
      { ok: true, title: 'Account name matches her record', sub: 'Checked with the bank (NIBSS name check) on 02/12/2026' },
      { ok: true, title: 'She confirmed it with the code sent to her phone', sub: '+234 803 ••• 4521 · the number on her record' },
      { ok: true, title: 'No other bank change in the last 12 months' },
    ],
    note: 'If you approve, Adebayo Okafor (MD) gives the second approval. Approved by 15/12/2026, it is used from the December pay run (24/12). Halima receives an SMS either way.',
  },
  {
    id: 'addr-musa', initials: 'MD', who: 'Musa Danjuma', line: 'Home address', date: '01/12',
    title: 'Musa Danjuma wants to change his home address', sent: 'Sent from his phone on 01/12/2026, 08:20 · MCG-0207',
    table: [['Home address', '22 Ibrahim Taiwo Road, Kano', '5 Sokoto Road, Nassarawa, Kano']],
    checks: [{ ok: true, title: 'He confirmed it with the code sent to his phone', sub: 'The number on his record' }],
  },
  {
    id: 'kin-fatima', initials: 'FB', who: 'Fatima Bako', line: 'Next of kin', date: '28/11',
    title: 'Fatima Bako wants to change her next of kin', sent: 'Sent from her phone on 28/11/2026, 17:05 · MCG-0203',
    table: [['Next of kin', 'Aminu Bako · father', 'Sadiq Bako · brother'], ['Phone', '+234 803 ••• 1120', '+234 809 ••• 4471']],
    checks: [{ ok: true, title: 'She confirmed it with the code sent to her phone', sub: 'The number on her record' }],
  },
]
/** H2 · 21: what the bank says when the name doesn't match (the "things go wrong" login). */
export const BANK_WRONG_NAME = { title: 'Account name does not match her record', sub: 'Access Bank says HALIMA B. MUSA · her record says Halima Bello' }
export const BANK_REJECT_REASON = 'The account name at Access Bank is “HALIMA B. MUSA”. It does not match your HR record, “Halima Bello”.'

/** Halima's profile tabs (H2 · 02, 08 – 12, 16 – 20). */
export const PROFILE_TABS = [
  ['overview', 'Overview'], ['job', 'Job and pay'], ['personal', 'Personal'], ['bank', 'Bank and IDs'], ['people', 'People'], ['benefits', 'Benefits'],
  ['leave', 'Leave'], ['loans', 'Loans'], ['performance', 'Performance'], ['discipline', 'Discipline'], ['documents', 'Documents'], ['history', 'History'],
] as const
export type ProfileTab = (typeof PROFILE_TABS)[number][0]

type Rows = [string, string][]
export interface Card { title: string; rows?: Rows; change?: boolean; note?: string }
export const HALIMA_PROFILE: Record<string, Card[]> = {
  job: [
    { title: 'Job', change: true, rows: [['Position', 'Customer service officer'], ['Department · branch', 'Operations · Kano, Bompai Road'], ['Line manager', 'Bala Usman, Head of Operations'], ['Employment', 'Permanent · confirmed 04/09/2023'], ['Notice period', '1 month'], ['Clock-in site', 'Kano · Bompai Road · 08:00 shift']] },
    { title: 'Pay', rows: [['Grade', 'Grade 5 · Step 2'], ['Monthly gross', '₦•••,••• · Show'], ['Basic, housing, transport', 'Hidden · Show'], ['Pension base', 'Basic + housing + transport'], ['Next review', '2027 appraisal cycle']] },
  ],
  personal: [
    { title: 'Personal details', change: true, rows: [['Full name', 'Halima Bello'], ['Date of birth', '••/••/1994 · Show'], ['Marital status', 'Married'], ['State of origin', 'Kano'], ['Home address', '14 Zoo Road, Kano']] },
    { title: 'Contact', rows: [['Phone', '+234 803 ••• 4521'], ['Work email', 'halima.bello@mcgeorgeconsulting.com'], ['Personal email', 'h•••••@gmail.com']] },
    { title: 'Next of kin and guarantors', rows: [['Next of kin', 'Abdullahi Bello · spouse · +234 806 ••• 1190'], ['Guarantor 1', 'Alhaji Sani Musa · form on file 01/03/2023'], ['Guarantor 2', 'Mrs Rakiya Idris · form on file 01/03/2023']] },
  ],
  bank: [
    { title: 'Salary account', rows: [['Bank', 'GTBank · ••••4412'], ['Account name', 'HALIMA BELLO · matches the record'], ['Change waiting', 'Access Bank · ••••7781 · with HR since 02/12/2026']] },
    { title: 'IDs', rows: [['BVN', '•••••••3321 · Show'], ['NIN', '•••••••0457 · Show'], ['Tax ID', '••••••8830 · Kano State IRS · Show'], ['Pension', 'Stanbic IBTC · PEN••••••4471'], ['NHF number', '••••2290']] },
  ],
  benefits: [
    { title: 'Health insurance (HMO)', rows: [['Plan', 'Hygeia HMO · Silver'], ['Member ID', 'HYG-••••-2281'], ['Her hospital', 'Kano Clinic, Zoo Road'], ['Valid until', '31/03/2027'], ['Family', 'Abdullahi Bello (spouse) · awaiting your action']] },
    { title: 'Group life', rows: [['Insurer', 'Leadway Assurance · policy MCG-GL-2026'], ['Cover', '₦11,160,000 · 3 × her annual pay'], ['Renews', '31/12/2026']] },
    { title: 'Pension and housing fund', rows: [['Pension', 'Stanbic IBTC Pension · PEN••••••4471 · 8% + 10%'], ['Additional pension', '₦10,000 a month from January 2027 · recorded 05/12/2026'], ['National Housing Fund (NHF)', 'Stops from January 2027 · recorded 05/12/2026']] },
  ],
  loans: [
    { title: 'Cooperative', rows: [['Member', 'McGeorge Staff Cooperative · since 2024'], ['Saves', '₦20,000 a month · savings ₦260,000']] },
    { title: 'Deductions against the one-third limit', rows: [['Monthly pay', '₦310,000 · one-third is ₦103,333'], ['Now', '₦70,000 · staff loan ₦50,000 and cooperative ₦20,000'], ['Remaining capacity', '₦33,333 a month']] },
  ],
  performance: [
    { title: '2026 appraisal', rows: [['Self-review', 'Sent 04/12/2026'], ['Bala Usman’s review', 'Due 18/12/2026'], ['Results shared', '12/01/2027, after HR balances and the MD signs']] },
    { title: 'Probation', rows: [['Confirmed', '04/09/2023']] },
  ],
}
export const HALIMA_OVERVIEW = {
  job: [['Position', 'Customer service officer'], ['Department · branch', 'Operations · Kano, Bompai Road'], ['Line manager', 'Bala Usman, Head of Operations'], ['Grade', 'Grade 5 · Step 2'], ['Employment', 'Permanent · confirmed 04/09/2023'], ['Joined', '06/03/2023 · 3 years, 9 months']] as Rows,
  pay: [['Monthly gross', '₦•••,••• · Show'], ['Bank', 'GTBank · ••••4412'], ['Pension', 'Stanbic IBTC Pension · PEN••••••4471'], ['Tax ID', '••••••8830 · Kano State IRS']] as Rows,
  contact: [['Phone', '+234 803 ••• 4521'], ['Work email', 'halima.bello@mcgeorgeconsulting.com'], ['Home address', '14 Zoo Road, Kano'], ['Next of kin', 'Abdullahi Bello · spouse · +234 806 ••• 1190']] as Rows,
  now: [['Leave', 'Annual 22/12 – 31/12 · approved'], ['Leave left', '8 of 20 annual days'], ['Staff loan', '₦600,000 · first deduction 25/01/2027'], ['Cooperative', 'Member · saves ₦20,000 a month'], ['Discipline', 'Nothing on file']] as Rows,
  complete: [[true, 'BVN and NIN checked'], [true, 'Bank name matches'], [true, 'Pension PIN and PFA'], [true, 'Tax ID'], [true, '2 guarantor forms'], [false, 'Medical certificate expires 06/03/2027']] as [boolean, string][],
}
export const HALIMA_PAY_HISTORY = [['01/01/2026', 'Step 2 (appraisal)', 'Adebayo Okafor (MD)'], ['04/09/2023', 'Confirmed', 'Funke Adeyemi'], ['06/03/2023', 'Joined · Step 1', 'Adebayo Okafor (MD)']]
/** Same record as BASE.halima in leave.ts and Halima's row in BALANCES (hrWork.ts): keep the three in step. */
export const HALIMA_LEAVE = [['Annual', '20', '6', '6', '8'], ['Sick', '12', '1', '0', '11'], ['Casual', '5', '2', '0', '3']]
export const HALIMA_ATTENDANCE: Rows = [['This month', '3 of 3 days on time'], ['November', '19 of 21 on time · 2 late · 0 absent'], ['Overtime in 2026', '14 hours approved'], ['Site', 'Kano · Bompai Road']]
export const HALIMA_GUARANTORS = ['Musa Bello', 'Aisha Lawal']
export const HALIMA_DOCS = [
  ['CV', 'PDF · 210 KB', '01/02/2023', '—', 'On file'], ['BSc certificate · Bayero University', 'PDF · 1.1 MB', '01/02/2023', '—', 'Checked'],
  ['NYSC discharge certificate', 'PDF · 640 KB', '01/02/2023', '—', 'Checked'], ['Offer letter', 'MCG/HR/2023/0031', '14/02/2023', '—', 'Signed'],
  ['Guarantor forms (2)', 'PDF · 2 files', '01/03/2023', '—', 'On file'], ['Medical certificate', 'PDF · 380 KB', '06/03/2023', '06/03/2027', 'Expires in 3 months'],
  ['Confirmation letter', 'MCG/HR/2023/0098', '04/09/2023', '—', 'Issued'], ['Employment letter', 'MCG/HR/2026/0145', '20/11/2026', '—', 'Issued'],
]
/** H2 · 04 */
export const HALIMA_HISTORY: { when: string; what: string; change: string; by: string; how: string; approved: string; kind: string }[] = [
  { when: '02/12/2026', what: 'Bank account', change: 'GTBank ••••4412 → Access Bank ••••7781', by: 'Halima Bello', how: 'request', approved: 'Waiting for HR, then MD', kind: 'bank' },
  { when: '12/06/2026', what: 'Home address', change: '6 Ibrahim Taiwo Road → 14 Zoo Road, Kano', by: 'Halima Bello', how: 'request', approved: 'Funke Adeyemi', kind: 'personal' },
  { when: '01/01/2026', what: 'Grade', change: 'Grade 5 · Step 1 → Step 2', by: 'Funke Adeyemi', how: 'annual step', approved: 'Adebayo Okafor', kind: 'job' },
  { when: '01/01/2026', what: 'Monthly gross', change: 'Hidden · Show', by: 'Ibrahim Musa', how: 'pay review', approved: 'Adebayo Okafor (second approval)', kind: 'pay' },
  { when: '04/09/2023', what: 'Employment', change: 'On probation → Permanent', by: 'Funke Adeyemi', how: 'confirmation', approved: 'Bala Usman, Adebayo Okafor', kind: 'job' },
  { when: '06/03/2023', what: 'Record created', change: 'From onboarding · offer MCG/HR/2023/0172', by: 'Funke Adeyemi', how: '', approved: 'Adebayo Okafor', kind: 'job' },
]

/** H2 · 24 */
export const ORG = {
  md: ['Adebayo Okafor', 'Managing Director · Lagos HQ', 'adebayo'],
  depts: [
    { name: 'Sales · 93', people: [['Ngozi Eze', 'Head of Sales · Lagos', 'ngozi'], ['Bisi Alade', 'Sales supervisor · Lagos', '']] },
    { name: 'Operations · 87', people: [['Bala Usman', 'Head of Operations · Kano', 'bala'], ['Zainab Ibrahim', 'Customer service supervisor · Kano', '']] },
    { name: 'Finance · 12', people: [['Chidi Nwosu', 'Finance manager · Lagos', 'chidi'], ['Ibrahim Musa', 'Payroll officer · Lagos', 'ibrahim']] },
    { name: 'Human resources · 4', people: [['Funke Adeyemi (you)', 'HR manager · Lagos', 'funke'], ['Tolulope Ade', 'HR officer · Lagos', '']] },
    { name: 'Administration · 9', people: [['Amaka Obi', 'Compliance officer · Lagos', '']] },
  ],
}

/** S2 · 10 – 13 */
export const ACC_WAITING = [
  { id: 'hauwa', initials: 'HS', name: 'Hauwa Sani', email: 'hauwa.sani@gmail.com', job: 'HR officer', where: 'Human resources · Kano', check: 'Phone and birth date match', ok: true, at: '01/12/2026, 18:05', staffId: 'MCG-0264' },
  { id: 'emeka', initials: 'EO', name: 'Emeka Obi', email: 'emeka.obi@yahoo.com', job: 'Store assistant', where: 'Operations · Kano', check: 'Phone and birth date match', ok: true, at: '02/12/2026, 18:05', staffId: 'MCG-0266' },
  { id: 'kemi', initials: 'KO', name: 'Kemi Ojo', email: 'kemiojo88@gmail.com', job: 'Accounts officer', where: 'Finance · Lagos HQ', check: 'Birth date: 3rd try', ok: false, at: '01/12/2026, 10:12', staffId: 'MCG-0267' },
]
export const ACC_APPROVED = [
  ['KN', 'Kelechi Nwankwo', 'Sales officer · Kano', 'MCG-0249', 'Approved 18/11/2026'], ['ID', 'Ibrahim Danjuma', 'Store keeper · Lagos', 'MCG-0258', 'Approved 04/08/2026'],
  ['PU', 'Peace Uche', 'Sales officer · Lagos', 'MCG-0262', 'Approved 19/06/2026'], ['AL', 'Aisha Lawal', 'Sales officer · Kano', 'MCG-0231', 'Approved 05/05/2026'],
]
export const ACC_DECLINED = [
  ['GU', 'Grace Udoh', 'Sales officer · Lagos', 'MCG-0250', 'Phone on record is out of date', 'Declined 18/11/2026'],
  ['N', 'Not on our records', '+234 812 ••• 7730', '—', 'Date of birth did not match 3 times', 'Declined 21/11/2026'],
]
export const ACC_INVITED = [
  ['IC', 'Ifeoma Chukwu', 'Accountant · Lagos HQ', 'Invited 02/12/2026'],
  ['BS', 'Bello Sule', 'Driver · Kano', 'Invited 01/12/2026'],
]
export const ACC_DECLINE_REASON = 'Your date of birth did not match. Please visit HR with your ID so we can check your record.'

/* ---------------- Onboarding (H17 · 01 – 05, H1 · 05 – 07) ---------------- */
export const ONBOARDING = [
  { group: 'Starting soon', name: 'Ifeoma Chukwu', sub: 'Accountant, Lagos HQ · starts 04/01/2027 · 0 of 7 tasks', status: 'Not started', tone: 'neutral' as Tone, to: '' },
  { group: 'Starting soon', name: 'Khadija Umar', sub: 'Sales officer, Kano · starts 04/01/2027 · 0 of 7 tasks', status: 'Not started', tone: 'neutral' as Tone, to: '' },
  { group: 'In progress', name: 'Hauwa Sani', sub: 'HR officer, Kano · started 01/12/2026 · 5 of 7 tasks', status: '5/7', tone: 'warning' as Tone, to: '' },
  { group: 'Done this year', name: 'Aisha Lawal', sub: 'Sales officer, Kano · started 04/05/2026 · added to payroll 28/04/2026', status: 'Done', tone: 'success' as Tone, to: '/hr/onboarding/aisha' },
]
export const AISHA_CHECKS = [
  ['BVN', 'Name and date of birth match her offer: Aisha Lawal, 14/03/1998.'],
  ['NIN', 'Matches her BVN record.'],
  ['Bank account', 'GTBank ****4412. Account name AISHA LAWAL matches.'],
  ['Pension', 'RSA PIN confirmed with Stanbic IBTC Pension.'],
]
export const AISHA_TASKS = [
  ['Send account invitation', 'Automatic when she accepted', 'WM', 'WorkMerate HR', 'Automatic', '22/04', 'Done'],
  ['Guarantor forms', '2 guarantors', 'AL', 'Aisha Lawal', 'New hire', '30/04', '1 of 2'],
  ['Medical fitness certificate', '', 'AL', 'Aisha Lawal', 'New hire', '30/04', 'Done'],
  ['Payroll checks', 'BVN, NIN, bank, pension, tax ID', 'FA', 'Funke Adeyemi', 'HR', '30/04', '4 of 5'],
  ['Issue phone and motorbike', 'Assets', 'YG', 'Yusuf Garba', 'Admin', '04/05', 'Not started'],
  ['Plan first-week route', '', 'NE', 'Ngozi Eze', 'Head of Sales', '04/05', 'Not started'],
]
export const AISHA_RECORD: Rows = [['Staff ID', 'MCG-0231'], ['Department', 'Human resources · Kano'], ['Grade', 'Grade 4 · Step 2'], ['Gross a month', '₦220,000'], ['Bank', 'GTBank ****4412'], ['First payroll', 'May 2026 · pay date 29/05/2026']]
export const AISHA_TAX_EX = { reason: 'Applied for a tax ID, waiting for Kano IRS', details: 'She applied at the Kano IRS Nassarawa office on 24/04/2026. Acknowledgement slip uploaded.', by: '29/05/2026' }
export const AISHA_DOCS = {
  signed: [['Contract', 'Signed 27/04/2026 · she typed her full name'], ['Non-disclosure agreement (NDA)', 'Signed 27/04/2026']],
  uploaded: [['Guarantor forms · 2', 'Checked by HR on 28/04/2026'], ['Medical fitness report', 'Kano Clinic · 25/04/2026'], ['Passport photo', 'Uploaded 26/04/2026'], ['Certificates', 'Reused from her application · nothing retyped']],
  cover: [['Health insurance (HMO)', 'Hygeia HMO · Silver · Kano Clinic, Zoo Road · from 04/05/2026'], ['Group life', 'Leadway Assurance · added to policy MCG-GL-2026']] as Rows,
}
export const ASSET_ITEMS = ['Laptop · HP ProBook 450', 'Staff ID card', 'Phone · Tecno Spark 20', 'Uniform · 2 sets', 'Headset · Jabra Evolve2']

/* ---------------- Recruitment (H1 · 01, 02, 04, 08 – 11) ---------------- */
// H1 · 01, 08, 10 (Figma 17/12): recruitment as it stands in December 2026.
export const REC_KPIS = [['Open jobs', '2', ''], ['Applicants since 01/11', '47', ''], ['Interviews this week', '5', ''], ['Offers awaiting reply', '0', '']]
export const JOBS = [
  { title: 'Store keeper', where: 'Operations · Kano · Grade 3', status: 'Live', tone: 'success' as Tone, apps: '9', closes: '31/12/2026', mgr: ['BU', 'Bala Usman', 'Head of Operations'] },
  { title: 'Sales officer', where: 'Sales · Kano · Grade 4 · MCG/SAL/2026/029', status: 'Approved · not posted', tone: 'warning' as Tone, apps: '—', closes: '—', mgr: ['NE', 'Ngozi Eze', 'Head of Sales'], post: true },
  { title: 'Sales officer', where: 'Sales · Kano · Grade 4 · MCG/SAL/2026/021', status: 'Interviewing', tone: 'info' as Tone, apps: '38', closes: '30/11/2026', mgr: ['NE', 'Ngozi Eze', 'Head of Sales'], offer: true },
  { title: 'Accountant', where: 'Finance · Lagos HQ · Grade 6', status: 'Filled', tone: 'neutral' as Tone, apps: '46', closes: '15/10/2026', mgr: ['CN', 'Chidi Nwosu', 'Finance manager'] },
]
/** H1 · 10: once posted, requisition 029 is live until 23/12. */
export const JOB_029_LIVE = { status: 'Live', tone: 'success' as Tone, apps: '0', closes: '23/12/2026', post: false }
export const REQUISITIONS = [
  { role: 'Sales officer', where: 'Kano · Grade 4', by: ['NE', 'Ngozi Eze', 'Head of Sales'], places: '1', raised: '04/12/2026', status: 'Awaiting your action', tone: 'warning' as Tone, to: '/hr/approvals/req-029' },
  { role: 'Sales supervisor', where: 'Lagos HQ · Grade 6', by: ['NE', 'Ngozi Eze', 'Head of Sales'], places: '1', raised: '02/12/2026', status: 'With the MD', tone: 'info' as Tone },
  { role: 'Sales officer', where: 'Kano · Grade 4', by: ['NE', 'Ngozi Eze', 'Head of Sales'], places: '2', raised: '10/08/2026', status: 'Approved · job posted', tone: 'success' as Tone },
  { role: 'Accountant', where: 'Lagos HQ · Grade 6', by: ['CN', 'Chidi Nwosu', 'Finance manager'], places: '1', raised: '12/10/2026', status: 'Filled', tone: 'neutral' as Tone },
]
export const TALENT = [
  ['ZY', 'Zainab Yusuf', '+234 806 ••• 2241', 'Sales officer, Kano', 'Interview', '12/02/2027', 'Agreed'],
  ['OE', 'Obinna Eke', '+234 817 ••• 5523', 'Accountant, Lagos', 'Offer · declined', '20/04/2027', 'Agreed'],
  ['FL', 'Femi Lawal', '+234 705 ••• 6604', 'Sales officer, Kano', 'Screened', '12/02/2027', 'Agreed'],
  ['AG', 'Amina Garba', '+234 903 ••• 1187', 'HR officer, Kano', 'Interview', '01/06/2027', 'Ends in 6 months'],
]
export const CAREERS_LINK = 'careers.workmerate.com/mcgeorge-consulting/sales-officer-kano-2'
export const JOB_POST = {
  about: 'You will grow our sales to shops and distributors across Kano, working with a team of 12.',
  need: 'OND or degree in any field. 2 years in field sales, ideally FMCG. Speak Hausa and English. Live in or near Kano.',
  criteria: ['Communication', 'Field sales experience', 'Knows Kano markets', 'Hausa fluency'],
}
export const OFFER_LETTER = 'We are pleased to offer you the role of Sales officer (Grade 4, Step 2) in our Kano sales team, starting on Monday 04/05/2026. You will report to Ngozi Eze, Head of Sales. Your gross pay is ₦220,000 a month, made up of basic, housing, transport and a motorbike allowance. The first 6 months are probation. Please accept or decline online by 24/04/2026.'

/* ---------------- Letters (H3 · 01 – 10, H13 · 02) ---------------- */
export const LETTER_KPIS = [['Awaiting your action', '3', ''], ['Issued in November', '112', ''], ['Issued automatically', '71%', ''], ['Average time to issue', '22 min', 'Target under 5 min']]
export const LETTER_REQS = [
  { id: 'kemi', initials: 'KO', who: 'Kemi Ojo', role: 'Accountant · Lagos HQ', letter: 'Employment letter', sub: 'With salary · visa application', at: '02/12/2026, 11:05', wait: '22 h' },
  { id: 'emeka', initials: 'EO', who: 'Emeka Obi', role: 'Store assistant · Kano', letter: 'Reference letter', sub: 'For Lagos Business School', at: '02/12/2026, 16:40', wait: '17 h' },
  { id: 'musa', initials: 'MD', who: 'Musa Danjuma', role: 'Customer service officer · Kano', letter: 'Employment letter', sub: 'With salary · rent', at: '03/12/2026, 08:05', wait: '1 h' },
  { id: 'halima', initials: 'HB', who: 'Halima Bello', role: 'Customer service officer · Kano', letter: 'Employment letter', sub: 'With salary · bank loan', at: '20/11/2026, 09:14', wait: '6 min' },
]
export const LETTERS_ISSUED = [
  ['HB', 'Halima Bello', 'Customer service officer', 'Employment letter', '20/11/2026', 'MCG/HR/2026/0145', '2 times'],
  ['AL', 'Aisha Lawal', 'Sales officer', 'Employment letter (no salary)', '13/11/2026', 'MCG/HR/2026/0141', 'Not yet'],
  ['KA', 'Kunle Adebisi', 'Sales officer', 'Reference letter', '06/11/2026', 'MCG/HR/2026/0137', '1 time'],
  ['BA', 'Bisi Alade', 'Sales supervisor', 'Employment letter', '30/10/2026', 'MCG/HR/2026/0129', '3 times'],
]
export const LETTERS_WITHDRAWN = [
  ['TA', 'Tobi Akinola', 'Driver', 'Employment letter', '30/11/2026', 'Salary changed after his step increase', 'MCG/HR/2026/0156'],
  ['JE', 'Joy Etim', 'Former sales officer', 'Employment letter', '30/09/2026', 'She left McGeorge on 30/09/2026', 'Certificate of service'],
]
export const HALIMA_LETTER = {
  to: ['The Branch Manager', 'GTBank, Bompai Road, Kano'],
  subject: 'Employment confirmation: Halima Bello',
  body: 'This is to confirm that Halima Bello has worked for McGeorge Consulting Ltd since 06/03/2023. She is a Customer service officer in our Kano branch, on a permanent, full-time contract. Her gross pay is ₦310,000 a month. This letter was requested by Halima for a loan application. Please contact us if you need anything else.',
  checks: [['Still employed', 'Active. Not on notice or suspension.'], ['Salary matches payroll', '₦310,000 gross on her November 2026 payslip.'], ['Start date', '06/03/2023, from her staff file.']],
  when: [['Signed with', 'Your signature on file'], ['Registry number', 'Next in sequence: MCG/HR/2026/0145'], ['Filed in', 'Halima Bello’s file › Letters'], ['Halima is notified by', 'App notification and email']] as Rows,
  issued: [['Registry number', 'MCG/HR/2026/0145'], ['Signed by', 'Funke Adeyemi, HR manager'], ['Filed in', 'Halima Bello’s file › Letters'], ['Sent to Halima', 'App and email, 20/11/2026, 09:31'], ['Check link', 'verify.workmerate.com/MCG-HR-2026-0145']] as Rows,
  returnReason: 'Add the bank’s branch address so the letter is addressed properly.',
  withdrawWhy: 'Sent to the wrong addressee',
  withdrawNext: 'She has requested it to be addressed to Access Bank instead. We are issuing a new letter today.',
}
export const TRANSFER_LETTER = {
  body: 'We confirm your transfer from Operations, Kano branch to Operations, Lagos HQ from 01/02/2027. You will report to Kemi Adebayo, Customer service supervisor. Your grade, pay and other terms stay the same. A one-off relocation allowance of ₦150,000.00 will be paid with your January 2027 pay.',
  scheduled: ['Record moves to Operations · Lagos HQ', 'Kemi Adebayo becomes her approver', 'Pay-as-you-earn (PAYE) tax moves to the Lagos State Internal Revenue Service', 'Clock-in site changes; Kano roster removed', 'Relocation allowance added to January pay'],
}
