// Details in My Space that follow the signed-in person: their start date, cover, hospital, and the letters on their file.
// Halima's are designed (Figma E8, E9). Everyone else's come from their contract, so no page shows another person's record.
import type { AppState } from '../store/app'
import { contractOf, type Contract } from './contracts'
import { addMonths, fmtDate, naira, parseDate } from './dates'
import { PEOPLE, type PersonaId } from './people'
import { newLetters } from './hrLetters'

type S = Pick<AppState, 'flags' | 'persona'>
export const startOf = (s: S) => contractOf(s.flags, s.persona)?.start ?? '06/03/2023'
/** Group life pays 3 times annual gross pay. */
export const lifeCover = (c?: Contract) => (c?.pay ? naira((c.pay.basic + c.pay.housing + c.pay.transport + c.pay.other) * 36, 0) : undefined)
export const leaveAllowance = (c?: Contract) => (c?.pay ? naira(c.pay.basic * 12 * 0.1) : undefined)

const KANO = [
  { value: 'Kano Clinic, Zoo Road', label: 'Kano Clinic, Zoo Road', sub: 'Your hospital' },
  { value: 'Aminu Kano Teaching Hospital', label: 'Aminu Kano Teaching Hospital', sub: 'Zaria Road, Kano' },
  { value: 'Rasheed Shekoni Hospital', label: 'Rasheed Shekoni Hospital', sub: 'Dutse, Jigawa' },
]
const LAGOS = [
  { value: 'Island Clinic, Victoria Island', label: 'Island Clinic, Victoria Island', sub: 'Your hospital' },
  { value: 'Lagos Island General Hospital', label: 'Lagos Island General Hospital', sub: 'Broad Street, Lagos' },
  { value: 'Lagos State University Teaching Hospital', label: 'Lagos State University Teaching Hospital', sub: 'Ikeja, Lagos' },
]
export const clinicsFor = (p: PersonaId) => (PEOPLE[p].location.startsWith('Kano') ? KANO : LAGOS)
export const hospitalOf = (p: PersonaId) => clinicsFor(p)[0].value
const digits = (id: string) => Number(id.match(/\d+/)?.[0] ?? 0)
/** The last four digits of someone's HMO member ID. */
export const hmoLast = (p: PersonaId) => (p === 'halima' ? '2281' : String(2000 + digits(PEOPLE[p].staffId) * 3 % 7900).padStart(4, '0'))
export const laptopTag = (p: PersonaId) => `MCG-IT-${p === 'halima' ? '0412' : String(225 + digits(PEOPLE[p].staffId)).padStart(4, '0')}`

export interface IssuedLetter { id: string; title: string; ref: string; date: string; status: string }
const p3 = (n: number) => String(n).padStart(4, '0')
/** Confirmed 6 months after starting, on a working day. Aisha's and Peace's dates are in the story. */
const CONFIRMED: Partial<Record<PersonaId, string>> = { halima: '04/09/2023', aisha: '04/11/2026', peace: '18/12/2026' }
/** The letters HR has issued to someone. The ids are the addresses of the letter pages. */
export function issuedLetters(s: S): IssuedLetter[] {
  const p = s.persona, start = startOf(s), n = digits(PEOPLE[p].staffId)
  const offer = parseDate(start)!
  offer.setDate(offer.getDate() - 14)
  const confirmed = CONFIRMED[p] ?? addMonths(start, 6)
  const day = parseDate(confirmed)!
  while (day.getDay() === 0 || day.getDay() === 6) day.setDate(day.getDate() + 1)
  const on = fmtDate(day), offered = fmtDate(offer)
  const no = (k: string, d: string, mine: number) => `MCG/HR/${d.slice(6)}/${p === 'halima' ? k : p3(mine)}`
  return [
    ...newLetters(s.flags).filter((l) => l.staffId === PEOPLE[p].staffId && !l.withdrawn).map((l) => ({ id: l.id, title: l.letter, ref: l.ref, date: l.date, status: 'Valid' })),
    ...(p === 'halima' ? [{ id: '0098', title: 'Employment letter', ref: 'MCG/HR/2026/0098', date: '12/06/2026', status: 'Valid' }] : []),
    { id: '0311', title: 'Confirmation of appointment', ref: no('0311', on, 40 + n), date: on, status: 'Valid' },
    { id: '0172', title: 'Offer letter', ref: no('0172', offered, 12 + n), date: offered, status: 'Valid' },
  ]
}

/** The two people who signed each person's guarantor forms. */
const GUARANTORS: Partial<Record<PersonaId, [string, string]>> = {
  halima: ['Musa Bello', 'Aisha Lawal'], kunle: ['Segun Adebisi', 'Rotimi Salako'], tunde: ['Femi Bakare', 'Lanre Coker'], zainab: ['Sani Ibrahim', 'Hadiza Umar'], aisha: ['Alhaji Musa Lawal', 'Maryam Idris'],
  peace: ['Emmanuel Uche', 'Blessing Nnadi'], ngozi: ['Ifeanyi Eze', 'Nkechi Obiora'], bala: ['Alhaji Usman Garba', 'Kabiru Sani'], funke: ['Bode Adeyemi', 'Sade Ogunbiyi'], tolulope: ['Kolawole Ade', 'Yemisi Falana'],
  ibrahim: ['Idris Musa', 'Umar Faruk'], chidi: ['Emeka Nwosu', 'Obiageli Ikenna'], adebayo: ['Kayode Okafor', 'Ronke Balogun'], olumide: ['Dele Bankole', 'Bukola Ajayi'], yetunde: ['Wale Bakare', 'Jumoke Alabi'],
  chiamaka: ['Obinna Okeke', 'Adaeze Umeh'], amaka: ['Kelechi Obi', 'Ijeoma Nduka'],
}
export const guarantorsOf = (p: PersonaId) => GUARANTORS[p] ?? ['Musa Bello', 'Aisha Lawal']
