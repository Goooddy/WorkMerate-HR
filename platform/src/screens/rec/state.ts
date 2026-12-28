// Recruitment state helpers: what stage each candidate is at, who is interviewed when, where each offer is, and the
// notifications for Tolulope and for Ngozi as hiring manager. Everything reads the shared `rec:` story flags.
import { useCallback } from 'react'
import { useApp, type AppState } from '../../store/app'
import { CANDS, CHECKS, DAY_LABEL, MOVES, REC_NOTES, type Cand, type Mover, type RecDay, type Stage, type Check } from '../../data/rec'
import type { Note } from '../../data/notifications'
import { invitedApplicants, invitesFor, JOB_IDS } from './pool'
import { DEFAULT_OUT, catchUp, sampleOffer, type Hire, type HireDec, type Invites, type Offer, type RecOut, type Shortlist, type ShortlistDec } from './story'

type Flags = AppState['flags']
export const rget = <T,>(f: Flags, k: string) => f['rec:' + k] as T | undefined

export const recDay = (f: Flags): RecDay => (rget<RecDay>(f, 'day') ?? '09/12')
const n = (d: RecDay) => Number(d.slice(0, 2))

/** The five people interviewed, in time order (Ngozi's swap decides who). */
export function interviewees(f: Flags): string[] {
  const sl = rget<Shortlist>(f, 'shortlist')
  const dec = rget<ShortlistDec>(f, 'shortlistDec')
  const names = sl?.names ?? ['khadija', 'aminu', 'musa-lawan', 'grace', 'joy']
  if (dec?.status === 'swapped' && dec.out && dec.in) return names.map((x) => (x === dec.out ? dec.in! : x))
  return names
}
export const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00']
export function timeOf(f: Flags, id: string): string | undefined {
  if (!rget(f, 'invites')) return undefined
  const i = interviewees(f).indexOf(id)
  if (i < 0) return undefined
  if ((id === 'joy' || id === 'khadija') && rget(f, id) === 'moved') return rget<string>(f, id + 'At') ?? '14:00'
  return TIMES[i]
}

export interface Move { st?: 'asked' | 'moved' | 'kept'; time: string; why: string; at: string; msg?: string; free?: string; short: string }
/** A candidate's request for another interview time: what they asked for, what HR did, and which later slot is still free. */
export function moveOf(f: Flags, who: Mover): Move {
  const m = MOVES[who]
  const other: Mover = who === 'joy' ? 'khadija' : 'joy'
  const taken = rget(f, other) === 'moved' ? rget<string>(f, other + 'At') ?? '14:00' : MOVES[other].booked
  const free = ['14:00', '13:00'].find((t) => t !== m.booked && t !== taken)
  const ask = rget<{ time: string; why: string }>(f, who + 'Ask')
  const time = ask?.time ?? '14:00 the same day'
  return {
    st: rget<Move['st']>(f, who), time, why: ask ? ask.why : m.reason, at: rget<string>(f, who + 'At') ?? '14:00', msg: rget<string>(f, who + 'Msg'), free,
    short: time.endsWith('the same day') ? `From ${m.booked} to ${time.slice(0, 5)} today` : time === 'Another day' ? `Another day instead of ${m.booked} today` : `Unable to attend at ${m.booked} today`,
  }
}

/** Where a candidate is in the pipeline right now. */
export function stageOf(f: Flags, c: Cand): Stage {
  const rej = rget<{ reason: string }>(f, 'rej:' + c.id)
  if (rej) return 'rejected'
  if (c.id === 'khadija' || c.id === 'aminu') {
    const o = rget<Offer>(f, 'offer:' + c.id)
    if (o?.stage === 'accepted') return 'hired'
    if (o?.stage === 'declined' || o?.stage === 'closed') return 'rejected'
    if (o && o.stage !== 'notapproved') return 'offer'
  }
  const moved = rget<Record<string, Stage>>(f, 'moved')?.[c.id]
  if (moved) return moved
  if (c.job === '021') {
    const invited = !!rget<Invites>(f, 'invites')
    const list = interviewees(f)
    const short = ['khadija', 'aminu', 'musa-lawan', 'grace', 'joy', 'ibrahim', 'sadiq', 'blessing']
    if (!invited) return short.includes(c.id) ? 'screened' : c.stage === 'screened' ? 'applied' : c.stage === 'interview' ? 'screened' : c.stage
    if (list.includes(c.id)) return 'interview'
    if (c.stage === 'interview') return 'screened'
  }
  return c.stage
}

