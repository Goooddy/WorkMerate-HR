// Demo people and sign-in accounts. Everything here is sample data for the prototype.
// To add another role later (head of department, HR, payroll, MD, cooperative officer),
// add an account with that role and a home route; employee flows read and write the
// shared request store, so approver screens can act on the same requests.

export type Role = 'employee' | 'hod' | 'hr' | 'rec' | 'payroll' | 'md' | 'coop' | 'compliance' | 'auditor' | 'platform'

export type PersonaId = 'halima' | 'kunle' | 'tunde' | 'aisha' | 'peace' | 'zainab' | 'ngozi' | 'bala' | 'funke' | 'tolulope' | 'ibrahim' | 'chidi' | 'adebayo' | 'olumide'
  | 'yetunde' | 'chiamaka' | 'amaka' | 'oluwaseun' | 'platform' | 'emekan'
/** Heads of department (HOD portal). They also have My space for their own leave and requests. */
export const HOD_PERSONAS: PersonaId[] = ['ngozi', 'bala']

export interface Persona {
  id: PersonaId
  first: string
  last: string
  initials: string
  staffId: string
  title: string
  dept: string
  location: string
  manager: string
  managerTitle: string
  email: string
  personalEmail: string
  phone: string
  phoneMasked: string
  /** Which story this person carries in the prototype */
  story: string
  coopMember: boolean
  newStarter: boolean
  leaving: boolean
}

