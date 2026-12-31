// Recruitment workspace (Tolulope Ade, HR officer) and Ngozi's hiring-manager screens.
// Figma: "Role · Recruiter and hiring manager" pages 1 – 5. Story time: Wednesday 09/12/2026 unless a login starts
// the story on another day (02/12 shortlist, 10/12 offers, 11/12 accepted). Where a screen shows a figure, the screen wins.

export type RecDay = '02/12' | '03/12' | '09/12' | '10/12' | '11/12'
export const DAY_LABEL: Record<RecDay, string> = {
  '02/12': 'Wednesday 02/12/2026', '03/12': 'Thursday 03/12/2026', '09/12': 'Wednesday 09/12/2026', '10/12': 'Thursday 10/12/2026', '11/12': 'Friday 11/12/2026',
}
export const dayNum = (d: RecDay) => Number(d.slice(0, 2))

export const REC_PEOPLE = {
  tolulope: { name: 'Tolulope Ade', title: 'HR officer (recruitment)', phone: '+234 809 ••• 6612' },
  ngozi: { name: 'Ngozi Eze', title: 'Head of Sales' },
  musa: { name: 'Musa Bello', title: 'Senior sales officer, Kano' },
}
export const CAREERS = 'careers.workmerate.com/mcgeorge-consulting'
export const JOB_LINK_029 = `${CAREERS}/sales-officer-kano-2`
export const JOB_LINK_021 = `${CAREERS}/sales-officer-kano`

/* ---------------- Requisitions (R5 · 01) ---------------- */
export interface Requisition { id: string; title: string; sub: string; status: string; tone: string; group: 'ready' | 'waiting' | 'posted' | 'filled' | 'no'; to?: string }
export const REQUISITIONS: Requisition[] = [
  { id: '029', group: 'ready', title: 'Sales officer · Kano · Grade 4 · 1 place', sub: 'MCG/SAL/2026/029 · Ngozi Eze · approved 08/12/2026 · replaces Tunde Bakare', status: 'Ready to post', tone: 'success', to: '/rec/requisitions/029' },
  { id: 'store-asst', group: 'waiting', title: 'Store assistant · Kano · Grade 2 · 1 place', sub: 'Bala Usman · raised 25/11/2026 · with Funke Adeyemi (HR)', status: 'With HR', tone: 'info' },
  { id: 'supervisor', group: 'waiting', title: 'Sales supervisor · Lagos HQ · Grade 6 · 1 place', sub: 'Ngozi Eze · raised 02/12/2026 · no vacant place, over budget', status: 'With the MD', tone: 'info', to: '/rec/requisitions/supervisor' },
  { id: '021', group: 'posted', title: 'Sales officer · Kano · Grade 4 · 2 places', sub: 'MCG/SAL/2026/021 · approved 14/08/2026 · 38 applicants', status: 'Interviewing', tone: 'info', to: '/rec/jobs/021' },
  { id: '093', group: 'posted', title: 'Store keeper · Kano · Grade 3 · 1 place', sub: 'MCG/OPS/2026/093 · approved 20/11/2026 · 9 applicants', status: 'Live', tone: 'success', to: '/rec/jobs/093/about' },
  { id: 'acct', group: 'filled', title: 'Accountant · Lagos HQ · Grade 6', sub: 'Chidi Nwosu · filled 30/11/2026', status: 'Filled', tone: '' },
  { id: 'lagos-so', group: 'filled', title: 'Sales officer · Lagos HQ · Grade 4', sub: 'Ngozi Eze · filled by Peace Uche, 18/06/2026', status: 'Filled', tone: '' },
  { id: '012', group: 'filled', title: 'Sales officer · Kano · Grade 4', sub: 'MCG/SAL/2026/012 · filled by Aisha Lawal, 04/05/2026', status: 'Filled', tone: '' },
]

export const REQ_029 = {
  rows: [
    ['Memo', 'MCG/SAL/2026/029'],
    ['Raised by', 'Ngozi Eze, Head of Sales · sent 04/12/2026, 11:20'],
    ['Reason', 'Replacing Tunde Bakare, who leaves on 31/12/2026'],
    ['Needed from', '01/02/2027'],
    ['Pay range', '₦200,000 – ₦280,000 a month (Grade 4)'],
    ['Ngozi’s note', 'Must speak Hausa and have field sales experience in Kano markets.'],
  ] as [string, string][],
  approvals: [['Funke Adeyemi (HR) approved', '07/12/2026, 10:10'], ['Adebayo Okafor (MD) approved', '08/12/2026']] as [string, string][],
  budget: [
    ['Sales · Kano', '14 approved · 12 filled · 2 vacant (both in the live job MCG/SAL/2026/021)'],
    ['This place', 'Opens when Tunde leaves on 31/12/2026'],
    ['Budget', 'Up to ₦3,360,000 a year · ₦6,900,000 left in the 2027 Sales salary budget'],
  ] as [string, string][],
}
/** The Sales supervisor requisition follows the MD's decision in every portal (flag md:dec:sup), then the recruiter's posting (rec:postedSup). */
export function supState(f: Record<string, unknown>) {
  const d = f['md:dec:sup'] as { status: 'approved' | 'rejected' | 'returned'; text?: string; at: string } | undefined
  const posted = f['rec:postedSup'] as { at: string; closes: string } | undefined
  const day = d?.at.slice(0, 10) ?? ''
  if (!d) return { d, posted: undefined, status: 'With the MD', tone: 'info' as const, line: 'With the MD since 02/12/2026' }
  if (d.status === 'approved') return { d, posted, status: posted ? 'Live' : 'Approved', tone: 'success' as const, line: `Approved ${day}` }
  if (d.status === 'rejected') return { d, posted: undefined, status: 'Not approved', tone: 'error' as const, line: `Not approved ${day}` }
  return { d, posted: undefined, status: 'Returned to Ngozi', tone: 'warning' as const, line: `Returned ${day}` }
}
export const POST_SUP = {
  about: 'You will lead a team of sales officers in Lagos and look after our larger accounts.',
  need: 'OND or degree in any field. 4 years in field sales, with experience of supervising a team. Live in or near Lagos.',
  scorecard: 'The panel scores each candidate from 1 to 5 on: communication, field sales experience, managing a team, knows Lagos markets.',
}
export const REQ_SUPERVISOR = {
  rows: [
    ['Raised by', 'Ngozi Eze, Head of Sales · 02/12/2026'],
    ['Reason', 'New role · more Lagos accounts'],
    ['Needed from', '01/02/2027'],
    ['Pay range', '₦380,000 – ₦450,000 a month (Grade 6)'],
  ] as [string, string][],
  note: 'Waiting for Adebayo Okafor (MD) since 02/12/2026. There is no vacant place and it is ₦4,050,000 a year over budget, so the MD decides. You can post the job once it is approved.',
}

