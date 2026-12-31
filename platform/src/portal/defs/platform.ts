// WorkMerate platform (Figma: Role · WorkMerate platform, P1–P4): Tolu Adewale (support) and Emeka Nnaji (checks tax tables). Tuesday 22/12/2026.
import { MD_VISITS, supportUntil } from '../../data/md'
import { blankForm, mapBlocks, swap } from '../lib'
import type { Api, Block, Cell, PortalDef, RowData, Side } from '../types'
import { stampOn } from '../../data/dates'
import { docFrame, docSub, docTweak, pageFrame, signOutAct } from './common'

type A = Pick<Api, 'app'>
interface Support { status: 'allowed' | 'declined'; text?: string; at: string; ended?: boolean; by?: string }
interface Asked { t: number; how: string; opened?: boolean }
const answer = (a: A) => a.app.s.flags['md:support'] as Support | undefined
const asked = (a: A) => a.app.s.flags['platform:support'] as Asked | undefined
const emeka = (a: A) => a.app.s.persona === 'emekan'
const visit = (a: A) => {
  const s = asked(a), d = answer(a)
  if (!s) return 'P-SUP'
  return !d ? 'P4.07' : d.status === 'declined' ? 'P4.13' : d.ended ? 'P4.15' : s.opened ? 'P4.11' : 'P4.09'
}
/** Tax tables 2027.1, once Emeka has checked them. */
export const taxAt = (a: A) => { const f = (a.app.s.flags['platform:at:/platform/tax-tables/check'] as { f: string } | undefined)?.f; return f === 'P3.09' ? 'ok' : f === 'P3.13' ? 'back' : undefined }
export const supportAt = visit
const VISITS: RowData[] = MD_VISITS.map(([t, s]) => ({ t, s, icon: 'ClockCounterClockwise' }))
const TICKET = 'WM-SUP-20418'
const BENUE = { 'McGeorge Consulting Ltd': 'Benue Grains Cooperative', 'RC 1184207 · client since 03/2024': 'Makurdi · Essentials plan', 'Compliance · ₦4,500 per active employee a month': 'Essentials · ₦1,500 per active employee a month', 'Lagos HQ and Kano (12 Bompai Road)': 'Makurdi', 'Adebayo Okafor (MD) and Olumide Bankole (Executive Director)': 'One so far · a second is being added (WM-SUP-20411)', '₦931,500.00': '₦61,500.00', McGeorge: 'Benue Grains', '207': '41' }

/* Clients set up from the empty form. */
interface Client { name: string; rc: string; plan: string; staff: string; admin: string; email: string; start: string; state: string }
const clients = (a: A) => (a.app.s.flags['platform:clients'] as Client[] | undefined) ?? []
const PRICES: Record<string, string> = { Essentials: '₦1,500 per active employee a month', Growth: '₦2,500 per active employee a month', Compliance: '₦4,500 per active employee a month', Enterprise: 'quoted price' }
const SAMPLES = ['McGeorge Consulting Ltd', 'Zaria Agro Processing Ltd', 'Benue Grains Cooperative']
const bad = (api: Api, text: string) => api.app.toast({ text, tone: 'error' })
const num = (d: string) => Number(d.split('/').reverse().join(''))
const setUp = (api: Api) => {
  const v = (k: string) => (api.vals[k] ?? '').trim(), isNew = window.location.pathname.endsWith('/clients/new')
  const plan = (v('Plan') || 'Growth').split(' · ')[0], admin = v('First super admin’s name'), st = v('State edition')
  if (isNew) {
    const name = v('Company name')
    if ([...SAMPLES, ...clients(api).map((c) => c.name)].some((n) => n.toLowerCase() === name.toLowerCase())) return bad(api, `${name} is already a client.`)
    if (num(v('Start')) <= 20261222) return bad(api, 'Billing must start after today, 22/12/2026.')
    api.put('clients', [...clients(api), { name, rc: v('RC number'), plan, staff: v('Expected staff'), admin, email: v('First super admin’s email'), start: v('Start'), state: st.split(' · ')[0] } satisfies Client])
  } else api.put('newPlan', plan)
  api.show('P2.11', { 'Growth · ₦2,500 per active employee a month': `${plan} · ${PRICES[plan]}`, ...(admin ? { 'Maryam Sule': admin } : {}), ...(st ? { 'Kaduna State edition': st.split(' · ')[0] + ' edition' } : {}) })
}

