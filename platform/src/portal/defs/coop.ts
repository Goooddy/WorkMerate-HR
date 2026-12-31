// Cooperative officer (Figma: Role · Cooperative officer, C1–C9): Yetunde Bakare (secretary) and Chiamaka Okeke (treasurer).
import { coopQueue, kindOf, LIVE_PATH, liveReq, liveSub, payShown, paySub, type CoopKind, type CoopRow } from '../coopState'
import { dropBlock, mapBlocks, norm, setCounts, setGroup, setRows } from '../lib'
import type { Api, Block, Cell, PageDef, PortalDef, Side } from '../types'

// The full member and loan lists come with the page data, so only these pages carry them.
let L: typeof import('../coopList')
const load = async () => { const [data, list] = await Promise.all([import('../data/coop.json'), import('../coopList')]); L = list; return data }
const memberShown = () => { const id = new URLSearchParams(window.location.search).get('who'); return id && id !== 'MCG-0187' ? L.members().find((m) => m.id === id) : undefined }
const treasurer = (api: Pick<Api, 'app'>) => api.app.s.persona === 'chiamaka'
const row = (r: CoopRow): Cell[] => [r.what, [r.who, r.role], r.detail, r.received, { b: r.badge }]
const homeRow = (r: CoopRow) => ({ t: `${r.what} · ${r.who}`, s: `${r.detail} · ${r.received}`, icon: r.icon, badge: [r.tone, r.badge] as [string, string] })
const title = (r: CoopRow) => `${r.what} · ${r.who}`

const liveItem = (k: CoopKind) => ({ app }: Pick<Api, 'app'>) => { const r = liveReq(app.s, k); return r ? { key: r.id, sub: liveSub(r, k) } : undefined }
const FRAMES: Record<CoopKind, string[]> = { join: ['C2.07', 'C2.11', 'C2.15'], saving: ['C2.17', 'C2.21', 'C2.25'], withdraw: ['C2.27', 'C2.31', 'C2.35'], leave: ['C2.37', 'C2.41', 'C2.47'], loan: ['C4.05', 'C4.09', 'C4.13', 'C4.17'] }
const live: PageDef[] = (Object.keys(FRAMES) as CoopKind[]).map((k) => ({ p: LIVE_PATH[k], fs: FRAMES[k], item: liveItem(k), start: ({ app }) => (k === 'loan' && liveReq(app.s, k)?.data?.autoDecide === 'returned' ? 'C4.17' : undefined) }))

const MUSA = { 'Halima Bello': 'Musa Lawal', Halima: 'Musa', 'Customer service officer · Kano': 'Operations · Kano', '₦260,000.00': '₦310,000.00', '₦100,000.00': '₦80,000.00', '₦100,000': '₦80,000', '₦160,000.00': '₦230,000.00', 'Requested 07/12/2026 · she stays a member': 'Requested 30/11/2026 · he stays a member', 'GTBank ••••4412': 'his salary account', 'her account with the society': 'the account on his staff record', '₦20,000 a month': '₦25,000 a month', '₦60,000': '₦30,000' }
const ZAINAB = { 'Halima Bello': 'Zainab Ibrahim', Halima: 'Zainab' }

/** The loan payment page, for every other payment the secretary approved. */
const pay: Omit<PageDef, 'p'> = { fs: ['C4.19', 'C4.23'], live: true, start: ({ app }) => (payShown(app.s)?.paid ? 'C4.23' : 'C4.19'), item: ({ app }) => { const x = payShown(app.s); return x ? { key: x.key, sub: paySub(x) } : undefined } }
const onPay = () => /\/coop-officer\/(loans\/pay-member|requests\/pay)$/.test(window.location.pathname)

