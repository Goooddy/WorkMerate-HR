import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ACCOUNTS, PEOPLE, type Account, type PersonaId } from '../data/people'
import { DECIDE_AFTER, initialRequests, type Req, type ReqStatus } from '../data/requests'
import { portalOf } from '../portal/registry'
import { loadCopy, saveCopy, whoIsHere } from './tabs'
import { recBaseline } from '../screens/rec/story'

export type Theme = 'light' | 'dark' | 'system'
export type Plan = 'full' | 'essentials' | 'growth'

export interface Toast { id: number; text: string; tone?: 'success' | 'error'; undo?: () => void; action?: { label: string; onClick: () => void } }

export interface AppState {
  signedIn: boolean
  accountEmail: string | null
  persona: PersonaId
  plan: Plan
  online: boolean
  nearOffice: boolean
  theme: Theme
  requests: Req[]
  /** free-form story flags each flow can set (confirmed circular, clocked out, etc.) */
  flags: Record<string, unknown>
  readNotes: string[]
}

const KEY = 'wm-proto-v1'

export function initialState(): AppState {
  return {
    signedIn: false,
    accountEmail: null,
    persona: 'halima',
    plan: 'full',
    online: true,
    nearOffice: true,
    theme: 'light',
    requests: initialRequests(),
    flags: {},
    readNotes: [],
  }
}

function load(): AppState {
  return { ...initialState(), ...loadCopy<Partial<AppState>>(KEY) }
}

interface Ctx {
  s: AppState
  set: (p: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void
  flag: <T = unknown>(k: string) => T | undefined
  setFlag: (k: string, v: unknown) => void
  person: (typeof PEOPLE)[PersonaId]
  account: Account | undefined
  signIn: (a: Account) => void
  signOut: () => void
  reset: () => void
  toast: (t: Omit<Toast, 'id'> | string) => void
  toasts: Toast[]
  dismissToast: (id: number) => void
  addRequest: (r: Omit<Req, 'id' | 'created'> & { id?: string; created?: string }) => Req
  updateRequest: (id: string, p: Partial<Req>) => void
  decide: (id: string, status: ReqStatus) => void
  full: boolean
  /** story flags kept per demo person */
  pflag: <T = unknown>(k: string) => T | undefined
  setPflag: (k: string, v: unknown) => void
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<AppState>(load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const tid = useRef(1)

  useEffect(() => { saveCopy(KEY, s) }, [s])
  // The tab in front is the one a new tab copies.
  const latest = useRef(s); latest.current = s
  useEffect(() => {
    const front = () => { if (document.visibilityState === 'visible') saveCopy(KEY, latest.current) }
    document.addEventListener('visibilitychange', front)
    return () => document.removeEventListener('visibilitychange', front)
  }, [])

  // theme
  useEffect(() => {
    const apply = () => {
      const dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    const mq = matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [s.theme])

  const set = useCallback<Ctx['set']>((p) => setS((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), [])
  const setFlag = useCallback((k: string, v: unknown) => setS((prev) => ({ ...prev, flags: { ...prev.flags, [k]: v } })), [])
  const toast = useCallback<Ctx['toast']>((t) => {
    const id = tid.current++
    const obj: Toast = typeof t === 'string' ? { id, text: t } : { id, ...t }
    setToasts((x) => [...x.slice(-2), obj])
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 5000)
  }, [])
  const dismissToast = useCallback((id: number) => setToasts((x) => x.filter((y) => y.id !== id)), [])

  const value = useMemo<Ctx>(() => {
    const account = ACCOUNTS.find((a) => a.email === s.accountEmail)
    return {
      s, set, setFlag, toast, toasts, dismissToast,
      flag: (k) => s.flags[k] as never,
      person: PEOPLE[s.persona],
      account,
      full: s.plan === 'full',
      pflag: (k) => s.flags[s.persona + ':' + k] as never,
      setPflag: (k, v) => setFlag(s.persona + ':' + k, v),
      signIn: (a) => {
        // Ibrahim is really working on these: Chidi and the MD see what he sends, not the sample payroll items.
        const payLive = whoIsHere.personas.includes('ibrahim') || (!!s.flags['pay:started'] && !s.flags['pay:sent:run'])
        const seed = Object.fromEntries(Object.entries(a.seed ?? {}).filter(([k]) => !(k in s.flags) && !(payLive && k.startsWith('pay:'))))
        // Heads of department start in their Head of department workspace; My space holds their own requests.
        // Recruitment logins start the story on their own day (the brief's "jump in time").
        const rec = a.recDay && (a.recForce || !('rec:day' in s.flags)) ? { ...recBaseline(a.recDay, a.recOut), ...(a.ai ? { 'rec:apps029': true } : {}) } : {}
        const base = Object.keys(rec).length ? Object.fromEntries(Object.entries(s.flags).filter(([k]) => !k.startsWith('rec:'))) : s.flags
        set({ signedIn: true, accountEmail: a.email, persona: a.persona, plan: a.plan ?? 'full', flags: { ...base, ...seed, ...rec, space: a.role === 'hod' || a.role === 'hr' || a.role === 'rec' || a.role === 'payroll' || a.role === 'md' || portalOf(a.role) ? a.role : 'me' } })
      },
      signOut: () => set({ signedIn: false }),
      reset: () => { const keep = { signedIn: s.signedIn, accountEmail: s.accountEmail, persona: s.persona, theme: s.theme }; setS({ ...initialState(), ...keep }) },
      addRequest: (r) => {
        const data = r.data?.autoDecide && !r.data?.decideAt ? { ...r.data, decideAt: Date.now() + DECIDE_AFTER } : r.data
        const req: Req = { ...r, data, id: r.id ?? `R${Date.now().toString().slice(-6)}`, created: r.created ?? 'Today' } as Req
        setS((prev) => ({ ...prev, requests: [req, ...prev.requests.filter((x) => x.id !== req.id)] }))
        return req
      },
      updateRequest: (id, p) => setS((prev) => ({ ...prev, requests: prev.requests.map((r) => (r.id === id ? { ...r, ...p } : r)) })),
      decide: (id, status) => setS((prev) => ({ ...prev, requests: prev.requests.map((r) => (r.id === id ? { ...r, status, decidedAt: 'Just now', data: { ...r.data, autoDecide: undefined, decideAt: undefined } } : r)) })),
    }
  }, [s, set, setFlag, toast, toasts, dismissToast])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp outside provider')
  return c
}
