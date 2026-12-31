// Memos and circulars HR writes in the prototype, and the approval chain of Zainab's memo MCG/OPS/2026/087.
// Everything is a shared flag, so what HR sends reaches the other logins in the demo room:
//   hr:memo:<n>            a memo or circular HR sent (0170 is the story memo and keeps its Figma screens)
//   hr:drafts              HR's drafts
//   read:<n>:<persona>     when that person confirmed it
//   memoq:<n>:<persona>    their question to HR, and the reply
//   memo:087               what each person did on memo 087, in order
import type { AppState } from '../store/app'
import { PEOPLE, type PersonaId } from './people'
import { fmtDate, isWorkingDay, pad, parseDate } from './dates'

type Flags = AppState['flags']

/* ---------------- HR memos and circulars ---------------- */
export type Audience = PersonaId | 'kano' | 'all'
export interface HrDoc {
  n: string
  ref: string
  kind: 'memo' | 'circular'
  to: Audience
  subject: string
  body: string
  /** date to confirm by; empty when no confirmation is asked */
  by: string
  file?: string
  at: number
  date: string
  time: string
  /** a query: the person writes a reply instead of confirming (src/data/queries.ts) */
  query?: string
  /** people HR reminded, by the time it was sent */
  reminded?: string
}
export interface HrDraft { id: string; kind: 'memo' | 'circular'; to: Audience; subject: string; body: string; type: 'confirm' | 'info'; by: string; file?: string; saved: string }
export interface MemoQuestion { q: string; at: number; sent: string; reply?: string; repliedAt?: string; due?: number }

/** HR's day in the story. */
export const HR_TODAY = '07/12/2026'
export const MEMO_TO: PersonaId[] = ['ngozi', 'bala', 'halima', 'kunle', 'zainab', 'tolulope', 'ibrahim', 'chidi', 'amaka', 'yetunde', 'chiamaka', 'tunde', 'aisha', 'peace']
/** People with a login who get a circular. The other staff count as not confirmed yet. */
const KANO: PersonaId[] = ['bala', 'zainab', 'halima', 'aisha', 'tunde', 'yetunde']
const ALL: PersonaId[] = ['ngozi', ...KANO, 'kunle', 'peace', 'tolulope', 'ibrahim', 'chidi', 'amaka', 'chiamaka', 'adebayo', 'olumide']
export const AUDIENCE = { kano: { label: 'Kano branch', n: 89 }, all: { label: 'All staff', n: 205 } }

export const nameOf = (p: PersonaId) => `${PEOPLE[p].first} ${PEOPLE[p].last}`
export const peopleOf = (to: Audience): PersonaId[] => (to === 'kano' ? KANO : to === 'all' ? ALL : [to])
export const countOf = (to: Audience) => (to === 'kano' || to === 'all' ? AUDIENCE[to].n : 1)
export const audienceLabel = (to: Audience) => (to === 'kano' || to === 'all' ? AUDIENCE[to].label : nameOf(to))
/** Heads of department read theirs in their own workspace. */
export const isHod = (p: PersonaId) => p === 'ngozi' || p === 'bala'
export const docPath = (p: PersonaId, n: string) => (isHod(p) ? `/hod/memos/hr-${n}` : `/memos/hr-${n}`)

