// Live demo sync: lets two devices in the same demo room see each other's actions (for example Ngozi
// approving Kunle's claim on a laptop while Kunle watches on a phone). Prototype only, no real data.
//
// Storage is Vercel Runtime Cache (free on Hobby, nothing to set up). A room is two keys:
//   wm:<room>:doc  { rev, resetRev, items: { key: { v, r } } }   the shared demo data
//   wm:<room>:rev  number                                       cheap "has anything changed?" check
//   wm:<room>:who  { email: { p, t } }                           who is signed in right now
// Outside Vercel (local dev) getCache() falls back to memory, so the same code runs in `npm run dev`.
import { getCache } from '@vercel/functions'

// The cache client gives up after 500 ms by default and then reports "empty"; give it longer.
process.env.RUNTIME_CACHE_TIMEOUT ??= '3000'

type Item = { v: unknown; r: number }
interface Doc { rev: number; resetRev: number; items: Record<string, Item> }
/** Keyed by email and device, so one device signing out never hides the same person on another. */
type Who = Record<string, { e?: string; p: string; t: number }>
type Person = { email: string; persona: string }
export interface SyncBody {
  room?: string
  since?: number
  items?: Record<string, unknown>
  reset?: boolean
  /** everyone signed in on this device (each browser tab can have its own account) */
  who?: Person | Person[]
  /** this device's id, for `who` */
  dev?: string
  /** changes this device sent moments ago, and the version each was given: any the room has lost are named in `missing` */
  expect?: Record<string, number>
}

const TTL = 60 * 60 * 24 * 30 // keep a room for 30 days
const SEEN = 75_000 // signed in = heard from in the last 75 s (a background tab may only speak once a minute)
const OVERLAP = 10_000 // two devices can write at the same moment, so replies reach back a little

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export async function handleSync(body: SyncBody) {
  const cache = getCache({ namespace: 'wm-hr-demo' })
  const room = /^[a-z0-9-]{1,40}$/.test(body.room ?? '') ? body.room! : 'main'
  const K = `room:${room}`
  const since = Number(body.since) || 0
  const now = Date.now()
  const ctx = (globalThis as Record<symbol, { get?: () => { cache?: unknown } } | undefined>)[Symbol.for('@vercel/request-context')]?.get?.()
  const store = ctx?.cache ? 'runtime' : process.env.RUNTIME_CACHE_ENDPOINT ? 'runtime-env' : 'memory'

  // Presence: who is signed in on some device in this room. An empty list means this device has just left.
  let who: Who | undefined
  if (body.who) {
    const mine = Array.isArray(body.who) ? body.who : [body.who]
    const dev = String(body.dev ?? '')
    const cur = ((await cache.get(K + ':who')) as Who | null) ?? {}
    who = Object.fromEntries(Object.entries(cur).filter(([k, x]) => now - x.t < SEEN && !(dev && k.endsWith('|' + dev))))
    for (const x of mine) if (x.email) who[`${x.email}|${dev}`] = { e: x.email, p: x.persona, t: now }
    await cache.set(K + ':who', who, { ttl: TTL })
  }
  const whoOut = who && [...new Map(Object.entries(who).map(([k, x]) => [x.e ?? k, { email: x.e ?? k, persona: x.p }])).values()]

  const mutating = !!body.reset || !!(body.items && Object.keys(body.items).length)
  const rev = (await cache.get(K + ':rev')) as number | null
  if (!mutating && !body.expect && (rev ?? 0) === since && since !== 0) return json({ rev: since, items: {}, who: whoOut, store })

  let doc = (await cache.get(K + ':doc')) as Doc | null
  if (!doc && rev) {
    // The cache didn't answer this time; never write over a room we couldn't read.
    return mutating ? json({ error: 'busy' }, 503) : json({ rev: since, items: {}, who: whoOut, store })
  }
  const empty = !doc
  doc ??= { rev: 0, resetRev: 0, items: {} }
  let mine = 0

  if (mutating) {
    for (let attempt = 0; attempt < 4; attempt++) {
      // The fraction keeps two devices writing in the same millisecond apart.
      const next = Math.max(doc.rev + 1, now + attempt) + Math.floor(Math.random() * 1000) / 1000
      if (body.reset) doc = { rev: next, resetRev: next, items: {} }
      else {
        doc = { ...doc, rev: next, items: { ...doc.items } }
        for (const [k, v] of Object.entries(body.items!)) doc.items[k] = { v, r: next }
      }
      mine = next
      await cache.set(K + ':doc', doc, { ttl: TTL })
      await cache.set(K + ':rev', next, { ttl: TTL })
      // Two devices writing at the same moment can overwrite each other; check ours landed.
      const check = (await cache.get(K + ':doc')) as Doc | null
      if (!check || check.rev === next) break
      const landed = body.reset ? check.resetRev >= next : Object.keys(body.items!).every((k) => (check.items[k]?.r ?? 0) >= next)
      doc = check
      if (landed) break
    }
  } else if (rev !== null && rev !== doc.rev) await cache.set(K + ':rev', doc.rev, { ttl: TTL }) // two writers crossed: point everyone at the copy that won

  const items: Record<string, unknown> = {}
  const revs: Record<string, number> = {}
  const from = since ? since - OVERLAP : 0
  for (const [k, x] of Object.entries(doc.items)) {
    if (x.r > from && !(body.items && k in body.items && x.r <= mine)) { items[k] = x.v; revs[k] = x.r }
  }
  const missing = Object.entries(body.expect ?? {}).filter(([k, r]) => r > doc!.resetRev && (doc!.items[k]?.r ?? 0) < r).map(([k]) => k)
  return json({
    rev: doc.rev,
    reset: doc.resetRev > since && since !== 0 ? doc.resetRev : 0,
    // the room was emptied (expired or evicted): the device sends its copy back
    lost: since !== 0 && (empty || since > doc.rev + 60_000),
    items, revs, missing, mine, who: whoOut, store,
  })
}

export default {
  async fetch(request: Request) {
    if (request.method === 'GET') {
      // Health check: /api/sync?room=probe-x&since=0, and &put=value writes a test item (probe rooms only).
      const q = new URL(request.url).searchParams
      const room = q.get('room') ?? 'main'
      const put = q.get('put')
      return handleSync({ room, since: Number(q.get('since')) || 0, items: put && room.startsWith('probe-') ? { probe: put } : undefined })
    }
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405)
    let body: SyncBody
    try { body = await request.json() } catch { return json({ error: 'bad json' }, 400) }
    try { return await handleSync(body) } catch (e) { return json({ error: String(e) }, 500) }
  },
}
