// Live demo sync between devices and browser tabs (see api/sync.ts). Everyone in the same demo room shares the story data:
// requests and story flags. Session things (who is signed in here, workspace, theme, read notifications)
// stay on the tab. Without a connection the prototype keeps working on its own, as before.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { initialState, useApp, type AppState } from './app'
import { PEOPLE } from '../data/people'
import { deviceId, isTabKey, loadCopy, onTabs, saveCopy, setTab, tabsHere, tellTabs, whoIsHere } from './tabs'
import { concernLines, concernReplied } from '../data/live'
import type { Req } from '../data/requests'

const META_KEY = 'wm-sync-v1'
const POLL_MS = 2000
const POLL_HIDDEN_MS = 10000
const WHO_MS = 8000
/** How long someone who signed out still counts as here, so a stand-in never jumps in on a short gap. */
const GRACE_MS = 20000
/** How long this device keeps checking that a change it sent is still in the room. */
const CHECK_MS = 15000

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
  const m = loadCopy<Meta>(META_KEY)
  return m && typeof m.room === 'string' ? m : null
}
const saveMeta = (m: Meta) => saveCopy(META_KEY, m)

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
/** Everyone else signed in to this demo room, on another device or another tab of this browser. */
export const usePresence = () => useContext(PresenceCtx).list
/** False until this tab has heard who else is signed in (or when the sync service can't be reached). */
export const usePresenceKnown = () => useContext(PresenceCtx).known

