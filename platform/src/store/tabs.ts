// Several accounts in one browser. Every tab keeps its own copy of the prototype (who is signed in, and the story
// data it shows) in sessionStorage, so Halima can be signed in on one tab and Bala on the next. localStorage holds
// the last copy from the tab in front, which is what a new tab, or the installed app, opens with.
// Tabs also tell each other who is signed in, so nothing answers for someone who is here on another tab.

const uid = () => Math.random().toString(36).slice(2, 10)
const TAB = 'wm-tab:'
/** A tab that hasn't said anything for this long is gone (phones close tabs without telling them). */
const TAB_TTL = 15 * 60_000

export function loadCopy<T>(key: string): T | null {
  for (const box of ['sessionStorage', 'localStorage'] as const) {
    try { const raw = window[box].getItem(key); if (raw) return JSON.parse(raw) as T } catch { /* blocked or broken: try the next */ }
  }
  return null
}
export function saveCopy(key: string, value: unknown) {
  const raw = JSON.stringify(value)
  try { sessionStorage.setItem(key, raw) } catch { /* full or blocked */ }
  if (document.visibilityState === 'visible') try { localStorage.setItem(key, raw) } catch { /* full or blocked */ }
}

/** This page, and this browser. */
const tabId = uid()
export const deviceId = (() => {
  try {
    const have = localStorage.getItem('wm-device')
    if (have) return have
    const id = uid()
    localStorage.setItem('wm-device', id)
    return id
  } catch { return uid() }
})()

export interface Here { email: string; persona: string }
let mine: (Here & { t: number }) | null = null

/** Say who is signed in on this tab (null: nobody). */
export function setTab(me: Here | null) {
  if (me?.email === mine?.email && (!mine || Date.now() - mine.t < 30_000)) return
  mine = me && { email: me.email, persona: me.persona, t: Date.now() }
  try { if (mine) localStorage.setItem(TAB + tabId, JSON.stringify(mine)); else localStorage.removeItem(TAB + tabId) } catch { /* blocked */ }
}
/** Everyone signed in on this browser's tabs, this one included. */
export function tabsHere(): Here[] {
  const out = new Map<string, Here>()
  if (mine) out.set(mine.email, { email: mine.email, persona: mine.persona })
  try {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith(TAB) || k === TAB + tabId) continue
      const x = JSON.parse(localStorage.getItem(k) ?? 'null') as (Here & { t: number }) | null
      if (!x || Date.now() - x.t > TAB_TTL) localStorage.removeItem(k)
      else out.set(x.email, { email: x.email, persona: x.persona })
    }
  } catch { /* blocked: only this tab is known */ }
  return [...out.values()]
}
/** The people signed in anywhere in the room, as this tab last heard. */
export const whoIsHere: { personas: string[] } = { personas: [] }
export const isTabKey = (k: string | null) => !!k?.startsWith(TAB)

/** A quick word to the browser's other tabs: "changed" (fetch now) or "room:<name>" (this browser moved room). */
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('wm-sync')
export const tellTabs = (msg: string) => channel?.postMessage(msg)
export function onTabs(fn: (msg: string) => void) {
  if (!channel) return () => {}
  const h = (e: MessageEvent) => fn(String(e.data))
  channel.addEventListener('message', h)
  return () => channel.removeEventListener('message', h)
}
