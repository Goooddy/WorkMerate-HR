// Payroll and finance state (Figma "Role · Payroll and finance", story day Monday 21/12/2026).
// Everything Ibrahim sends, and every decision Chidi Nwosu or the MD makes, is a shared story flag (`pay:*`), so the
// three logins see the same thing on any device in the demo room. A flow is "sent" once per round:
//   pay:sent:<key> = { round, t, at, out }      pay:dec:<key>:chidi|md = { status, text, at, round }
// When Chidi or the MD isn't signed in on another device, PayDriver decides for them about 20 seconds later.
import { endedFlag, invitesOf, requester } from '../../data/invites'
import { useCallback } from 'react'
import { useApp, type AppState } from '../../store/app'
import { ACCOUNTS, type Account } from '../../data/people'
import type { Note } from '../../data/notifications'
import { financeItem, financeLive, toldNotes, type TrailEntry } from '../../data/live'
import { emekaMd, payReady } from '../../data/loans'
import { naira, stampOn } from '../../data/dates'
import { addedStaff, contractOf } from '../../data/contracts'
import { isRelief, reliefKind, RELIEF_NAME, rulesOf, ruleText, whoText, slipsOf, slipName, slipRef, MONTHS } from '../../data/payroll'

export const PAY_SPACE_SUB = 'Pay runs, loans, remittances and journals'
export const PAY_DECIDE_AFTER = 20000

type Flags = AppState['flags']
export type Who = 'chidi' | 'md'
export interface Sent { round: number; t: number; at: string; out?: Account['payOut']; data?: Record<string, unknown> }
export interface Dec { status: 'approved' | 'rejected' | 'returned'; text?: string; at: string; round: number; t: number }

/** Who gives the second approval for each flow, in order. */
export const FLOWS: Record<string, Who[]> = {
  run: ['chidi', 'md'],
  corr: ['chidi'],
  oneoff: ['chidi'],
  settle: ['md'],
  emeka: ['chidi'],
  loan: ['chidi'],
  nhf: ['chidi'],
  society: ['chidi'],
  expense: ['chidi'],
  leave: ['chidi'],
  grade: ['md'],
}

/** Flows people make in the prototype: salary rules (MD), single payslips and their reversals (Chidi, and the MD from
 *  ₦250,000.00, like one-off payments). */
export const MD_FROM = 250000
const isLive = (key: string) => /^(rule|slip|slipback|once)-/.test(key)
export const liveKeys = (f: Flags) => Object.keys(f).filter((k) => k.startsWith('pay:sent:') && isLive(k.slice(9))).map((k) => k.slice(9))
export const flowKeys = (f: Flags) => [...Object.keys(FLOWS), ...liveKeys(f)]
export function approversOf(f: Flags, key: string): Who[] {
  if (FLOWS[key]) return FLOWS[key]
  if (key.startsWith('rule-')) return ['md']
  if (key.startsWith('slipback-')) return ['chidi']
  if (key.startsWith('slip-') || key.startsWith('once-')) return Number(sentOf(f, key)?.data?.net) >= MD_FROM ? ['chidi', 'md'] : ['chidi']
  return []
}
/** What a live flow is about, for the approval lists, the bell and the stand-ins' messages. */
export interface LiveInfo { what: string; sub: string; amount: string; word: string; to: string }
export function liveInfo(f: Flags, key: string): LiveInfo | undefined {
  const id = key.slice(key.indexOf('-') + 1)
  if (key.startsWith('rule-')) {
    const r = rulesOf(f).find((x) => x.id === id)
    const stop = !!sentOf(f, key)?.data?.stop
    return r && { what: `${stop ? 'Stop a salary rule' : 'Salary rule'} · ${r.name}`, sub: `${r.kind} · ${whoText(r.who)} · from ${stop ? 'the next pay run' : r.from}`, amount: ruleText(r), word: `${stop ? 'stopping ' : ''}the “${r.name}” rule`, to: `/payroll/structures/rules/${id}` }
  }
  const o = onceOf(f, key)
  if (o) return { what: `One-off payment · ${o.name}`, sub: ONCE_KIND[o.type], amount: naira(o.amount), word: `${o.name}’s one-off payment`, to: `/payroll/runs/oneoff/p/${key}` }
  const s = slipsOf(f).find((x) => x.id === id)
  const back = key.startsWith('slipback-')
  return s && { what: `${back ? 'Reverse a payslip' : 'Single payslip'} · ${slipName(f, s)}`, sub: `${MONTHS[s.month].label} · ${slipRef(id)}`, amount: naira(s.calc.net), word: `${back ? 'reversing ' : ''}${slipName(f, s)}’s single payslip`, to: `/payroll/runs/payslips/${id}` }
}
/** One-off payments Ibrahim types in, for anyone (flow "once-<id>"). Musa Danjuma's arrears keep the designed screens (flow "oneoff"). */
export interface Once { who: string; name: string; staffId: string; dept: string; type: string; amount: number; date: string; why: string; net: number }
export const ONCE_KIND: Record<string, string> = { arrears: 'Arrears · pay owed for past months', allowance: 'One-off allowance or bonus' }
export const onceTax = (n: number) => (n === 80000 ? 14400 : Math.round(n * 0.18 * 100) / 100)
export const onceOf = (f: Flags, key: string) => (key.startsWith('once-') ? (sentOf(f, key)?.data as unknown as Once | undefined) : undefined)
export const liveApproval = (key: string, who: Who) => `/${who === 'md' ? 'md' : 'payroll'}/approvals/live/${key}`

