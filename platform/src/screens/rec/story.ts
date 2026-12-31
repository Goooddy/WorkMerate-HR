// Recruitment story state. Every record lives in a shared story flag `rec:<key>`, so Tolulope, Ngozi, the candidate
// pages and other devices in the demo room read and write the same thing. A login can start the story on another
// day (the brief's "jump in time"): signing in with it puts these flags back to that day's starting point.
import type { RecDay } from '../../data/rec'
import { SHORTLIST_NOTE, SWAP_WHY, HIRE_WHY } from '../../data/rec'

/** How long the stand-in approvers take (Ngozi when she isn't signed in anywhere, Funke, the MD). */
export const REC_DECIDE_AFTER = 20000

export type OfferStage = 'ngozi' | 'funke' | 'md' | 'sent' | 'accepted' | 'declined' | 'noreply' | 'back-ngozi' | 'back-funke' | 'notapproved' | 'closed'
export interface OfferTerms { start: string; grade: string; reportsTo: string; probation: string; reply: string; tpl: string; route?: string }
export interface Offer {
  who: 'khadija' | 'aminu'
  stage: OfferStage
  /** when the stand-in decides the current stage (ms) */
  due?: number
  /** how many times it has been sent: a second pass is approved */
  round: number
  terms: OfferTerms
  /** what each approver decides on the first pass */
  out: RecOut
  minute?: string
  backText?: string
  note?: string
  /** story times shown on the screens */
  t: Record<string, string>
}
export interface RecOut {
  shortlist?: 'agree' | 'swap'
  hire?: 'agree' | 'changes'
  ngozi?: 'approve' | 'back'
  funke?: 'approve' | 'back'
  md?: 'approve' | 'reject'
  leave?: 'approved' | 'rejected'
  /** 11/12 logins: Aminu declines (default) or doesn't reply by the date */
  aminu?: 'declined' | 'noreply'
}
export const DEFAULT_OUT: Required<RecOut> = { shortlist: 'swap', hire: 'agree', ngozi: 'approve', funke: 'approve', md: 'approve', leave: 'approved', aminu: 'declined' }

export interface Shortlist { at: string; names: string[]; note: string; out: 'agree' | 'swap'; due?: number; round?: number }
export interface ShortlistDec { status: 'agreed' | 'swapped'; out?: string; in?: string; why?: string; at: string }
export interface Invites { at: string; date: string; where: string; length: string; first: string }
export interface Hire { at: string; why: string; out: 'agree' | 'changes'; due?: number; round: number; picks: Record<string, string> }
export interface HireDec { status: 'agreed' | 'changes'; text?: string; at: string }

export const TERMS: OfferTerms = { start: '04/01/2027', grade: 'Grade 4 · Step 1', reportsTo: 'Ngozi Eze · Head of Sales', probation: '6 months', reply: '18/12/2026', tpl: 'Offer letter · Sales staff' }

/** Every shared recruitment key, so a login can put the story back to its starting point. */
export const REC_KEYS = ['day', 'shortlist', 'shortlistDec', 'invites', 'joy', 'joyAsk', 'joyAt', 'joyMsg', 'khadija', 'khadijaAsk', 'khadijaAt', 'khadijaMsg', 'reminded', 'scoresIn', 'hire', 'hireDec', 'posted029', 'postedSup', 'draft029', 'draftSup', 'date029', 'closed093',
  'offer:khadija', 'offer:aminu', 'onb:khadija', 'summary:khadija', 'test:hadiza', 'aiset', 'apps029', 'solo', 'walkin', 'pool:ibrahim', 'pool:zainab', 'ngoziScore', 'moved']
const SHORT: Shortlist = { at: '02/12/2026, 15:10', names: ['khadija', 'aminu', 'musa-lawan', 'grace', 'joy'], note: SHORTLIST_NOTE, out: 'swap' }
const SHORT_DEC: ShortlistDec = { status: 'swapped', out: 'musa-lawan', in: 'ibrahim', why: SWAP_WHY, at: '03/12/2026, 09:15' }
const INVITES: Invites = { at: '03/12/2026, 11:30', date: '09/12/2026', where: 'Kano office, Bompai Road', length: '45 minutes', first: '09:00' }
const HIRE: Hire = { at: '09/12/2026, 17:05', why: HIRE_WHY, out: 'agree', round: 1, picks: { khadija: 'offer1', aminu: 'offer2', ibrahim: 'pool' } }