export function LiveSync({ children }: { children: ReactNode }) {
  const { s, set, toast } = useApp()
  const nav = useNavigate()
  const [present, setPresent] = useState<PresenceInfo>({ list: [], known: false })
  const st = useRef(s); st.current = s
  const meta = useRef<Meta>(loadMeta() ?? { room: 'main', since: 0, base: {} })
  const busy = useRef(false)
  const again = useRef(false)
  const sent = useRef<Record<string, { r: number; t: number }>>({})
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

    // Who else is here: other tabs straight away, other devices as the room reports them.
    const seen = new Map<string, Present & { t: number }>()
    let known = false
    let lastMe: string | null = null
    const refreshPresent = () => {
      const now = Date.now(), cur = st.current
      const me = cur.signedIn ? cur.accountEmail : null
      // Switching account in this tab: the one before has gone, unless another tab or device reports it.
      if (lastMe && lastMe !== me) seen.delete(lastMe)
      lastMe = me
      whoIsHere.personas = [...seen.values()].filter((x) => now - x.t <= GRACE_MS).map((x) => x.persona)
      if (!me) { setPresent((p) => (p.list.length || p.known ? { list: [], known: false } : p)); return }
      for (const x of tabsHere()) seen.set(x.email, { ...x, t: now })
      for (const [k, x] of seen) if (now - x.t > GRACE_MS) seen.delete(k)
      const list = [...seen.values()].filter((x) => x.email !== me).map(({ email, persona }) => ({ email, persona })).sort((a, b) => a.email.localeCompare(b.email))
      const isKnown = known
      setPresent((p) => (p.known === isKnown && enc(p.list) === enc(list) ? p : { list, known: isKnown }))
    }

    const tellChanges = (before: AppState, items: Record<string, unknown>) => {
      const me = before.persona
      if (!before.signedIn) return
      for (const [k, v] of Object.entries(items)) {
        if (!k.startsWith('r:') || !v) continue
        const n = v as Req, o = before.requests.find((r) => r.id === n.id)
        if (!o || n.persona !== me || !before.accountEmail) continue
        const open = () => navRef.current(n.to ?? '/requests/' + n.id)
        if (o.status !== n.status && n.status !== 'waiting') {
          if (n.type === 'acting') continue // the bell note has its own pop-up
          const word = n.type === 'question' && n.status === 'done' ? 'HR replied' : n.id === 'PIP-CHECKIN' && n.status === 'rejected' ? 'extended to 30/04/2027' : n.status === 'rejected' ? 'not approved' : n.status === 'returned' ? 'returned to you' : n.status === 'cancelled' ? 'cancelled' : n.status === 'done' ? (n.type === 'concern' ? 'closed' : 'ready') : 'approved'
          toastRef.current({ text: `${n.title}: ${word}.`, action: { label: 'View', onClick: open } })
        } else if (n.type === 'concern' && concernReplied(n) && concernLines(n).length > concernLines(o).length) {
          toastRef.current({ text: `${n.title}: you have a reply.`, action: { label: 'View', onClick: open } })
        } else if (!o.data?.managerApproved && n.data?.managerApproved) {
          toastRef.current({ text: `${n.title}: approved by ${PEOPLE[me]?.manager ?? 'your manager'}. Now with ${(n.waitingOn ?? 'the next approver').replace(/^With /, '')}.`, action: { label: 'View', onClick: open } })
        } else if (n.status === 'waiting' && n.waitingOn && o.waitingOn && n.waitingOn !== o.waitingOn) {
          toastRef.current({ text: `${n.title}: now with ${n.waitingOn.replace(/^With /, '')}.`, action: { label: 'View', onClick: open } })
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
        setTab(me ?? null)
        refreshPresent()
        const here = tabsHere()
        const hereKey = here.map((x) => x.email).sort().join()
        const sendWho = Date.now() - lastWho.current > WHO_MS || hereKey !== whoKey.current
        for (const [k, x] of Object.entries(sent.current)) if (Date.now() - x.t > CHECK_MS) delete sent.current[k]
        const expect = Object.fromEntries(Object.entries(sent.current).filter(([k]) => !(k in items)).map(([k, x]) => [k, x.r]))
        const sending = Object.keys(items).length > 0
        const res = await fetch('/api/sync', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ room: m.room, since: m.since, items: sending ? items : undefined, who: sendWho ? here : undefined, dev: deviceId, expect: Object.keys(expect).length ? expect : undefined }),
        })
        if (!res.ok) throw new Error('sync ' + res.status)
        const out = (await res.json()) as { rev: number; items: Record<string, unknown>; revs?: Record<string, number>; missing?: string[]; mine?: number; reset?: number; lost?: boolean; who?: Present[] }
        if (sendWho) { lastWho.current = Date.now(); whoKey.current = hereKey }
        if (out.who) { known = true; for (const x of out.who) seen.set(x.email, { ...x, t: Date.now() }); refreshPresent() }

        const nextBase = { ...base }
        const stamp: Stamp = { room: m.room, since: out.rev }
        for (const [k, v] of Object.entries(items)) { nextBase[k] = enc(v); if (out.mine) sent.current[k] = { r: out.mine, t: Date.now() } }
        // Someone wrote at the same moment and ours was lost: forget it was sent, so the next round sends it again.
        for (const k of out.missing ?? []) { delete sent.current[k]; nextBase[k] = ''; again.current = true }
        if (sending) tellTabs('changed')
        if (out.lost) {
          // The room was emptied on the server: send everything this device has on the next round.
          meta.current = { room: m.room, since: 0, base: seedSnap() }
          sent.current = {}
          saveMeta(meta.current)
          again.current = true
          return
        }
        if (out.reset) {
          const fresh = seedSnap()
          sent.current = {}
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
          // Older than what this device sent a moment ago: ours is the newer one.
          if (dirty || (out.revs?.[k] ?? Infinity) < (sent.current[k]?.r ?? 0) || out.missing?.includes(k)) continue
          nextBase[k] = enc(v)
          if ((now[k] ?? 'null') !== enc(v)) incoming[k] = v
        }
        meta.current = { room: m.room, since: out.rev, base: nextBase }
        saveMeta(meta.current)
        if (Object.keys(incoming).length) tellChanges(st.current, incoming)
        if (Object.keys(incoming).length || out.rev !== m.since) set((p) => { const d = applyItems(p, incoming); return { ...d, flags: { ...d.flags, syncStamp: stamp } } })
      } catch {
        // Offline or the sync service is down: the prototype carries on locally, deciding on its own.
        known = true
        refreshPresent()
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
    // Another tab of this browser changed something: fetch it now, even if this tab is in the background.
    const offTabs = onTabs((msg) => {
      if (msg === 'changed') { clearTimeout(timer); void tick() }
      else if (msg.startsWith('room:') && msg.slice(5) !== meta.current.room) { stop = true; saveMeta({ room: msg.slice(5), since: 0, base: {}, fresh: true }); window.location.reload() }
    })
    const onStorage = (e: StorageEvent) => { if (isTabKey(e.key)) { refreshPresent(); kick() } }
    // Closing the tab signs this account out of the room at once, unless another tab still has it.
    const leave = () => {
      setTab(null)
      navigator.sendBeacon?.('/api/sync', new Blob([JSON.stringify({ room: meta.current.room, since: meta.current.since, who: tabsHere(), dev: deviceId })], { type: 'application/json' }))
      whoKey.current = ''
    }
    window.addEventListener('pagehide', leave)
    window.addEventListener('pageshow', kick)
    window.addEventListener('storage', onStorage)
    window.addEventListener('wm-sync-now', kick)
    document.addEventListener('visibilitychange', kick)
    window.addEventListener('online', kick)
    tick()
    return () => { stop = true; clearTimeout(timer); offTabs(); window.removeEventListener('pagehide', leave); window.removeEventListener('pageshow', kick); window.removeEventListener('storage', onStorage); window.removeEventListener('wm-sync-now', kick); document.removeEventListener('visibilitychange', kick); window.removeEventListener('online', kick) }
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
    tellTabs('changed')
  } catch {
    saveMeta({ room: m.room, since: 0, base: seedSnap() })
  }
}
export function joinRoom(room: string) {
  const clean = room.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'main'
  saveMeta({ room: clean, since: 0, base: {}, fresh: true })
  // The browser's other tabs move too, so its accounts stay in one room.
  tellTabs('room:' + clean)
  return clean
}
