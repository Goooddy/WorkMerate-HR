// What waits for the society's two officers: the story's requests plus any an employee sends from their own login.
import { ACCOUNTS, PEOPLE } from '../data/people'
import { asksZainab, stageOf } from '../data/live'
import { maskedAccount, memberAccount, PAY_TO, societyPaid, type PayTo, type SocietyPaid } from '../data/payTo'
import type { Req } from '../data/requests'
import type { AppState } from '../store/app'

export type CoopKind = 'join' | 'saving' | 'withdraw' | 'leave' | 'loan'
export interface CoopRow { key: string; what: string; who: string; role: string; detail: string; received: string; badge: string; tone: string; to: string; icon: string }
const B = '/coop-officer'
const n0 = (x: unknown) => '₦' + Math.round(Number(x)).toLocaleString('en-NG')
const at = (s: AppState, path: string) => (s.flags['coop:at:' + B + path] as { f: string } | undefined)?.f
export const LIVE_PATH: Record<CoopKind, string> = { join: '/requests/new-join', saving: '/requests/new-saving', withdraw: '/requests/new-withdraw', leave: '/requests/new-leave', loan: '/loans/new-request' }
const WHAT: Record<CoopKind, string> = { join: 'Join', saving: 'Change saving', withdraw: 'Withdraw part', leave: 'Leave the society', loan: 'Society loan' }
const ICON: Record<CoopKind, string> = { join: 'UserPlus', saving: 'PiggyBank', withdraw: 'PiggyBank', leave: 'UserMinus', loan: 'Coins' }

export const kindOf = (r: Req): CoopKind | undefined => r.type === 'withdrawal' ? 'withdraw' : r.type === 'cooperative' ? (r.data?.kind as CoopKind) : undefined
/** The request of a kind an employee sent from their own login: a waiting one first, otherwise the last one decided. */
export function liveReq(s: AppState, kind: CoopKind): Req | undefined {
  // A loan reaches the secretary once Zainab, when she's asked, has said yes; and never if she said no.
  const ready = (r: Req) => kind !== 'loan' || !(r.data?.zainab === 'declined' || (r.status === 'waiting' && stageOf(r) === 'guarantor' && asksZainab(r)))
  const all = s.requests.filter((r) => /^C[A-Z]-\d/.test(r.id) && kindOf(r) === kind && ready(r))
  return all.find((r) => r.status === 'waiting') ?? all[0]
}
const detailOf = (r: Req, k: CoopKind) => {
  const d = r.data ?? {}
  return k === 'loan' ? `${n0(d.amount)} over ${d.months} months · ${d.autoDecide === 'returned' ? 'a guarantor declined' : 'both guarantors accepted'}`
    : k === 'saving' ? `${n0(d.from)} → ${n0(d.amount)} a month from January`
    : k === 'join' ? `${n0(d.amount)} a month from January 2027`
    : k === 'withdraw' ? `${n0(d.amount)} of ${n0(d.balance)}` : `${n0(d.amount)} to pay out`
}