/** Candidates on a job, with their live stage. Walk-ins and talent-pool adds join 029. */
export function candsFor(f: Flags, job: Cand['job']) {
  const extra: Cand[] = []
  // A walk-in (R7 · 12) joins only once he uploads his CV and agrees, so he isn't listed here.
  if (rget<{ job: string }>(f, 'pool:ibrahim')?.job === job) extra.push({ ...CANDS.find((c) => c.id === 'ibrahim')!, id: 'ibrahim-029', job, stage: 'applied', meta: 'From the talent pool · today' })
  extra.push(...invitedApplicants(f, job).filter((c) => !extra.some((x) => x.id === c.id)))
  let list = [...extra, ...CANDS.filter((c) => c.job === job)]
  if (job === '029' && !show029Apps(f)) list = extra
  return list.map((c) => ({ ...c, live: stageOf(f, c) }))
}
export const posted029 = (f: Flags) => !!rget(f, 'posted029') || n(recDay(f)) >= 10
export const show029Apps = (f: Flags) => !!rget(f, 'apps029') || n(recDay(f)) >= 10

/** Credential checks with any result Tolulope has recorded. */
export function checksFor(f: Flags, id: string): Check[] {
  return (CHECKS[id] ?? []).map((c) => {
    const r = rget<{ result: string; who: string; date: string; said: string; at: string }>(f, `chk:${id}:${c.key}`)
    if (!r) return c
    if (r.result === 'Confirmed') return { ...c, ok: 'yes', sub: c.key === 'ref' && id === 'khadija' ? `Confirmed by Sadiq Bello (area manager) on ${r.date} · recorded by Tolulope Ade, ${r.at}` : `Confirmed by ${r.who} on ${r.date}` }
    if (r.result === 'Not confirmed') return { ...c, ok: 'no', sub: id === 'grace' && c.key === 'diploma' ? `Not confirmed: the registry has no record of certificate number UJ/DM/2016/0441 (${r.date})` : `Not confirmed by ${r.who} (${r.date})` }
    return { ...c, ok: 'pending', sub: `No reply yet from ${r.who} · we will remind them in 3 working days` }
  })
}

export function offerOf(f: Flags, who: 'khadija' | 'aminu') { return rget<Offer>(f, 'offer:' + who) }

