// Demo people and sign-in accounts. Everything here is sample data for the prototype.
// To add another role later (head of department, HR, payroll, MD, cooperative officer),
// add an account with that role and a home route; employee flows read and write the
// shared request store, so approver screens can act on the same requests.

export type Role = 'employee' | 'hod' | 'hr' | 'payroll' | 'md' | 'coop'

export type PersonaId = 'halima' | 'kunle' | 'tunde' | 'aisha' | 'zainab'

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
    id: 'kunle', first: 'Kunle', last: 'Adebisi', initials: 'KA', staffId: 'MCG-0142',
    title: 'Sales executive', dept: 'Sales', location: 'Head office, Lagos',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'kunle.adebisi@mcgeorgeconsulting.com', personalEmail: 'kunle.adebisi@gmail.com',
    phone: '+234 802 318 7734', phoneMasked: '+234 802 ••• 7734',
    story: 'Improvement plan · disciplinary outcome that affects pay',
    coopMember: false, newStarter: false, leaving: false,
  },
  tunde: {
    id: 'tunde', first: 'Tunde', last: 'Bakare', initials: 'TB', staffId: 'MCG-0096',
    title: 'Sales officer', dept: 'Sales', location: 'Head office, Lagos',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'tunde.bakare@mcgeorgeconsulting.com', personalEmail: 'tunde.bakare@gmail.com',
    phone: '+234 805 221 0918', phoneMasked: '+234 805 ••• 0918',
    story: 'Resigned · leaving on 31/12 · final settlement and pension',
    coopMember: false, newStarter: false, leaving: true,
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
  zainab: {
    id: 'zainab', first: 'Zainab', last: 'Ibrahim', initials: 'ZI', staffId: 'MCG-0158',
    title: 'Sales officer', dept: 'Sales', location: 'Kano branch',
    manager: 'Ngozi Eze', managerTitle: 'Head of Sales',
    email: 'zainab.ibrahim@mcgeorgeconsulting.com', personalEmail: 'zainab.ibrahim@gmail.com',
    phone: '+234 809 763 1102', phoneMasked: '+234 809 ••• 1102',
    story: 'Asked to guarantee a colleague’s car loan',
    coopMember: true, newStarter: false, leaving: false,
  },
}

export interface Account {
  email: string
  password: string
  role: Role
  persona: PersonaId
  label: string
  plan?: 'full' | 'essentials'
  /** E4 · 27: McGeorge charges 5% a year, reducing, on staff loans */
  interest?: boolean
  /** flag key for the new-starter form, so a demo login can have its own copy */
  onbKey?: string
  /** flags set the first time this login signs in */
  seed?: Record<string, unknown>
  /** where the account lands after sign-in */
  start?: string
}

export const DEMO_PASSWORD = 'Demo@2026'

export const ACCOUNTS: Account[] = [
  { email: PEOPLE.halima.email, password: DEMO_PASSWORD, role: 'employee', persona: 'halima', label: 'Confirmed staff, cooperative member, staff loan' },
  { email: PEOPLE.aisha.email, password: DEMO_PASSWORD, role: 'employee', persona: 'aisha', label: 'New staff: onboarding, no payslips yet', start: '/onboarding' },
  { email: PEOPLE.kunle.email, password: DEMO_PASSWORD, role: 'employee', persona: 'kunle', label: 'Staff on an improvement plan, disciplinary outcome' },
  { email: PEOPLE.tunde.email, password: DEMO_PASSWORD, role: 'employee', persona: 'tunde', label: 'Staff who resigned, leaving 31/12' },
  { email: PEOPLE.zainab.email, password: DEMO_PASSWORD, role: 'employee', persona: 'zainab', label: 'Colleague asked to guarantee a car loan' },
  { email: 'essentials.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'halima', plan: 'essentials', label: 'Halima on the Essentials plan (no loans or cooperative)' },
  { email: 'interest.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'halima', interest: true, label: 'Halima when McGeorge charges 5% interest on staff loans', start: '/loans/staff' },
  { email: 'sentback.demo@mcgeorgeconsulting.com', password: DEMO_PASSWORD, role: 'employee', persona: 'aisha', onbKey: 'onb-sentback', seed: { 'onb-sentback': { done: 8, sent: 'returned' } }, label: 'New staff whose form HR sent back for one fix', start: '/onboarding' },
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
