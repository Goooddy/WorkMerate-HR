// Accounts that someone pays by hand at the bank. Screens show them masked; only the person who makes the payment can
// show the full number, and every Show goes to the audit log. The numbers are made up.
import { stampOn } from './dates'
import type { AppState } from '../store/app'
import { currentBank } from './bank'
import { PEOPLE, type PersonaId } from './people'

export interface PayTo { bank: string; number: string; name: string; staff: string; /** who makes the transfer */ payer: PersonaId; payerRole: string; day: string; why: string }
const chiamaka = { payer: 'chiamaka', payerRole: 'Cooperative treasurer' } as const
const ibrahim = { payer: 'ibrahim', payerRole: 'Payroll officer' } as const
export const PAY_TO = {
  'coop-loan': { ...chiamaka, bank: 'GTBank', number: '0238164412', name: 'HALIMA BELLO', staff: 'Halima Bello', day: '08/12/2026', why: 'To pay a society loan' },
  'coop-tunde': { ...chiamaka, bank: 'Zenith Bank', number: '2170936620', name: 'TUNDE BAKARE', staff: 'Tunde Bakare', day: '08/12/2026', why: 'To pay out society savings' },
  loan: { ...ibrahim, bank: 'Access Bank', number: '0794257781', name: 'HALIMA BELLO', staff: 'Halima Bello', day: '09/12/2026', why: 'To pay a staff loan' },
  emeka: { ...ibrahim, bank: 'First Bank', number: '3092845521', name: 'EMEKA OBI', staff: 'Emeka Obi', day: '21/12/2026', why: 'To pay a salary advance' },
  society: { ...ibrahim, bank: 'Zenith Bank', number: '1016582201', name: 'MCGEORGE STAFF COOPERATIVE', staff: 'McGeorge Staff Cooperative', day: '27/11/2026', why: 'To pay the November remittance' },
  oneoff: { ...ibrahim, bank: 'Zenith Bank', number: '2206473318', name: 'MUSA DANJUMA', staff: 'Musa Danjuma', day: '09/12/2026', why: 'To make a one-off payment' },
  settle: { ...ibrahim, bank: 'Zenith Bank', number: '2170936620', name: 'TUNDE BAKARE', staff: 'Tunde Bakare', day: '23/12/2026', why: 'To pay a final settlement' },
  expense: { ...ibrahim, bank: 'Zenith Bank', number: '2094712045', name: 'KUNLE ADEBISI', staff: 'Kunle Adebisi', day: '08/12/2026', why: 'To pay an expense claim' },
} satisfies Record<string, PayTo>
export type PayToId = keyof typeof PAY_TO

export const maskedAccount = (a: PayTo) => `${a.bank} ••••${a.number.slice(-4)}`

const KEY = 'audit:accounts'
/** One line of the audit log: when, name and role, activity, record, reason. */
export type AccountView = [string, [string, string], string, string, string]
export const accountViews = (flags: AppState['flags']) => (flags[KEY] as AccountView[] | undefined) ?? []
export const logAccountView = (s: AppState, setFlag: (k: string, v: unknown) => void, a: PayTo, who: string) =>
  setFlag(KEY, [[stampOn(a.day), [who, a.payerRole], 'Showed a full account number for 60 seconds', `${a.staff} · ${maskedAccount(a)}`, a.why], ...accountViews(s.flags)])

/** A member's own salary account, for a society payment that came from their login. */
export function memberAccount(s: AppState, persona: PersonaId, why: string): PayTo {
  const p = PEOPLE[persona], staff = `${p.first} ${p.last}`, [bank, last4 = '0000'] = currentBank({ ...s, persona }).split(' ••••')
  const known = Object.values(PAY_TO).find((a) => a.staff === staff && a.number.endsWith(last4))
  const made = String(Number(p.staffId.replace(/\D/g, '')) * 7919 % 1000000).padStart(6, '0')
  return { ...chiamaka, bank, number: known?.number ?? made + last4, name: staff.toUpperCase(), staff, day: '08/12/2026', why }
}
/** What the treasurer recorded after paying a member. The key is the request's id. */
export interface SocietyPaid { date: string; ref: string }
export const societyPaid = (flags: AppState['flags'], key: string) => flags['coop:paid:' + key] as SocietyPaid | undefined
