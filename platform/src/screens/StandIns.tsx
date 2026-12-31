// The demo's stand-ins, and the pop-ups that say something new has arrived.
// A stand-in answers about 20 seconds after something is sent, but only for a person who isn't signed in anywhere in
// the demo room. When someone further along is signed in, the stand-in only covers the steps before them.
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../store/app'
import { usePresence, usePresenceKnown } from '../store/sync'
import { fullName, holderOf, laterHolders, passTo, standIn, type TrailEntry } from '../data/live'
import type { PersonaId } from '../data/people'
import type { Req, ReqStatus } from '../data/requests'
import { HR_MD_ITEMS } from '../data/hr'
import { hrDecision, mdAnswer } from './hr/state'
import { decKey, packDec, packsOf, type PackDecision } from '../data/packs'
import { stampOn } from '../data/dates'
import { hrIdOf, sentState, useWorkNotes, type Sent } from './hod/state'

/** Requests: decided on the device of whoever sent them, or moved along on the device of someone further down the line. */
export function FakeApprovers() {
  const { s, updateRequest, toast } = useApp()
  const nav = useNavigate()
  const present = usePresence()
  const known = usePresenceKnown()
  useEffect(() => {
    if (!s.signedIn || !known) return
    const me = s.persona
    const here = (p: PersonaId) => p === me || present.some((x) => x.persona === p)
    const act = (r: Req): (() => void) | undefined => {
      if (r.status !== 'waiting' || !r.data?.autoDecide || holderOf(r).some(here)) return undefined
      const outcome = r.data.autoDecide as ReqStatus
      const mine = r.persona === me
      const next = outcome === 'returned' ? undefined : laterHolders(r).find((x) => x.who.some(here))
      if (!mine) {
        if (here(r.persona)) return undefined
        if (next?.who.includes(me)) return () => updateRequest(r.id, passTo(r, next.step))
        // Whoever decided it last covers for the people after them, so it doesn't stay stuck.
        const last = ((r.data.trail as TrailEntry[] | undefined) ?? []).slice(-1)[0]
        return last?.by === fullName(me) && !next ? () => updateRequest(r.id, standIn(r, outcome)) : undefined
      }
      const view = { label: 'View', onClick: () => nav(r.to ?? '/requests/' + r.id) }
      if (next) return () => { const p = passTo(r, next.step); updateRequest(r.id, p); toast({ text: `${r.title}: now with ${String(p.waitingOn).replace(/^With /, '')}.`, action: view }) }
      return () => {
        const p = standIn(r, outcome)
        updateRequest(r.id, p)
        if (r.type === 'concern') { toast({ text: p.status ? `${r.title}: closed.` : `${r.title}: you have a reply.`, action: view }); return }
        if (r.type === 'acting') return // the bell note has its own pop-up
        const word = r.type === 'question' && outcome === 'done' ? 'HR replied' : r.id === 'PIP-CHECKIN' && outcome === 'rejected' ? 'extended to 30/04/2027' : outcome === 'rejected' ? 'not approved' : outcome === 'returned' ? 'returned to you' : outcome === 'done' ? 'ready' : 'approved'
        toast({ text: `${r.title}: ${word}.`, action: view })
      }
    }
    const timers = s.requests.map((r) => ({ r, go: act(r) })).filter((x) => x.go).map(({ r, go }) => setTimeout(go!, Math.max(0, ((r.data?.decideAt as number) ?? Date.now()) - Date.now())))
    return () => timers.forEach(clearTimeout)
  }, [s.requests, s.signedIn, s.persona, present, known, updateRequest, toast, nav])
  return null
}