export const PEOPLE: Record<PersonaId, Persona> = {
  halima: {
    id: 'halima', first: 'Halima', last: 'Bello', initials: 'HB', staffId: 'MCG-0187',
    title: 'Customer service officer', dept: 'Operations', location: 'Kano branch',
    manager: 'Bala Usman', managerTitle: 'Head of Operations',
    email: 'halima.bello@mcgeorgeconsulting.com', personalEmail: 'halima.bello@gmail.com',
    phone: '+234 803 412 4521', phoneMasked: '+234 803 ••• 4521',
    story: 'Confirmed staff · cooperative member · staff loan from January',
    coopMember: true, newStarter: false, leaving: false,
  },
  kunle: {
    id: 'kunle', first: 'Kunle', last: 'Adebisi', initials: 'KA', staffId: 'MCG-0149',
    title: 'Sales officer', dept: 'Sales', location: 'Head office, Lagos',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'kunle.adebisi@mcgeorgeconsulting.com', personalEmail: 'kunle.adebisi@gmail.com',
    phone: '+234 802 318 7734', phoneMasked: '+234 802 ••• 7734',
    story: 'Improvement plan · disciplinary outcome that affects pay',
    coopMember: false, newStarter: false, leaving: false,
  },
  tunde: {
    id: 'tunde', first: 'Tunde', last: 'Bakare', initials: 'TB', staffId: 'MCG-0166',
    title: 'Sales officer', dept: 'Sales', location: 'Kano branch',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'tunde.bakare@mcgeorgeconsulting.com', personalEmail: 'tunde.bakare@gmail.com',
    phone: '+234 805 221 0918', phoneMasked: '+234 805 ••• 0918',
    story: 'Resigned · leaving on 31/12 · final settlement and pension',
    coopMember: true, newStarter: false, leaving: true,
  },
  aisha: {
    id: 'aisha', first: 'Aisha', last: 'Lawal', initials: 'AL', staffId: 'MCG-0231',
    title: 'Sales officer', dept: 'Sales', location: 'Kano branch',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'aisha.lawal@mcgeorgeconsulting.com', personalEmail: 'aisha.lawal@gmail.com',
    phone: '+234 806 554 2210', phoneMasked: '+234 806 ••• 2210',
    story: 'New starter from Mon 04/05/2026 · step-by-step onboarding',
    coopMember: false, newStarter: true, leaving: false,
  },
  // E20 · 01 (Figma 17/12): Peace Uche, whose probation Ngozi and HR confirmed.
  peace: {
    id: 'peace', first: 'Peace', last: 'Uche', initials: 'PU', staffId: 'MCG-0262',
    title: 'Sales officer', dept: 'Sales', location: 'Head office, Lagos',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'peace.uche@mcgeorgeconsulting.com', personalEmail: 'peace.uche@gmail.com',
    phone: '+234 809 412 6620', phoneMasked: '+234 809 ••• 6620',
    story: 'Probation confirmed · permanent from 18/12/2026',
    coopMember: false, newStarter: false, leaving: false,
  },
  zainab: {
    id: 'zainab', first: 'Zainab', last: 'Ibrahim', initials: 'ZI', staffId: 'MCG-0158',
    title: 'Customer service supervisor', dept: 'Operations', location: 'Kano branch',
    manager: 'Bala Usman', managerTitle: 'Head of Operations',
    email: 'zainab.ibrahim@mcgeorgeconsulting.com', personalEmail: 'zainab.ibrahim@gmail.com',
    phone: '+234 809 763 1102', phoneMasked: '+234 809 ••• 1102',
    story: 'Asked to guarantee a colleague’s car loan',
    coopMember: true, newStarter: false, leaving: false,
  },
  // Heads of department (Figma: Role · Head of department). Ngozi carries Home, Team, Hiring and Memos;
  // Bala (Halima's manager) carries Approvals and Performance.
  ngozi: {
    id: 'ngozi', first: 'Ngozi', last: 'Eze', initials: 'NE', staffId: 'MCG-0062',
    title: 'Head of Sales', dept: 'Sales', location: 'Lagos HQ',
    manager: 'Adebayo Okafor', managerTitle: 'Managing Director',
    email: 'ngozi.eze@mcgeorgeconsulting.com', personalEmail: 'ngozi.eze@gmail.com',
    phone: '+234 803 412 4521', phoneMasked: '+234 803 ••• 4521',
    story: 'Head of Sales · 90 staff in Lagos and Kano',
    coopMember: true, newStarter: false, leaving: false,
  },
  bala: {
    id: 'bala', first: 'Bala', last: 'Usman', initials: 'BU', staffId: 'MCG-0044',
    title: 'Head of Operations', dept: 'Operations', location: 'Kano branch',
    manager: 'Adebayo Okafor', managerTitle: 'Managing Director',
    email: 'bala.usman@mcgeorgeconsulting.com', personalEmail: 'bala.usman@gmail.com',
    phone: '+234 806 230 1187', phoneMasked: '+234 806 ••• 1187',
    story: 'Head of Operations · Halima’s manager',
    coopMember: false, newStarter: false, leaving: false,
  },
  // HR manager (Figma: Role · HR manager). Her own leave and payslips live in My space; the MD approves her requests.
  funke: {
    id: 'funke', first: 'Funke', last: 'Adeyemi', initials: 'FA', staffId: 'MCG-0071',
    title: 'HR manager', dept: 'Human resources', location: 'Lagos HQ',
    manager: 'Adebayo Okafor', managerTitle: 'Managing Director',
    email: 'funke.adeyemi@mcgeorgeconsulting.com', personalEmail: 'funke.adeyemi@gmail.com',
    phone: '+234 802 451 7316', phoneMasked: '+234 802 ••• 7316',
    story: 'HR manager · runs HR for 207 staff · joined 01/06/2019',
    coopMember: true, newStarter: false, leaving: false,
  },
  // HR officer (recruitment) (Figma: Role · Recruiter and hiring manager). Her manager is Funke, who approves her leave.
  tolulope: {
    id: 'tolulope', first: 'Tolulope', last: 'Ade', initials: 'TA', staffId: 'MCG-0138',
    title: 'HR officer (recruitment)', dept: 'Human resources', location: 'Lagos HQ',
    manager: 'Funke Adeyemi', managerTitle: 'HR manager',
    email: 'tolulope.ade@mcgeorgeconsulting.com', personalEmail: 'tolulope.ade@gmail.com',
    phone: '+234 809 214 6612', phoneMasked: '+234 809 ••• 6612',
    story: 'Runs recruitment: jobs, candidates, interviews and offers',
    coopMember: false, newStarter: false, leaving: false,
  },
  // Payroll and finance (Figma: Role · Payroll and finance). Ibrahim runs payroll; Chidi gives the finance review and
  // second approvals; the MD signs pay runs, final settlements and grade changes.
  ibrahim: {
    id: 'ibrahim', first: 'Ibrahim', last: 'Musa', initials: 'IM', staffId: 'MCG-0112',
    title: 'Payroll officer', dept: 'Finance', location: 'Lagos HQ',
    manager: 'Chidi Nwosu', managerTitle: 'Finance manager',
    email: 'ibrahim.musa@mcgeorgeconsulting.com', personalEmail: 'ibrahim.musa@gmail.com',
    phone: '+234 805 317 2148', phoneMasked: '+234 805 ••• 2148',
    story: 'Payroll officer · runs pay for 207 staff',
    coopMember: true, newStarter: false, leaving: false,
  },
  chidi: {
    id: 'chidi', first: 'Chidi', last: 'Nwosu', initials: 'CN', staffId: 'MCG-0058',
    title: 'Finance manager', dept: 'Finance', location: 'Lagos HQ',
    manager: 'Adebayo Okafor', managerTitle: 'Managing Director',
    email: 'chidi.nwosu@mcgeorgeconsulting.com', personalEmail: 'chidi.nwosu@gmail.com',
    phone: '+234 803 550 9172', phoneMasked: '+234 803 ••• 9172',
    story: 'Finance manager and finance controller · second approvals',
    coopMember: false, newStarter: false, leaving: false,
  },
  adebayo: {
    id: 'adebayo', first: 'Adebayo', last: 'Okafor', initials: 'AO', staffId: 'MCG-0001',
    title: 'Managing Director', dept: 'Management', location: 'Lagos HQ',
    manager: 'Olumide Bankole', managerTitle: 'Executive Director',
    email: 'adebayo.okafor@mcgeorgeconsulting.com', personalEmail: 'adebayo.okafor@gmail.com',
    phone: '+234 803 410 6612', phoneMasked: '+234 803 ••• 6612',
    story: 'Managing Director and client super admin · second approvals, compliance and company rules',
    coopMember: false, newStarter: false, leaving: false,
  },
  olumide: {
    id: 'olumide', first: 'Olumide', last: 'Bankole', initials: 'OB', staffId: 'MCG-0002',
    title: 'Executive Director', dept: 'Management', location: 'Lagos HQ',
    manager: 'Adebayo Okafor', managerTitle: 'Managing Director',
    email: 'olumide.bankole@mcgeorgeconsulting.com', personalEmail: 'olumide.bankole@gmail.com',
    phone: '+234 802 771 3025', phoneMasked: '+234 802 ••• 3025',
    story: 'Executive Director · the second client super admin',
    coopMember: false, newStarter: false, leaving: false,
  },
  yetunde: {
    id: 'yetunde', first: 'Yetunde', last: 'Bakare', initials: 'YB', staffId: 'MCG-0097',
    title: 'Administrative officer', dept: 'Operations', location: 'Kano branch',
    manager: 'Bala Usman', managerTitle: 'Head of Operations',
    email: 'yetunde.bakare@mcgeorgeconsulting.com', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'Cooperative secretary',
    coopMember: true, newStarter: false, leaving: false,
  },
  chiamaka: {
    id: 'chiamaka', first: 'Chiamaka', last: 'Okeke', initials: 'CO', staffId: 'MCG-0211',
    title: 'Sales officer', dept: 'Sales', location: 'Lagos HQ',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'chiamaka.okeke@mcgeorgeconsulting.com', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'Cooperative treasurer',
    coopMember: true, newStarter: false, leaving: false,
  },
  amaka: {
    id: 'amaka', first: 'Amaka', last: 'Obi', initials: 'AO', staffId: 'MCG-0089',
    title: 'Compliance officer', dept: 'HR', location: 'Lagos HQ',
    manager: 'Funke Adeyemi', managerTitle: 'HR manager',
    email: 'amaka.obi@mcgeorgeconsulting.com', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'Compliance officer',
    coopMember: false, newStarter: false, leaving: false,
  },
  oluwaseun: {
    id: 'oluwaseun', first: 'Oluwaseun', last: 'Adebayo', initials: 'OA', staffId: 'PKF',
    title: 'External auditor', dept: 'PKF', location: 'PKF',
    manager: 'Chidi Nwosu', managerTitle: 'Finance manager',
    email: 'oluwaseun.adebayo@auditor.example', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'External auditor · read only',
    coopMember: false, newStarter: false, leaving: false,
  },
  platform: {
    id: 'platform', first: 'Tolu', last: 'Adewale', initials: 'TA', staffId: 'WorkMerate',
    title: 'WorkMerate support', dept: 'WorkMerate', location: 'WorkMerate',
    manager: '', managerTitle: '',
    email: 'tolu.adewale@workmerate.com', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'WorkMerate support · platform super admin',
    coopMember: false, newStarter: false, leaving: false,
  },
  emekan: {
    id: 'emekan', first: 'Emeka', last: 'Nnaji', initials: 'EN', staffId: 'WorkMerate',
    title: 'WorkMerate tax tables', dept: 'WorkMerate', location: 'WorkMerate',
    manager: '', managerTitle: '',
    email: 'emeka.nnaji@workmerate.com', personalEmail: '',
    phone: '+234 803 000 0000', phoneMasked: '+234 803 ••• 0000',
    story: 'Checks tax table changes',
    coopMember: false, newStarter: false, leaving: false,
  },
}