/* Tax table versions prepared from the empty form. One WorkMerate person prepares, the other checks. */
interface Version { v: string; what: string; not: string; live: string; by: string; at: string; dec?: { ok: boolean; text?: string; at: string } }
const versions = (a: A) => (a.app.s.flags['platform:versions'] as Version[] | undefined) ?? []
const asked4 = () => new URLSearchParams(window.location.search).get('v')
const version = (a: A) => versions(a).find((x) => x.v === asked4())
const meNow = (a: A) => (emeka(a) ? 'Emeka Nnaji' : 'Tolu Adewale')
const other = (n: string) => (n === 'Emeka Nnaji' ? 'Tolu Adewale' : 'Emeka Nnaji')
const waitingFor = (a: A) => versions(a).filter((x) => (x.dec ? !x.dec.ok && x.by === meNow(a) : x.by !== meNow(a)))
const word = (x: Version) => (!x.dec ? 'To check' : x.dec.ok ? 'Published' : 'Returned')
const stamp = () => stampOn('22/12/2026')
const sendVersion = (api: Api) => {
  const old = version(api), v = (k: string, d = '') => (api.vals[k] ?? d).trim()
  const x: Version = { v: v('Version', old?.v), what: v('What changes', old?.what), not: v('What does not change', old?.not), live: v('Goes live', old?.live), by: meNow(api), at: stamp() }
  if (!old && ['2027.1', '2026.4', '2026.1', ...versions(api).map((y) => y.v)].includes(x.v)) return bad(api, `Version ${x.v} already exists. Enter another number.`)
  if (num(x.live) <= 20261222) return bad(api, 'It must go live after today, 22/12/2026.')
  api.put('versions', old ? versions(api).map((y) => (y.v === old.v ? { ...x, v: old.v } : y)) : [...versions(api), x])
  api.toast(`Version ${x.v} sent to ${other(x.by)} for checking.`); api.nav(`/platform/tax-tables/draft?v=${encodeURIComponent(old?.v ?? x.v)}`)
}
const decide = (ok: boolean) => (api: Api) => {
  const x = version(api)
  if (!x) return
  api.put('versions', versions(api).map((y) => (y.v === x.v ? { ...y, dec: { ok, text: ok ? undefined : api.vals['Corrections required'], at: stamp() } } : y)))
  api.close(); api.toast(ok ? `Version ${x.v} published. It goes live on ${x.live}.` : `Version ${x.v} returned to ${x.by}.`)
}
const versionSide = (side: Side, x: Version, a: A): Side => {
  const mine = x.by === meNow(a), d = x.dec
  const head: Block = !d ? { k: 'alert', tone: 'info', x: mine ? `Waiting for ${other(x.by)} to check. You cannot publish your own change.` : 'A second WorkMerate person checks every tax table change. You cannot publish your own.' }
    : d.ok ? { k: 'alert', tone: 'success', title: 'Published', x: `Checked by ${other(x.by)} · ${d.at}. Every client uses it from ${x.live}.` } : { k: 'alert', tone: 'error', title: `Returned by ${other(x.by)}`, x: `${d.at}: “${d.text ?? ''}” Nothing is published.` }
  const items = !d && !mine ? [{ l: 'Approve and publish', v: 'primary' }, { l: 'Return', v: 'secondary' }] : d && !d.ok && mine ? [{ l: 'Correct this version', v: 'primary' }] : []
  return { ...side, h1: `Tax tables ${x.v}`, title: `Version ${x.v}`, body: [head, { k: 'details', rows: ([['Version', `${x.v} · goes live ${x.live}`], ['Prepared by', `${x.by} · ${x.at}`], ['What changes', x.what], ['What does not', x.not]] as [string, string][]).filter(([, y]) => y) }, ...(items.length ? [{ k: 'buttons', items } as Block] : [])] }
}
const overlay = (title: string, body: Block[]) => { const s: Side = { title, ov: { kind: 'dialog', title, body }, body: [] }; return { n: title, cap: '', m: { ...s, ov: { ...s.ov!, kind: 'sheet' as const } }, d: s } }