/* ---------------- Post a job (R5 · 03 – 07) ---------------- */
export const POST_029 = {
  about: 'You will sell to shops and distributors across Kano, working with a team of 12.',
  need: 'OND or degree in any field. 2 years in field sales, ideally fast-moving consumer goods (FMCG). Speak Hausa and English. Live in or near Kano.',
  scorecard: 'The panel scores each candidate from 1 to 5 on: communication, field sales experience, knows Kano markets, Hausa fluency.',
  question: 'Can you start by 01/02/2027?',
}
export const JOB_TYPES = [
  { value: 'Full-time', label: 'Full-time', sub: 'Permanent · Monday to Friday' },
  { value: 'Part-time', label: 'Part-time', sub: 'Fewer hours · pay calculated by the hour' },
  { value: 'Fixed-term contract', label: 'Fixed-term contract', sub: 'Ends on a set date · paid through payroll like other staff' },
  { value: 'Internship', label: 'Internship', sub: 'Up to 12 months' },
]
export const SHARE_TO = [
  { key: 'wa', label: 'WhatsApp', sub: 'Send to groups and contacts' },
  { key: 'li', label: 'LinkedIn', sub: 'Post on McGeorge’s page' },
  { key: 'jb', label: 'Jobberman', sub: 'Opens Jobberman with the details filled in' },
]

/* ---------------- Close and change the date (R6 · 02 – 08) ---------------- */
export const CLOSE_WHY = [
  { value: 'Enough strong applicants', label: 'Enough strong applicants', sub: 'You can interview the people already in the pipeline' },
  { value: 'The role is not needed any more', label: 'The role is not needed any more', sub: 'HR will also need to close the requisition' },
  { value: 'Something else', label: 'Something else', sub: 'State the reason in the note' },
]

/* ---------------- Candidates ---------------- */
export type Stage = 'applied' | 'screened' | 'interview' | 'offer' | 'hired' | 'rejected'
export const STAGES: { value: Exclude<Stage, 'rejected'>; label: string }[] = [
  { value: 'applied', label: 'Applied' }, { value: 'screened', label: 'Screened' }, { value: 'interview', label: 'Interview' }, { value: 'offer', label: 'Offer' }, { value: 'hired', label: 'Hired' },
]
export const STAGE_TONE: Record<Stage, string> = { applied: '', screened: '', interview: 'info', offer: 'warning', hired: 'success', rejected: 'error' }
export const STAGE_WORD: Record<Stage, string> = { applied: 'Applied', screened: 'Screened', interview: 'Interview', offer: 'Offer', hired: 'Hired', rejected: 'Rejected' }

export interface Cand {
  id: string; name: string; job: '021' | '093' | '029'
  stage: Stage
  /** card line 1 and 2 on the pipeline board */
  now: string; meta: string
  source: string
  /** interview time on 09/12 */
  time?: string
  initials?: string
  /** profile rows and CV for someone who applied from a talent pool invitation */
  rows?: [string, string][]; cv?: string
}
const ini = (n: string) => n.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()

const FILL_APPLIED = [
  ['Hauwa Musa', 'Sales rep · Chi Ltd', 'Careers page · 14 days'], ['Emeka Obi', 'Graduate · Kano Poly', 'Jobberman · 14 days'], ['Zainab Abdullahi', 'Cashier · Shoprite', 'Careers page · 15 days'],
  ['Tunde Ojo', 'Van sales · 7Up', 'LinkedIn · 15 days'], ['Aisha Garba', 'Graduate · Bayero University', 'Careers page · 16 days'], ['Ifeanyi Nnaji', 'Sales rep · Promasidor', 'Jobberman · 16 days'],
  ['Maryam Sule', 'Shop assistant · Kano', 'WhatsApp link · 17 days'], ['Sani Ahmed', 'Field sales · MTN dealer', 'Careers page · 17 days'], ['Kemi Adeleke', 'Sales rep · Cadbury', 'LinkedIn · 18 days'],
  ['Abubakar Isa', 'Graduate · ABU Zaria', 'Jobberman · 18 days'], ['Ruqayya Bala', 'Customer service · Airtel', 'Careers page · 19 days'], ['Daniel Okafor', 'Van sales · Nestlé', 'Jobberman · 19 days'],
  ['Halimat Yusuf', 'Shop assistant · Jos', 'Careers page · 20 days'], ['Nasiru Lawan', 'Sales rep · Golden Penny', 'WhatsApp link · 21 days'], ['Esther Ayuba', 'Graduate · Kaduna Poly', 'Careers page · 21 days'],
  ['Musa Garba', 'Field sales · Dangote', 'Jobberman · 22 days'], ['Fatima Danjuma', 'Merchandiser · Unilever', 'LinkedIn · 23 days'],
]
const FILL_SCREENED = [['Yusuf Bello', 'Sales rep · Indomie', 'Screened 30/11'], ['Amina Kabir', 'Van sales · Pepsi', 'Screened 30/11'], ['Chika Obi', 'Field sales · Unilever', 'Screened 29/11'], ['Halliru Umar', 'Sales rep · Dufil', 'Screened 29/11'], ['Salamatu Idris', 'Shop manager · Spar', 'Screened 28/11']]