/** What the stand-in decides and writes (Figma wording). */
export const DECIDE_TEXT: Record<string, { chidi?: [string, string, string?]; md?: [string, string, string?] }> = {
  // [yes minute, no reason, story time]
  run: {
    chidi: ['Checked against the accounts and the timesheet. Leave allowance and overtime agree to HR’s lists.', 'Please attach the signed overtime list for the 23 staff before I review. ₦412,860.43 needs Bala Usman’s and Ngozi Eze’s sign-off on file.', '21/12/2026, 17:20'],
    md: ['Approved. Pay before Christmas as planned.', 'Take Hauwa Sani’s new bank account out of this run until HR confirms it with her in person. Pay her by transfer once it is confirmed.', '22/12/2026, 09:05'],
  },
  corr: { chidi: ['', 'His signed offer letter is Step 2. Step 3 was in the first draft HR withdrew. No correction is needed.', '28/12/2026, 11:02'] },
  oneoff: { chidi: ['', 'The acting memo covers 05/10 to 20/11 only. Please pay ₦61,333.33 for those days, not two full months.', '08/12/2026, 16:05'] },
  settle: { md: ['', 'Hold it until his laptop and ID card are returned. HR’s clearance list shows them as returned, but IT has not confirmed.', '23/12/2026, 10:40'] },
  emeka: { chidi: ['', 'Emeka still owes ₦50,000.00 on his June advance. A second advance needs the Managing Director’s written reason first (Labour Act, section 4).', '21/12/2026, 17:40'] },
  loan: { chidi: ['', 'The bank name check failed. Confirm her account with HR before we pay.', '09/12/2026, 10:20'] },
  nhf: { chidi: ['', 'The e-collection file still lists Tunde Bakare, who stopped NHF in September. Rebuild it from the pay run and resubmit it.', '21/12/2026, 17:30'] },
  society: { chidi: ['', 'The schedule lists 101 members but the total is for 102. Ask Yetunde Bakare to send the corrected schedule first.', '26/11/2026, 17:10'] },
  expense: { chidi: ['', 'It is not urgent. Pay it with his December pay on 24/12, like other refunds under ₦200,000.00.', '08/12/2026, 13:40'] },
  leave: { chidi: ['', 'We close the year-end accounts that week. Please take 04/01 – 07/01/2027 instead.', '18/12/2026, 16:40'] },
  grade: { md: ['', 'Hold this until the 2027 budget is signed in March. Please resubmit it then.', '29/12/2026, 09:40'] },
}

export const pget = <T,>(f: Flags, k: string) => f['pay:' + k] as T | undefined
export const sentOf = (f: Flags, key: string) => pget<Sent>(f, 'sent:' + key)
export function decOf(f: Flags, key: string, who: Who): Dec | undefined {
  const s = sentOf(f, key)
  const d = pget<Dec>(f, `dec:${key}:${who}`)
  return s && d && d.round === s.round ? d : undefined
}

/** Where a flow is: not sent, waiting on someone, or decided. */
export type FlowState = 'none' | 'chidi' | 'md' | 'approved' | 'rejected' | 'returned'
export function flowState(f: Flags, key: string): FlowState {
  const s = sentOf(f, key)
  if (!s) return 'none'
  for (const who of approversOf(f, key)) {
    const d = decOf(f, key, who)
    if (!d) return who
    if (d.status !== 'approved') return d.status
  }
  return 'approved'
}

/** Who decides the next step, and what they decide when they're a stand-in. */
export function standInOutcome(sent: Sent, who: Who, key?: string): 'approved' | 'rejected' {
  // Figma F4 · 24–30: Chidi doesn’t approve Emeka Obi’s second advance (he still owes on June’s).
  if (key === 'emeka' && sent.round === 1) return 'rejected'
  const out = sent.out?.[who]
  return out === 'rejected' && sent.round === 1 ? 'rejected' : 'approved'
}

/* ---------------- The December pay run ---------------- */
export type RunStage = 'none' | 'notstarted' | 'checking' | 'failed' | 'checks' | 'review' | 'sentback' | 'second' | 'rejected' | 'payout' | 'complete'
export function runStage(f: Flags, account?: Account): RunStage {
  if (account?.payNew && !pget(f, 'started')) return 'none'
  if (!pget(f, 'started') && !sentOf(f, 'run')) return 'notstarted'
  const chk = pget<number>(f, 'checking')
  if (chk && Date.now() < chk) return 'checking'
  if (pget(f, 'checkFailed')) return 'failed'
  const st = flowState(f, 'run')
  if (st === 'none') return 'checks'
  if (st === 'chidi') return 'review'
  if (st === 'returned' || (st === 'rejected' && !decOf(f, 'run', 'md'))) return 'sentback'
  if (st === 'md') return 'second'
  if (st === 'rejected') return 'rejected'
  return pget(f, 'run:paid') ? 'complete' : 'payout'
}
/** Issues left before submitting: Bello Sule's tax ID and RSA PIN, Hauwa Sani's PFA and bank account. */
export const toFix = (f: Flags) => (pget(f, 'fix:bello') ? 0 : 2) + (pget(f, 'fix:hauwa') ? 0 : 2)