/** The story flags for a starting day. `solo` lets Ngozi try her side alone: a stand-in Tolulope moves the story on. */
export function recBaseline(day: RecDay | '02/12s', out: RecOut = {}): Record<string, unknown> {
  const f: Record<string, unknown> = Object.fromEntries(REC_KEYS.map((k) => ['rec:' + k, undefined]))
  const put = (k: string, v: unknown) => { f['rec:' + k] = v }
  const now = Date.now()
  if (day === '02/12s') {
    put('day', '02/12'); put('solo', true)
    put('shortlist', { ...SHORT, out: out.shortlist ?? 'swap' })
    return f
  }
  put('day', day)
  if (day === '02/12') return f
  put('shortlist', SHORT); put('shortlistDec', SHORT_DEC)
  if (day === '03/12') return f
  put('invites', INVITES); put('joy', 'asked')
  if (day === '09/12') return f
  const o = { ...DEFAULT_OUT, ...out }
  put('joy', 'moved'); put('scoresIn', 15); put('chk:khadija:ref', { result: 'Confirmed', who: 'Sadiq Bello, area manager', date: '08/12/2026', said: '', at: '09/12/2026' })
  put('hire', HIRE); put('hireDec', { status: 'agreed', at: '09/12/2026, 17:40' } satisfies HireDec)
  put('posted029', { at: '09/12/2026, 09:30' })
  put('offer:aminu', { who: 'aminu', stage: 'md', due: now + REC_DECIDE_AFTER, round: 1, terms: TERMS, out: { ...o, md: 'approve' }, minute: '', t: { prep: '10/12/2026, 09:50', ngozi: '10/12/2026, 10:20', funke: '10/12/2026, 11:10' } } satisfies Offer)
  if (day === '10/12') return f
  put('offer:khadija', { who: 'khadija', stage: 'accepted', round: 1, terms: TERMS, out: o, minute: 'Agreed. Khadija starts on the Sabon Gari route.', t: { prep: '10/12/2026, 09:40', ngozi: '10/12/2026, 10:15', funke: '10/12/2026, 11:05', md: '10/12/2026, 15:20', sent: '10/12/2026, 15:21', accepted: '11/12/2026, 08:45' } } satisfies Offer)
  put('offer:aminu', o.aminu === 'noreply'
    ? { who: 'aminu', stage: 'noreply', round: 1, terms: TERMS, out: o, t: { prep: '10/12/2026, 09:50', ngozi: '10/12/2026, 10:20', funke: '10/12/2026, 11:10', md: '10/12/2026, 15:25', sent: '10/12/2026, 15:26' } } satisfies Offer
    : { who: 'aminu', stage: 'declined', round: 1, terms: TERMS, out: o, t: { prep: '10/12/2026, 09:50', ngozi: '10/12/2026, 10:20', funke: '10/12/2026, 11:10', md: '10/12/2026, 15:25', sent: '10/12/2026, 15:26', declined: '12/12/2026, 13:10' } } satisfies Offer)
  return f
}

/** The candidate pages open at the step they are about even when no recruiter has got there yet, so a link works on its own. */
export const sampleOffer = (who: Offer['who']): Offer => ({
  who, stage: 'sent', round: 1, terms: TERMS, out: DEFAULT_OUT, minute: '',
  t: who === 'khadija'
    ? { prep: '10/12/2026, 09:40', ngozi: '10/12/2026, 10:15', funke: '10/12/2026, 11:05', md: '10/12/2026, 15:20', sent: '10/12/2026, 15:21' }
    : { prep: '10/12/2026, 09:50', ngozi: '10/12/2026, 10:20', funke: '10/12/2026, 11:10', md: '10/12/2026, 15:25', sent: '10/12/2026, 15:26' },
})
/** Fill in the steps before `day` that nobody has done, so the recruiter's screens agree with what the candidate just did. Steps already taken stay. */
export function catchUp(flags: Record<string, unknown>, day: RecDay): Record<string, unknown> {
  const add = Object.entries(recBaseline(day)).filter(([k, v]) => v !== undefined && !k.startsWith('rec:offer:') && k !== 'rec:day' && k !== 'rec:joy' && flags[k] === undefined)
  const now = flags['rec:day'] as RecDay | undefined
  return { ...Object.fromEntries(add), 'rec:day': now && Number(now.slice(0, 2)) > Number(day.slice(0, 2)) ? now : day }
}
