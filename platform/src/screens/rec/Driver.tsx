// Stands in for the people the recruitment story waits on: Ngozi (when she isn't signed in on another device),
// Funke and the MD. With the hod.hiring@ login, it also stands in for Tolulope so Ngozi can try her side alone.
// Every step is written to the shared story flags, so whichever device runs it, everyone sees the same thing.
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { usePresence, usePresenceKnown } from '../../store/sync'
import { FUNKE_BACK, HIRE_WHY, MOVES, MD_REASON, NGOZI_BACK, NGOZI_MINUTE, SWAP_WHY } from '../../data/rec'
import { REC_DECIDE_AFTER, TERMS, DEFAULT_OUT, type Hire, type HireDec, type Offer, type Shortlist, type ShortlistDec } from './story'
import { rget } from './state'

const FULL: Record<string, string> = { khadija: 'Khadija Umar', aminu: 'Aminu Bello' }

export function RecDriver() {
  const { s, set, toast } = useApp()
  const nav = useNavigate()
  const present = usePresence()
  const known = usePresenceKnown()
  const ready = useRef(known); ready.current = known
  const st = useRef(s); st.current = s
  const pres = useRef(present); pres.current = present
  const navRef = useRef(nav); navRef.current = nav
  const toastRef = useRef(toast); toastRef.current = toast
  const role = s.signedIn ? (s.persona === 'tolulope' ? 'rec' : s.persona === 'ngozi' ? 'ngozi' : 'other') : 'none'

  useEffect(() => {
    if (role === 'none') return
    const tick = () => {
      if (!ready.current) return
      const cur = st.current
      const f = cur.flags
      const now = Date.now()
      const ngoziElsewhere = pres.current.some((p) => p.persona === 'ngozi')
      const tolElsewhere = pres.current.some((p) => p.persona === 'tolulope')
      const actForNgozi = cur.persona !== 'ngozi' && !ngoziElsewhere
      const solo = !!rget(f, 'solo') && cur.persona === 'ngozi' && !tolElsewhere
      const w: Record<string, unknown> = {}
      const put = (k: string, v: unknown) => { w['rec:' + k] = v }

      // Ngozi agrees the shortlist (or swaps Musa Lawan for Ibrahim Yakubu).
      const sl = rget<Shortlist>(f, 'shortlist')
      if (actForNgozi && sl && sl.due && now >= sl.due && !rget(f, 'shortlistDec')) {
        put('shortlistDec', (sl.out === 'swap' && sl.names.includes('musa-lawan')
          ? { status: 'swapped', out: 'musa-lawan', in: 'ibrahim', why: SWAP_WHY, at: '03/12/2026, 09:15' }
          : { status: 'agreed', at: '03/12/2026, 09:15' }) satisfies ShortlistDec)
        put('day', '03/12')
      }
      // Ngozi agrees the hire choice, or asks for changes the first time.
      const h = rget<Hire>(f, 'hire')
      if (actForNgozi && h && h.due && now >= h.due && !rget(f, 'hireDec')) {
        put('hireDec', (h.out === 'changes' && h.round === 1
          ? { status: 'changes', text: 'Before we decide on Aminu, I would like a second interview with Aminu and Ibrahim together, on Friday 11/12.', at: '09/12/2026, 17:40' }
          : { status: 'agreed', at: '09/12/2026, 17:40' }) satisfies HireDec)
      }
      // Musa Bello sends his last two scorecards after Tolulope's reminder.
      const rem = rget<{ due: number }>(f, 'reminded')
      if (rem?.due && now >= rem.due && rget<number>(f, 'scoresIn') !== 15) { put('scoresIn', 15); put('reminded', { due: 0 }) }
      // Hadiza does her test; it marks itself (R14 · 09).
      const tst = rget<{ test: string; due?: number; status?: string }>(f, 'test:hadiza')
      if (tst?.status === 'sent' && tst.due && now >= tst.due) put('test:hadiza', { ...tst, status: 'done', due: undefined })
      // Each offer goes Ngozi → Funke (HR) → the MD. Only once the MD approves does the candidate see it.
      for (const who of ['khadija', 'aminu'] as const) {
        const o = rget<Offer>(f, 'offer:' + who)
        if (!o || !o.due || now < o.due) continue
        const out = { ...DEFAULT_OUT, ...o.out }
        const first = o.round === 1
        if (o.stage === 'ngozi' && actForNgozi) {
          put('offer:' + who, out.ngozi === 'back' && first
            ? { ...o, stage: 'back-ngozi', due: undefined, backText: NGOZI_BACK, t: { ...o.t, back: '10/12/2026, 10:15' } }
            : { ...o, stage: 'funke', due: now + REC_DECIDE_AFTER, minute: first ? NGOZI_MINUTE : 'Agreed.', t: { ...o.t, ngozi: first ? '10/12/2026, 10:15' : '10/12/2026, 10:50' } })
        } else if (o.stage === 'funke' && cur.persona !== 'funke' && !pres.current.some((p) => p.persona === 'funke')) {
          put('offer:' + who, out.funke === 'back' && first
            ? { ...o, stage: 'back-funke', due: undefined, backText: FUNKE_BACK, t: { ...o.t, back: '10/12/2026, 11:05' } }
            : { ...o, stage: 'md', due: now + REC_DECIDE_AFTER, t: { ...o.t, funke: first ? '10/12/2026, 11:05' : '10/12/2026, 11:30' } })
        } else if (o.stage === 'md' && cur.persona !== 'adebayo' && cur.persona !== 'olumide' && !pres.current.some((p) => p.persona === 'adebayo' || p.persona === 'olumide')) {
          put('offer:' + who, out.md === 'reject'
            ? { ...o, stage: 'notapproved', due: undefined, backText: MD_REASON, t: { ...o.t, md: '10/12/2026, 15:20' } }
            : { ...o, stage: 'sent', due: undefined, t: { ...o.t, md: who === 'khadija' ? '10/12/2026, 15:20' : '10/12/2026, 15:25', sent: who === 'khadija' ? '10/12/2026, 15:21' : '10/12/2026, 15:26' } })
        }
      }
      // hod.hiring@: a stand-in Tolulope keeps the story moving for Ngozi.
      const due = rget<number>(f, 'soloDue')
      if (solo && due && now >= due) {
        put('soloDue', undefined)
        const dec = rget<HireDec>(f, 'hireDec')
        const ko = rget<Offer>(f, 'offer:khadija')
        if (rget(f, 'shortlistDec') && !rget(f, 'invites')) {
          put('invites', { at: '03/12/2026, 11:30', date: '09/12/2026', where: 'Kano office, Bompai Road', length: '45 minutes', first: '09:00' })
          put('joy', 'moved'); put('day', '09/12'); put('scoresIn', 15)
          put('hire', { at: '09/12/2026, 17:05', why: HIRE_WHY, out: 'agree', round: 1, picks: { khadija: 'offer1', aminu: 'offer2', ibrahim: 'pool' } } satisfies Hire)
        } else if (dec?.status === 'changes' && h) {
          put('hire', { ...h, round: h.round + 1, at: '11/12/2026, 16:00' }); put('hireDec', undefined)
        } else if (dec?.status === 'agreed' && !ko) {
          put('day', '10/12')
          put('offer:khadija', { who: 'khadija', stage: 'ngozi', round: 1, terms: TERMS, out: DEFAULT_OUT, t: { prep: '10/12/2026, 09:40' } } satisfies Offer)
        } else if (ko?.stage === 'back-ngozi') {
          put('offer:khadija', { ...ko, stage: 'ngozi', round: ko.round + 1, terms: { ...ko.terms, route: 'Sabon Gari and Kantin Kwari markets' }, note: 'Route added to the letter, paragraph 2.', t: { ...ko.t, again: '10/12/2026, 10:40' } })
        }
      }
      if (Object.keys(w).length) set((p) => ({ flags: { ...p.flags, ...w } }))
    }
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [role, set])

  // Tell the person on this device when something they wait on changes (Tolulope: Ngozi, Funke, the MD, candidates).
  const prev = useRef<Record<string, string>>({})
  const prevWho = useRef('')
  useEffect(() => {
    const f = s.flags
    const keys = ['joy', 'khadija', 'shortlistDec', 'hireDec', 'offer:khadija', 'offer:aminu', 'shortlist', 'hire', 'scoresIn', 'test:hadiza']
    const snap = Object.fromEntries(keys.map((k) => {
      const v = f['rec:' + k] as { status?: string; stage?: string; round?: number } | undefined
      return [k, typeof v === 'number' || typeof v === 'string' ? String(v) : v ? `${v.status ?? v.stage ?? 'x'}:${v.round ?? ''}` : '']
    }))
    const was = prev.current
    prev.current = snap
    // A new sign-in loads that login's starting point: that isn't news, so don't announce it.
    const who = s.signedIn ? s.accountEmail ?? '' : ''
    const same = prevWho.current === who
    prevWho.current = who
    if (!s.signedIn || !Object.keys(was).length || !same) return
    const say = (text: string, to: string) => toastRef.current({ text, action: { label: 'View', onClick: () => navRef.current(to) } })
    if (s.persona === 'tolulope') {
      if (snap['test:hadiza'].startsWith('done') && was['test:hadiza'].startsWith('sent')) say('Hadiza Bello finished her test: 16 of 20 (80%).', '/rec/candidates/hadiza/test')
      for (const who of ['joy', 'khadija'] as const) if (snap[who] === 'asked' && was[who] !== 'asked') say(`${MOVES[who].name} requested another interview time.`, `/rec/interviews/${who}`)
      if (snap.scoresIn === '15' && was.scoresIn === '13') say('Musa Bello sent his scorecards. All 15 are in.', '/rec/interviews/scores')
      if (snap.shortlistDec && snap.shortlistDec !== was.shortlistDec) say(snap.shortlistDec.startsWith('swapped') ? 'Ngozi Eze agreed the shortlist, with one change.' : 'Ngozi Eze agreed the shortlist.', '/rec/interviews/schedule')
      if (snap.hireDec && snap.hireDec !== was.hireDec) say(snap.hireDec.startsWith('agreed') ? 'Ngozi Eze agreed the hire choice. You can prepare the offers.' : 'Ngozi Eze requested changes to the hire choice.', '/rec/interviews/hire/sent')
      for (const who of ['khadija', 'aminu']) {
        const k = 'offer:' + who
        if (!snap[k] || snap[k] === was[k]) continue
        const stage = snap[k].split(':')[0]
        const name = FULL[who]
        const msg: Record<string, string> = {
          funke: `Ngozi Eze approved ${name}’s offer. It is with Funke Adeyemi (HR) now.`, md: `Funke Adeyemi approved ${name}’s offer. It is with the MD now.`,
          sent: `Adebayo Okafor (MD) approved ${name}’s offer. The letter has gone to ${name.split(' ')[0]}.`, 'back-ngozi': `Ngozi Eze returned ${name}’s offer.`,
          'back-funke': `Funke Adeyemi returned ${name}’s offer.`, notapproved: `The MD did not approve ${name}’s offer.`, accepted: `${name} accepted the offer.`, declined: `${name} declined the offer.`,
        }
        if (msg[stage] && (was[k] || stage === 'accepted' || stage === 'declined')) say(msg[stage], `/rec/offers/${who}`)
      }
    } else if (s.persona === 'ngozi') {
      if (snap.shortlist && snap.shortlist !== was.shortlist && !snap.shortlistDec) say('Tolulope Ade sent you the Kano shortlist to agree.', '/hod/approvals/rec-shortlist')
      if (snap.hire && snap.hire !== was.hire && !snap.hireDec) say('Tolulope Ade sent you the hire choice to agree.', '/hod/approvals/rec-hire')
      if (snap['offer:khadija'].startsWith('ngozi') && snap['offer:khadija'] !== was['offer:khadija']) say('Tolulope Ade sent you Khadija Umar’s offer memo.', '/hod/approvals/rec-offer')
    }
  }, [s.flags, s.signedIn, s.persona, s.accountEmail])
  return null
}