/** November's month-end, when it is still to do: open → sent → not approved → corrected → payment short → asked → matched → closed. */
type Month = { st: 'open' | 'sent' | 'no' | 'again' | 'short' | 'asked' | 'match' | 'closed'; t: number }
const NEXT: Partial<Record<Month['st'], Month['st']>> = { sent: 'no', again: 'short', asked: 'match' }
const TELL: Partial<Record<Month['st'], string>> = { no: 'Chidi Nwosu did not approve the payment to the society.', short: 'Payroll has paid the society. Reconcile November next.', match: 'Ibrahim Musa sent the missing ₦5,000. November matches now.' }
const month = (api: Pick<Api, 'app'>): Month => {
  if (!api.app.account?.coopMonthEnd) return { st: 'closed', t: 0 }
  return (api.app.s.flags['coop:month'] as Month) ?? { st: 'open', t: 0 }
}
const to = (st: Month['st']) => (api: Api) => { api.put('month', { st, t: Date.now() }) }

const steps = (side: Side, st: Month['st']): Side => {
  if (st === 'closed') return side
  const i = st === 'open' ? 1 : ['sent', 'no', 'again'].includes(st) ? 2 : 3
  const say = ['', st === 'open' ? 'Check it, then send it to payroll' : undefined, st === 'no' ? 'Not approved by finance · send a corrected schedule' : i === 2 ? 'With Ibrahim Musa (payroll) and Chidi Nwosu' : undefined, st === 'match' ? 'Everything matches · close the month' : i === 3 ? (st === 'asked' ? 'Sent payroll a query about ₦5,000' : 'The payment does not match payroll') : 'After the payment', 'When the month closes']
  return { ...side, body: mapBlocks(side.body, (b) => b.k === 'steps' ? { ...b, items: b.items.map((x, j) => ({ ...x, st: (j < i ? 'done' : j === i ? 'now' : 'todo') as 'done' | 'now' | 'todo', s: j < i ? x.s : say[j] ?? x.s })) }
    : b.k === 'alert' ? { k: 'buttons', items: [{ l: st === 'open' ? 'Open the schedule' : st === 'no' ? 'View why' : i === 2 ? 'View the schedule' : 'Reconcile', v: 'primary' }] } : b) }
}
const OCT: Record<string, [string, string]> = { Savings: ['₦990,000.00', 'Closed 31/10/2026'], 'Loan repayments': ['₦320,000.00', '24 members'] }

