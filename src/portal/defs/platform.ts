// WorkMerate platform (Figma: Role · WorkMerate platform, P1–P4): Tolu Adewale (support) and Emeka Nnaji (checks tax tables). Tuesday 22/12/2026.
import { MD_VISITS } from '../../data/md'
import { mapBlocks, swap } from '../lib'
import type { Api, Block, PortalDef, RowData } from '../types'
import { docFrame, docSub, docTweak, pageFrame, signOutAct } from './common'

type A = Pick<Api, 'app'>
interface Support { status: 'allowed' | 'declined'; text?: string; at: string; ended?: boolean }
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
const BENUE = { 'McGeorge Consulting Ltd': 'Benue Grains Cooperative', 'RC 1184207 · client since 03/2024': 'Makurdi · Essentials plan', 'Compliance · ₦4,500 per active employee a month': 'Essentials · ₦1,850 per active employee a month', 'Lagos HQ and Kano (12 Bompai Road)': 'Makurdi', 'Adebayo Okafor (MD) and Olumide Bankole (Executive Director)': 'One so far · a second is being added (WM-SUP-20411)', '₦931,500.00': '₦75,850.00', McGeorge: 'Benue Grains', '207': '41' }

export const platform: PortalDef = {
  id: 'platform', base: '/platform', load: () => import('../data/platform.json'),
  pages: [
    { p: '', fs: ['P1.01'], offline: 'P1.05', top: true },
    { p: '/clients', fs: ['P2.01'], top: true },
    { p: '/clients/mcgeorge', fs: ['P2.03'] },
    { p: '/clients/mcgeorge/data', fs: ['P1.09'], back: '/platform/clients/mcgeorge' },
    { p: '/clients/benue', fs: ['P2.03'], item: () => ({ key: 'benue', sub: BENUE }) },
    { p: '/clients/new', fs: ['P2.05', 'P2.11'] },
    { p: '/plans', fs: ['P2.13'], top: true },
    { p: '/plans/locked', fs: ['P2.15'] },
    { p: '/tax-tables', fs: ['P3.01'], top: true },
    { p: '/tax-tables/versions', fs: ['P3.03'] },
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
    'P-VER': docFrame('Versions'),
    'P-T1': pageFrame(TICKET, 'Support tickets', [{ k: 'details', rows: [['Client', 'McGeorge Consulting Ltd'], ['From', 'Ibrahim Musa (payroll) · 22/12/2026, 08:40'], ['Problem', 'The Kano PAYE Excel file is missing two columns'], ['Status', 'Needs access']] }, { k: 'buttons', items: [{ l: 'Ask for access', v: 'primary' }] }]),
    'P-T2': pageFrame('WM-SUP-20411', 'Support tickets', [{ k: 'details', rows: [['Client', 'Benue Grains Cooperative'], ['Problem', 'Can’t add a second super admin'], ['Status', 'Answered · waiting for the client to confirm']] }]),
    'P-SUP': pageFrame('Support access', undefined, [{ k: 'alert', tone: 'info', x: 'You’re not in any client’s data now. A client lets you in for a set time, and sees every page you open.' }, { k: 'buttons', items: [{ l: 'Ask McGeorge for access', v: 'primary' }] }, { k: 'label', x: 'Past visits · McGeorge Consulting Ltd' }, { k: 'list', rows: VISITS }], { sub: 'Read-only visits to a client’s data, always tied to a ticket.' }),
    'P-AUD': pageFrame('Audit log', undefined, [{ k: 'table', cols: [{ l: 'Who', w: 240 }, { l: 'What', w: 480 }, { l: 'When', w: 398 }], rows: [] }], { sub: 'What the WorkMerate team did, newest first. Clients see visits to their data in their own log.' }),
    'P-SET': pageFrame('Settings', 'Me', [{ k: 'list', rows: [{ icon: 'Key', t: 'Password', s: 'Change your password', chev: 1 }, { icon: 'ShieldCheck', t: 'Two-step sign-in', s: 'A code by text message on every new device', chev: 1 }, { icon: 'DeviceMobile', t: 'Devices', s: 'Where you’re signed in', chev: 1 }] }]),
  },
  acts: {
    '*|Client companies': '~/clients', '*|Plans and billing': '~/plans', '*|Support access': '~/support', '*|Audit log': '~/audit', '*|Open tickets': '~/tickets', 'P1.01|Tax tables': '~/tax-tables', '*|Support visits today': '~/support',
    'P1.01|Zaria Agro Processing Ltd': '~/clients/new', 'P1.01|Tax tables 2027.1': '~/tax-tables/check',
    'P1.09|Ask for access': '~/support/ask', 'P1.11|Settings': '~/settings', '*|Sign out': signOutAct, 'P-SET|Password': '/me/security', 'P-SET|Two-step sign-in': '/me/security', 'P-SET|Devices': '/me/security',
    'P2.01|McGeorge Consulting Ltd': '~/clients/mcgeorge', 'P2.01|Zaria Agro Processing Ltd': '~/clients/new', 'P2.01|Benue Grains Cooperative': '~/clients/benue', 'P2.01|Set up a client': (api) => { api.reset('/clients/new'); api.nav('/platform/clients/new') },
    'P2.03|Staff records, pay and documents': '~/clients/mcgeorge/data',
    'P2.05|Set up and send the invitation': (api) => { const p = (api.vals.Plan ?? 'Growth').split(' · ')[0], price: Record<string, string> = { Essentials: '₦1,850 per active employee a month', Growth: '₦2,850 per active employee a month', Compliance: '₦4,500 per active employee a month', Enterprise: 'quoted price' }, admin = api.vals['First super admin'], st = api.vals['State edition']; api.put('newPlan', p); api.show('P2.11', { 'Growth · ₦2,850 per active employee a month': `${p} · ${price[p]}`, ...(admin ? { 'Maryam Sule': admin.split(' · ')[0] } : {}), ...(st ? { 'Kaduna State edition': st.split(' · ')[0] + ' edition' } : {}) }) },
    'P2.11|Back to clients': '~/clients',
    'P2.13|What clients see when a feature isn’t in their plan': '~/plans/locked', 'P2.15|See plans': '~/plans', 'P2.15|Talk to WorkMerate': 'toast:In the client’s portal, this opens a message to WorkMerate support.',
    '*|New version': '~/tax-tables/versions',
    'P3.03|2027.1': '~/tax-tables/check', 'P3.03|2026.4': '~/tax-tables', 'P3.03|2026.1': (api) => api.show('P-VER', docSub(['Version 2026.1', [['What changed', 'Nigeria Tax Act 2025 bands'], ['Live', '01/01/2026 – 30/09/2026'], ['Replaced by', 'Version 2026.4']]])),
    'P3.05|Approve and publish': '#P3.07', 'P3.05|Send back': '#P3.11', 'P3.07|Approve and publish': '@P3.09', 'P3.11|Send back': '@P3.13',
    '*|Back to tax tables': '~/tax-tables',
    [`P4.01|${TICKET}`]: '~/tickets/20418', 'P4.01|WM-SUP-20411': '~/tickets/20411', [`P1.01|${TICKET}`]: '~/tickets/20418',
    'P-T1|Ask for access': '~/support/ask', 'P-T1|See support access': '~/support', 'P-SUP|Ask McGeorge for access': '~/support/ask',
    'P4.03|Ask for access': (api) => { api.put('support', { t: Date.now(), how: api.vals['For how long'] ?? '4 hours' } satisfies Asked); api.app.setFlag('md:support', undefined); api.app.setFlag('md:open:support', true); api.nav('/platform/support') },
    '*|Back to the ticket': '~/tickets/20418',
    'P4.09|Open McGeorge (read only)': (api) => api.put('support', { ...asked(api)!, opened: true }),
    'P4.11|Leave now': (api) => { api.app.setFlag('md:support', { ...answer(api)!, ended: true }) },
  },
  opts: {
    'State edition': ['Kaduna State · PAYE to Kaduna State Internal Revenue Service', 'Kano State · PAYE to Kano State Internal Revenue Service', 'Lagos State · PAYE to Lagos State Internal Revenue Service'],
    'What you’ll see': ['Read only · hidden pay and bank details stay hidden'],
  },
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
      if (api.mobile) side = { ...side, body: [...side.body, { k: 'label', x: 'More' }, { k: 'list', rows: [{ t: 'Plans and billing', s: 'Prices and what’s in each plan', icon: 'CreditCard', chev: 1 }, { t: 'Support access', s: 'Visits to a client’s data', icon: 'Lifebuoy', chev: 1 }, { t: 'Audit log', s: 'What the WorkMerate team did', icon: 'ClockCounterClockwise', chev: 1 }] }] }
      if (TK[v]) status(TICKET, TK[v])
      if (tax === 'back') body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Tax tables 2027.1' ? { ...r, s: 'Sent back by Emeka Nnaji · fix it and send it again', badge: ['error', 'Sent back'] as [string, string] } : r) } : b)
      body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'Support visits today' && (v === 'P4.11' || v === 'P4.15') ? { ...x, v: '1' } : x.l === 'Open tickets' && v !== 'P-SUP' ? { ...x, v: v === 'P4.15' ? '5' : x.v, m: v === 'P4.07' ? '1 waiting for the client' : 'None need client access' } : x.l === 'Tax tables' && tax === 'ok' ? { ...x, m: '2027.1 goes live 01/01/2027' } : x) } : b)
    }
    if (f === 'P1.11' && E) body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Tolu Adewale' ? { ...r, t: 'Emeka Nnaji', s: 'WorkMerate tax tables · checks every change' } : r) } : b)
    if (f === 'P2.03' && !window.location.pathname.endsWith('/benue')) side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Staff records, pay and documents', s: 'Closed to WorkMerate unless McGeorge lets you in', icon: 'Lock', chev: 1 }] }] }
    if (f === 'P2.13') side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'What clients see when a feature isn’t in their plan', s: 'Tender packs, on the Growth plan', icon: 'Lock', chev: 1 }] }] }
    if (f === 'P3.03' && tax) { status('2027.1', tax === 'ok' ? 'Published' : 'Sent back'); if (tax === 'ok') side = swap(side, { 'Draft · goes live 01/01/2027': 'Published 22/12/2026 · goes live 01/01/2027' }) }
    // Nobody publishes their own change: Tolu prepared this one, so only Emeka sees the buttons.
    if (f === 'P3.05' && !E) body((b) => b.k === 'buttons' ? null : b.k === 'alert' ? { ...b, x: 'Waiting for Emeka Nnaji to check. A second WorkMerate person checks every tax table change. You can’t publish your own.' } : b)
    if (f === 'P4.01' && TK[v]) status(TICKET, TK[v])
    if (f === 'P-T1' && v !== 'P-SUP') body((b) => b.k === 'details' ? { ...b, rows: b.rows.map(([k, x]): [string, string] => [k, k === 'Status' ? (v === 'P4.15' ? 'Fixed in release 26.12.3 · Ibrahim Musa has been told' : v === 'P4.13' ? 'McGeorge declined access · Ibrahim Musa is sending the file by email' : TK[v]) : x]) } : b.k === 'buttons' ? (v === 'P4.15' ? null : v === 'P4.13' ? b : { k: 'buttons', items: [{ l: 'See support access', v: 'primary' }] }) : b)
    if (f === 'P4.07') side = swap(side, { '4 hours': asked(api)?.how ?? '4 hours' })
    if (f === 'P4.13' && answer(api)?.text) body((b) => b.k === 'alert' ? { ...b, x: `Adebayo Okafor · ${answer(api)!.at}: “${answer(api)!.text}” Nothing of McGeorge’s was opened.` } : b)
    if (f === 'P-AUD') {
      const rows = [
        ...(tax ? [['Emeka Nnaji', tax === 'ok' ? 'Checked and published tax tables 2027.1' : 'Sent tax tables 2027.1 back to Tolu Adewale', '22/12/2026, 10:15']] : []),
        ...(v === 'P4.11' || v === 'P4.15' ? [['Tolu Adewale', 'Opened McGeorge’s November PAYE · Kano schedule · read only', '22/12/2026, 09:28 · WM-SUP-20418']] : []),
        ...(v !== 'P-SUP' ? [['Tolu Adewale', 'Asked McGeorge for support access', '22/12/2026, 09:10 · WM-SUP-20418']] : []),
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
      api.app.toast({ text: no ? 'McGeorge declined access.' : 'McGeorge let you in.', tone: no ? 'error' : 'success', action: { label: 'View', onClick: () => api.nav('/platform/support') } })
    }, Math.max(0, s.t + 20000 - Date.now()))
    return () => clearTimeout(t)
  },
}