export const CANDS: Cand[] = ([
  // 021 · Applied (4 shown, 17 more)
  { id: 'bilkisu', name: 'Bilkisu Sani', job: '021', stage: 'applied', now: 'Sales rep · Indomie', meta: 'Careers page · 10 days', source: 'careers page' },
  { id: 'usman', name: 'Usman Garba', job: '021', stage: 'applied', now: 'Shop assistant · Jos', meta: 'Jobberman · 11 days', source: 'Jobberman' },
  { id: 'chinedu', name: 'Chinedu Eze', job: '021', stage: 'applied', now: 'Graduate · Bayero University', meta: 'Careers page · 12 days', source: 'careers page' },
  { id: 'rahama', name: 'Rahama Idris', job: '021', stage: 'applied', now: 'Sales rep · Dufil', meta: 'LinkedIn · 14 days', source: 'LinkedIn' },
  ...FILL_APPLIED.map(([name, now, meta]) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, job: '021' as const, stage: 'applied' as const, now, meta, source: meta.split(' · ')[0] })),
  // 021 · Screened (3 shown, 5 more)
  { id: 'musa-lawan', name: 'Musa Lawan', job: '021', stage: 'screened', now: 'Van sales · Pepsi', meta: 'Screened 01/12', source: 'careers page' },
  { id: 'sadiq', name: 'Sadiq Musa', job: '021', stage: 'screened', now: 'Field sales · Unilever', meta: 'Screened 01/12', source: 'Jobberman' },
  { id: 'blessing', name: 'Blessing Okoro', job: '021', stage: 'screened', now: 'Sales rep · PZ Cussons', meta: 'Screened 30/11', source: 'LinkedIn' },
  ...FILL_SCREENED.map(([name, now, meta]) => ({ id: name.toLowerCase().replace(/\W+/g, '-'), name, job: '021' as const, stage: 'screened' as const, now, meta, source: 'careers page' })),
  // 021 · Interview on 09/12
  { id: 'khadija', name: 'Khadija Umar', job: '021', stage: 'interview', now: 'Van sales · Coca-Cola', meta: 'Today, 09:00', source: 'referred by Yusuf Garba', time: '09:00' },
  { id: 'aminu', name: 'Aminu Bello', job: '021', stage: 'interview', now: 'Sales rep · Nestlé', meta: 'Today, 10:00', source: 'Jobberman', time: '10:00' },
  { id: 'ibrahim', name: 'Ibrahim Yakubu', job: '021', stage: 'interview', now: 'Field sales · Dangote', meta: 'Today, 11:00', source: 'careers page', time: '11:00' },
  { id: 'grace', name: 'Grace Okon', job: '021', stage: 'interview', now: 'Shop manager · Shoprite', meta: 'Today, 12:00', source: 'WhatsApp link', time: '12:00' },
  { id: 'joy', name: 'Joy Eke', job: '021', stage: 'interview', now: 'Sales rep · PZ Cussons', meta: 'Today, 13:00', source: 'LinkedIn', time: '13:00' },
  // 021 · Rejected (4)
  { id: 'ruth-d', name: 'Ruth Danladi', job: '021', stage: 'rejected', now: 'Sales rep · Kano', meta: 'Does not meet a must-have · 02/12/2026 · Tolulope Ade', source: 'careers page' },
  { id: 'mariam', name: 'Mariam Lawal', job: '021', stage: 'rejected', now: 'Sales rep · Kano', meta: 'Less experience than others · 02/12/2026 · Tolulope Ade', source: 'careers page' },
  { id: 'peter', name: 'Peter Ali', job: '021', stage: 'rejected', now: 'Sales rep · Jos', meta: 'Did not answer the screening question · 01/12/2026 · Tolulope Ade', source: 'Jobberman' },
  { id: 'kabiru', name: 'Kabiru Sule', job: '021', stage: 'rejected', now: 'Sales rep · Kano', meta: 'Withdrew · 28/11/2026 · he requested by email', source: 'careers page' },
  // 093 · Store keeper (9: Applied 6, Screened 3)
  { id: 'danladi', name: 'Ibrahim Danladi', job: '093', stage: 'applied', now: 'Store hand · Kano', meta: 'Referred by Halima Bello · 5 days', source: 'referred by Halima Bello' },
  { id: 'fatima-a', name: 'Fatima Abubakar', job: '093', stage: 'applied', now: 'Stock clerk · Spar', meta: 'Careers page · 4 days', source: 'careers page' },
  { id: 'bashir-k', name: 'Bashir Kabir', job: '093', stage: 'applied', now: 'Warehouse hand · Dangote', meta: 'Jobberman · 6 days', source: 'Jobberman' },
  { id: 'ladi', name: 'Ladi Yohanna', job: '093', stage: 'applied', now: 'Shop assistant · Kano', meta: 'Careers page · 7 days', source: 'careers page' },
  { id: 'aliyu', name: 'Aliyu Shehu', job: '093', stage: 'applied', now: 'Store hand · Jos', meta: 'Careers page · 7 days', source: 'careers page' },
  { id: 'comfort', name: 'Comfort Audu', job: '093', stage: 'applied', now: 'Stock clerk · Kano', meta: 'WhatsApp link · 8 days', source: 'WhatsApp link' },
  { id: 'yakubu-s', name: 'Yakubu Sani', job: '093', stage: 'screened', now: 'Store keeper · Unilever', meta: 'Screened 07/12', source: 'Jobberman' },
  { id: 'nafisa', name: 'Nafisa Haruna', job: '093', stage: 'screened', now: 'Stock clerk · Shoprite', meta: 'Screened 07/12', source: 'careers page' },
  { id: 'gbenga', name: 'Gbenga Ajayi', job: '093', stage: 'screened', now: 'Store keeper · Kano', meta: 'Screened 06/12', source: 'careers page' },
  // 029 · applicants once it has been live a while (AI story)
  { id: 'hadiza', name: 'Hadiza Bello', job: '029', stage: 'applied', now: 'Field sales · Dufil Prima Foods', meta: 'Careers page · 10/12', source: 'careers page' },
  { id: 'bashir', name: 'Bashir Aliyu', job: '029', stage: 'applied', now: 'Sales rep · Kano', meta: 'Walked in · 09/12', source: 'walked in' },
  { id: 'ruth-g', name: 'Ruth Garba', job: '029', stage: 'applied', now: 'Sales rep · Abuja', meta: 'Jobberman · 11/12', source: 'Jobberman' },
  { id: 'sule', name: 'Sule Mohammed', job: '029', stage: 'applied', now: 'Van sales · Pepsi', meta: 'Careers page · 11/12', source: 'careers page' },
  { id: 'patience', name: 'Patience Danjuma', job: '029', stage: 'applied', now: 'Shop assistant · Kano', meta: 'LinkedIn · 12/12', source: 'LinkedIn' },
  { id: 'umar-f', name: 'Umar Faruk', job: '029', stage: 'applied', now: 'Graduate · Bayero University', meta: 'Careers page · 12/12', source: 'careers page' },
] as Cand[]).map((c) => ({ ...c, initials: ini(c.name) }))

