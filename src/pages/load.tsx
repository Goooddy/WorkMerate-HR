// Loading parts of the portal only when they are needed, so sign-in opens fast on a slow connection.
import { Component, lazy, useState, type ComponentType, type ReactNode } from 'react'
import { Btn } from '../components/ui'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const RELOADED = 'wm-reloaded'

/** Fetches a part of the app, trying again if the connection drops. If it still can't be found, a new version
 *  has probably replaced it, so the page reloads once to pick that up. */
export async function fetchPart<T>(load: () => Promise<T>): Promise<T> {
  for (const pause of [600, 2000]) {
    try { return await load() } catch { await wait(pause) }
  }
  try { return await load() } catch (e) {
    let last = 0
    try { last = Number(sessionStorage.getItem(RELOADED)) || 0 } catch { /* blocked */ }
    if (navigator.onLine && Date.now() - last > 60_000) {
      try { sessionStorage.setItem(RELOADED, String(Date.now())) } catch { /* blocked */ }
      window.location.reload()
      return new Promise<T>(() => {})
    }
    throw e
  }
}

/** A screen that loads the first time it is opened. `preload` fetches it ahead of time, and it then opens with no loading step. */
export function lazyPage<P extends object = object>(load: () => Promise<ComponentType<P>>) {
  let ready: ComponentType<P> | null = null
  const get = async () => (ready ??= await fetchPart(load))
  const Late = lazy(async () => ({ default: await get() })) as unknown as ComponentType<P>
  function Page(props: P) {
    // Kept for as long as the page is open, so arriving late never restarts it.
    const [Screen] = useState(() => ready ?? Late)
    return <Screen {...props} />
  }
  return Object.assign(Page, { preload: () => get().then(() => {}, () => {}) })
}

/** Shown while a part of the app is on its way. */
export function PageLoading() {
  return <div className="page-loading" role="status"><span className="page-loading-bar" aria-hidden /><span className="sr-only">Loading</span></div>
}

/** If a part never arrives, say so and offer another go, instead of a blank page. */
export class PageFailed extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(e: unknown) {
    // Only a part that didn't download. Any other error is a fault in the page and should surface as one.
    if (/import|module|fetch|load/i.test(String((e as Error)?.message))) return { failed: true }
    throw e
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page-loading" role="alert">
        <p className="body">This page could not be loaded. Check your connection and try again.</p>
        <Btn onClick={() => window.location.reload()}>Try again</Btn>
      </div>
    )
  }
}