export interface Account {
  email: string
  password: string
  role: Role
  persona: PersonaId
  label: string
  plan?: 'full' | 'essentials' | 'growth'
  /** HOD logins: how HR and the MD decide what this head of department sends (probation, requisition, appraisal, transfer) */
  outcome?: 'approved' | 'rejected' | 'returned'
  /** E4 · 27: McGeorge charges 5% a year, reducing, on staff loans */
  interest?: boolean
  /** flag key for the new-starter form, so a demo login can have its own copy */
  onbKey?: string
  /** flags set the first time this login signs in */
  seed?: Record<string, unknown>
  /** HR logins: what the MD (and the hearing panel) decide on what HR sends on */
  md?: 'approved' | 'rejected'
  /** where the account lands after sign-in */
  start?: string
  /** Recruitment: the story day this login starts on, and whether signing in puts the story back to that day */
  recDay?: '02/12' | '03/12' | '09/12' | '10/12' | '11/12' | '02/12s'
  recForce?: boolean
  /** Recruitment: how the people Tolulope waits on decide (Ngozi, Funke, the MD) */
  recOut?: import('../screens/rec/story').RecOut
  /** Recruitment: the AI recruitment add-on is turned on */
  ai?: boolean
  /** Payroll: how Chidi (finance review, second approvals) and the MD decide what Ibrahim sends, when they aren't signed in elsewhere */
  payOut?: { chidi?: 'approved' | 'rejected'; md?: 'approved' | 'rejected' }
  /** Payroll: a client with no pay runs yet (F7 · 22) */
  payNew?: boolean
  /** The account manages several companies (Enterprise and State plan, data/group.ts) */
  group?: boolean
  /** MD: how Olumide Bankole decides the MD's own leave, and the story day (26/12: NHF overdue) */
  mdOut?: { leave?: 'approved' | 'rejected' }
  mdDay?: '22/12' | '26/12'
  /** Cooperative officer: the requests Figma tells as separate stories, or November's month-end still to do */
  coopMore?: boolean
  coopMonthEnd?: boolean
  /** HR admin: the day before Hauwa's admin access and the auditor's invite were asked for */
  accessStart?: boolean
  /** Compliance: how the MD decides a tender pack */
  packNo?: boolean
  /** Auditor: what's left of the read-only access */
  access?: 'soon' | 'ended'
  /** WorkMerate support: how the client answers a request for access */
  accessNo?: boolean
}