/** Profile details where Figma has them (R7 · 05, R8 · 02, R8 · 09, R14 · 06); others are built from the card. */
export const PROFILES: Record<string, { rows: [string, string][]; cv: [string, string]; docs?: [string, string][] }> = {
  usman: { rows: [['Now', 'Shop assistant, Jos · 2 years'], ['Lives in', 'Jos · Plateau State'], ['Applied', '28/11/2026 through Jobberman'], ['Can you start within 4 weeks?', 'Yes'], ['Pay requested', '₦190,000 a month']], cv: ['Usman Garba CV.pdf', 'PDF · 220 KB'] },
  khadija: {
    rows: [['Now', 'Van sales rep, Nigerian Bottling Company (Coca-Cola), 4 years'], ['Lives in', 'Kano · Tarauni Local Government Area (LGA)'], ['Applied', '18/11/2026 · referred by Yusuf Garba (Sales officer, Kano)'], ['Can you start within 4 weeks?', 'Yes'], ['Pay requested', '₦200,000 a month'], ['Phone and email', '+234 806 ••• 3318 · khadija.umar@gmail.com']],
    cv: ['Khadija Umar CV.pdf', 'PDF · 240 KB'], docs: [['BSc certificate.jpg', 'JPG · 1.8 MB'], ['NYSC certificate.pdf', 'PDF · 390 KB']],
  },
  grace: {
    rows: [['Now', 'Shop manager, Shoprite Kano · 5 years'], ['Lives in', 'Kano · Nassarawa Local Government Area (LGA)'], ['Applied', '19/11/2026 through a WhatsApp link'], ['Can you start within 4 weeks?', 'Yes'], ['Pay requested', '₦210,000 a month']],
    cv: ['Grace Okon CV.pdf', 'PDF · 210 KB'], docs: [['Diploma certificate.jpg', 'JPG · 1.2 MB']],
  },
}

/** Credential checks (R8 · 02 – 09). */
export interface Check { key: string; title: string; ok: 'yes' | 'no' | 'pending'; sub: string }
export const CHECKS: Record<string, Check[]> = {
  khadija: [
    { key: 'degree', title: 'BSc Business Administration · Bayero University Kano', ok: 'yes', sub: 'Confirmed by the university registry on 04/12/2026' },
    { key: 'nysc', title: 'National Youth Service Corps (NYSC) discharge certificate', ok: 'yes', sub: 'Checked on the NYSC portal on 04/12/2026' },
    { key: 'ref', title: 'Reference · Nigerian Bottling Company', ok: 'pending', sub: 'Sadiq Bello (area manager) replied on 08/12/2026. Not recorded yet.' },
  ],
  grace: [
    { key: 'diploma', title: 'Diploma in Marketing · University of Jos', ok: 'pending', sub: 'Requested from the registry on 02/12/2026. Not recorded yet.' },
    { key: 'nysc', title: 'National Youth Service Corps (NYSC) exemption letter', ok: 'yes', sub: 'Checked on the NYSC portal on 04/12/2026' },
    { key: 'ref', title: 'Reference · Shoprite Kano', ok: 'yes', sub: 'Confirmed by the store manager on 05/12/2026' },
  ],
}
export const CHECK_OPTS: Record<string, { value: string; label: string; sub: string }[]> = {
  khadija: [
    { value: 'degree', label: 'BSc certificate · Bayero University Kano', sub: 'Confirmed 04/12/2026' },
    { value: 'nysc', label: 'National Youth Service Corps (NYSC) discharge certificate', sub: 'Confirmed 04/12/2026' },
    { value: 'ref', label: 'Reference · Nigerian Bottling Company', sub: 'Reply came 08/12/2026' },
  ],
  grace: [
    { value: 'diploma', label: 'Diploma in Marketing · University of Jos', sub: 'Requested 02/12/2026' },
    { value: 'nysc', label: 'National Youth Service Corps (NYSC) exemption letter', sub: 'Confirmed 04/12/2026' },
    { value: 'ref', label: 'Reference · Shoprite Kano', sub: 'Confirmed 05/12/2026' },
  ],
}
export const RESULT_OPTS = [
  { value: 'Confirmed', label: 'Confirmed', sub: 'The information the candidate provided is correct' },
  { value: 'Not confirmed', label: 'Not confirmed', sub: 'Does not match what she told us · it does not reject her' },
  { value: 'No reply yet', label: 'No reply yet', sub: 'We will remind them in 3 working days' },
]