const LISTS = ['C2.01', 'C2.03']
export const coop: PortalDef = {
  id: 'coop', base: '/coop-officer', load,
  pages: [
    { p: '', fs: ['C1.01'], offline: 'C1.05', top: true },
    { p: '/requests', fs: ['C2.01'], tabs: ['C2.03'], empty: 'C2.05', top: true },
    { p: '/requests/join', fs: FRAMES.join },
    { p: '/requests/saving', fs: FRAMES.saving },
    { p: '/requests/withdraw', fs: FRAMES.withdraw, item: () => ({ key: 'musa', sub: MUSA }) },
    { p: '/requests/withdraw-halima', fs: FRAMES.withdraw },
    { p: '/requests/leave', fs: ['C2.37', 'C2.41'] },
    { p: '/requests/leave-guarantor', fs: ['C2.43', 'C2.47'], item: () => ({ key: 'zainab', sub: ZAINAB }) },
    { p: '/requests/tunde', fs: ['C2.45b', 'C2.47b'] },
    { p: '/requests/tunde-sent', fs: ['C2.47b'] },
    { p: '/requests/payout', fs: ['C2.49', 'C2.53', 'C2.57'] },
    { p: '/requests/yetunde', fs: ['C2.63', 'C2.67', 'C2.71'] },
    { p: '/loans', fs: ['C4.01'], tabs: ['C4.03'], top: true },
    { p: '/loans/request', fs: FRAMES.loan },
    { p: '/loans/declined', fs: ['C4.17'] },
    { p: '/loans/pay', fs: ['C4.19', 'C4.23'] },
    { p: '/loans/pay-member', ...pay },
    { p: '/requests/pay', ...pay },
    ...live,
    { p: '/members', fs: ['C6.01'], tabs: ['C6.07'], top: true },
    { p: '/members/halima', fs: ['C6.05'] },
    { p: '/statements', fs: ['C6.09'], top: true, live: true, start: () => 'C6.09' },
    { p: '/month-end', fs: ['C3.01', 'C3.05'], top: true },
    { p: '/month-end/schedule', fs: ['C3.07', 'C3.09', 'C3.13'], start: (api) => { const st = month(api).st; return st === 'open' ? 'C3.07' : 'C3.09' } },
    { p: '/month-end/not-approved', fs: ['C3.11'] },
    { p: '/month-end/reconcile', fs: ['C3.15', 'C3.19', 'C3.21'], start: (api) => (['short', 'asked'].includes(month(api).st) ? 'C3.21' : undefined) },
    { p: '/books', fs: ['C7.01', 'C7.05'], top: true },
    { p: '/setup', fs: ['C8.01', 'C8.05'], top: true },
    { p: '/setup/dividends', fs: ['C8.07'] },
    { p: '/memos', fs: ['C9.01', 'C9.05'], top: true },
    { p: '/memos/december', fs: ['C9.03'] },
    { p: '/me', fs: ['C1.11'], top: true },
    { p: '/settings', fs: ['C9.07'], back: '/coop-officer/me' },
    { p: '/pay-runs', fs: ['C1.09'], back: '/coop-officer' },
  ],
  acts: {
    'C2.05|View done requests': (api) => api.nav('/coop-officer/requests?tab=Done'),
    'C2.45b|Save for later': (api) => { api.toast('Saved for later. It stays in your requests.'); api.nav('/coop-officer/requests') },
    '*|Society loans': '~/loans', '*|Society books': '~/books', '*|Statements': '~/statements', '*|Society setup': '~/setup', '*|Memos': '~/memos',
    '*|December deductions': '~/month-end', 'C1.01|Annual general meeting': '~/setup/dividends',
    'C1.09|Back to Home': '~',
    'C3.01|Remittance schedule': '~/month-end/schedule', 'C3.01|Open the schedule': '~/month-end/schedule', 'C3.01|View the schedule': '~/month-end/schedule', 'C3.01|View why': '~/month-end/not-approved',
    'C3.01|Reconcile': '~/month-end/reconcile', 'C3.01|Member statements': '~/statements', 'C3.01|Payment to the society': '~/books',
    'C3.01|Month=December 2026': '@C3.05', 'C3.05|Month=November 2026': (api) => { api.reset('/month-end') }, 'C3.05|Month=October 2026': (api) => api.show('C3.01', { 'November 2026': 'October 2026' }),
    'C3.01|Month=November 2026': (api) => api.reset('/month-end'), 'C3.01|Month=October 2026': (api) => api.show('C3.01', { 'November 2026': 'October 2026' }),
    'C3.07|Send to payroll for payment': (api) => { to('sent')(api); api.show('C3.09') },
    'C6.09|Download (Excel)': (api) => api.sheet('Society_statements_2026.xlsx', 'Society statements · 2026'),
    '*|Download (Excel)': 'review:coop-remittance',
    'C3.11|Correct the schedule': (api) => { to('again')(api); api.show('C3.13') },
    'C3.21|Send payroll a query about ₦5,000': (api) => { to('asked')(api); api.toast('Sent to Ibrahim Musa (payroll). You can close November once he has answered.'); api.nav('/coop-officer/month-end') },
    'C3.17|Close November': (api) => { to('closed')(api); api.show('C3.19') },
    'C4.19|Mark as paid': '@C4.23', '*|Members who left': '~/members?tab=Left', 
    'C6.05|Download statement (PDF)': (api) => { const m = memberShown(); api.download('coop-halima', m && JSON.stringify({ name: m.name, staffId: m.id, balance: m.saved, monthly: m.monthly, since: m.joined, dividend: 0 })) },
    '*|Export for the society’s auditor': (api) => api.sheet('Society_books_2026.xlsx', 'Society books'),
    '*|Save changes': '@C8.05', 'C8.05|Edit settings': (api) => { api.reset('/setup') }, '*|Past dividends': '~/setup/dividends', '*|Dividends and joining fees': '~/setup/dividends',
    '*|December deductions: payroll pays on 24/12': '~/memos/december', 'C9.03|Confirm I have read it': '@C9.05',
    'C1.11|Switch to My Space': (api) => { api.app.setFlag('space', 'me'); api.toast('You are now in My Space. Switch back at any time from your initials at the top.'); api.nav('/') },
    'C1.11|Settings': '~/settings', '*|Sign out': (api) => { api.app.signOut(); api.nav('/sign-in') },
    'C9.07|Password': '/me/security', 'C9.07|Devices': '/me/security', 'C9.07|New requests': '/me/notifications', 'C9.07|Month-end reminders': '/me/notifications', 'C9.07|When payroll pays the society': '/me/notifications',
  },
  opts: { Secretary: ['Yetunde Bakare', 'Grace Adamu', 'Fatima Bako'], Treasurer: ['Chiamaka Okeke', 'Musa Danjuma'], President: ['Bala Usman', 'Musa Lawal'], 'Members can change their saving': ['Once a quarter · January, April, July, October', 'Any month', 'Once a year · January'], 'Payroll cut-off': ['10th of the month', '15th of the month', '20th of the month'] },
  noFilter: ['Month', 'Period'],
  go: (label, api) => {
    const q = coopQueue(api.app.s)
    const hit = [...q.waiting, ...q.treasurer, ...q.done].find((r) => title(r) === label || (api.frame.startsWith('C4.0') && r.to.includes('/loans/') && r.who === label && r.what !== 'x'))
    if (hit) return hit.to
    if (api.frame === 'C4.01' && api.view === 'Active' || api.frame === 'C6.01') {
      const m = L.members().find((x) => x.name === label)
      if (m) return '~/members/halima' + (m.name === 'Halima Bello' ? '' : '?who=' + m.id)
    }
    if (api.frame === 'C1.01' && label === 'Tunde Bakare leaves McGeorge') return q.treasurer[0]?.to ?? '~/requests?tab=Done'
    return undefined
  },
  reach: (f, api, sub) => {
    if (f === 'C4.23' && onPay()) {
      const x = payShown(api.app.s)
      if (x && !x.paid) { const o = paySub(x); api.put('paid:' + x.key, { date: api.vals['Date paid'] || o['08/12/2026'], ref: api.vals['Bank reference'] || o['ZEN/TRF/08122026/5120'] }) }
      return
    }
    // An employee's own request gets the officer's answer.
    const k = (Object.keys(FRAMES) as CoopKind[]).find((x) => window.location.pathname === '/coop-officer' + LIVE_PATH[x])
    const r = k && liveReq(api.app.s, k)
    if (!r || r.status !== 'waiting' || kindOf(r) !== k) return
    const i = FRAMES[k!].indexOf(f)
    if (i === 1) api.app.updateRequest(r.id, { status: 'approved', decidedAt: 'Just now', sub: r.sub.replace(/waiting for Yetunde Bakare/, 'approved by Yetunde Bakare'), data: { ...r.data, autoDecide: undefined, decideAt: undefined } })
    else if (i === 2) {
      const typed = Object.entries(sub).find(([from]) => /[.!?]$/.test(from) && from.length > 30)?.[1]
      api.app.updateRequest(r.id, { status: 'rejected', decidedAt: 'Just now', sub: r.sub.replace(/waiting for Yetunde Bakare/, 'not approved'), ...(typed ? { rejectReason: typed } : {}), data: { ...r.data, autoDecide: undefined, decideAt: undefined } })
    }
  },
  tweak: (side0, api) => {
    let side = side0
    const s = api.app.s, q = coopQueue(s), T = treasurer(api), f = api.frame
    const first = T ? 'Chiamaka' : 'Yetunde'
    if (side.h1?.startsWith('Good morning')) side = { ...side, h1: `Good morning, ${first}` }
    if (f === 'C1.01') {
      const has = side
      side = setGroup(side, 'Awaiting your action', () => q.waiting.map(homeRow))
      side = setGroup(side, 'With the treasurer', (rows) => (T ? [] : q.treasurer.map((r) => ({ ...rows[0], t: r.key === 'tunde' ? 'Tunde Bakare leaves McGeorge' : title(r), s: r.key === 'tunde' ? rows[0].s : r.detail }))))
      side = setGroup(side, 'More for the society', (rows) => rows.map((r) => r.t === 'Society loans' ? { ...r, s: `24 active · ${q.waiting.filter((x) => x.to.includes('/loans/')).length} awaiting your action`.replace(' · 0 awaiting your action', '') } : r.t === 'Memos' && api.at('/memos') ? { ...r, s: 'All read' } : r))
      if (!q.waiting.length) side = { ...side, body: mapBlocks(has === side ? has.body : side.body, (b): Block | Block[] => b.k === 'kpis' ? [b, { k: 'alert', tone: 'success', x: 'No items are awaiting your action. You will be notified when a request arrives.' }] : b) }
      if (month(api).st !== 'closed') side = { ...side, sub: side.sub?.replace('November month-end closed on 30/11/2026', 'November month-end is still open'), body: mapBlocks(side.body, (b) => b.k === 'body2' ? { ...b, x: b.x.replace('November month-end closed on 30/11/2026', 'November month-end is still open') } : b) }
    }
    if (LISTS.includes(f)) {
      const v = norm(api.view ?? 'Awaiting your action')
      const done = v === 'Done', tr = v === 'With the treasurer'
      if (done) {
        const own = q.done.map((r) => [r.what, [r.who, r.role], r.detail, { b: r.badge }] as Cell[])
        const seen = new Set(q.done.map(title))
        const old = f === 'C2.03' ? [['Join', ['Aminat Yusuf', 'Customer service · Kano'], '₦15,000 a month from January 2027 · approved by Yetunde Bakare 04/12/2026', { b: 'Approved' }], ...(T ? [] : [['Change saving · your own', ['Yetunde Bakare', 'you'], '₦15,000 → ₦25,000 · approved by Chiamaka Okeke 04/12/2026', { b: 'Approved' }]])] as Cell[][] : []
        side = setRows(side, [...own, ...(api.app.account?.coopMore ? [] : old).filter((r) => !seen.has(`${r[0]} · ${(r[1] as string[])[0]}`))], 0, (t) => (/Join/.test(t) ? 'UserPlus' : /Leav|leaver/.test(t) ? 'UserMinus' : /loan/i.test(t) ? 'Coins' : 'PiggyBank'))
      } else {
        const rows = tr ? q.treasurer : q.waiting
        if (!rows.length) side = { ...side, body: side.body.map((b): Block => (b.k === 'table' || b.k === 'list') ? { k: 'state', type: 'empty', icon: 'ClipboardText', t: tr ? 'Nothing with the treasurer' : 'No items awaiting your action', x: tr ? 'Requests you send to Chiamaka Okeke to pay show here.' : 'New joins, saving changes and loans show here. You will be notified when one arrives.', l: tr ? null : 'View done requests' } : b) }
        else side = setRows(side, rows.map(row), 0, (t) => rows.find((r) => title(r) === t)?.icon)
      }
      side = setCounts(side, { 'Awaiting your action': q.waiting.length, 'With the treasurer': q.treasurer.length })
      if (T) side = { ...side, sub: side.sub?.replace('Joins, saving changes, withdrawals, society loans and leavers.', 'Payments to make, and Yetunde Bakare’s own requests.'), body: mapBlocks(side.body, (b) => b.k === 'tabs' ? { ...b, items: b.items.filter((x) => !x.startsWith('With the treasurer')) } : b.k === 'body2' ? { ...b, x: b.x.replace('Joins, saving changes, withdrawals, society loans and leavers.', 'Payments to make, and Yetunde Bakare’s own requests.') } : b) }
    }
    if (f === 'C4.01' || f === 'C4.03') {
      const v = norm(api.view ?? 'Awaiting your action'), loans = q.waiting.filter((r) => r.to.includes('/loans/'))
      // Each tab shows its own loans only.
      const at = side.body.findIndex((b) => b.k === 'label')
      if (at >= 0) side = { ...side, body: side.body.slice(0, at) }
      if (v === 'Active') {
        const all = L.activeLoans()
        const swapped = (b: Block): Block => b.k === 'table' ? { k: 'table', cols: [{ l: 'Member', w: 300 }, { l: 'Lent with interest', w: 220 }, { l: 'Outstanding', w: 200 }, { l: 'Repayment', w: 398 }], rows: all.map((m) => [[m.name, m.job], L.naira(m.loan!.lent), `${L.naira(m.loan!.left)} left`, `${L.naira0(m.loan!.monthly)} a month · ends ${m.loan!.ends}`]) }
          : b.k === 'list' ? { ...b, rows: all.map((m) => ({ icon: 'Coins', t: m.name, s: `${L.naira(m.loan!.left)} left of ${L.naira(m.loan!.lent)} · ${L.naira0(m.loan!.monthly)} a month · ends ${m.loan!.ends}`, chev: 1 })) } : b
        side = { ...side, body: mapBlocks(side.body, swapped) }
      } else if (v === 'Awaiting your action') {
        if (loans.length) side = setRows(side, loans.map((r) => [[r.who, r.role], r.detail.split(' · ')[0], r.what === 'Pay a loan' ? 'Approved by Yetunde Bakare' : r.key === 'loan-declined' ? 'Fatima Bako declined' : r.key === 'loan' ? 'Zainab Ibrahim, Fatima Bako · both accepted' : 'Both accepted', r.received, { b: r.badge }]))
        else side = { ...side, body: side.body.map((b): Block => (b.k === 'table' || b.k === 'list') ? { k: 'state', type: 'empty', icon: 'Coins', t: 'No items awaiting your action', x: 'New loan requests show here. You will be notified when one arrives.' } : b) }
      }
      side = setCounts(side, { 'Awaiting your action': loans.length })
    }
    if (f === 'C6.01') {
      const all = L.members(), job = (m: (typeof all)[number]) => `${m.job} · ${m.id}`
      side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'table' ? { ...b, rows: all.map((m) => [[m.name, job(m)], m.joined, L.naira(m.monthly), L.naira(m.saved), m.loan ? `${L.naira(m.loan.left)} left` : m.leaving ? 'None · leaving 31/12' : 'None']) }
        : b.k === 'list' ? { ...b, rows: all.map((m) => ({ t: m.name, s: `${job(m)} · ${L.naira(m.saved)} saved · ${L.naira(m.monthly)} a month`, chev: 1 })) } : b) }
      if (api.mobile) side = { ...side, body: side.body.flatMap((b): Block[] => b.k === 'select' && b.l === 'Branch' ? [{ k: 'field', l: 'Search members', v: 'Name or staff ID' }, b] : [b]) }
    }
    if (f === 'C6.05') {
      const m = memberShown()
      if (m) {
        const first = m.name.split(' ')[0], joined = (y: number, mo: number) => Number(m.joined.slice(-4)) * 12 + Number(m.joined.slice(0, 2)) <= y * 12 + mo
        const line = `${m.job} · ${m.id} · member since ${m.joined}`
        side = { ...side, h1: m.name, title: api.mobile ? 'Member' : side.title, sub: side.sub ? line : undefined, body: mapBlocks(side.body, (b) => b.k === 'body2' ? { ...b, x: line }
          : b.k === 'kpis' ? { ...b, items: [{ l: 'Savings', v: L.naira(m.saved), m: `${L.naira0(m.monthly)} a month`, icon: 'PiggyBank' }, { l: 'Society loan', v: m.loan ? `${L.naira(m.loan.left)} left` : 'None', m: m.loan ? `${L.naira0(m.loan.monthly)} a month · ends ${m.loan.ends}` : m.leaving ? 'Leaves McGeorge on 31/12/2026' : `Can borrow up to ${L.naira0(m.saved * 2)}`, icon: 'Coins' }] }
          : b.k === 'amounts' ? { ...b, rows: ([['November', 11], ['October', 10], ['September', 9]] as const).filter(([, n]) => joined(2026, n)).map(([n]): [string, string] => [`${n} 2026 · from pay`, `+${L.naira(m.monthly)}`]) } : b) }
        if (!joined(2026, 11)) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'amounts' ? { k: 'body2', x: `${first} joined this month. The first saving is taken from December pay.` } : b) }
      }
    }
    if (f === 'C3.01') {
      const oct = side.body.some((b) => b.k === 'select' && b.v === 'October 2026')
      if (oct) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => ({ ...x, v: OCT[x.l]?.[0] ?? x.v, m: OCT[x.l]?.[1] ?? x.m })) } : b.k === 'steps' ? { ...b, items: b.items.map((x, i) => ({ ...x, s: ['₦1,310,000.00 taken in October pay', 'Sent to payroll', 'Paid in full', 'Every naira against member records', 'Sent to every member and the society file'][i] })) } : b.k === 'alert' ? { ...b, title: 'October closed', x: 'Closed by Yetunde Bakare on 31/10/2026.' } : b) }
      else side = steps(side, month(api).st)
    }
    if (f === 'C3.09' && month(api).st === 'closed') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'alert' ? { ...b, tone: 'success', x: 'Sent 26/11/2026, 16:05. Payroll paid ₦1,335,000.00 on 27/11/2026 · ZEN/TRF/27112026/4471.' } : b) }
    if (f === 'C3.15' && !api.app.account?.coopMonthEnd) side = { ...dropBlock(side, (b) => b.k === 'buttons'), body: [...dropBlock(side, (b) => b.k === 'buttons').body, { k: 'alert', tone: 'success', x: 'Closed by Yetunde Bakare on 30/11/2026, 15:12. A closed month cannot be changed.' }] }
    if (f === 'C3.21' && month(api).st === 'asked') side = { ...side, body: [{ k: 'alert', tone: 'info', x: 'Sent to Ibrahim Musa (payroll). You will be notified when he answers.' }, ...dropBlock(side, (b) => b.k === 'buttons').body] }
    if (f === 'C7.01' || f === 'C7.05') {
      const p = api.vals.Period
      if (p === 'November 2026') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'table' ? { ...b, rows: b.rows.filter((r) => String(r[0]).includes('/11/')) } : b.k === 'list' ? { ...b, rows: b.rows.filter((r) => `${r.t} ${r.s}`.includes('/11/')) } : b) }
    }
    if (f === 'C8.05') {
      const v = api.get<Record<string, string>>('kept:/setup') ?? {}
      side = { ...side, acts: [{ l: 'Edit settings', v: 'secondary' }], body: mapBlocks(side.body, (b) => b.k === 'details' ? { ...b, rows: b.rows.map(([k, x]): [string, string] => [k, v[k] ?? x]) } : b) }
      if (api.mobile) side = { ...side, body: [...side.body, { k: 'buttons', items: [{ l: 'Edit settings', v: 'secondary' }] }] }
    }
    if (f === 'C8.01') side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Dividends and joining fees', s: '2026 surplus so far ₦1,762,400.00 · declared at the annual general meeting (AGM)', icon: 'PiggyBank' }] }] }
    if (f === 'C6.07' && !api.mobile) side = { ...side, sub: undefined, body: [...side.body, { k: 'body2', x: 'Records of members who left are kept for 6 years.' }] }
    if (f === 'C6.01' && api.mobile) side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Members who left · 3', s: 'Records are kept for 6 years', icon: 'UserMinus' }] }] }
    // The treasurer makes these transfers at the bank, so the account can be shown in full to them.
    const paying = onPay() && f === 'C4.19' ? payShown(s) : undefined
    if (paying) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'details' ? { ...b, pay: { row: 'Into', id: paying.acct } } : b) }
    else if (f === 'C4.19' || f === 'C4.21') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'details' ? { ...b, pay: { row: 'Into', id: 'coop-loan' } } : b) }
    if (T && f === 'C2.53') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'details' ? { ...b, rows: [['Pay into', 'Zenith Bank ••••6620 · his salary account'], ...b.rows] } : b) }
    if (T && ['C2.49', 'C2.51', 'C2.53'].includes(f)) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'details' ? { ...b, pay: { row: 'Pay into', id: 'coop-tunde', note: 'his salary account' } } : b) }
    if (f === 'C1.11' && T) side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Yetunde Bakare' ? { ...r, t: 'Chiamaka Okeke', s: 'Cooperative treasurer · McGeorge Staff Cooperative' } : r) } : b) }
    if (f.startsWith('C9.0') && T && f !== 'C9.07') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'table' ? { ...b, rows: b.rows.map((r) => r.map((x) => typeof x === 'string' ? x.replace('You sent this', 'Yetunde Bakare sent this') : x)) } : b.k === 'list' ? { ...b, rows: b.rows.map((r) => ({ ...r, s: r.s?.replace('You sent this', 'Yetunde Bakare sent this') })) } : b) }
    return side
  },
  onPage: (api) => {
    const m = month(api), next = NEXT[m.st]
    if (!next) return
    const t = setTimeout(() => {
      api.put('month', { st: next, t: Date.now() })
      if (next === 'no') api.reset('/month-end/schedule')
      api.app.toast({ text: TELL[next]!, tone: next === 'no' ? 'error' : 'success', action: { label: 'View', onClick: () => api.nav(next === 'no' ? '/coop-officer/month-end/not-approved' : next === 'match' || next === 'short' ? '/coop-officer/month-end/reconcile' : '/coop-officer/month-end') } })
    }, Math.max(0, m.t + 20000 - Date.now()))
    return () => clearTimeout(t)
  },
}