export const DEMO_PASSWORD = 'Demo@2026'

/** Chidi and the MD signing in on their own find Ibrahim's December run already with them (F7 · 06, M2 · 06). */
const PAY_RUN_SENT = { 'pay:started': true, 'pay:fix:bello': true, 'pay:fix:hauwa': true, 'pay:sent:run': { round: 1, t: 0, at: '21/12/2026, 16:10' } }
const PAY_SEED_CHIDI: Record<string, unknown> = { ...PAY_RUN_SENT, 'pay:sent:nhf': { round: 1, t: 0, at: '21/12/2026, 11:20' }, 'pay:sent:emeka': { round: 1, t: 0, at: '21/12/2026, 11:40' } }
/** The MD's story on Tuesday 22/12/2026 (M1 · 06): four things wait for him. */
const MD_OPEN = (keys: string[]) => Object.fromEntries(keys.map((k) => ['md:open:' + k, true]))
const PAY_SEED_MD: Record<string, unknown> = {
  ...PAY_RUN_SENT,
  'pay:dec:run:chidi': { status: 'approved', text: 'Checked against the accounts and the timesheet. Leave allowance and overtime agree to HR’s lists.', at: '21/12/2026, 17:20', round: 1, t: 0 },
  'pay:sent:settle': { round: 1, t: 0, at: '22/12/2026, 10:15' },
}

