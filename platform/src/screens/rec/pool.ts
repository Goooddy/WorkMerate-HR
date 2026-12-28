// Talent pool recommendations: who is in the pool today, how each person compares with an open job, and their invitations.
// The comparison is a set of plain rules over sample data (src/data/pool.ts). It is not AI, so it needs no add-on. It never
// contacts, moves or rejects anyone: the recruiter selects who to invite, and a person joins the pipeline only when they apply.
import type { AppState } from '../../store/app'
import { CANDS, KEEP_UNTIL, POOL, POOL_DECLINED, type Cand } from '../../data/rec'
import { NEEDS, POOL_FACTS, type Fit, type Need, type PoolFacts, type PoolJob } from '../../data/pool'
import type { Hire, HireDec, Offer } from './story'

type Flags = AppState['flags']
const get = <T,>(f: Flags, k: string) => f['rec:' + k] as T | undefined

/* ---------------- Invitations ---------------- */
export interface Answers { phone: string; email: string; start: string; keep: boolean; ai?: boolean; cv: string }
export interface PoolInvite { at: string; text: string; status: 'sent' | 'applied' | 'declined'; on?: string; answers?: Answers }
export const inviteKey = (job: PoolJob, id: string) => `pinv:${job}:${id}`
export const inviteOf = (f: Flags, job: PoolJob, id: string) => get<PoolInvite>(f, inviteKey(job, id))
export const JOB_IDS: PoolJob[] = ['029', '093']
export function invitesFor(f: Flags, job: PoolJob): { id: string; name: string; inv: PoolInvite }[] {
  return Object.keys(POOL_FACTS).flatMap((id) => { const inv = inviteOf(f, job, id); return inv ? [{ id, name: nameOf(id), inv }] : [] })
}
export const nameOf = (id: string) => [...POOL, ...POOL_DECLINED].find((p) => p.id === id)?.name ?? CANDS.find((c) => c.id === id)?.name ?? ''

/* ---------------- Who is in the pool ---------------- */
export interface PoolEntry { id: string; name: string; sub: string; until: string; untilDate: string; ending: boolean; match?: string; from?: 'rejected' }
const dateIn = (s: string) => /\d{2}\/\d{2}\/\d{4}/.exec(s)?.[0] ?? ''
const num = (d: string) => { const [a, b, c] = d.split('/').map(Number); return c * 10000 + b * 100 + a }
type Rej = { pool?: boolean; date: string }

/** The hire choice Ngozi agreed: "Keep in the talent pool" puts that person here. */
const pickOf = (f: Flags, id: string) => (get<HireDec>(f, 'hireDec')?.status === 'agreed' ? get<Hire>(f, 'hire')?.picks[id] : undefined)
/** They no longer agree to be kept: removed, deleted by themselves, rejected without the pool, or applied for one job only. */
const gone = (f: Flags, id: string) => get(f, 'pool:' + id) === 'removed'
  || [id, `${id}-029`, `${id}-093`].some((c) => get<Rej>(f, 'rej:' + c)?.pool === false)
  || JOB_IDS.some((j) => inviteOf(f, j, id)?.answers?.keep === false)

export function poolPeople(f: Flags): PoolEntry[] {
  const kept = POOL_DECLINED.filter((p) => get<Offer>(f, 'offer:' + p.id)?.stage === 'declined' && !!get(f, 'declineKeep:' + p.id))
  const listed: PoolEntry[] = [...kept, ...POOL].map((p) => ({ ...p, untilDate: dateIn(p.until) }))
  // Not selected for a job, and agreed to be kept: 6 months from that day.
  const more: PoolEntry[] = CANDS.filter((c) => POOL_FACTS[c.id] && !listed.some((p) => p.id === c.id) && (get<Rej>(f, 'rej:' + c.id)?.pool || pickOf(f, c.id) === 'pool'))
    .map((c) => ({ id: c.id, name: c.name, sub: 'Sales officer, Kano · not selected', until: 'Kept until 09/06/2027', untilDate: '09/06/2027', ending: false, from: 'rejected' }))
  return [...more, ...listed].filter((p) => !gone(f, p.id)).map((p) => {
    // Applying again and agreeing again starts a new 6 months.
    const again = JOB_IDS.map((j) => inviteOf(f, j, p.id)).find((i) => i?.status === 'applied' && i.answers?.keep)?.on?.replace('/12/2026', '/06/2027')
    return again && num(again) > num(p.untilDate) ? { ...p, until: `Kept until ${again}`, untilDate: again, ending: false } : p
  })
}
export const DECLINED_UNTIL = KEEP_UNTIL