export function usePay() {
  const app = useApp()
  const { s, setFlag, account, person } = app
  const f = s.flags
  const get = useCallback(<T,>(k: string) => pget<T>(s.flags, k), [s.flags])
  const put = useCallback((k: string, v: unknown) => setFlag('pay:' + k, v), [setFlag])
  const md = person.id === 'adebayo'
  const chidi = person.id === 'chidi'
  /** Send (or send again) a flow for approval. */
  const send = (key: string, at: string, data?: Record<string, unknown>) => {
    const prev = sentOf(f, key)
    put('sent:' + key, { round: (prev?.round ?? 0) + 1, t: Date.now(), at, out: account?.payOut, data } satisfies Sent)
  }
  /** Record Chidi's or the MD's decision. */
  const decide = (key: string, who: Who, status: Dec['status'], text?: string) => {
    const sent = sentOf(f, key)
    if (!sent) return
    put(`dec:${key}:${who}`, { status, text, at: DECIDE_TEXT[key]?.[who]?.[2] ?? stampOn(), round: sent.round, t: Date.now() } satisfies Dec)
  }
  const waiting = waitingFor(s, md ? 'md' : chidi ? 'chidi' : 'ibrahim')
  const stage = runStage(f, account)
  return {
    ...app, f, get, put, send, decide, md, chidi,
    sent: (k: string) => sentOf(f, k), dec: (k: string, w: Who) => decOf(f, k, w), state: (k: string) => flowState(f, k),
    stage, left: toFix(f), waiting,
    locked: s.plan === 'essentials',
    memoCount: pget(f, 'memo:kunle') ? 1 : 2,
    loanCount: (['emeka', 'loan'] as const).filter((k) => flowState(f, k) === 'none' && payReady(s, k)).length,
    expCount: (pget(f, 'exp:added') ? 0 : 3) + (flowState(f, 'expense') === 'none' && !pget(f, 'exp:kunle') ? 1 : 0),
    statCount: (pget(f, 'nhf:paid') ? 0 : 1) + (pget(f, 'h1:lagos') ? 0 : 1),
  }
}

/* ---------------- What waits on whom ---------------- */
/** The rent relief Halima claimed in this demo, if she has (her claim also waits here in the story). */
export const halimaRent = (s: Pick<AppState, 'requests'>) => s.requests.find((r) => r.persona === 'halima' && r.type === 'rent' && r.status !== 'cancelled')
/** Tax relief claims payroll checks. Ibrahim can't check his own, so Chidi does. */
function reliefsWaiting(s: AppState, own: boolean): WaitItem[] {
  return s.requests.filter((r) => isRelief(r) && r.status === 'waiting' && (r.persona === 'ibrahim') === own && !(r.persona === 'halima' && r.type === 'rent')).map((r) => {
    const c = contractOf(s.flags, r.persona)
    return { key: 'relief-' + r.id, what: `${RELIEF_NAME[reliefKind(r)!]} · ${c?.name ?? ''}`, sub: `${String(r.data?.proof)} · sent ${String(r.data?.sentAt)}`, from: c?.name ?? '', fromSub: c ? `${c.title} · ${c.branch}` : '', amount: naira(Number(r.data?.relief)), since: String(r.data?.sentAt).slice(0, 10), status: 'Check', to: `/payroll/approvals/relief/${r.id}`, homeSub: `${naira(Number(r.data?.relief))} a year · sent ${String(r.data?.sentAt).slice(0, 5)}` }
  })
}
function liveWait(f: Flags, key: string, who: Who): Omit<WaitItem, 'key'> {
  const i = liveInfo(f, key)
  return { what: i?.what ?? '', sub: i?.sub ?? '', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: i?.amount ?? '', since: sentOf(f, key)!.at.slice(0, 10), status: 'Approve', to: liveApproval(key, who) }
}

export interface WaitItem { key: string; what: string; sub: string; from: string; fromSub: string; amount: string; since: string; status: string; to: string; home?: string; homeSub?: string }

