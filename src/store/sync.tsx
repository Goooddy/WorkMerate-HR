// Live demo sync between devices (see api/sync.ts). Everyone in the same demo room shares the story data:
// requests and story flags. Session things (who is signed in here, workspace, theme, read notifications)
// stay on the device. Without a connection the prototype keeps working on its own, as before.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { initialState, useApp, type AppState } from './app'
import { PEOPLE } from '../data/people'
import type { Req } from '../data/requests'

const META_KEY = 'wm-sync-v1'
const POLL_MS = 2000
const POLL_HIDDEN_MS = 10000
const WHO_MS = 15000

/** Flags that belong to this device, never shared. */
const LOCAL_FLAG = /^(syncStamp|space|pwTries|recentSearches|justSignedOut|justActivated|invitee|e19|resetEmail|pwEmail|pendingAccount|notifPrefs|firstDone:.*|trusted:.*|hod:.*:tick)$/

export interface Present { email: string; persona: string }
/** Which copy of the room this device's data matches. It is saved with the data itself, so the two can't disagree. */
interface Stamp { room: string; since: number }
interface Meta { room: string; since: number; base: Record<string, string>; fresh?: boolean }

type Snap = Record<string, string>
const enc = (v: unknown) => JSON.stringify(v ?? null)

/** The story data as key → JSON, the shape the server stores. */
export function snapshot(s: Pick<AppState, 'requests' | 'flags'>): Snap {
  const out: Snap = {}
  for (const r of s.requests) out['r:' + r.id] = enc(r)
  for (const [k, v] of Object.entries(s.flags)) if (!LOCAL_FLAG.test(k) && v !== undefined) out['f:' + k] = enc(v)
  return out
}
const seedSnap = () => snapshot(initialState())

function loadMeta(): Meta | null {
  try { const m = JSON.parse(localStorage.getItem(META_KEY) ?? 'null'); return m && typeof m.room === 'string' ? m : null } catch { return null }
}
const saveMeta = (m: Meta) => { try { localStorage.setItem(META_KEY, JSON.stringify(m)) } catch { /* full or blocked */ } }

export const currentRoom = () => loadMeta()?.room ?? 'main'

/** Apply shared values onto the device's state. */
function applyItems(prev: AppState, items: Record<string, unknown>): Pick<AppState, 'requests' | 'flags'> {
  let requests = prev.requests
  const flags = { ...prev.flags }
  for (const [k, v] of Object.entries(items)) {
    if (k.startsWith('r:')) {
      const id = k.slice(2)
      if (v == null) requests = requests.filter((r) => r.id !== id)
      else if (requests.some((r) => r.id === id)) requests = requests.map((r) => (r.id === id ? (v as Req) : r))
      else requests = [v as Req, ...requests]
    } else if (k.startsWith('f:')) {
      if (v == null) delete flags[k.slice(2)]
      else flags[k.slice(2)] = v
    }
  }
  return { requests, flags }
}

/** Fresh story data for a room, keeping who is signed in on this device. */
function freshData(prev: AppState): Pick<AppState, 'requests' | 'flags'> {
  const local = Object.fromEntries(Object.entries(prev.flags).filter(([k]) => LOCAL_FLAG.test(k)))
  return { requests: initialState().requests, flags: local }
}

interface PresenceInfo { list: Present[]; known: boolean }
const PresenceCtx = createContext<PresenceInfo>({ list: [], known: false })
/** People signed in on other devices in this demo room. */
export const usePresence = () => useContext(PresenceCtx).list
/** False until this device has heard who else is signed in (or when the sync service can't be reached). */
export const usePresenceKnown = () => useContext(PresenceCtx).known

