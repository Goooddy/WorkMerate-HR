// Queries HR issues to staff other than Kunle Adebisi, whose case has its own Figma screens (no Figma frames; RESERVATIONS).
//   hr:queries          the queries, newest first
//   hr:qreply:<id>      that person's reply: their own from Memos, or a stand-in after about 20 seconds
import { PEOPLE, type PersonaId } from './people'

type Flags = Record<string, unknown>
export interface StaffQuery {
  id: string; staffId: string; who: string; initials: string; role: string; dept: string; branch: string
  /** set when this person has a login */
  persona?: PersonaId; memo?: string
  subject: string; what: string; by: string; copy: string; file?: string; ref: string; sent: string; t: number
}
export interface QueryReply { text: string; at: string }
export const queriesOf = (f: Flags) => (f['hr:queries'] as StaffQuery[] | undefined) ?? []
export const queryOf = (f: Flags, id: string) => queriesOf(f).find((q) => q.id === id)
export const replyOf = (f: Flags, id: string) => f[`hr:qreply:${id}`] as QueryReply | undefined
export const STAND_IN = 'I have read the query. What it says is correct, and I am sorry. I can explain in person and bring any document you need.'

/** Who gets a copy: the head of the person's department, or the MD for heads and for HR staff. */
export const HEADS = ['Ngozi Eze · Head of Sales', 'Bala Usman · Head of Operations', 'Chidi Nwosu · Finance manager', 'Olumide Bankole · Executive director', 'Adebayo Okafor · Managing Director']
const HEAD: Record<string, number> = { Sales: 0, Operations: 1, Finance: 2, Administration: 3 }
export const headFor = (name: string, dept: string) => { const h = HEADS[HEAD[dept] ?? 4]; return h.startsWith(name + ' ·') ? HEADS[4] : h }
export const personaOf = (staffId: string) => (Object.keys(PEOPLE) as PersonaId[]).find((p) => PEOPLE[p].staffId === staffId)