export const platform: PortalDef = {
  id: 'platform', base: '/platform', load: () => import('../data/platform.json'),
  pages: [
    { p: '', fs: ['P1.01'], offline: 'P1.05', top: true },
    { p: '/clients', fs: ['P2.01'], top: true },
    { p: '/clients/mcgeorge', fs: ['P2.03'] },
    { p: '/clients/mcgeorge/data', fs: ['P1.09'], back: '/platform/clients/mcgeorge' },
    { p: '/clients/benue', fs: ['P2.03'], item: () => ({ key: 'benue', sub: BENUE }) },
    { p: '/clients/new', fs: ['P2.05', 'P2.11'] },
    { p: '/clients/zaria', fs: ['P2.05', 'P2.11'] },
    { p: '/clients/company', fs: ['P-CLI'] },
    { p: '/plans', fs: ['P2.13'], top: true },
    { p: '/plans/locked', fs: ['P2.15'] },
    { p: '/tax-tables', fs: ['P3.01'], top: true },
    { p: '/tax-tables/versions', fs: ['P3.03'] },
    { p: '/tax-tables/new', fs: ['P-NEWV'] },
    { p: '/tax-tables/draft', fs: ['P-DRAFT'], back: '/platform/tax-tables/versions' },
    { p: '/tax-tables/version', fs: ['P-VER'], back: '/platform/tax-tables/versions' },
    { p: '/tax-tables/check', fs: ['P3.05', 'P3.09', 'P3.13'] },
    { p: '/tickets', fs: ['P4.01'], top: true },
    { p: '/tickets/20418', fs: ['P-T1'] },
    { p: '/tickets/20411', fs: ['P-T2'] },
    { p: '/support', fs: ['P-SUP', 'P4.07', 'P4.09', 'P4.11', 'P4.13', 'P4.15'], live: true, start: visit, top: true },
    { p: '/support/ask', fs: ['P4.03'], back: '/platform/tickets/20418' },
    { p: '/audit', fs: ['P-AUD'], top: true },
    { p: '/me', fs: ['P1.11'], top: true },
    { p: '/settings', fs: ['P-SET'], back: '/platform/me' },
  ],
  extra: {
    'P-VER': docFrame('Versions'), 'P-CLI': docFrame('Client companies'),
    'P-NEWV': pageFrame('New version', 'Tax tables', [
      { k: 'frow', items: [{ k: 'field', l: 'Version', v: '', req: 1 }, { k: 'field', l: 'Goes live', v: '', req: 1, as: 'date' }] },
      { k: 'area', l: 'What changes', v: '', req: 1 }, { k: 'area', l: 'What does not change', v: '' },
      { k: 'small', x: 'A second WorkMerate person checks it before it goes to any client.' },
      { k: 'buttons', items: [{ l: 'Send for checking', v: 'primary' }, { l: 'Cancel', v: 'secondary' }] },
    ], { h1: 'New version of the tax tables' }),
    'P-DRAFT': pageFrame('Version', 'Versions', []),
    'P-PUB': overlay('Publish this version?', [{ k: 'body2', x: 'Every client uses it from the day it goes live. Their payroll teams see a notice today.' }, { k: 'buttons', items: [{ l: 'Approve and publish', v: 'primary' }, { l: 'Cancel', v: 'secondary' }] }]),
    'P-RET': overlay('Return', [{ k: 'area', l: 'Corrections required', v: '', req: 1 }, { k: 'buttons', items: [{ l: 'Return', v: 'primary' }, { l: 'Cancel', v: 'secondary' }] }]),
    'P-T1': pageFrame(TICKET, 'Support tickets', [{ k: 'details', rows: [['Client', 'McGeorge Consulting Ltd'], ['From', 'Ibrahim Musa (payroll) · 22/12/2026, 08:40'], ['Problem', 'The Kano PAYE Excel file is missing two columns'], ['Status', 'Needs access']] }, { k: 'buttons', items: [{ l: 'Request access', v: 'primary' }] }]),
    'P-T2': pageFrame('WM-SUP-20411', 'Support tickets', [{ k: 'details', rows: [['Client', 'Benue Grains Cooperative'], ['Problem', 'Cannot add a second super admin'], ['Status', 'Answered · waiting for the client to confirm']] }]),
    'P-SUP': pageFrame('Support access', undefined, [{ k: 'alert', tone: 'info', x: 'You are not in any client’s data now. A client grants you access for a set time, and sees every page you open.' }, { k: 'buttons', items: [{ l: 'Request access from McGeorge', v: 'primary' }] }, { k: 'label', x: 'Past visits · McGeorge Consulting Ltd' }, { k: 'list', rows: VISITS }], { sub: 'Read-only visits to a client’s data, always tied to a ticket.' }),
    'P-AUD': pageFrame('Audit log', undefined, [{ k: 'table', cols: [{ l: 'Name', w: 240 }, { l: 'Description', w: 480 }, { l: 'When', w: 398 }], rows: [] }], { sub: 'What the WorkMerate team did, newest first. Clients see visits to their data in their own log.' }),
    'P-SET': pageFrame('Settings', 'Me', [{ k: 'list', rows: [{ icon: 'Key', t: 'Password', s: 'Change your password', chev: 1 }, { icon: 'ShieldCheck', t: 'Two-step sign-in', s: 'A code by text message on every new device', chev: 1 }, { icon: 'DeviceMobile', t: 'Devices', s: 'Where you are signed in', chev: 1 }] }]),
  },
  acts: {
    '*|Client companies': '~/clients', '*|Plans and billing': '~/plans', '*|Support access': '~/support', '*|Audit log': '~/audit', '*|Open tickets': '~/tickets', 'P1.01|Tax tables': '~/tax-tables', '*|Support visits today': '~/support',
    'P1.01|Zaria Agro Processing Ltd': '~/clients/zaria', 'P1.01|Tax tables 2027.1': '~/tax-tables/check',
    'P1.09|Request access': '~/support/ask', 'P1.11|Settings': '~/settings', '*|Sign out': signOutAct, 'P-SET|Password': '/me/security', 'P-SET|Two-step sign-in': '/me/security', 'P-SET|Devices': '/me/security',
    'P2.01|McGeorge Consulting Ltd': '~/clients/mcgeorge', 'P2.01|Zaria Agro Processing Ltd': '~/clients/zaria', 'P2.01|Benue Grains Cooperative': '~/clients/benue', 'P2.01|Set up a client': '~/clients/new',
    'P2.03|Staff records, pay and documents': '~/clients/mcgeorge/data',
    'P2.05|Set up and send the invitation': setUp,
    'P2.11|Back to clients': '~/clients',
    'P2.13|What clients see when a feature is not in their plan': '~/plans/locked', 'P2.15|View plans': '~/plans', 'P2.15|Contact WorkMerate': 'toast:In the client’s portal, this opens a message to WorkMerate support.',
    '*|New version': '~/tax-tables/new', 'P3.01|Versions': '~/tax-tables/versions',
    'P-NEWV|Send for checking': sendVersion, 'P-NEWV|Cancel': '~/tax-tables', 'P-DRAFT|Approve and publish': '#P-PUB', 'P-DRAFT|Return': '#P-RET', 'P-PUB|Approve and publish': decide(true), 'P-RET|Return': decide(false),
    'P-DRAFT|Correct this version': (api) => api.nav(`/platform/tax-tables/new?v=${encodeURIComponent(asked4() ?? '')}`),
    'P3.03|2027.1': '~/tax-tables/check', 'P3.03|2026.4': '~/tax-tables', 'P3.03|2026.1': (api) => api.show('P-VER', docSub(['Version 2026.1', [['What changed', 'Nigeria Tax Act 2025 bands'], ['Live', '01/01/2026 – 30/09/2026'], ['Replaced by', 'Version 2026.4']]])),
    'P3.05|Approve and publish': '#P3.07', 'P3.05|Return': '#P3.11', 'P3.07|Approve and publish': '@P3.09', 'P3.11|Return': '@P3.13',
    '*|Back to tax tables': '~/tax-tables',
    [`P4.01|${TICKET}`]: '~/tickets/20418', 'P4.01|WM-SUP-20411': '~/tickets/20411', [`P1.01|${TICKET}`]: '~/tickets/20418',
    'P-T1|Request access': '~/support/ask', 'P-T1|View support access': '~/support', 'P-SUP|Request access from McGeorge': '~/support/ask',
    'P4.03|Request access': (api) => { api.put('support', { t: Date.now(), how: api.vals['For how long'] ?? '4 hours' } satisfies Asked); api.app.setFlag('md:support', undefined); api.app.setFlag('md:open:support', true); api.nav('/platform/support') },
    '*|Back to the ticket': '~/tickets/20418',
    'P4.09|Open McGeorge (read only)': (api) => api.put('support', { ...asked(api)!, opened: true }),
    'P4.11|Leave now': (api) => { api.app.setFlag('md:support', { ...answer(api)!, ended: true, by: 'tolu' }) },
  },
  opts: {
    'State edition': ['Kaduna State · PAYE to Kaduna State Internal Revenue Service', 'Kano State · PAYE to Kano State Internal Revenue Service', 'Lagos State · PAYE to Lagos State Internal Revenue Service'],
    'What you will see': ['Read only · hidden pay and bank details stay hidden'],
  },
  go: (label, api) => {
    if (api.frame === 'P2.01') {
      const c = clients(api).find((x) => x.name === label)
      if (c) return (a) => a.show('P-CLI', docSub([c.name, [['Plan', `${c.plan} · ${PRICES[c.plan]}`], ['Registration and staff', [c.rc, c.staff && `${c.staff} staff expected`].filter(Boolean).join(' · ')], ['First super admin', `${c.admin} · ${c.email} · invited 22/12/2026`], ['Billing starts', `${c.start} · ${c.state} edition of the tax tables`]]]))
    }
    if (api.frame === 'P3.03' || api.frame === 'P1.01') { const x = versions(api).find((y) => label === y.v || label === `Version ${y.v}` || label === `Tax tables ${y.v}`); if (x) return `~/tax-tables/draft?v=${encodeURIComponent(x.v)}` }
    return undefined
  },
  ovWords: (ov, api) => (ov === 'P3.07' ? { 'All 38 clients': `All ${38 + clients(api).length} clients` } : undefined),
  hide: (row, api) => {
    if (api.frame !== 'P1.01') return false
    if (row.startsWith(TICKET)) return emeka(api) || ['P4.13', 'P4.15'].includes(visit(api))
    if (row === 'Zaria Agro Processing Ltd') return emeka(api) || !!api.get('newPlan')
    return row === 'Tax tables 2027.1' && !!taxAt(api) && (emeka(api) || taxAt(api) === 'ok')
  },
  tweak: (side0, api) => {
    let side = side0
    const f = api.frame, E = emeka(api), v = visit(api), tax = taxAt(api)
    const body = (fn: (b: Block) => Block | Block[] | null) => { side = { ...side, body: mapBlocks(side.body, fn) } }
    const status = (t: string, l: string) => body((b) => b.k === 'table' ? { ...b, rows: b.rows.map((r) => (r[0] === t ? [...r.slice(0, -1), { b: l }] : r)) } : b.k === 'list' ? { ...b, rows: b.rows.map((r) => (r.t.startsWith(t) ? { ...r, badge: ['neutral', l] as [string, string] } : r)) } : b)
    if (f.startsWith('P-')) side = { ...side, body: docTweak(side.body) }
    const TK: Record<string, string> = { 'P4.07': 'Waiting for McGeorge', 'P4.09': 'Access allowed', 'P4.11': 'Access allowed', 'P4.13': 'Access declined', 'P4.15': 'Resolved' }
    if (f === 'P1.01') {
      if (E) side = { ...side, h1: 'Good morning, Emeka' }
      if (api.mobile) side = { ...side, body: [...side.body, { k: 'label', x: 'More' }, { k: 'list', rows: [{ t: 'Plans and billing', s: 'Prices and features in each plan', icon: 'CreditCard', chev: 1 }, { t: 'Support access', s: 'Visits to a client’s data', icon: 'Lifebuoy', chev: 1 }, { t: 'Audit log', s: 'What the WorkMerate team did', icon: 'ClockCounterClockwise', chev: 1 }] }] }
      if (TK[v]) status(TICKET, TK[v])
      if (tax === 'back') body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Tax tables 2027.1' ? { ...r, s: 'Returned by Emeka Nnaji · correct and resubmit', badge: ['error', 'Returned'] as [string, string] } : r) } : b)
      body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'Support visits today' && (v === 'P4.11' || v === 'P4.15') ? { ...x, v: '1' } : x.l === 'Open tickets' && v !== 'P-SUP' ? { ...x, v: v === 'P4.15' ? '5' : x.v, m: v === 'P4.07' ? '1 waiting for the client' : 'None need client access' } : x.l === 'Tax tables' && tax === 'ok' ? { ...x, m: '2027.1 goes live 01/01/2027' } : x) } : b)
    }
    const own = clients(api), vs = versions(api)
    if (f === 'P1.01' && own.length) body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'Client companies' ? { ...x, v: String(38 + own.length), m: `${2 + own.length} setting up` } : x) } : b)
    if (f === 'P1.01' && waitingFor(api).length) {
      const more = waitingFor(api).map((x): RowData => ({ t: `Tax tables ${x.v}`, s: x.dec ? `Returned by ${other(x.by)} · correct and resubmit` : `From ${x.by} · goes live ${x.live}`, icon: 'Percent', chev: 1, badge: x.dec ? ['error', 'Returned'] : ['warning', 'To check'] }))
      let first = true
      body((b) => b.k === 'label' && b.x.startsWith('Requires your attention') ? { ...b, x: b.x.replace(/\d+$/, (n) => String(Number(n) + more.length)) } : b.k === 'list' && first ? (first = false, { ...b, rows: [...b.rows, ...more] }) : b)
    }
    if (f === 'P2.01' && own.length) {
      side = swap(side, { '38 companies · 2 setting up': `${38 + own.length} companies · ${2 + own.length} setting up` })
      const rows = [...own].reverse()
      body((b) => b.k === 'table' ? { ...b, rows: [...rows.map((c): Cell[] => [c.name, `${c.plan} · ${c.state}`, c.staff ? `${c.staff} staff` : '—', `From ${c.start}`, { b: 'Setting up' }]), ...b.rows] } : b.k === 'list' ? { ...b, rows: [...rows.map((c): RowData => ({ t: c.name, s: `${c.plan} · ${c.state}${c.staff ? ` · ${c.staff} staff` : ''} · billing from ${c.start}`, icon: 'Buildings', chev: 1, badge: ['neutral', 'Setting up'] })), ...b.rows] } : b)
    }
    if (f === 'P4.03') side = { ...side, body: mapBlocks(side.body, (b) => b.k === 'area' ? { ...b, v: '', req: 1 } : b) }
    if (f === 'P2.05' && window.location.pathname.endsWith('/clients/new')) side = blankForm(side, ['State edition'])
    if (f === 'P3.01') side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Versions', s: 'Live, replaced and waiting to be checked', icon: 'Percent', chev: 1 }] }] }
    if (f === 'P3.03' && vs.length) { const rows = [...vs].reverse(); body((b) => b.k === 'table' ? { ...b, rows: [...rows.map((x): Cell[] => [x.v, x.what, x.dec?.ok ? `Published · goes live ${x.live}` : `Draft · goes live ${x.live}`, { b: word(x) }]), ...b.rows] } : b.k === 'list' ? { ...b, rows: [...rows.map((x): RowData => ({ t: `Version ${x.v}`, s: `${x.what} · ${x.dec?.ok ? 'Goes live' : 'Draft · goes live'} ${x.live}`, icon: 'Percent', chev: 1, badge: ['neutral', word(x)] })), ...b.rows] } : b) }
    if (f === 'P-NEWV') { const x = version(api); if (x) { side = { ...side, title: `Correct version ${x.v}`, h1: `Correct version ${x.v}` }; body((b) => b.k === 'field' && b.l === 'Version' ? null : b.k === 'field' ? { ...b, v: x.live } : b.k === 'area' ? { ...b, v: b.l === 'What changes' ? x.what : x.not } : b) } }
    if (f === 'P-DRAFT') { const x = version(api); side = x ? versionSide(side, x, api) : { ...side, body: [{ k: 'body2', x: 'This version is not on file.' }] } }
    if (f === 'P1.11' && E) body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Tolu Adewale' ? { ...r, t: 'Emeka Nnaji', s: 'WorkMerate tax tables · checks every change' } : r) } : b)
    if (f === 'P2.03' && !window.location.pathname.endsWith('/benue')) side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Staff records, pay and documents', s: 'Closed to WorkMerate unless McGeorge grants you access', icon: 'Lock', chev: 1 }] }] }
    if (f === 'P2.13') side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'What clients see when a feature is not in their plan', s: 'Tender packs, on the Growth plan', icon: 'Lock', chev: 1 }] }] }
    if (f === 'P3.03' && tax) { status('2027.1', tax === 'ok' ? 'Published' : 'Returned'); if (tax === 'ok') side = swap(side, { 'Draft · goes live 01/01/2027': 'Published 22/12/2026 · goes live 01/01/2027' }) }
    // Nobody publishes their own change: Tolu prepared this one, so only Emeka sees the buttons.
    if (f === 'P3.05' && !E) body((b) => b.k === 'buttons' ? null : b.k === 'alert' ? { ...b, x: 'Waiting for Emeka Nnaji to check. A second WorkMerate person checks every tax table change. You cannot publish your own.' } : b)
    if (f === 'P4.01' && TK[v]) status(TICKET, TK[v])
    if (f === 'P-T1' && v !== 'P-SUP') body((b) => b.k === 'details' ? { ...b, rows: b.rows.map(([k, x]): [string, string] => [k, k === 'Status' ? (v === 'P4.15' ? 'Resolved in release 26.12.3 · Ibrahim Musa has been notified' : v === 'P4.13' ? 'McGeorge declined access · Ibrahim Musa is sending the file by email' : TK[v]) : x]) } : b.k === 'buttons' ? (v === 'P4.15' ? null : v === 'P4.13' ? b : { k: 'buttons', items: [{ l: 'View support access', v: 'primary' }] }) : b)
    if (f === 'P4.07') side = swap(side, { '4 hours': asked(api)?.how ?? '4 hours' })
    if (['P4.09', 'P4.11', 'P4.15'].includes(f)) side = swap(side, { '13:25': supportUntil(asked(api)?.how) })
    if (f === 'P4.13' && answer(api)?.text) body((b) => b.k === 'alert' ? { ...b, x: `Adebayo Okafor · ${answer(api)!.at}: “${answer(api)!.text}” Nothing of McGeorge’s was opened.` } : b)
    if (f === 'P-AUD') {
      const rows = [
        ...vs.flatMap((x) => [...(x.dec ? [[other(x.by), `${x.dec.ok ? 'Checked and published' : 'Returned'} tax tables ${x.v}`, x.dec.at]] : []), [x.by, `Prepared tax tables ${x.v}`, x.at]]).reverse(),
        ...[...own].reverse().map((c) => ['Tolu Adewale', `Set up ${c.name} and sent the first invitation`, '22/12/2026']),
        ...(tax ? [['Emeka Nnaji', tax === 'ok' ? 'Checked and published tax tables 2027.1' : 'Returned tax tables 2027.1 to Tolu Adewale', '22/12/2026, 10:15']] : []),
        ...(v === 'P4.11' || v === 'P4.15' ? [['Tolu Adewale', 'Opened McGeorge’s November PAYE · Kano schedule · read only', '22/12/2026, 09:28 · WM-SUP-20418']] : []),
        ...(v !== 'P-SUP' ? [['Tolu Adewale', 'Requested support access from McGeorge', '22/12/2026, 09:10 · WM-SUP-20418']] : []),
        ['Tolu Adewale', 'Prepared tax tables 2027.1', '21/12/2026, 15:30'], ['Tolu Adewale', 'Read-only visit to McGeorge · 6 pages', '14/10/2026, 10:12 · WM-SUP-19702'], ['Emeka Nnaji', 'Read-only visit to McGeorge · 3 pages', '02/03/2026, 15:40 · WM-SUP-15231'],
      ]
      body((b) => b.k === 'table' ? { ...b, rows } : b.k === 'list' ? { ...b, rows: rows.map(([w, t, d]) => ({ t, s: `${w} · ${d}`, icon: 'ClockCounterClockwise' })) } : b)
    }
    return side
  },
  onPage: (api) => {
    // McGeorge's MD answers about 20 seconds later, unless a super admin is signed in on another device.
    const s = asked(api)
    if (!s || answer(api) || api.here('adebayo') || api.here('olumide')) return
    const no = !!api.app.account?.accessNo
    const t = setTimeout(() => {
      api.app.setFlag('md:support', no ? { status: 'declined', text: 'Ibrahim will send the file by email instead.', at: '22/12/2026, 09:25' } : { status: 'allowed', at: '22/12/2026, 09:25' })
    }, Math.max(0, s.t + 20000 - Date.now()))
    return () => clearTimeout(t)
  },
}