export const REJECT_REASONS = [
  { value: 'Does not meet a must-have', label: 'Does not meet a must-have', sub: 'For example, lives far from Kano' },
  { value: 'Less experience than others', label: 'Less experience than others', sub: 'Others in the pipeline are a closer match' },
  { value: 'Did not answer the screening question', label: 'Did not answer the screening question' },
  { value: 'Cannot confirm the start date', label: 'Cannot confirm the start date' },
  { value: 'Withdrew', label: 'Withdrew', sub: 'The candidate asked to stop' },
  { value: 'Something else', label: 'Something else', sub: 'State it in the note' },
]
/** What a rejected candidate is sent. It says what really happens to their details. */
export const rejectMessage = (keep: boolean) => `Thank you for applying for Sales officer at McGeorge Consulting, and for the time you put in. This was a difficult decision, and we will not be going further with your application for this job. ${keep ? 'We will keep your details for 6 months, as you agreed, and reach out when a job that suits you opens.' : 'We will not keep your details for other jobs.'}`

export const SOURCES = [
  { value: 'Walked in to the Kano office', label: 'Walked in to the Kano office' },
  { value: 'Sent a CV by email', label: 'Sent a CV by email' },
  { value: 'Referred by a member of staff', label: 'Referred by a member of staff', sub: 'Choose who, so they can get the referral reward' },
  { value: 'Job fair or school', label: 'Job fair or school' },
  { value: 'Something else', label: 'Something else' },
]
export const OPEN_JOBS = [
  { value: '029', label: 'Sales officer · Kano (MCG/SAL/2026/029)', sub: 'Closes 23/12/2026' },
  { value: '093', label: 'Store keeper · Kano (MCG/OPS/2026/093)', sub: 'Closes 31/12/2026' },
]

/* ---------------- Candidates tab (R8 · 01) ---------------- */
export const NEW_THIS_WEEK = [
  { id: 'danladi', name: 'Ibrahim Danladi', sub: 'Store keeper · Kano · referred by Halima Bello', stage: 'applied' as Stage },
  { id: 'fatima-a', name: 'Fatima Abubakar', sub: 'Store keeper · Kano · careers page', stage: 'applied' as Stage },
  { id: 'yakubu-s', name: 'Yakubu Sani', sub: 'Store keeper · Kano · Jobberman', stage: 'screened' as Stage },
  { id: 'bilkisu', name: 'Bilkisu Sani', sub: 'Sales officer · Kano · careers page', stage: 'applied' as Stage },
]

/* ---------------- Referrals (R8 · 10) ---------------- */
export const REFERRALS = [
  { title: 'Khadija Umar', sub: 'Sales officer · Kano · referred by Yusuf Garba on 16/11/2026', id: 'khadija' },
  { title: 'Ibrahim Danladi', sub: 'Store keeper · Kano · referred by Halima Bello on 04/12/2026', id: 'danladi', status: 'Applied', tone: '' },
  { title: 'Sani Musa', sub: 'Sales officer · Lagos HQ · referred by Halima Bello on 02/02/2026', status: 'Not taken forward', tone: '' },
  { title: 'Aisha Lawal', sub: 'Sales officer · Kano · referred by Halima Bello on 08/04/2026 · passed probation 04/11/2026', status: 'Reward paid', tone: 'success' },
]

/* ---------------- Talent pool (R13) ---------------- */
/** Someone who declines an offer and asks to be kept: 6 months from the day they declined. */
export const KEEP_UNTIL = '12/06/2027'
export const POOL_DECLINED = [
  { id: 'aminu', name: 'Aminu Bello', sub: 'Sales officer, Kano · offer declined', until: `Kept until ${KEEP_UNTIL}`, ending: false, match: 'Sales officer, Kano · offer declined · 12/12/2026' },
  { id: 'khadija', name: 'Khadija Umar', sub: 'Sales officer, Kano · offer declined', until: `Kept until ${KEEP_UNTIL}`, ending: false, match: 'Sales officer, Kano · offer declined · 12/12/2026' },
]
export const POOL = [
  { id: 'ibrahim', name: 'Ibrahim Yakubu', sub: 'Sales officer, Kano · reached interview', until: 'Kept until 10/06/2027', ending: false, match: 'Sales officer, Kano · interviewed 09/12/2026 · 3.7' },
  { id: 'zainab-y', name: 'Zainab Yusuf', sub: 'Sales officer, Kano · reached interview', until: 'Ends 12/02/2027', ending: true, match: 'Sales officer, Kano · interview · 12/08/2026' },
  { id: 'femi', name: 'Femi Lawal', sub: 'Sales officer, Kano · reached screening', until: 'Ends 12/02/2027', ending: true, match: 'Sales officer, Kano · screened · 12/08/2026' },
  { id: 'hafsat', name: 'Hafsat Idris', sub: 'Merchandiser, Kano · reached screening', until: 'Kept until 22/03/2027', ending: false },
  { id: 'rakiya', name: 'Rakiya Usman', sub: 'Store assistant, Kano · reached interview', until: 'Ends 14/01/2027', ending: true },
  { id: 'suleiman', name: 'Suleiman Audu', sub: 'Store assistant, Kano · reached screening', until: 'Ends 14/01/2027', ending: true },
  { id: 'obinna', name: 'Obinna Eke', sub: 'Accountant, Lagos HQ · offer declined', until: 'Kept until 20/04/2027', ending: false },
  { id: 'amina', name: 'Amina Garba', sub: 'HR officer, Kano · reached interview', until: 'Kept until 01/06/2027', ending: false },
]