/** The MD's second approval on what HR sent him, and HR's answer to what a head of department sent. */
export function FakeSeniors() {
  const { s, set, account } = useApp()
  const present = usePresence()
  const known = usePresenceKnown()
  const st = useRef(s); st.current = s
  useEffect(() => {
    if (!s.signedIn || !known) return
    const run = () => {
      const cur = st.current, now = Date.now()
      const here = (...ids: string[]) => ids.includes(cur.persona) || present.some((p) => ids.includes(p.persona))
      const flags: Record<string, unknown> = {}
      const reqs: Record<string, Partial<Req>> = {}
      // HR's own device goes first; the others only step in if it has gone.
      const wait = cur.persona === 'funke' ? 0 : 4000
      if (!here('adebayo', 'olumide')) for (const it of HR_MD_ITEMS) {
        const d = hrDecision(cur, it.id)
        if (d?.status !== 'approved' || !d.mdWait || !d.mdDue || now < d.mdDue + wait) continue
        const a = mdAnswer(cur, it, d, d.mdOut ?? 'approved')
        flags['hr:dec:' + it.id] = a.dec
        if (a.req) reqs[a.req.id] = a.req.p
      }
      // Amaka's own tender packs (the FCT Water Board one is answered on her pages, see portal/defs/compliance).
      if (cur.persona === 'amaka' && !here('adebayo', 'olumide')) for (const p of packsOf(cur.flags)) {
        if (!p.sent || packDec(cur.flags, p) || now < p.sent.t + 20000) continue
        const no = !!account?.packNo && p.sent.round === 1
        flags[decKey(p.id)] = { status: no ? 'rejected' : 'approved', round: p.sent.round, at: stampOn('09/12/2026'), ...(no ? { text: `Check the document for “${p.reqs[0].t}” before this goes out.`, files: [{ title: p.reqs[0].t, file: '', req: 1 }] } : {}) } satisfies PackDecision
      }
      if (account?.role === 'hod') for (const key of ['probation', 'requisition', 'appraisal', 'transfer']) {
        const k = `hod:${cur.accountEmail}:sent:${key}`, x = cur.flags[k] as Sent | undefined
        if (!x || x.done || now < x.decideAt || (hrIdOf(key, x) && here('funke')) || sentState(cur, key, x, 'approved') !== 'waiting') continue
        // HR has already sent it on, so only the MD's answer is missing, and that comes from above.
        const id = hrIdOf(key, x)
        if (id && hrDecision(cur, id)) continue
        flags[k] = { ...x, done: true }
      }
      if (Object.keys(flags).length) set((p) => ({ flags: { ...p.flags, ...flags }, requests: p.requests.map((r) => (reqs[r.id] ? { ...r, ...reqs[r.id] } as Req : r)) }))
    }
    const t = setInterval(run, 1000)
    return () => clearInterval(t)
  }, [s.signedIn, known, present, set, account])
  return null
}

/** Ids that already have their own pop-up elsewhere: her own requests, payroll's sent items and recruitment. */
const TOLD = /^(req-|pn-(run|corr|oneoff|settle|emeka|loan|nhf|society|expense|grade|rule-.+|slip(back)?-.+)-(chidi|md)-|(rn|nh)-(hire|short|offer)-)/
/** How long after signing in what's already waiting still counts as old news. */
const SETTLE_MS = 5000

/** A pop-up for each new bell notification that arrives while you're signed in, whichever page you're on. */
export function LiveNotes() {
  const { s, toast } = useApp()
  const nav = useNavigate()
  const known = usePresenceKnown()
  const notes = useWorkNotes()
  const seen = useRef<Set<string>>(new Set())
  const since = useRef({ who: '', t: 0 })
  useEffect(() => {
    const who = s.signedIn ? s.accountEmail ?? '' : ''
    if (since.current.who !== who || !known) { since.current = { who, t: Date.now() }; seen.current = new Set() }
    const fresh = notes.filter((n) => n.unread && !seen.current.has(n.id))
    for (const n of notes) seen.current.add(n.id)
    if (!who || Date.now() - since.current.t < SETTLE_MS) return
    for (const n of fresh.filter((x) => !TOLD.test(x.id)).slice(0, 3)) toast({ text: `${n.title}.`, action: n.to ? { label: 'View', onClick: () => nav(n.to!) } : undefined })
  }, [notes, s.signedIn, s.accountEmail, known, toast, nav])
  return null
}