/** HR's memo to the recruiter, already sent when the story begins, so there is one to read and confirm (no Figma frame). */
const TO_RECRUITER: HrDoc = {
  n: '0169', ref: 'MCG/HR/2026/0169', kind: 'memo', to: 'tolulope', subject: 'Interview records: one scorecard for each candidate', by: '11/12/2026', at: 0, date: '02/12/2026', time: '10:15',
  body: 'From the Kano sales officer interviews onwards, each interviewer completes a scorecard for each candidate on the day of the interview.\n\nPlease make sure that:\n1. Every panel member can open the scorecard before the first interview.\n2. Notes stay in the candidate’s record and are not sent by email or WhatsApp.\n3. Records of candidates who are not hired are deleted when their consent ends.\n\nPlease confirm that you have read this memo.',
}
export function hrDocs(f: Flags): HrDoc[] {
  return [...sentDocs(f), TO_RECRUITER]
}
function sentDocs(f: Flags): HrDoc[] {
  return Object.keys(f).filter((k) => /^hr:memo:\d+$/.test(k) && k !== 'hr:memo:0170' && f[k]).map((k) => f[k] as HrDoc).sort((a, b) => b.n.localeCompare(a.n))
}
/** What the recruiter has to confirm or answer: memos and circulars from HR, and the staff survey. */
export const recMemoCount = (f: Flags) => docsFor(f, 'tolulope').filter((d) => d.by && !readOn(f, d.n, 'tolulope')).length + (f['tolulope:surveyDone'] ? 0 : 1)
/** The recruiter reads memos in the Recruitment workspace as well as in My Space. */
export const recPath = (to: string) => (to === '/notifications/survey' ? '/rec/memos/survey' : to.startsWith('/memos/') ? '/rec' + to : to)
export const hrDoc = (f: Flags, n: string) => hrDocs(f).find((d) => d.n === n)
export const docsFor = (f: Flags, p: PersonaId) => hrDocs(f).filter((d) => peopleOf(d.to).includes(p))
/** HR's numbers go up to 0171 in the story's registry, and the letters use some after it, so new ones start at 0201. */
export const nextNumber = (f: Flags) => String(Math.max(200, ...hrDocs(f).map((d) => Number(d.n))) + 1).padStart(4, '0')
export const readOn = (f: Flags, n: string, p: PersonaId) => f[`read:${n}:${p}`] as string | undefined
export const questionOf = (f: Flags, n: string, p: PersonaId) => f[`memoq:${n}:${p}`] as MemoQuestion | undefined
export const NEW_CIRCULAR = {
  title: 'New closing time for the Kano branch from 04/01/2027',
  body: 'From Monday 04/01/2027 the Kano branch will close at 17:30 instead of 17:00, Monday to Friday. Shift times change to 08:30 – 17:30. Your pay does not change. Speak to your head of department if this causes a problem for you.',
}
export const MEMO_0170 = {
  subject: 'Appraisal outcomes 2026: Sales',
  body: 'HR has balanced the 2026 ratings across departments. Your team’s results go to the MD for approval and are shared with each person on 12/01/2027. Please do not discuss individual ratings with your team before then. You can see their ratings under Performance.',
}
/** Two messages of the story wait as drafts, because every new memo and circular starts empty. */
const STORY_DRAFTS: HrDraft[] = [
  { id: 'story-circular', kind: 'circular', to: 'kano', subject: NEW_CIRCULAR.title, body: NEW_CIRCULAR.body, type: 'confirm', by: '11/12/2026', saved: '02/12/2026, 16:20' },
  { id: 'story-memo', kind: 'memo', to: 'ngozi', subject: MEMO_0170.subject, body: MEMO_0170.body, type: 'confirm', by: '11/12/2026', saved: '02/12/2026, 10:05' },
]
export const draftsOf = (f: Flags) => (f['hr:drafts'] as HrDraft[] | undefined) ?? STORY_DRAFTS
export const DEFAULT_REPLY = 'Thank you for asking. I will call you today so we can go through it together.'

/* ---------------- Memo 087: who has it, and what each person did ---------------- */
export type Step = 'zainab' | 'bala' | 'funke' | 'md' | 'signed' | 'rejected'
export type EvKind = 'created' | 'minute' | 'forwarded' | 'approved' | 'returned' | 'rejected' | 'resent'
export interface MemoEvent { k: EvKind; by: Step | 'other'; who: string; role: string; at: string; t: number; text?: string; to?: string; file?: string }

export const ACTORS = {
  zainab: { who: 'Zainab Ibrahim', role: 'Customer service supervisor' },
  bala: { who: 'Bala Usman', role: 'Head of Operations' },
  funke: { who: 'Funke Adeyemi', role: 'HR manager' },
  md: { who: 'Adebayo Okafor', role: 'Managing Director' },
}
export type Actor = keyof typeof ACTORS
/** Story times of the first round (Figma D1 · 25, H16 · 02, M9 · 10). */
const FIRST_TIME: Partial<Record<Actor, string>> = { bala: '04/12/2026, 09:40', funke: '07/12/2026, 10:20', md: '08/12/2026, 08:50' }
const CREATED: MemoEvent = { k: 'created', by: 'zainab', ...ACTORS.zainab, at: '03/12/2026, 11:20', t: 0, text: 'Agency quote and last December’s call volumes attached.' }