/* ---------------- Interviews (R9) ---------------- */
export const INTERVIEW_ROWS: Record<string, string> = {
  khadija: 'Van sales rep, Nigerian Bottling Company · checks 3 of 3 done',
  aminu: 'Sales rep, Nestlé · checks 3 of 3 done',
  ibrahim: 'Field sales, Dangote · checks 2 of 3 done',
  grace: 'Shop manager, Shoprite · 1 check not confirmed',
  joy: 'Sales rep, PZ Cussons',
}
export const SHORTLIST_POOL = [
  { id: 'khadija', name: 'Khadija Umar', sub: 'Van sales · 4 years · referred by Yusuf Garba', ngozi: 'Van sales · Coca-Cola · 4 years · checks 2 of 3' },
  { id: 'aminu', name: 'Aminu Bello', sub: 'Sales rep · Nestlé · 3 years', ngozi: 'Sales rep · Nestlé · 3 years · checks 3 of 3' },
  { id: 'musa-lawan', name: 'Musa Lawan', sub: 'Van sales · Pepsi · 2 years', ngozi: 'Van sales · Pepsi · 2 years · checks 3 of 3' },
  { id: 'grace', name: 'Grace Okon', sub: 'Shop manager · Shoprite · 5 years', ngozi: 'Shop manager · Shoprite · 5 years · checks 1 of 3' },
  { id: 'joy', name: 'Joy Eke', sub: 'Sales rep · PZ Cussons · 2 years', ngozi: 'Sales rep · PZ Cussons · 2 years · checks 2 of 3' },
  { id: 'ibrahim', name: 'Ibrahim Yakubu', sub: 'Field sales · Dangote · 2 years', ngozi: 'Field sales · Dangote · 2 years' },
]
export const SWAP_IN = [
  { value: 'ibrahim', label: 'Ibrahim Yakubu', sub: 'Field sales · Dangote · 2 years' },
  { value: 'sadiq', label: 'Sadiq Musa', sub: 'Field sales · Unilever · 1 year' },
  { value: 'blessing', label: 'Blessing Okoro', sub: 'Sales rep · PZ Cussons · 1 year' },
]
export const SHORTLIST_NOTE = 'Five strong Kano sellers. Khadija and Aminu look strongest on paper.'
export const SWAP_WHY = 'Ibrahim knows the Dangote distributors in Kano. Musa has the least field experience.'
export const PLACES = [
  { value: 'Kano office, Bompai Road', label: 'Kano office, Bompai Road', sub: '12 Bompai Road, Kano' },
  { value: 'Video call', label: 'Video call', sub: 'A link goes with the invite' },
  { value: 'Lagos HQ', label: 'Lagos HQ', sub: 'Head office' },
]
export const LENGTHS = ['30 minutes', '45 minutes', '1 hour'].map((x) => ({ value: x, label: x }))
/** People who can ask for another interview time from their application page (Joy is in Figma; Khadija follows the same steps). */
export type Mover = 'joy' | 'khadija'
export const MOVES: Record<Mover, { name: string; first: string; row: string; booked: string; asked: string; reason: string; keep: string }> = {
  joy: { name: 'Joy Eke', first: 'Joy', row: 'Sales rep, PZ Cussons', booked: '13:00', asked: '07:55', reason: 'I am travelling from Kaduna this morning and the road is slow.', keep: 'We regret that the panel leaves Kano at 15:00. Please come at 13:00 as planned, or let us know if you cannot attend at all.' },
  khadija: { name: 'Khadija Umar', first: 'Khadija', row: 'Van sales rep, Nigerian Bottling Company', booked: '09:00', asked: '07:40', reason: 'My delivery round finishes at noon that day.', keep: 'We regret that your interview cannot be moved. Please come at 09:00 as planned, or let us know if you cannot attend at all.' },
}

export const SCORES = [
  { id: 'khadija', name: 'Khadija Umar', avg: '4.6', votes: 'Hire, Hire, Hire', why: 'strongest on Kano markets and Hausa' },
  { id: 'aminu', name: 'Aminu Bello', avg: '4.2', votes: 'Hire, Hire, Maybe', why: 'strong field sales record' },
  { id: 'ibrahim', name: 'Ibrahim Yakubu', avg: '3.7', votes: 'Maybe, Maybe, Hire', why: 'knows Dangote distributors' },
  { id: 'grace', name: 'Grace Okon', avg: '3.4', votes: 'Maybe, Do not hire, Maybe', why: 'diploma not confirmed' },
  { id: 'joy', name: 'Joy Eke', avg: '2.8', votes: 'Do not hire, Maybe, Do not hire', why: '' },
]
export const CRITERIA_AVG = [
  ['Communication', 'Khadija 4.7 · Aminu 4.3 · Ibrahim 3.7'],
  ['Field sales experience', 'Khadija 4.7 · Aminu 4.7 · Ibrahim 3.3'],
  ['Knows Kano markets', 'Khadija 4.7 · Aminu 3.7 · Ibrahim 4.0'],
  ['Hausa fluency', 'Khadija 4.3 · Aminu 4.0 · Ibrahim 3.7'],
]
export const HIRE_WHY = 'Khadija and Aminu scored highest and all references are back. Ibrahim was close; I will keep him for the next Kano job.'
export const HIRE_CHANGES = 'Before we decide on Aminu, I would like a second interview with Aminu and Ibrahim together, on Friday 11/12.'
export const KHADIJA_SUMMARY = 'Strong on Kano markets: knows the Sabon Gari and Kantin Kwari traders. Sells with ease in Hausa. 4 years of van sales with good results. Needs a motorbike allowance. All three panel members said Hire.'