export const ACCOUNTS: Account[] = [
  { email: PEOPLE.halima.email, password: DEMO_PASSWORD, role: 'employee', persona: 'halima', label: 'Confirmed staff, cooperative member, staff loan' },
  { email: PEOPLE.aisha.email, password: DEMO_PASSWORD, role: 'employee', persona: 'aisha', label: 'New staff: onboarding, no payslips yet', start: '/onboarding' },
  { email: PEOPLE.kunle.email, password: DEMO_PASSWORD, role: 'employee', persona: 'kunle', label: 'Staff on an improvement plan, disciplinary outcome' },
  { email: PEOPLE.tunde.email, password: DEMO_PASSWORD, role: 'employee', persona: 'tunde', label: 'Staff who resigned, leaving 31/12' },
  { email: PEOPLE.peace.email, password: DEMO_PASSWORD, role: 'employee', persona: 'peace', label: 'Staff whose probation was just confirmed', start: '/probation' },
  { email: PEOPLE.zainab.email, password: DEMO_PASSWORD, role: 'employee', persona: 'zainab', label: 'Colleague asked to guarantee a car loan' },
  { email: 'essentials.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'halima', plan: 'essentials', label: 'Halima on the Essentials plan (no loans or cooperative)' },
  { email: 'interest.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'halima', interest: true, label: 'Halima when McGeorge charges 5% interest on staff loans', start: '/loans/staff' },
  { email: 'sentback.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'aisha', onbKey: 'onb-sentback', seed: { 'onb-sentback': { done: 8, sent: 'returned' } }, label: 'New staff whose form HR returned for one fix', start: '/onboarding' },
  // Heads of department (Figma: Role · Head of department). Their own leave and requests live in My space.
  { email: PEOPLE.ngozi.email, password: DEMO_PASSWORD, role: 'hod', persona: 'ngozi', label: 'Head of Sales: home, team, hiring, memos. HR and the MD approve what she sends', start: '/hod' },
  { email: 'hod.sentback@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hod', persona: 'ngozi', outcome: 'returned', label: 'Head of Sales whose probation review and requisition HR return', start: '/hod' },
  { email: 'hod.notapproved@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hod', persona: 'ngozi', outcome: 'rejected', label: 'Head of Sales whose requisition the MD does not approve', start: '/hod' },
  { email: PEOPLE.bala.email, password: DEMO_PASSWORD, role: 'hod', persona: 'bala', label: 'Head of Operations (Halima’s manager): approvals, performance, transfers', start: '/hod/approvals' },
  { email: 'ops.notapproved@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hod', persona: 'bala', outcome: 'rejected', label: 'Head of Operations whose transfer is not approved and whose rating HR changes', start: '/hod/performance' },
  { email: 'hod.growth@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hod', persona: 'bala', plan: 'growth', label: 'Head of Operations on the Growth plan (no acting officer)', start: '/hod/approvals' },
  // HR manager (Figma: Role · HR manager). She confirms a texted code on every new device (ACC-07).
  { email: PEOPLE.funke.email, password: DEMO_PASSWORD, role: 'hr', persona: 'funke', md: 'approved', label: 'HR manager: approvals, staff, hiring, leave, relations, exits, HR memos. The MD approves what she sends on', start: '/hr' },
  { email: 'hr.mdnotapproved@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hr', persona: 'funke', md: 'rejected', accessStart: true, label: 'HR manager whose second approvals the MD declines (car loan, bank change, transfer, settlement, appeal, her own leave)', start: '/hr' },
  { email: 'hr.access@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hr', persona: 'funke', md: 'approved', accessStart: true, label: 'Company settings before admin access was requested: give Hauwa Sani her role and invite the outside auditor; the MD answers', start: '/hr/settings/users' },
  { email: 'hr.growth@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hr', persona: 'funke', md: 'approved', plan: 'growth', label: 'HR manager on the Growth plan (no acting officer)', start: '/hr/approvals' },
  // HR officer (recruitment) (Figma: Role · Recruiter and hiring manager). A texted code on every new device, like HR.
  { email: PEOPLE.tolulope.email, password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '09/12', label: 'HR officer (recruitment): jobs, pipeline, interviews and offers on Wednesday 09/12. Ngozi, Funke and the MD approve', start: '/rec' },
  { email: 'rec.shortlist@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '02/12', recForce: true, label: 'Starts on 02/12: propose the Kano shortlist; Ngozi swaps one person, then schedule the interviews', start: '/rec/interviews' },
  { email: 'rec.offers@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '10/12', recForce: true, label: 'Starts on 10/12: make Khadija’s offer; Ngozi, Funke and the MD approve, then she accepts', start: '/rec/offers' },
  { email: 'rec.accepted@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '11/12', recForce: true, label: 'Starts on 11/12: Khadija accepted (start onboarding), Aminu declined', start: '/rec/offers' },
  { email: 'rec.noreply@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '11/12', recForce: true, recOut: { aminu: 'noreply' }, label: 'Starts after 18/12: Aminu did not reply by the date; give him more time or close the offer', start: '/rec/offers/aminu' },
  { email: 'rec.sentback@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '09/12', recForce: true, recOut: { hire: 'changes', ngozi: 'back' }, label: 'Ngozi requests changes to the hire choice and sends the offer back once', start: '/rec/interviews' },
  { email: 'rec.hrsentback@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '10/12', recForce: true, recOut: { funke: 'back' }, label: 'Starts on 10/12: Funke (HR) sends Khadija’s offer back once', start: '/rec/offers' },
  { email: 'rec.mdnotapproved@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '10/12', recForce: true, recOut: { md: 'reject', leave: 'rejected' }, label: 'Starts on 10/12: the MD does not approve Khadija’s offer; Funke does not approve her own leave', start: '/rec/offers' },
  { email: 'rec.ai@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', recDay: '10/12', recForce: true, ai: true, plan: 'growth', label: 'Growth plan with the AI recruitment add-on turned on (suggested order, CVs read into fields, tests, summaries)', start: '/rec/jobs/029' },
  { email: 'rec.essentials@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'rec', persona: 'tolulope', plan: 'essentials', label: 'Essentials plan: recruitment is locked; requisitions still work', start: '/rec' },
  // Payroll and finance (Figma: Role · Payroll and finance). Story day Monday 21/12/2026. A texted code on every new device, like HR.
  { email: PEOPLE.ibrahim.email, password: DEMO_PASSWORD, role: 'payroll', persona: 'ibrahim', label: 'Payroll officer: December pay run, loans, cooperative, expenses, remittances, journals. Chidi and the MD approve', start: '/payroll' },
  { email: 'payroll.chidino@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'payroll', persona: 'ibrahim', payOut: { chidi: 'rejected' }, label: 'Payroll officer whose first submission Chidi returns or rejects (pay run, correction, one-off, payouts, remittance, expense, leave)', start: '/payroll' },
  { email: 'payroll.mdno@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'payroll', persona: 'ibrahim', payOut: { md: 'rejected' }, label: 'Payroll officer whose second approvals the MD rejects once (pay run, Tunde’s settlement, the grade change)', start: '/payroll' },
  { email: PEOPLE.chidi.email, password: DEMO_PASSWORD, role: 'payroll', persona: 'chidi', seed: PAY_SEED_CHIDI, label: 'Finance manager: finance review, second approvals, reconciliation and closing the period', start: '/payroll' },
  { email: 'payroll.essentials@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'payroll', persona: 'ibrahim', plan: 'essentials', label: 'Essentials plan: loans and advances are locked', start: '/payroll/loans' },
  { email: 'payroll.new@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'payroll', persona: 'ibrahim', payNew: true, label: 'A new client with no pay runs yet', start: '/payroll/runs' },
  // Managing Director (Figma: Role · MD). Story day Tuesday 22/12/2026. A texted code on every new device.
  { email: PEOPLE.adebayo.email, password: DEMO_PASSWORD, role: 'md', persona: 'adebayo', seed: { ...PAY_SEED_MD, ...MD_OPEN(['sup', 'halima-tf', 'tender', 'support', 'wb']) }, label: 'Managing Director: second approvals (pay run, settlement, requisition, transfer), compliance, tender packs, company rules, admin users, memos and delegation', start: '/md' },
  { email: 'md.backlog@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'md', persona: 'adebayo', seed: { ...PAY_SEED_MD, 'pay:sent:grade': { round: 1, t: 0, at: '28/12/2026, 11:30', data: { from: '01/04/2027' } }, ...MD_OPEN(['sup', 'halima-tf', 'loan', 'emeka', 'bank', 'req029', 'offer', 'fatima', 'memo087', 'apr', 'ngozi-leave', 'funke-leave', 'appeal', 'hauwa', 'yetunde', 'oluwaseun', 'tender', 'support', 'wb']) }, label: 'Every MD decision still open, so you can try each one (approve, reject or return), plus the 3 admin accounts', start: '/md/approvals' },
  { email: 'md.overdue@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'md', persona: 'adebayo', mdDay: '26/12', seed: { ...PAY_SEED_MD, ...MD_OPEN(['sup', 'halima-tf', 'tender', 'support', 'wb']) }, label: 'Saturday 26/12: NHF for November was not paid by Christmas, so Compliance shows it overdue', start: '/md/compliance' },
  { email: 'md.leaveno@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'md', persona: 'adebayo', mdOut: { leave: 'rejected' }, seed: { ...PAY_SEED_MD, ...MD_OPEN(['sup', 'halima-tf', 'tender', 'support', 'wb']) }, label: 'Managing Director whose own leave Olumide Bankole does not approve (My Space)', start: '/md' },
  { email: 'md.group@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'md', persona: 'adebayo', group: true, seed: { ...PAY_SEED_MD, ...MD_OPEN(['sup', 'halima-tf', 'tender', 'support', 'wb']) }, label: 'Managing Director of a group: McGeorge Consulting Ltd and McGeorge EPC Ltd in one account, each with its own staff, pay and tax state, plus group reports', start: '/group' },
  { email: PEOPLE.olumide.email, password: DEMO_PASSWORD, role: 'md', persona: 'olumide', seed: { ...PAY_SEED_MD, ...MD_OPEN(['sup', 'halima-tf', 'tender', 'support', 'wb']) }, label: 'Executive Director, the second super admin: the same second approvals, and the MD’s own leave', start: '/md' },
  { email: 'hod.hiring@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'hod', persona: 'ngozi', recDay: '02/12s', recForce: true, label: 'Head of Sales as hiring manager: agree the shortlist, score Khadija, agree the hire choice and approve the offer memo', start: '/hod/approvals' },
  // Cooperative officers (Figma: Role · Cooperative officer). Story day Monday 07/12/2026. A texted code on every new device.
  { email: PEOPLE.yetunde.email, password: DEMO_PASSWORD, role: 'coop', persona: 'yetunde', label: 'Cooperative secretary: Halima’s society loan and saving change, Musa Lawal’s withdrawal, members, books and setup', start: '/coop-officer' },
  { email: 'coop.more@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'coop', persona: 'yetunde', coopMore: true, label: 'Cooperative secretary with the other requests waiting: a join, a withdrawal, two people leaving the society, Tunde leaving McGeorge, and a loan whose guarantor declined', start: '/coop-officer/requests' },
  { email: 'coop.monthend@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'coop', persona: 'yetunde', coopMonthEnd: true, label: 'Cooperative secretary with November still open: send the schedule, correct it when finance returns it, reconcile and close', start: '/coop-officer/month-end' },
  { email: PEOPLE.chiamaka.email, password: DEMO_PASSWORD, role: 'coop', persona: 'chiamaka', label: 'Cooperative treasurer: pays Halima’s loan and Tunde’s savings, and decides Yetunde’s own saving change', start: '/coop-officer' },
  // Compliance officer (Figma: Role · Compliance officer). Story day Wednesday 09/12/2026.
  { email: PEOPLE.amaka.email, password: DEMO_PASSWORD, role: 'compliance', persona: 'amaka', label: 'Compliance officer: remittances, certificates, the vault, the FCT Water Board tender pack (the MD approves), work injuries and insurance', start: '/compliance' },
  { email: 'compliance.mdno@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'compliance', persona: 'amaka', packNo: true, label: 'Compliance officer whose tender pack the MD rejects the first time: correct the accounts file and resubmit it', start: '/compliance/tender-packs/fct' },
  // External auditor (Figma: Role · Auditor). Story day Tuesday 29/12/2026. Read only.
  { email: PEOPLE.oluwaseun.email, password: DEMO_PASSWORD, role: 'auditor', persona: 'oluwaseun', label: 'External auditor (PKF), read only: the audit log, staff records, pay runs, receipts and audit packs', start: '/auditor' },
  { email: 'auditor.soon@auditor.example', password: DEMO_PASSWORD, role: 'auditor', persona: 'oluwaseun', access: 'soon', label: 'External auditor with 7 days of access left', start: '/auditor/log' },
  { email: 'auditor.ended@auditor.example', password: DEMO_PASSWORD, role: 'auditor', persona: 'oluwaseun', access: 'ended', label: 'External auditor whose access has ended', start: '/auditor' },
  // The WorkMerate platform team (Figma: Role · WorkMerate platform). Story day Tuesday 22/12/2026.
  { email: PEOPLE.platform.email, password: DEMO_PASSWORD, role: 'platform', persona: 'platform', label: 'WorkMerate support: client companies, setting up a client, tickets, and asking McGeorge for read-only access (the MD allows it)', start: '/platform' },
  { email: 'support.declined@workmerate.com', password: DEMO_PASSWORD, role: 'platform', persona: 'platform', accessNo: true, label: 'WorkMerate support whose request for access McGeorge declines', start: '/platform/tickets/20418' },
  { email: PEOPLE.emekan.email, password: DEMO_PASSWORD, role: 'platform', persona: 'emekan', label: 'WorkMerate tax tables: checks version 2027.1, then publishes it or returns it', start: '/platform/tax-tables/check' },
]

export const COMPANY = {
  name: 'McGeorge Consulting Ltd',
  // Set in Vercel env vars (VITE_HR_PHONE / VITE_HR_EMAIL); placeholders used otherwise.
  hrPhone: import.meta.env.VITE_HR_PHONE || '+234 700 626 4367',
  hrEmail: import.meta.env.VITE_HR_EMAIL || 'hr@mcgeorgeconsulting.com',
  hrHours: 'Mon–Fri, 08:00–17:00',
  md: 'Adebayo Okafor',
  hrManager: 'Funke Adeyemi',
  finance: 'Chidi Nwosu',
  headOfSales: 'Ngozi Eze',
  payroll: 'Ibrahim Musa',
  coopSecretary: 'Yetunde Bakare',
}