/** People who can be asked for a minute, and what they answer when nobody is signed in as them. */
export const MINUTES: Record<string, { role: string; text: string }> = {
  'Kemi Adebayo': { role: 'Customer service supervisor', text: 'No Lagos officer is free to move to Kano for those weeks. I support this request.' },
  'Tayo Ogunleye': { role: 'Operations supervisor', text: 'The Lagos HQ rota is full until 31/12. An agency officer is the better option.' },
  'Funke Adeyemi': { role: 'HR manager', text: 'The agency is on our approved list. References are checked before the officer starts.' },
  'Chidi Nwosu': { role: 'Finance manager', text: '₦195,000.00 is within the 2026 budget for temporary staff.' },
  'Ngozi Eze': { role: 'Head of Sales', text: 'Sales has no officer to spare for the Kano desk in December.' },
  'Bala Usman': { role: 'Head of Operations', text: 'The dates and the cost are confirmed with the agency.' },
}

const stamp = (d: Date) => `${fmtDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
const parseStamp = (x: string) => { const d = parseDate(x.slice(0, 10))!; const [h, m] = x.slice(12).split(':').map(Number); d.setHours(h || 9, m || 0); return d }
/** The next story time after `prev`, inside working hours and never on a weekend or public holiday. */
function after(prev: string, minutes: number): string {
  const d = parseStamp(prev)
  d.setMinutes(d.getMinutes() + minutes)
  if (d.getHours() >= 17) { d.setDate(d.getDate() + 1); d.setHours(9, 5) }
  while (!isWorkingDay(d)) d.setDate(d.getDate() + 1)
  return stamp(d)
}
export function eventTime(log: MemoEvent[], who: Actor | 'other', k: EvKind): string {
  const last = log[log.length - 1]?.at ?? CREATED.at
  const first = who !== 'other' ? FIRST_TIME[who] : undefined
  // Bala writes minutes and forwards a little before he signs (D1 · 28).
  const t = first && (k === 'minute' || k === 'forwarded') && who === 'bala' ? '04/12/2026, 09:32' : first
  return t && parseStamp(t) > parseStamp(last) ? t : after(last, k === 'resent' ? 210 : k === 'minute' ? 25 : 8)
}

export const memoLog = (f: Flags) => (f['memo:087'] as MemoEvent[] | undefined) ?? []
export const event = (log: MemoEvent[], who: Actor, k: EvKind, more: Partial<MemoEvent> = {}): MemoEvent => ({ k, by: who, ...ACTORS[who], at: eventTime(log, who, k), t: Date.now(), ...more })

export function stepOf(log: MemoEvent[]): Step {
  let step: Step = 'bala'
  for (const e of log) {
    if (e.k === 'resent') step = 'bala'
    else if (e.k === 'returned') step = 'zainab'
    else if (e.k === 'rejected') step = 'rejected'
    else if (e.k === 'approved') step = e.by === 'bala' ? 'funke' : e.by === 'funke' ? 'md' : 'signed'
  }
  return step
}
export const roundOf = (log: MemoEvent[]) => 1 + log.filter((e) => e.k === 'resent').length

/** In the first round HR's and the MD's days start later than Bala's, so the approvals before them count as given. */
export function upTo(log: MemoEvent[], who: 'funke' | 'md'): MemoEvent[] {
  if (roundOf(log) > 1) return log
  let out = log
  if (stepOf(out) === 'bala') out = [...out, event(out, 'bala', 'approved')]
  if (who === 'md' && stepOf(out) === 'funke') out = [...out, event(out, 'funke', 'approved')]
  return out
}
export const fullLog = (log: MemoEvent[]) => [CREATED, ...log]
export const signedInStory = (): MemoEvent[] => { const l = upTo([], 'md'); return [...l, event(l, 'md', 'approved')] }
export const STEP_WORD: Record<Step, [string, string]> = {
  zainab: ['Returned to Zainab', 'warning'], bala: ['With Bala Usman', 'warning'], funke: ['With Funke Adeyemi (HR)', 'info'], md: ['With the MD', 'info'], signed: ['Approved and signed', 'success'], rejected: ['Not approved', 'error'],
}