/* ---------------- Offers (R11) ---------------- */
/** The job decides the grade; the recruiter picks the step, which is a pay point inside it. Payroll's salary structure sets the pay. */
export const JOB_GRADE = { value: 'Grade 4', label: 'Grade 4 · Officers' }
export const STEPS = [
  { value: 'Grade 4 · Step 1', label: 'Step 1', sub: '₦200,000 a month · where new staff start', pay: 200000 },
  { value: 'Grade 4 · Step 2', label: 'Step 2', sub: '₦220,000 a month', pay: 220000 },
  { value: 'Grade 4 · Step 3', label: 'Step 3', sub: '₦260,000 a month', pay: 260000 },
  { value: 'Grade 4 · Step 4', label: 'Step 4', sub: '₦280,000 a month · top of the grade', pay: 280000 },
]
export const REPORTS_TO = [
  { value: 'Ngozi Eze · Head of Sales', label: 'Ngozi Eze · Head of Sales', sub: 'Hiring manager' },
  { value: 'Bisi Alade · Sales supervisor', label: 'Bisi Alade · Sales supervisor', sub: 'Lagos HQ' },
]
export const PROBATION = [
  { value: '3 months', label: '3 months' },
  { value: '6 months', label: '6 months', sub: 'Usual for sales staff' },
]
export const TEMPLATES = [
  { value: 'Offer letter · Sales staff', label: 'Offer letter · Sales staff', sub: 'With the motorbike allowance clause' },
  { value: 'Offer letter · Fixed-term', label: 'Offer letter · Fixed-term', sub: 'Ends on a set date' },
  { value: 'Offer letter · Internship', label: 'Offer letter · Internship' },
]
export const OFFER_PAY: [string, string][] = [['Basic', '₦100,000.00'], ['Housing', '₦50,000.00'], ['Transport', '₦30,000.00'], ['Motorbike allowance', '₦20,000.00']]
const ngn = (n: number, dp = 2) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: dp, maximumFractionDigits: dp })
/** Pay lines for a step. Every step splits pay the way Step 1 does, which is also how Aisha's Step 2 letter reads. */
export function payFor(grade: string): { lines: [string, string][]; gross: number } {
  const gross = (STEPS.find((x) => x.value === grade) ?? STEPS[0]).pay
  return { gross, lines: OFFER_PAY.map(([k, v]) => [k, ngn((Number(v.replace(/[₦,]/g, '')) * gross) / 200000)]) }
}
/** How the pay compares with what the candidate asked for (Step 1). */
export const askedFor = (grade: string, she = 'she') => { const more = payFor(grade).gross - 200000; return more ? `₦${more.toLocaleString('en-NG')} more than ${she} requested` : `Matches what ${she} requested` }
/** Khadija's offer as Funke and the MD read it, with the terms the recruiter actually sent. */
export function liveOfferRows(rows: [string, string][], t?: { start: string; grade: string; reportsTo: string; probation: string; reply: string }): [string, string][] {
  if (!t) return rows
  const { lines, gross } = payFor(t.grade)
  const now: Record<string, string> = {
    'Start date': `Monday ${t.start}`, Starts: t.start, 'Grade and step': t.grade, Job: `Sales officer · Sales · Kano · ${t.grade}`, 'Reports to': t.reportsTo.replace(' · ', ', '), Probation: t.probation,
    Pay: `${ngn(gross, 0)} a month`, 'Pay a month': `${lines.map(([k, v], i) => `${i ? k.toLowerCase() : k} ${v.replace('.00', '')}`).join(' · ')} · gross ${ngn(gross)}`,
  }
  return rows.map(([k, v]) => [k, k === 'Reply by' ? v.replace('18/12/2026', t.reply) : now[k] ?? v])
}
export const OFFER_REF = {
  khadija: { memo: 'MCG/HRM/2026/446', letter: 'MCG/HR/2026/0188', code: 'R8K2QM', email: 'khadija.umar@gmail.com', phone: '+234 806 ••• 3318' },
  aminu: { memo: 'MCG/HRM/2026/447', letter: 'MCG/HR/2026/0189', code: 'T4N7WB', email: 'aminu.bello@gmail.com', phone: '+234 803 ••• 7741' },
}
export const NGOZI_MINUTE = 'Agreed. Khadija starts on the Sabon Gari route.'
export const NGOZI_BACK = 'Put her on the Sabon Gari and Kantin Kwari route in the letter; she knows those traders.'
export const FUNKE_BACK = 'State in the letter that the motorbike allowance stops if she moves off a field route.'
export const MD_REASON = 'Hold this offer until the January sales review on 15/01/2027.'
export const AMINU_REASON = 'I have accepted a counter-offer from Nestlé.'