const APPROVED = ['C2.11', 'C2.21', 'C2.31', 'C2.41', 'C4.09', 'C2.53', 'C2.67', 'C4.23']
const SENT = ['C2.47b']
export function coopQueue(s: AppState): { waiting: CoopRow[]; treasurer: CoopRow[]; done: CoopRow[] } {
  const acc = ACCOUNTS.find((a) => a.email === s.accountEmail)
  const more = !!acc?.coopMore
  const waiting: CoopRow[] = [], treasurer: CoopRow[] = [], done: CoopRow[] = []
  const put = (path: string, r: Omit<CoopRow, 'to' | 'badge' | 'tone'>, badge = 'Waiting', tone = 'warning') => {
    const f = at(s, path)
    const row = { ...r, to: B + path, badge, tone }
    if (!f || f === 'C2.45b') waiting.push(row)
    else if (SENT.includes(f)) treasurer.push({ ...row, badge: 'Treasurer', tone: 'neutral' })
    else if (APPROVED.includes(f)) done.unshift({ ...row, badge: f === 'C4.23' ? 'Paid' : 'Approved', tone: 'success' })
    else done.unshift({ ...row, badge: 'Not approved', tone: 'error' })
  }
  const kano = 'Operations · Kano', cs = 'Customer service · Kano'
  if (s.persona === 'chiamaka') {
    const pays = societyPays(s)
    for (const x of pays) (x.paid ? done : waiting).push({ key: x.key, what: x.what, who: x.who, role: x.role, detail: `${n0(x.amount)} to ${maskedAccount(x.acct)} · approved by Yetunde Bakare`, received: '07/12/2026', badge: x.paid ? 'Paid' : 'To pay', tone: x.paid ? 'success' : 'warning', to: `${B}${x.kind === 'loan' ? '/loans/pay-member' : '/requests/pay'}?item=${x.key}`, icon: ICON[x.kind] })
    // Halima's own loan request takes the place of the sample one.
    if (at(s, '/loans/request') !== 'C4.13' && (at(s, '/loans/pay') || !pays.some((x) => x.kind === 'loan' && x.who === 'Halima Bello'))) put('/loans/pay', { key: 'pay-loan', what: 'Pay a loan', who: 'Halima Bello', role: cs, detail: '₦200,000 to GTBank ••••4412 · approved by Yetunde Bakare', received: '07/12/2026', icon: 'Coins' }, 'To pay')
    put('/requests/payout', { key: 'pay-tunde', what: 'Pay a leaver', who: 'Tunde Bakare', role: 'Sales officer · Kano', detail: '₦145,000.00 · pay on 05/01/2027', received: '27/11/2026', icon: 'UserMinus' })
    put('/requests/yetunde', { key: 'sav-yetunde', what: 'Change saving', who: 'Yetunde Bakare', role: 'Cooperative secretary', detail: '₦15,000 → ₦25,000 a month from January', received: '03/12/2026', icon: 'PiggyBank' })
    return { waiting, treasurer, done }
  }
  const mine = (k: CoopKind) => liveReq(s, k)?.persona === 'halima'
  if (more) put('/loans/declined', { key: 'loan-declined', what: 'Society loan', who: 'Halima Bello', role: cs, detail: '₦200,000 over 10 months · Fatima Bako declined to guarantee it', received: '06/12/2026', icon: 'Coins' }, 'Not ready')
  else {
    if (!mine('loan')) put('/loans/request', { key: 'loan', what: 'Society loan', who: 'Halima Bello', role: cs, detail: '₦200,000 over 10 months · both guarantors accepted', received: '06/12/2026', icon: 'Coins' })
    if (!mine('saving')) put('/requests/saving', { key: 'saving', what: 'Change saving', who: 'Halima Bello', role: cs, detail: '₦20,000 → ₦30,000 a month from January', received: '04/12/2026', icon: 'PiggyBank' })
    put('/requests/withdraw', { key: 'withdraw', what: 'Withdraw part', who: 'Musa Lawal', role: kano, detail: '₦80,000 of ₦310,000', received: '30/11/2026', icon: 'PiggyBank' })
  }
  if (more) {
    put('/requests/withdraw-halima', { key: 'withdraw-h', what: 'Withdraw part', who: 'Halima Bello', role: cs, detail: '₦100,000 of ₦260,000', received: '07/12/2026', icon: 'PiggyBank' })
    put('/requests/leave', { key: 'leave', what: 'Leave the society', who: 'Halima Bello', role: cs, detail: '₦260,000 to pay out · stays at McGeorge', received: '07/12/2026', icon: 'UserMinus' })
    put('/requests/leave-guarantor', { key: 'leave-g', what: 'Leave the society', who: 'Zainab Ibrahim', role: cs, detail: '₦260,000 to pay out · guarantees another member', received: '07/12/2026', icon: 'UserMinus' })
    put('/requests/join', { key: 'join', what: 'Join', who: 'Aminat Yusuf', role: cs, detail: '₦15,000 a month from January 2027', received: '03/12/2026', icon: 'UserPlus' })
    put('/requests/tunde', { key: 'tunde', what: 'Leaving McGeorge', who: 'Tunde Bakare', role: 'Sales officer · Kano', detail: '₦145,000.00 · last day 31/12/2026', received: '27/11/2026', icon: 'UserMinus' })
  } else treasurer.push({ key: 'tunde', what: 'Leaving McGeorge', who: 'Tunde Bakare', role: 'Sales officer · Kano', detail: '₦145,000.00 · with Chiamaka Okeke to pay on 05/01/2027', received: '27/11/2026', badge: 'Treasurer', tone: 'neutral', to: B + '/requests/tunde-sent', icon: 'UserMinus' })
  for (const k of ['join', 'saving', 'withdraw', 'leave', 'loan'] as CoopKind[]) {
    const r = liveReq(s, k)
    if (!r) continue
    const p = PEOPLE[r.persona]
    const row: CoopRow = { key: r.id, what: WHAT[k], who: `${p.first} ${p.last}`, role: `${p.dept} · ${p.location.replace(/^Head office, | branch$| HQ$/g, '')}`, detail: detailOf(r, k), received: '07/12/2026', badge: 'Waiting', tone: 'warning', to: B + LIVE_PATH[k], icon: ICON[k] }
    if (r.status === 'waiting') waiting.unshift(row)
    else done.unshift({ ...row, badge: r.status === 'approved' || r.status === 'done' ? 'Approved' : r.status === 'returned' ? 'Returned' : 'Not approved', tone: r.status === 'approved' || r.status === 'done' ? 'success' : 'error' })
  }
  return { waiting, treasurer, done }
}
/** Wording and figures of a live request, in place of the sample ones on its page. */
export function liveSub(r: Req, k: CoopKind): Record<string, string> {
  const p = PEOPLE[r.persona], d = r.data ?? {}
  const full = `${p.first} ${p.last}`, place = p.location.replace(/^Head office, | branch$| HQ$/g, '')
  const a = Number(d.amount), f = (x: number) => '₦' + x.toLocaleString('en-NG', { minimumFractionDigits: 2 })
  const o: Record<string, string> = {}
  const set = (from: string, to: string) => { if (from !== to) o[from] = to }
  const name = k === 'join' ? ['Aminat Yusuf', 'Aminat'] : ['Halima Bello', 'Halima']
  set(name[0], full); set(name[1], p.first)
  set('Customer service officer · Kano', `${p.title} · ${place}`); set('MCG-0187', p.staffId)
  if (['kunle', 'tunde', 'ibrahim', 'chidi', 'bala', 'adebayo'].includes(r.persona)) Object.assign(o, { 'She ': 'He ', ' she ': ' he ', ' her ': ' his ', 'pay her': 'pay him' })
  if (k === 'join') { set('₦15,000', n0(a)) }
  if (k === 'saving') { set('₦30,000', n0(a)); set('₦20,000', n0(d.from)); if (a !== 30000) set('₦80,000 of ₦103,333 with her staff loan', 'Within the limit when they requested') }
  if (k === 'withdraw') { const b = Number(d.balance); set('₦260,000.00', f(b)); set('₦100,000.00', f(a)); set('₦100,000', n0(a)); set('₦160,000.00', f(b - a)) }
  if (k === 'leave') { set('₦260,000.00', f(a)); set('₦260,000', n0(a)) }
  if (k === 'loan') {
    const m = Number(d.months), i = Number(d.interest ?? a * 0.05), mo = Number(d.monthly)
    const end = new Date(2027, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    set('₦200,000.00', f(a)); set('₦200,000', n0(a)); set('₦10,000.00', f(i)); set('₦210,000.00', f(a + i)); set('₦210,000', n0(a + i)); set('₦21,000.00', f(mo)); set('₦21,000', n0(mo))
    set('10 months', `${m} months`); set('January – October 2027', `January – ${end}`); set('October 2027', end)
    if (d.g1) set('Zainab Ibrahim', String(d.g1))
    if (d.g2) { set('Fatima Bako', String(d.g2)) }
    if (a !== 200000) set('₦101,000 of ₦103,333 with her staff loan and ₦30,000 saving', 'Within the limit when they requested')
  }
  return o
}

/** Approved payments to members, which the treasurer makes from the society's account. */
export interface SocietyPay { key: string; kind: 'withdraw' | 'leave' | 'loan'; what: string; who: string; first: string; role: string; amount: number; left?: number; monthly?: number; acct: PayTo; paid?: SocietyPaid }
const PAY_WHAT = { withdraw: 'Pay a withdrawal', leave: 'Pay a leaver', loan: 'Pay a loan' }
const PAY_WHY = { withdraw: 'To pay a savings withdrawal', leave: 'To pay out society savings', loan: 'To pay a society loan' }
export function societyPays(s: AppState): SocietyPay[] {
  const out: SocietyPay[] = []
  const add = (x: Omit<SocietyPay, 'what' | 'paid'>) => out.push({ ...x, what: PAY_WHAT[x.kind], paid: societyPaid(s.flags, x.key) })
  for (const r of s.requests) {
    const kind = kindOf(r)
    if (!/^C[A-Z]-\d/.test(r.id) || r.status !== 'approved' || (kind !== 'withdraw' && kind !== 'leave' && kind !== 'loan')) continue
    const p = PEOPLE[r.persona], d = r.data ?? {}, amount = Number(d.amount)
    add({ key: r.id, kind, who: `${p.first} ${p.last}`, first: p.first, role: `${p.dept} · ${p.location.replace(/^Head office, | branch$| HQ$/g, '')}`, amount, left: kind === 'withdraw' ? Number(d.balance) - amount : undefined, monthly: kind === 'loan' ? Number(d.monthly) : undefined, acct: memberAccount(s, r.persona, PAY_WHY[kind]) })
  }
  const halima = { who: 'Halima Bello', first: 'Halima', role: 'Customer service · Kano' }
  const acct = (kind: SocietyPay['kind']): PayTo => ({ ...PAY_TO['coop-loan'], why: PAY_WHY[kind] })
  if (at(s, '/requests/withdraw') === 'C2.31') add({ key: 'musa', kind: 'withdraw', who: 'Musa Lawal', first: 'Musa', role: 'Operations · Kano', amount: 80000, left: 230000, acct: { ...acct('withdraw'), bank: 'Access Bank', number: '0061753094', name: 'MUSA LAWAL', staff: 'Musa Lawal' } })
  if (at(s, '/requests/withdraw-halima') === 'C2.31') add({ key: 'withdraw-halima', kind: 'withdraw', ...halima, amount: 100000, left: 160000, acct: acct('withdraw') })
  if (at(s, '/requests/leave') === 'C2.41') add({ key: 'leave-halima', kind: 'leave', ...halima, amount: 260000, acct: acct('leave') })
  return out
}
/** The payment a treasurer's page shows: the one in the link, otherwise the one the page was last at, otherwise the first to pay. */
export function payShown(s: AppState): SocietyPay | undefined {
  const loan = window.location.pathname.startsWith(B + '/loans/'), all = societyPays(s).filter((x) => (x.kind === 'loan') === loan)
  const last = s.flags[`coop:at:${B}${loan ? '/loans/pay-member' : '/requests/pay'}`] as { key?: string } | undefined
  const by = (k?: string | null) => (k ? all.find((x) => x.key === k) : undefined)
  return by(new URLSearchParams(window.location.search).get('item')) ?? by(last?.key) ?? all.find((x) => !x.paid) ?? all[0]
}
/** Its wording and figures, in place of Halima's sample loan. */
export function paySub(x: SocietyPay): Record<string, string> {
  const amt = '₦' + x.amount.toLocaleString('en-NG', { minimumFractionDigits: 2 }), loan = x.kind === 'loan'
  const word = { withdraw: 'withdrawal', leave: 'savings', loan: 'loan' }[x.kind]
  const after = loan ? `${n0(x.monthly)} a month is deducted from pay from January 2027.` : x.kind === 'leave' ? 'No more cooperative deductions from January 2027.' : `${n0(x.left)} stays in savings.`
  const own = String(5121 + [...x.key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 4000, 0))
  return {
    'Pay a loan': x.what, 'Pay Halima Bello’s loan': `Pay ${x.who}’s ${word}`, 'Loan paid': { withdraw: 'Withdrawal paid', leave: 'Savings paid out', loan: 'Loan paid' }[x.kind],
    'Halima Bello': x.who, Halima: x.first, '₦200,000.00': amt, 'GTBank ••••4412': maskedAccount(x.acct),
    '₦21,000 is deducted from her pay from January 2027.': after, 'Yetunde Bakare · 07/12/2026, 09:20': 'Yetunde Bakare · 07/12/2026',
    '08/12/2026': x.paid?.date ?? '08/12/2026', 'ZEN/TRF/08122026/5120': x.paid?.ref ?? `ZEN/TRF/08122026/${own}`,
    ...(loan ? {} : { 'Loan disbursed': x.kind === 'leave' ? 'Savings paid out' : 'Savings withdrawn', 'Society loans': 'Requests', 'Back to society loans': 'Back to requests' }),
  }
}