export function useRec() {
  const app = useApp()
  const { s, set, setFlag, account } = app
  const f = s.flags
  const get = useCallback(<T,>(k: string) => rget<T>(s.flags, k), [s.flags])
  const put = useCallback((k: string, v: unknown) => setFlag('rec:' + k, v), [setFlag])
  const day = recDay(f)
  const out: Required<RecOut> = { ...DEFAULT_OUT, ...(account?.recOut ?? {}) }
  const reqCount = posted029(f) ? 0 : 1
  const invited = !!get<Invites>('invites')
  return {
    ...app, f, get, put, day, dayLabel: DAY_LABEL[day], out,
    reqCount, interviewCount: invited && n(day) <= 9 ? 5 : 0,
    ai: !!account?.ai,
    locked: s.plan === 'essentials',
    invited,
    shortlist: get<Shortlist>('shortlist'), shortlistDec: get<ShortlistDec>('shortlistDec'),
    hire: get<Hire>('hire'), hireDec: get<HireDec>('hireDec'),
    offer: (who: 'khadija' | 'aminu') => offerOf(f, who),
    /** Someone who declined the offer and asked to be kept for other jobs. If not, their details are deleted. */
    kept: (who: 'khadija' | 'aminu') => offerOf(f, who)?.stage === 'declined' && !!get('declineKeep:' + who) && get('pool:' + who) !== 'removed',
    putOffer: (o: Offer) => setFlag('rec:offer:' + o.who, o),
    /** What the candidate sees: the live offer, or the sample one while nobody has prepared it. */
    candOffer: (who: 'khadija' | 'aminu') => offerOf(f, who) ?? sampleOffer(who),
    /** A candidate's action: recorded with any earlier steps nobody has done yet. */
    act: (on: RecDay, w: Record<string, unknown>) => set((p) => ({ flags: { ...p.flags, ...catchUp(p.flags, on), ...Object.fromEntries(Object.entries(w).map(([k, v]) => ['rec:' + k, v])) } })),
    stage: (c: Cand) => stageOf(f, c),
    cands: (job: Cand['job']) => candsFor(f, job),
    time: (id: string) => timeOf(f, id),
    move: (who: Mover) => moveOf(f, who),
    clearMove: (who: Mover) => set((p) => ({ flags: { ...p.flags, ...Object.fromEntries(['', 'Ask', 'At', 'Msg'].map((k) => ['rec:' + who + k, undefined])) } })),
    interviewees: interviewees(f),
    checks: (id: string) => checksFor(f, id),
    posted029: posted029(f),
  }
}

/* ---------------- Notifications ---------------- */
type N = Note & { unread: boolean }
const OFFER_NOTE: Partial<Record<Offer['stage'], [Note['icon'], string, string]>> = {
  sent: ['CheckCircle', 'Adebayo Okafor (MD) approved {n}’s offer', 'The letter went to {f} with its QR code'],
  accepted: ['CheckCircle', '{n} accepted the offer', 'Starts Monday 04/01/2027 · start onboarding'],
  declined: ['XCircle', '{n} declined the offer', '“I have accepted a counter-offer from Nestlé.”'],
  noreply: ['Warning', 'No reply from {n}', 'The reply-by date passed'],
  'back-ngozi': ['ArrowUUpLeft', 'Ngozi Eze returned {n}’s offer', 'Amend and resubmit'],
  'back-funke': ['ArrowUUpLeft', 'Funke Adeyemi returned {n}’s offer', 'Amend and resubmit'],
  notapproved: ['XCircle', 'The MD did not approve {n}’s offer', 'Nothing was sent to {f}'],
}
const FULL: Record<string, string> = { khadija: 'Khadija Umar', aminu: 'Aminu Bello' }