export function LiveSync({ children }: { children: ReactNode }) {
  const { s, set, toast } = useApp()
  const nav = useNavigate()
  const [present, setPresent] = useState<PresenceInfo>({ list: [], known: false })
  const st = useRef(s); st.current = s
  const meta = useRef<Meta>(loadMeta() ?? { room: 'main', since: 0, base: {} })
  const busy = useRef(false)
  const again = useRef(false)
  const lastWho = useRef(0)
  const whoKey = useRef('')
  const navRef = useRef(nav); navRef.current = nav
  const toastRef = useRef(toast); toastRef.current = toast

  // Joining a room for the first time on this device starts from the room's copy, not old local changes.
  // So does a device whose page closed after the sync notes were saved but before the data was: its data is older
  // than its notes say, and sending it would undo everyone else's work.
  useEffect(() => {
    const m = loadMeta()
    const stamp = st.current.flags.syncStamp as Stamp | undefined
    if (!m || m.fresh || (m.since > 0 && (stamp?.room !== m.room || stamp.since < m.since))) {
      set((p) => freshData(p))
      // Stays marked as fresh until the room's copy has arrived.
      meta.current = { room: m?.room ?? 'main', since: 0, base: seedSnap(), fresh: true }
      saveMeta(meta.current)
    }
  }, [set])

  useEffect(() => {
    let stop = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const tellChanges = (before: AppState, items: Record<string, unknown>) => {
      const me = before.persona
      if (!before.signedIn) return
      for (const [k, v] of Object.entries(items)) {
        if (!k.startsWith('r:') || !v) continue
        const n = v as Req, o = before.requests.find((r) => r.id === n.id)
        if (!o || n.persona !== me || !before.accountEmail) continue
        const open = () => navRef.current(n.to ?? '/requests/' + n.id)
        if (o.status !== n.status && n.status !== 'waiting') {
          const word = n.type === 'question' && n.status === 'done' ? 'HR replied' : n.id === 'PIP-CHECKIN' && n.status === 'rejected' ? 'extended to 30/04/2027' : n.status === 'rejected' ? 'not approved' : n.status === 'returned' ? 'sent back to you' : n.status === 'cancelled' ? 'cancelled' : n.status === 'done' ? 'ready' : 'approved'
          toastRef.current({ text: `${n.title}: ${word}.`, action: { label: 'View', onClick: open } })
        } else if (!o.data?.managerApproved && n.data?.managerApproved) {
          toastRef.current({ text: `${n.title}: approved by ${PEOPLE[me]?.manager ?? 'your manager'}. Now with ${(n.waitingOn ?? 'the next approver').replace(/^With /, '')}.`, action: { label: 'View', onClick: open } })
        }
      }
    }

    const tick = async () => {
      if (stop) return
      if (busy.current) { again.current = true; return }
      if (typeof navigator !== 'undefined' && !navigator.onLine) return schedule()
      busy.current = true
      try {
        const m = meta.current
        const cur = snapshot(st.current)
        const seed = Object.keys(m.base).length ? null : seedSnap()
        const base = seed ?? m.base
        const items: Record<string, unknown> = {}
        for (const k of new Set([...Object.keys(cur), ...Object.keys(base)])) {
          if ((cur[k] ?? 'null') !== (base[k] ?? 'null')) items[k] = cur[k] ? JSON.parse(cur[k]) : null
        }
        const s0 = st.current
        const me = s0.signedIn && s0.accountEmail ? { email: s0.accountEmail, persona: s0.persona } : undefined
        const meKey = me ? me.email : ''
        const sendWho = !!me && (Date.now() - lastWho.current > WHO_MS || meKey !== whoKey.current)
        const res = await fetch('/api/sync', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ room: m.room, since: m.since, items: Object.keys(items).length ? items : undefined, who: sendWho ? me : undefined }),
        })
        if (!res.ok) throw new Error('sync ' + res.status)
        const out = (await res.json()) as { rev: number; items: Record<string, unknown>; reset?: number; lost?: boolean; who?: Present[] }
        if (sendWho) { lastWho.current = Date.now(); whoKey.current = meKey }
        if (out.who) setPresent({ list: out.who.filter((x) => x.email !== me?.email), known: true })
        else if (!me) setPresent((p) => (p.list.length || p.known ? { list: [], known: false } : p))

        const nextBase = { ...base }
        const stamp: Stamp = { room: m.room, since: out.rev }
        for (const [k, v] of Object.entries(items)) nextBase[k] = enc(v)
        if (out.lost) {
          // The room was emptied on the server: send everything this device has on the next round.
          meta.current = { room: m.room, since: 0, base: seedSnap() }
          saveMeta(meta.current)
          again.current = true
          return
        }
        if (out.reset) {
          const fresh = seedSnap()
          meta.current = { room: m.room, since: out.rev, base: fresh }
          set((p) => { const d = applyItems({ ...p, ...freshData(p) }, out.items); return { ...d, flags: { ...d.flags, syncStamp: stamp } } })
          for (const [k, v] of Object.entries(out.items)) meta.current.base[k] = enc(v)
          saveMeta(meta.current)
          if (st.current.signedIn) toastRef.current('The demo was reset on another device.')
          return
        }
        // A change made on this device that hasn't been sent yet wins over what came in.
        const now = snapshot(st.current)
        const incoming: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(out.items)) {
          const dirty = (now[k] ?? 'null') !== (cur[k] ?? 'null')
          if (!dirty) { incoming[k] = v; nextBase[k] = enc(v) }
        }
        meta.current = { room: m.room, since: out.rev, base: nextBase }
        saveMeta(meta.current)
        if (Object.keys(incoming).length) tellChanges(st.current, incoming)
        if (Object.keys(incoming).length || out.rev !== m.since) set((p) => { const d = applyItems(p, incoming); return { ...d, flags: { ...d.flags, syncStamp: stamp } } })
      } catch {
        // Offline or the sync service is down: the prototype carries on locally, deciding on its own.
        setPresent((p) => (p.known && !p.list.length ? p : { list: [], known: true }))
      } finally {
        busy.current = false
        if (again.current) { again.current = false; timer = setTimeout(tick, 50) } else schedule()
      }
    }
    const schedule = () => {
      if (stop) return
      clearTimeout(timer)
      timer = setTimeout(tick, document.visibilityState === 'visible' ? POLL_MS : POLL_HIDDEN_MS)
    }
    const kick = () => { clearTimeout(timer); timer = setTimeout(tick, 150) }
    window.addEventListener('wm-sync-now', kick)
    document.addEventListener('visibilitychange', kick)
    window.addEventListener('online', kick)
    tick()
    return () => { stop = true; clearTimeout(timer); window.removeEventListener('wm-sync-now', kick); document.removeEventListener('visibilitychange', kick); window.removeEventListener('online', kick) }
  }, [set])

  // Send a local change quickly rather than waiting for the next poll.
  useEffect(() => { window.dispatchEvent(new Event('wm-sync-now')) }, [s.requests, s.flags, s.signedIn, s.accountEmail])

  return <PresenceCtx.Provider value={present}>{children}</PresenceCtx.Provider>
}

/** /reset clears the room for everyone in it; /room/:name moves this device into another demo room. */
export async function resetRoom() {
  const m = loadMeta() ?? { room: 'main', since: 0, base: {} }
  try {
    const res = await fetch('/api/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room: m.room, since: m.since, reset: true }) })
    const out = await res.json()
    saveMeta({ room: m.room, since: out.rev ?? 0, base: seedSnap() })
  } catch {
    saveMeta({ room: m.room, since: 0, base: seedSnap() })
  }
}
export function joinRoom(room: string) {
  const clean = room.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'main'
  saveMeta({ room: clean, since: 0, base: {}, fresh: true })
  return clean
}
