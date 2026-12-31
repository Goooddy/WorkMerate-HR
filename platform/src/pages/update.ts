// Moves an open tab onto a new version by itself, without interrupting someone who is filling something in.
// The sign that a new version is out is index.html naming different main files. That check is under 2 KB, so it works at
// once on a slow connection, where saving the whole new version for offline use can take minutes.
const TRIED = 'wm-updated-to'
const filesIn = (list: string) => [...new Set(list.match(/\/assets\/index-[\w-]+\.(js|css)/g))].sort().join() || undefined
/** Read once, before any other part of the app adds its own files to the page. */
const now = filesIn([...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src], link[rel="stylesheet"][href]')].map((x) => ('src' in x ? x.src : x.href)).join(' '))

let next: string | undefined
let filling = false
let touched = 0
let checking = false

/** Reload onto the new version, unless something is half filled in. */
function move() {
  if (!next || filling || !navigator.onLine) return
  try {
    // One go for each version, so a reload that still gets the old copy never repeats itself in a loop.
    const [to, at] = (sessionStorage.getItem(TRIED) ?? '').split('|')
    if (to === next && Date.now() - Number(at) < 5 * 60_000) return
    sessionStorage.setItem(TRIED, next + '|' + Date.now())
  } catch { return }
  window.location.reload()
}

/** Look for a new version. The address has a query so the copy saved for offline use never answers it. */
async function look() {
  if (!now || checking || !navigator.onLine) return
  checking = true
  try {
    const res = await fetch('/?version=' + Date.now(), { cache: 'no-store' })
    const live = res.ok ? filesIn(await res.text()) : undefined
    next = live && live !== now ? live : undefined
  } catch { /* offline: the next look will do */ } finally { checking = false }
}
const idle = () => document.visibilityState === 'hidden' || Date.now() - touched > 30_000

/** Something on this page has been started (or was finished or left). */
export function setFilling(v: boolean) { filling = v }
/** Opening another page is a natural moment to switch. The short wait lets the page before it finish saving. */
export function pageOpened() { if (next) setTimeout(move, 400) }
/** The new version is saved for offline use. */
export const versionSaved = () => look().then(() => { if (idle()) move() })

export function watchForUpdates() {
  for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, () => { touched = Date.now() }, true)
  // Coming back to the tab: switch straight away, before anything is touched.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { const t = touched; void look().then(() => { if (t === touched) move() }) } })
  setInterval(() => { void look().then(() => { if (idle()) move() }) }, 2 * 60_000)
}