/** Tolulope's bell (R4 · 02), with what has happened since. */
export function recNotes(s: AppState): N[] {
  const f = s.flags
  const out: N[] = []
  const push = (id: string, x: Omit<Note, 'id'>) => out.push({ ...x, id, unread: !s.readNotes.includes(id) })
  for (const who of ['khadija', 'aminu'] as const) {
    const o = offerOf(f, who)
    const t = o && OFFER_NOTE[o.stage]
    if (o && t) push(`rn-offer-${who}-${o.stage}-${o.round}`, { icon: t[0], title: t[1].replace('{n}', FULL[who]), sub: t[2].replace('{f}', FULL[who].split(' ')[0]), time: 'Just now', to: `/rec/offers/${who}` })
  }
  // People invited from the talent pool who have answered.
  for (const job of JOB_IDS) for (const { id, name, inv } of invitesFor(f, job)) {
    const title = job === '029' ? 'Sales officer · Kano' : 'Store keeper · Kano'
    if (inv.status === 'applied') push(`rn-pinv-${job}-${id}-applied`, { icon: 'UserList', title: `${name} applied from your invitation`, sub: `${title} · now in Applied`, time: (inv.on ?? '').slice(0, 5), to: `/rec/candidates/${id}-${job}` })
    if (inv.status === 'declined') push(`rn-pinv-${job}-${id}-declined`, { icon: 'UserList', title: `${name} declined your invitation`, sub: title, time: (inv.on ?? '').slice(0, 5), to: `/rec/jobs/${job}/invited` })
  }
  const hd = rget<HireDec>(f, 'hireDec')
  if (hd && rget<Hire>(f, 'hire')) push('rn-hire-' + hd.status + (rget<Hire>(f, 'hire')?.round ?? 1), hd.status === 'agreed'
    ? { icon: 'CheckCircle', title: 'Ngozi Eze agreed the hire choice', sub: 'You can prepare the offers', time: hd.at.split(', ')[0], to: '/rec/interviews/hire/sent' }
    : { icon: 'ArrowUUpLeft', title: 'Ngozi Eze requested changes to the hire choice', sub: hd.text ?? '', time: hd.at.split(', ')[0], to: '/rec/interviews/hire/sent' })
  const sd = rget<ShortlistDec>(f, 'shortlistDec')
  const day = recDay(f)
  if (sd && n(day) <= 3) push('rn-short-' + sd.status, { icon: 'CheckCircle', title: sd.status === 'swapped' ? 'Ngozi Eze agreed the shortlist, with one change' : 'Ngozi Eze agreed the shortlist', sub: 'You can invite the 5 people now', time: sd.at.split(', ')[0], to: '/rec/interviews/schedule' })
  const base = n(day) >= 9 ? REC_NOTES.filter((x) => !(x.id === 'rn-joy' && rget(f, 'joy') !== 'asked') && !(x.id === 'rn-ref' && rget(f, 'chk:khadija:ref')) && !(x.id === 'rn-029' && posted029(f))) : []
  for (const who of ['khadija', 'joy'] as const) {
    const m = moveOf(f, who)
    if (m.st === 'asked' && (who === 'khadija' || rget(f, 'joyAsk'))) push('rn-' + who, { icon: 'UserFocus', title: `${MOVES[who].name} asked to move her interview`, sub: `${m.short}${m.why ? ` · “${m.why}”` : ''}`, time: 'Today', to: `/rec/interviews/${who}` })
  }
  return [...out, ...base.filter((x) => !out.some((y) => y.id === x.id)).map((x) => ({ ...(x as Note), unread: x.unread && !s.readNotes.includes(x.id) }))]
}

/** Ngozi's hiring-manager notifications (her Approvals hold the items themselves). */
export function recHodNotes(s: AppState): N[] {
  if (s.persona !== 'ngozi') return []
  const f = s.flags
  const out: N[] = []
  const push = (id: string, x: Omit<Note, 'id'>) => out.push({ ...x, id, unread: !s.readNotes.includes(id) })
  const sl = rget<Shortlist>(f, 'shortlist')
  if (sl && !rget(f, 'shortlistDec')) push('nh-short-' + (sl.round ?? 1), { icon: 'Stamp', title: 'Shortlist to agree · Sales officer, Kano', sub: '5 people for 2 places · from Tolulope Ade (HR)', time: sl.at.split(', ')[0], to: '/hod/approvals/rec-shortlist' })
  const h = rget<Hire>(f, 'hire')
  if (h && !rget(f, 'hireDec')) push('nh-hire-' + h.round, { icon: 'Stamp', title: 'Hire choice to agree · Sales officer, Kano', sub: 'Khadija Umar and Aminu Bello · from Tolulope Ade (HR)', time: h.at.split(', ')[0], to: '/hod/approvals/rec-hire' })
  const o = offerOf(f, 'khadija')
  if (o?.stage === 'ngozi') push('nh-offer-' + o.round, { icon: 'Stamp', title: 'Offer memo to approve · Khadija Umar', sub: 'Memo MCG/HRM/2026/446 · from Tolulope Ade (HR)', time: (o.t.prep ?? '').split(', ')[0], to: '/hod/approvals/rec-offer' })
  return out
}