/** Ibrahim's "Waiting on you" (F7 · 08), Chidi's (F7 · 10) and the MD's. */
export function waitingFor(s: AppState, who: 'ibrahim' | 'chidi' | 'md'): WaitItem[] {
  const f = s.flags
  const out: WaitItem[] = []
  if (who === 'ibrahim') {
    const st = runStage(f, ACCOUNTS.find((a) => a.email === s.accountEmail))
    if (['none', 'rejected'].includes(flowState(f, 'nhf')) || (flowState(f, 'nhf') === 'approved' && !pget(f, 'nhf:paid'))) out.push({ key: 'nhf', what: 'NHF for November', sub: 'Send for approval · Federal Mortgage Bank of Nigeria', from: 'Statutory schedule', fromSub: 'From the November pay run', amount: '₦640,500.00', since: '26/11/2026', status: 'Send', to: '/payroll/statutory/nhf' })
    if (!pget(f, 'rent:kemi')) out.push({ key: 'rent', what: 'Rent relief · Kemi Adebayo', sub: 'Tenancy agreement · ₦1,800,000.00 a year', from: 'Kemi Adebayo', fromSub: 'Operations · Lagos HQ', amount: '₦360,000.00', since: '17/12/2026', status: 'Check', to: '/payroll/approvals/rent/kemi', homeSub: 'Tenancy agreement · ₦1,800,000.00 a year · sent 17/12' })
    if (!pget(f, 'exp:added')) out.push({ key: 'exp', what: '3 expenses for December pay', sub: 'Bala Usman, Hauwa Sani, Ngozi Eze', from: 'Approved claims', fromSub: 'Heads of department', amount: '₦164,300.00', since: '17/12/2026', status: 'Add', to: '/payroll/expenses/december', homeSub: 'Bala Usman, Hauwa Sani, Ngozi Eze · ₦164,300.00' })
    if (payReady(s, 'emeka') && ['none', 'rejected'].includes(flowState(f, 'emeka'))) out.push({ key: 'emeka', what: 'Salary advance · Emeka Obi', sub: 'Pay out · Chidi Nwosu gives second approval', from: 'Adebayo Okafor', fromSub: 'Managing Director (MD)', amount: '₦150,000.00', since: '18/12/2026', status: 'To be paid', to: '/payroll/loans/emeka', homeSub: '₦150,000.00 · Managing Director (MD) approved 18/12' })
    if (['none', 'rejected'].includes(flowState(f, 'settle'))) out.push({ key: 'settle', what: 'Final settlement · Tunde Bakare', sub: 'Leaves 31/12/2026 · clearance done 18/12', from: 'Funke Adeyemi', fromSub: 'HR manager', amount: '₦212,290.91', since: '18/12/2026', status: 'Prepare', to: '/payroll/runs/leavers/tunde', homeSub: '₦212,290.91 · leaves 31/12/2026' })
    const rh = pget<{ status: string }>(f, 'rent:halima')
    const hr = halimaRent(s)
    if (hr ? hr.status === 'waiting' : !rh) out.push({ key: 'rent-halima', what: 'Rent relief · Halima Bello', sub: hr ? `${String(hr.data?.proof)} · ${naira(Number(hr.data?.rent))} a year · sent ${String(hr.data?.sentAt)}` : 'Tenancy agreement · ₦900,000.00 a year · sent 05/12/2026, 18:52', from: 'Halima Bello', fromSub: 'Customer service · Kano', amount: hr ? naira(Number(hr.data?.relief)) : '₦180,000.00', since: String(hr?.data?.sentAt ?? '05/12/2026').slice(0, 10), status: 'Check', to: '/payroll/approvals/rent/halima' })
    out.push(...reliefsWaiting(s, false))
    if (!pget(f, 'nhfnote:halima')) out.push({ key: 'nhf-halima', what: 'National Housing Fund (NHF) stopped · Halima Bello', sub: 'For your information · from January 2027 pay · 05/12/2026, 18:55', from: 'Halima Bello', fromSub: 'Customer service · Kano', amount: '—', since: '05/12/2026', status: 'Note', to: '/payroll/approvals/nhf-halima' })
    if (payReady(s, 'loan') && ['none', 'rejected'].includes(flowState(f, 'loan'))) out.push({ key: 'loan', what: 'Staff loan · Halima Bello', sub: 'Pay out · 12 months · ₦50,000.00 a month', from: 'Adebayo Okafor', fromSub: 'Managing Director (MD)', amount: '₦600,000.00', since: '08/12/2026', status: 'To be paid', to: '/payroll/loans/halima' })
    if (flowState(f, 'society') === 'none' || (flowState(f, 'society') === 'approved' && !pget(f, 'society:paid'))) out.push({ key: 'society', what: 'Cooperative · November remittance', sub: 'McGeorge Staff Cooperative · 102 members', from: 'Yetunde Bakare', fromSub: 'Cooperative secretary', amount: '₦1,335,000.00', since: '26/11/2026', status: 'To be paid', to: flowState(f, 'society') === 'approved' ? '/payroll/cooperative/pay/record' : '/payroll/cooperative/pay' })
    if (flowState(f, 'expense') === 'none' && !pget(f, 'exp:kunle')) out.push({ key: 'expense', what: 'Expense · Kunle Adebisi', sub: 'Hotel · Abuja client visit · choose how it is paid', from: 'Chidi Nwosu', fromSub: 'Finance · approved 07/12', amount: '₦120,000.00', since: '07/12/2026', status: 'To be paid', to: '/payroll/expenses' })
    const left = toFix(f)
    if (st === 'notstarted') out.push({ key: 'run', what: 'December pay run · not started', sub: 'Pay date 24/12/2026', from: 'Pre-run checks', fromSub: 'Bank file by 23/12, 15:00', amount: '—', since: '21/12/2026', status: 'Start', to: '/payroll/runs/start', homeSub: 'Pay date 24/12/2026 · bank file by 23/12, 15:00' })
    else if (st === 'checks' || st === 'failed') out.push({ key: 'run', what: left ? `December pay run · correct ${left} issues` : 'December pay run · ready to submit', sub: 'Checks run 21/12/2026, 08:10', from: 'Pre-run checks', fromSub: 'Submit by 22/12, 12:00', amount: '₦59,062,476.89', since: '21/12/2026', status: left ? 'To correct' : 'Submit', to: '/payroll/runs/dec', homeSub: 'Checked 21/12/2026, 08:10 · submit by 22/12, 12:00' })
    else if (st === 'sentback' || st === 'rejected') out.push({ key: 'run', what: st === 'sentback' ? 'December pay run · returned' : 'December pay run · not approved', sub: st === 'sentback' ? 'Chidi Nwosu returned it' : 'Adebayo Okafor did not approve it', from: st === 'sentback' ? 'Chidi Nwosu' : 'Adebayo Okafor', fromSub: st === 'sentback' ? 'Finance manager' : 'Managing Director (MD)', amount: '₦59,062,476.89', since: '21/12/2026', status: 'To correct', to: '/payroll/runs/dec' })
    else if (st === 'payout') out.push({ key: 'run', what: 'December pay run · send the bank file', sub: 'Approved by Adebayo Okafor 22/12', from: 'Adebayo Okafor', fromSub: 'Managing Director (MD)', amount: '₦59,062,476.89', since: '22/12/2026', status: 'To be paid', to: '/payroll/runs/dec' })
    return out
  }
  const push = (key: string, it: Omit<WaitItem, 'key'>) => out.push({ key, ...it })
  if (who === 'chidi') {
    // Anything from someone's own login that needs Finance.
    for (const r of financeLive(s)) { const it = financeItem(r); push('req-' + r.id, { what: it.title, sub: it.said.line, from: it.who, fromSub: it.role, amount: it.said.money ? it.said.head[1] : '—', since: '21/12/2026', status: 'Approve', to: `/payroll/approvals/req/${r.id}`, home: it.title, homeSub: it.said.line }) }
    const lv = s.requests.find((r) => r.persona === 'ibrahim' && r.type === 'leave' && r.status === 'waiting')
    if (lv) push('leave', { what: 'Leave · Ibrahim Musa', sub: `${String(lv.data?.kind) === 'annual' ? 'Annual' : 'Leave'} · ${String(lv.data?.from).slice(0, 5)} – ${String(lv.data?.to)} · ${lv.data?.days} working days`, from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '—', since: String(lv.data?.sentAt ?? '18/12/2026').slice(0, 10), status: 'Approve', to: `/payroll/approvals/leave/${lv.id}`, home: 'Leave · Ibrahim Musa', homeSub: `${String(lv.data?.from).slice(0, 5)} – ${String(lv.data?.to)} · ${lv.data?.days} working days` })
    if (flowState(f, 'nhf') === 'chidi') push('nhf', { what: 'Remittance · NHF for November', sub: 'National Housing Fund (NHF) · Federal Mortgage Bank of Nigeria', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦640,500.00', since: '21/12/2026', status: 'Approve', to: '/payroll/approvals/nhf', home: 'Remittance · National Housing Fund (NHF) for November', homeSub: '₦640,500.00 to Federal Mortgage Bank of Nigeria · due 25/12' })
    if (flowState(f, 'emeka') === 'chidi') push('emeka', { what: 'Payout · Emeka Obi’s salary advance', sub: 'Second approval · approved by the Managing Director 18/12', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦150,000.00', since: '21/12/2026', status: 'Approve', to: '/payroll/approvals/emeka', homeSub: '₦150,000.00 · second approval · from Ibrahim 21/12, 11:40' })
    if (flowState(f, 'run') === 'chidi') push('run', { what: 'Finance review · December pay run', sub: '207 staff · before the Managing Director’s second approval', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦59,062,476.89', since: '21/12/2026', status: 'Review', to: '/payroll/approvals/run', homeSub: '₦59,062,476.89 net · 207 staff · from Ibrahim Musa 21/12, 16:10' })
    if (flowState(f, 'corr') === 'chidi') push('corr', { what: 'Correction · Bello Sule', sub: 'Reversal and correction run · second approval', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦7,990.00', since: '28/12/2026', status: 'Approve', to: '/payroll/approvals/corr' })
    if (flowState(f, 'oneoff') === 'chidi') push('oneoff', { what: 'One-off payment · Musa Danjuma', sub: 'Arrears · acting allowance October–November', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦80,000.00', since: '08/12/2026', status: 'Approve', to: '/payroll/approvals/oneoff' })
    if (flowState(f, 'loan') === 'chidi') push('loan', { what: 'Payout · Halima Bello’s staff loan', sub: 'Second approval · approved by the Managing Director 08/12', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦600,000.00', since: '09/12/2026', status: 'Approve', to: '/payroll/approvals/loan' })
    if (flowState(f, 'society') === 'chidi') push('society', { what: 'Cooperative · pay the society for November', sub: 'McGeorge Staff Cooperative', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦1,335,000.00', since: '01/12/2026', status: 'Approve', to: '/payroll/approvals/society' })
    for (const k of liveKeys(f)) if (flowState(f, k) === 'chidi') push(k, liveWait(f, k, 'chidi'))
    out.push(...reliefsWaiting(s, true))
    if (flowState(f, 'expense') === 'chidi') push('expense', { what: 'Expense transfer · Kunle Adebisi', sub: 'Hotel, Abuja client visit', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦120,000.00', since: '08/12/2026', status: 'Approve', to: '/payroll/approvals/expense' })
    return out
  }
  if (flowState(f, 'run') === 'md') push('run', { what: 'Pay run · December 2026', sub: '207 staff · finance review by Chidi Nwosu', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦59,062,476.89', since: '21/12/2026', status: 'Approve', to: '/md/approvals/md-run' })
  if (flowState(f, 'settle') === 'md') push('settle', { what: 'Final settlement · Tunde Bakare', sub: 'Leaves 31/12/2026 · paid through payroll', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '₦212,290.91', since: '21/12/2026', status: 'Approve', to: '/md/approvals/md-settle' })
  for (const k of liveKeys(f)) if (flowState(f, k) === 'md') push(k, liveWait(f, k, 'md'))
  if (flowState(f, 'grade') === 'md') push('grade', { what: 'Grade change · Grade 5 from 01/04/2027', sub: 'Salary structure · 38 staff · 8% on every part of pay', from: 'Ibrahim Musa', fromSub: 'Payroll officer', amount: '+₦942,400.00 a month', since: '28/12/2026', status: 'Approve', to: '/md/approvals/md-grade' })
  return out
}

/** What Ibrahim has sent that is still waiting on someone (F7 · 08 "Sent for approval"). */
export function sentWaiting(s: AppState): WaitItem[] {
  const f = s.flags
  const L: Record<string, Omit<WaitItem, 'key' | 'status'>> = {
    run: { what: 'December pay run', sub: '207 staff', from: 'Chidi Nwosu, then the MD', fromSub: 'Finance review and second approval', amount: '₦59,062,476.89', since: '21/12/2026', to: '/payroll/runs/dec' },
    corr: { what: 'Correction · Bello Sule', sub: 'Reversal and correction run', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦7,990.00', since: '28/12/2026', to: '/payroll/runs/dec/reverse/sent' },
    oneoff: { what: 'One-off payment · Musa Danjuma', sub: 'Arrears · acting allowance', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦80,000.00', since: '08/12/2026', to: '/payroll/runs/oneoff/sent' },
    settle: { what: 'Final settlement · Tunde Bakare', sub: 'Leaves 31/12/2026', from: 'Adebayo Okafor', fromSub: 'Managing Director (MD)', amount: '₦212,290.91', since: '21/12/2026', to: '/payroll/runs/leavers/tunde/sent' },
    emeka: { what: 'Payout · Emeka Obi’s salary advance', sub: 'Salary advance', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦150,000.00', since: '21/12/2026', to: '/payroll/loans/emeka/sent' },
    loan: { what: 'Payout · Halima Bello’s staff loan', sub: 'Staff loan', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦600,000.00', since: '09/12/2026', to: '/payroll/loans/halima/sent' },
    nhf: { what: 'Remittance · NHF for November', sub: 'Federal Mortgage Bank of Nigeria', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦640,500.00', since: '21/12/2026', to: '/payroll/statutory/nhf/sent' },
    society: { what: 'Cooperative · pay the society', sub: 'November deductions', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦1,335,000.00', since: '01/12/2026', to: '/payroll/cooperative/pay/sent' },
    expense: { what: 'Expense transfer · Kunle Adebisi', sub: 'Hotel claim', from: 'Chidi Nwosu', fromSub: 'Second approval', amount: '₦120,000.00', since: '08/12/2026', to: '/payroll/expenses/kunle/sent' },
    grade: { what: 'Grade change · Grade 5', sub: 'From 01/04/2027', from: 'Adebayo Okafor', fromSub: 'Managing Director (MD)', amount: '+₦942,400.00 a month', since: '28/12/2026', to: '/payroll/structures/grade5/sent' },
  }
  for (const k of liveKeys(f)) { const i = liveInfo(f, k); if (i) L[k] = { what: i.what, sub: i.sub, from: flowState(f, k) === 'md' ? 'Adebayo Okafor' : 'Chidi Nwosu', fromSub: 'Second approval', amount: i.amount, since: sentOf(f, k)!.at.slice(0, 10), to: i.to } }
  return Object.keys(L).filter((k) => { const st = flowState(f, k); return st === 'chidi' || st === 'md' }).map((k) => ({ key: k, ...L[k], status: flowState(f, k) === 'md' ? 'With the MD' : 'With Chidi Nwosu' }))
}

/** Finished items for the Done tab. */
export function doneItems(s: AppState, who: 'ibrahim' | 'chidi' | 'md'): (WaitItem & { tone: string })[] {
  const f = s.flags
  const NAMES: Record<string, [string, string]> = {
    run: ['December pay run', '₦59,062,476.89'], corr: ['Correction · Bello Sule', '₦7,990.00'], oneoff: ['One-off payment · Musa Danjuma', '₦80,000.00'],
    settle: ['Final settlement · Tunde Bakare', '₦212,290.91'], emeka: ['Payout · Emeka Obi’s salary advance', '₦150,000.00'], loan: ['Payout · Halima Bello’s staff loan', '₦600,000.00'],
    nhf: ['Remittance · NHF for November', '₦640,500.00'], society: ['Cooperative · pay the society', '₦1,335,000.00'], expense: ['Expense transfer · Kunle Adebisi', '₦120,000.00'],
    leave: ['Leave · Ibrahim Musa', '—'], grade: ['Grade change · Grade 5', '+₦942,400.00 a month'],
  }
  for (const k of liveKeys(f)) { const i = liveInfo(f, k); if (i) NAMES[k] = [i.what, i.amount] }
  const out: (WaitItem & { tone: string })[] = []
  if (who === 'chidi') for (const r of s.requests) {
    const mine = ((r.data?.trail as TrailEntry[] | undefined) ?? []).find((t) => t.by === 'Chidi Nwosu') ?? (r.data?.decidedBy === 'finance' ? { text: r.rejectReason } : undefined)
    if (!mine || (r.persona === 'ibrahim' && r.type === 'leave')) continue
    const it = financeItem(r), no = r.status === 'rejected' && r.data?.decidedBy !== 'hr' && r.data?.decidedBy !== 'md'
    out.push({ key: 'req-' + r.id, what: it.title, sub: mine.text ? `“${mine.text}”` : 'No minute', from: it.who, fromSub: '', amount: it.said.money ? it.said.head[1] : '—', since: '21/12/2026', status: no ? 'Not approved' : 'Approved', tone: no ? 'error' : 'success', to: `/payroll/approvals/req/${r.id}` })
  }
  for (const k of Object.keys(NAMES)) {
    if (who === 'ibrahim' && k === 'leave') continue
    const st = flowState(f, k)
    const mine = who === 'ibrahim' || approversOf(f, k).includes(who as Who)
    if (!mine || !['approved', 'rejected', 'returned'].includes(st)) continue
    if (who !== 'ibrahim' && !decOf(f, k, who as Who)) continue
    const d = who === 'ibrahim' ? (decOf(f, k, 'md') ?? decOf(f, k, 'chidi')) : decOf(f, k, who as Who)
    const word = st === 'approved' ? 'Approved' : st === 'returned' ? 'Returned' : 'Not approved'
    out.push({ key: k, what: NAMES[k][0], sub: d?.text ? `“${d.text}”` : 'No minute', from: who === 'ibrahim' ? (decOf(f, k, 'md') ? 'Adebayo Okafor' : 'Chidi Nwosu') : 'Ibrahim Musa', fromSub: '', amount: NAMES[k][1], since: (d?.at ?? '').slice(0, 10), status: word, tone: st === 'approved' ? 'success' : st === 'returned' ? 'warning' : 'error', to: '' })
  }
  return out
}

/* ---------------- Notifications (S3 · 20) ---------------- */
type N = Note & { unread: boolean }
export function payNotes(s: AppState): N[] {
  const f = s.flags
  const out: N[] = []
  const push = (id: string, x: Omit<Note, 'id'>, unread = true) => out.push({ ...x, id, unread: unread && !s.readNotes.includes(id) })
  const persona = s.persona
  if (persona === 'adebayo') {
    for (const w of waitingFor(s, 'md')) push('pn-md-' + w.key + (sentOf(f, w.key)?.round ?? 1), { icon: 'Stamp', title: `${w.what} waiting for your approval`, sub: `${w.amount} · from ${w.from}`, time: 'Today', to: w.to })
    return out
  }
  const nudge = f['md:nhfReminded'] as { text: string; at: string } | undefined
  if (nudge) push('pn-nudge', { icon: 'Warning', title: 'The MD asked about NHF for November', sub: `“${nudge.text}”`, time: nudge.at.slice(0, 5), to: '/payroll/statutory/nhf' })
  if (persona === 'chidi') {
    for (const i of invitesOf(f)) if (f['md:' + endedFlag(i.key)] && requester(i) === 'Chidi Nwosu') push('pn-aud-' + i.key, { icon: 'XCircle', title: `The MD ended ${i.name}’s access`, sub: `Auditor (read only) · ${i.org}`, time: 'Just now', to: '/payroll' })
    if (f['md:auditorEnded']) push('pn-aud', { icon: 'XCircle', title: 'The MD ended Oluwaseun Adebayo’s access', sub: 'Auditor (read only) · PKF', time: 'Just now', to: '/payroll' })
    for (const w of waitingFor(s, 'chidi')) push('pn-chidi-' + w.key + (sentOf(f, w.key)?.round ?? 1), { icon: 'Stamp', title: `${w.what}`, sub: `${w.amount === '—' ? w.sub : w.amount} · from ${w.from}`, time: w.since.slice(0, 5), to: w.to })
    if (!pget(f, 'nhf:paid')) push('pn-chidi-nhf5', { icon: 'Warning', title: 'Reminder: NHF for November is due in 5 days', sub: 'Sent to Ibrahim Musa · 20/12, 08:00', time: '20/12', to: '/payroll/statutory/overdue' }, false)
    return out
  }
  for (const n of toldNotes(s, 'ibrahim')) push(n.id, n as Omit<Note, 'id'>)
  // Decisions on what Ibrahim sent
  const WORD: Record<string, string> = { run: 'the December pay run', corr: 'Bello Sule’s correction', oneoff: 'Musa Danjuma’s arrears', settle: 'Tunde Bakare’s final settlement', emeka: 'Emeka Obi’s advance payout', loan: 'Halima Bello’s loan payout', nhf: 'the NHF remittance', society: 'the society payment', expense: 'Kunle Adebisi’s expense transfer', grade: 'the Grade 5 change' }
  const TO: Record<string, string> = { run: '/payroll/runs/dec', corr: '/payroll/runs/dec/reverse/sent', oneoff: '/payroll/runs/oneoff/sent', settle: '/payroll/runs/leavers/tunde/sent', emeka: '/payroll/loans/emeka/sent', loan: '/payroll/loans/halima/sent', nhf: '/payroll/statutory/nhf/sent', society: '/payroll/cooperative/pay/sent', expense: '/payroll/expenses/kunle/sent', grade: '/payroll/structures/grade5/sent' }
  for (const k of liveKeys(f)) { const i = liveInfo(f, k); if (i) { WORD[k] = i.word; TO[k] = i.to } }
  for (const k of Object.keys(WORD)) {
    for (const who of approversOf(f, k)) {
      const d = decOf(f, k, who)
      if (!d) continue
      const name = who === 'md' ? 'Adebayo Okafor' : 'Chidi Nwosu'
      const ok = d.status === 'approved'
      push(`pn-${k}-${who}-${d.round}-${d.status}`, { icon: ok ? 'CheckCircle' : d.status === 'returned' ? 'ArrowUUpLeft' : 'XCircle', title: ok ? `${name} approved ${WORD[k]}` : d.status === 'returned' ? `${name} returned ${WORD[k]}` : `${name} did not approve ${WORD[k]}`, sub: d.text ? `“${d.text}”` : (/^(slip|once)-/.test(k) && who === 'chidi' && approversOf(f, k).length > 1 ? 'Sent to the Managing Director for second approval' : k === 'run' && who === 'chidi' ? 'Sent to the Managing Director for second approval' : 'Open to view the next step'), time: d.at.slice(0, 5), to: TO[k] })
    }
  }
  const base: [string, Omit<Note, 'id'>][] = [
    ['pn-nhf', { icon: 'Warning', title: 'National Housing Fund (NHF) for November is due in 4 days', sub: '₦640,500.00 · send it to Chidi Nwosu for approval · 08:00', time: '08:00', to: '/payroll/statutory/nhf' }],
    ['pn-ts', { icon: 'Tray', title: 'Funke Adeyemi locked the timesheets for December pay', sub: '21/11 – 20/12/2026 · 23 overtime claims, 1 unpaid suspension · 20/12, 18:05', time: '20/12', to: '/payroll/runs' }],
    ['pn-emeka', { icon: 'HandCoins', title: 'Adebayo Okafor approved Emeka Obi’s salary advance', sub: '₦150,000.00 · ready to pay out · 18/12, 14:20', time: '18/12', to: '/payroll/loans/emeka' }],
    ['pn-tunde', { icon: 'UserMinus', title: 'Funke Adeyemi sent you Tunde Bakare’s final settlement', sub: '₦212,290.91 · prepare it for second approval · 18/12', time: '18/12', to: '/payroll/runs/leavers/tunde' }],
  ]
  base.forEach(([id, n], i) => { if (id !== 'pn-emeka' || emekaMd(f) === 'approved') push(id, n, i < 3) })
  // Live from HR and from staff: new people, and tax relief claims to check.
  for (const a of addedStaff(f)) { const c = contractOf(f, a.id); if (a.id !== 'bello' && c) push(`pn-new-${a.id}-${c.status}`, { icon: 'UserFocus', title: c.status === 'Running' ? `${c.name}’s contract is signed` : `${c.name} was added by HR`, sub: c.status === 'Running' ? `${c.grade} · you can pay them from ${c.start}` : `${c.title} · ${c.branch} · contract not signed yet`, time: 'Today', to: '/payroll/runs/payslips/new' }) }
  for (const w of reliefsWaiting(s, false)) push('pn-' + w.key, { icon: 'Stamp', title: `${w.what} to check`, sub: `${w.amount} a year · ${w.sub}`, time: 'Today', to: w.to })
  const rent = halimaRent(s)
  if (rent?.status === 'waiting') push('pn-rent-' + rent.id, { icon: 'Stamp', title: 'Rent relief · Halima Bello to check', sub: `${naira(Number(rent.data?.relief))} a year · ${String(rent.data?.proof)}`, time: 'Today', to: '/payroll/approvals/rent/halima' })
  push('pn-pfa', { icon: 'CheckCircle', title: 'All 6 pension fund administrators (PFAs) confirmed November', sub: '₦9,240,300.00 · Compliance shows pension as confirmed · 09/12', time: '09/12', to: '/payroll/statutory/pension' }, false)
  push('pn-bank', { icon: 'Bank', title: 'Adebayo Okafor approved Halima’s bank change', sub: 'Access Bank ••••7781 from the December pay run · 04/12', time: '04/12', to: '/payroll/runs/dec/register' }, false)
  return out
}