/** Yetunde's and Chiamaka's My space: their own saving goes to the other officer (C1.13, C2.61). */
export const coopMine: PortalDef = {
  id: 'coopme', base: '/my-cooperative', load,
  pages: [{ p: '', fs: ['C1.13'], top: true }, { p: '/saving', fs: ['C2.61'], back: '/' }],
  acts: {
    'C1.13|Your savings': '~/saving', 'C1.13|Your requests': '/requests', 'C1.13|Last payslip': '/payslips', 'C1.13|Leave': '/leave',
    'C2.61|Send to the treasurer': (api) => { api.put('sent', Date.now()); api.app.setFlag('coop:at:/coop-officer/requests/yetunde', undefined); api.toast(`Sent to ${treasurer(api) ? 'Yetunde Bakare' : 'Chiamaka Okeke'}. Your saving stays the same until they approve.`); api.nav('/') },
  },
  tweak: (side, api) => {
    const T = treasurer(api), dec = (api.app.s.flags['coop:at:/coop-officer/requests/yetunde'] as { f: string } | undefined)?.f, sent = api.get<number>('sent')
    const done = dec === 'C2.67' || (!dec && (!sent || Date.now() - sent > 20000))
    const o = T ? 'Yetunde Bakare' : 'Chiamaka Okeke', role = T ? 'secretary' : 'treasurer', now = T ? '₦20,000 a month' : '₦15,000 a month'
    return { ...side, body: mapBlocks(side.body, (b): Block => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Your savings' ? { ...r, s: T && !sent ? now : `${now} · ${dec === 'C2.71' ? `the change to ₦25,000 was not approved by ${o}` : done ? `₦25,000 from January 2027, approved by ${o}` : `₦25,000 from January 2027, waiting for ${o}`}` } : r.t === 'Your requests' ? { ...r, s: `Your own cooperative requests go to ${o} (${role}), never to you` } : r) }
      : b.k === 'details' ? { ...b, rows: b.rows.map(([k, v]): [string, string] => [k, k === 'Now' ? now : v]) }
      : b.k === 'alert' && !api.frame.startsWith('C1') ? { ...b, x: b.x.replace('Chiamaka Okeke, the treasurer', `${o}, the ${role}`) }
      : b.k === 'buttons' ? { ...b, items: b.items.map((x) => ({ ...x, l: x.l.replace('treasurer', role) })) } : b) }
  },
}
coopMine.acts['C2.61|Send to the secretary'] = coopMine.acts['C2.61|Send to the treasurer']