/* ---------------- The comparison ---------------- */
export interface Reason { need: Need; fit: Fit; why: string }
export type Level = 'Strong match' | 'Good match' | 'Partial match'
export const LEVEL_TONE: Record<Level, string> = { 'Strong match': 'success', 'Good match': 'info', 'Partial match': 'warning' }
export interface Rec {
  p: PoolEntry; facts: PoolFacts; level: Level; reasons: Reason[]; must: [number, number]; nice: [number, number]
  /** set when they cannot be invited now, and why */
  busy?: string
  invite?: PoolInvite
}
const JOB_NAME: Record<string, string> = { '021': 'Sales officer · Kano (021)', '029': 'Sales officer · Kano (029)', '093': 'Store keeper · Kano (093)' }

function busyWith(f: Flags, job: PoolJob, id: string): string | undefined {
  const added = get<{ job: string }>(f, 'pool:' + id)?.job
  if (added) return added === job ? 'Already added to this job' : `Already being considered for ${JOB_NAME[added]}`
  const other = JOB_IDS.find((j) => j !== job && inviteOf(f, j, id)?.status === 'applied' && !get(f, `rej:${id}-${j}`))
  if (other) return `Already being considered for ${JOB_NAME[other]}`
  // Ibrahim is in the pool from the start of the story, while his interview for the first Kano job is still open.
  if (id === 'ibrahim' && !get(f, 'rej:ibrahim') && get(f, 'keep:ibrahim') !== 'yes' && pickOf(f, id) !== 'pool') return `Still being considered for ${JOB_NAME['021']}`
  return undefined
}

export function compare(job: PoolJob, facts: PoolFacts) {
  const reasons: Reason[] = NEEDS[job].map((need) => { const [fit, why] = need.test(facts); return { need, fit, why } })
  const of = (must: boolean) => reasons.filter((x) => x.need.must === must)
  const met = (l: Reason[]) => l.filter((x) => x.fit === 'met').length
  const missing = of(true).filter((x) => x.fit === 'no').length
  // Someone with no experience of this kind of work, or more than one must-have missing, is not recommended.
  const kind = job === '029' ? !!facts.sales : !!facts.stores
  const level: Level | undefined = !kind || missing > 1 ? undefined : missing ? 'Partial match' : met(of(true)) === of(true).length && met(of(false)) > 0 ? 'Strong match' : 'Good match'
  return { reasons, level, must: [met(of(true)), of(true).length] as [number, number], nice: [met(of(false)), of(false).length] as [number, number] }
}

/** Ranked by match, then must-haves, then nice-to-haves, then how far they reached last time. */
export function recommend(f: Flags, job: PoolJob, today: string): Rec[] {
  const rank: Level[] = ['Strong match', 'Good match', 'Partial match']
  return poolPeople(f).flatMap((p): Rec[] => {
    const facts = POOL_FACTS[p.id]
    if (!facts || num(p.untilDate) < num(today)) return []
    const { level, ...c } = compare(job, facts)
    if (!level) return []
    const last = p.id === 'aminu' || p.id === 'khadija' ? get<Offer>(f, 'offer:' + p.id)?.stage === 'declined' : false
    return [{ p, facts: last ? { ...facts, last: 'Declined our offer for Sales officer · Kano (021)' } : facts, level, ...c, busy: busyWith(f, job, p.id), invite: inviteOf(f, job, p.id) }]
  }).sort((a, b) => rank.indexOf(a.level) - rank.indexOf(b.level) || b.must[0] - a.must[0] || b.nice[0] - a.nice[0] || b.facts.reached - a.facts.reached)
}

/** People who applied from an invitation, for the job's pipeline. */
export function invitedApplicants(f: Flags, job: Cand['job']): Cand[] {
  if (job === '021') return []
  return invitesFor(f, job).filter((x) => x.inv.status === 'applied').map(({ id, name, inv }) => {
    const facts = POOL_FACTS[id], a = inv.answers
    return {
      id: `${id}-${job}`, name, job, stage: 'applied', now: facts.now.replace(', ', ' · '), meta: `From the talent pool · ${(inv.on ?? '').slice(0, 5)}`, source: 'talent pool, by invitation',
      initials: name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase(), cv: a?.cv,
      rows: [
        ['Now', facts.now], ['Lives in', facts.lives], ['Applied', `${inv.on} from an invitation sent on ${inv.at.split(', ')[0]}`], ['Earlier application', facts.last],
        ['Can you start within 4 weeks?', a?.start === 'no' ? 'No' : 'Yes'], ['Phone and email', `+234 ${a?.phone ?? facts.phone} · ${a?.email ?? facts.email}`.replace(/(\+234 \d{3}) ?\d{3} ?(\d{4})/, '$1 ••• $2')],
        ['Their details', a?.keep === false ? 'Used for this job only' : 'Kept for 6 months, as agreed'],
      ],
    }
  })
}