/** Offers from earlier in the year, each with its own page. Obinna's reason is sample text. */
export interface EarlierOffer { id: string; name: string; job: string; he: 'he' | 'she'; status: 'Accepted' | 'Declined'; on: string; letter: string; started?: string; probation?: string; why?: string; keepUntil?: string }
export const EARLIER_OFFERS: EarlierOffer[] = [
  { id: 'aisha', name: 'Aisha Lawal', job: 'Sales officer, Kano', he: 'she', status: 'Accepted', on: '22/04/2026', letter: 'MCG/HR/2026/0088', started: '04/05/2026', probation: 'Passed on 04/11/2026' },
  { id: 'obinna', name: 'Obinna Eke', job: 'Accountant, Lagos HQ', he: 'he', status: 'Declined', on: '20/10/2026', letter: 'MCG/HR/2026/0133', why: 'The pay does not meet my expectations. My current employer has offered me a higher salary.', keepUntil: '20/04/2027' },
]

/* ---------------- Notifications (R4 · 02) ---------------- */
export const REC_NOTES = [
  { id: 'rn-joy', icon: 'UserFocus', title: 'Joy Eke asked to move her interview', sub: 'From 13:00 to 14:00 today · she is travelling from Kaduna · 07:55', time: 'Today', unread: true, to: '/rec/interviews/joy' },
  { id: 'rn-ref', icon: 'UserList', title: 'Reference back for Khadija Umar', sub: 'Sadiq Bello, Nigerian Bottling Company · 08/12, 16:20', time: '08/12', unread: true, to: '/rec/candidates/khadija' },
  { id: 'rn-029', icon: 'FilePlus', title: 'Requisition MCG/SAL/2026/029 approved', sub: 'Adebayo Okafor (MD) · 08/12 · you can post the job', time: '08/12', unread: true, to: '/rec/requisitions/029' },
  { id: 'rn-refer', icon: 'UserList', title: 'Halima Bello referred Ibrahim Danladi', sub: 'Store keeper · Kano · 04/12', time: '04/12', unread: false, to: '/rec/referrals' },
  { id: 'rn-short', icon: 'UserFocus', title: 'Ngozi Eze agreed the Kano shortlist', sub: '5 candidates for 09/12 · 03/12', time: '03/12', unread: false, to: '/rec/interviews' },
]

/* ---------------- My space (R15 · 07) and Me ---------------- */
export const REC_MY = { leave: '7 days' }
export const REC_SPACE_SUB = 'Jobs, candidates and offers'
export const REC_COVER = [{ value: 'Hauwa Sani · HR officer', label: 'Hauwa Sani · HR officer' }, { value: 'Funke Adeyemi · HR manager', label: 'Funke Adeyemi · HR manager' }]
export const REC_LEAVE_NO = 'Khadija Umar starts on 04/01 and you are running her onboarding. Please select dates after 15/01/2027.'

/* ---------------- AI recruitment (R14) ---------------- */
export const AI_ORDER = [
  { id: 'hadiza', name: 'Hadiza Bello', score: '4.5', why: 'Meets both must-haves · 3 years field sales of fast-moving consumer goods (FMCG) in Kano · speaks Hausa and English' },
  { id: 'ibrahim', name: 'Ibrahim Yakubu', score: '3.9', why: 'Meets both must-haves · knows Dangote distributors · from the talent pool' },
  { id: 'bashir', name: 'Bashir Aliyu', score: '3.2', why: '1 must-have unclear: CV says 18 months in sales' },
  { id: 'ruth-g', name: 'Ruth Garba', score: '2.6', why: 'Flag: lives in Abuja (outside Kano State) · you check it', flag: true },
]
export const AI_CV: [string, string][] = [
  ['Education', 'Higher National Diploma (HND), Marketing · Kano State Polytechnic, 2019'],
  ['National Youth Service Corps (NYSC)', 'Discharged 2021 · Enugu'],
  ['Certificates', 'None listed'],
  ['Experience', 'Field sales rep, Dufil Prima Foods, Kano · 3 years (2022–now)'],
  ['Skills', 'Route selling, cash collection, Hausa, English'],
]
export const AI_WHY: [string, string][] = [
  ['2 years in field sales', '3 years at Dufil Prima Foods, Kano'],
  ['Speaks Hausa and English', 'Listed on her CV · check at interview'],
  ['Nice to have: fast-moving consumer goods (FMCG) and Kano markets', 'Dufil sells noodles and pasta to Kano shops'],
]
export const TESTS = [
  { value: 'Sales aptitude · 20 questions · 25 minutes', label: 'Sales aptitude · 20 questions · 25 minutes', sub: 'Numbers, customer situations, written English' },
  { value: 'Basic numeracy · 15 questions · 15 minutes', label: 'Basic numeracy · 15 questions · 15 minutes' },
  { value: 'Product knowledge · fast-moving consumer goods (FMCG) · 10 questions', label: 'Product knowledge · fast-moving consumer goods (FMCG) · 10 questions' },
]
export const KNOCKOUT_RULES = [
  { value: 'Flag if outside Kano State', label: 'Flag if outside Kano State', sub: 'You check the answer' },
  { value: 'Flag if outside Kano city', label: 'Flag if outside Kano city', sub: 'Stricter' },
  { value: 'Do not ask', label: 'Do not ask' },
]

/** Search (R4 · 03): candidates, jobs, requisitions and offers only. */
export const REC_JOBS_SEARCH = [
  { title: 'Sales officer · Kano', sub: 'MCG/SAL/2026/021 · interviewing', to: '/rec/jobs/021' },
  { title: 'Sales officer · Kano', sub: 'MCG/SAL/2026/029 · requisition approved 08/12', to: '/rec/requisitions/029' },
  { title: 'Store keeper · Kano', sub: 'MCG/OPS/2026/093 · live', to: '/rec/jobs/093/about' },
  { title: 'Sales supervisor · Lagos HQ', sub: 'Requisition with the MD', to: '/rec/requisitions/supervisor' },
]
