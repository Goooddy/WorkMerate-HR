// Compliance officer (Figma: Role · Compliance officer, K1–K10): Amaka Obi, story day Wednesday 09/12/2026.
import { TENDER } from '../../data/md'
import { shareVisits, visitRow } from '../../data/shares'
import { PACK_WORD, countText, packDec, packState, packTitle, packUntil, packsOf, readyCount } from '../../data/packs'
import { INJURIES, claimBy, daysLeft, injuriesOf, injuryBadge, injuryOf, injuryTitle, leftText, nextRef, notifyBy, offText, type Injury } from '../../data/injuries'
import { parseDate } from '../../data/dates'
import { blankForm, mapBlocks, norm, setCounts, swap } from '../lib'
import type { Api, Block, Cell, PortalDef, RowData, Side } from '../types'
import { docFrame, docSub, docTweak, mySpaceAct, pageFrame, reportsFrame, signOutAct, type Doc } from './common'

/** Everyone who can be reported as hurt; filled when the portal loads, so the staff list stays out of the first download. */
const WHO: [string, string][] = []
const load = async () => {
  const [json, d] = await Promise.all([import('../data/compliance.json'), import('../../data/directory')])
  if (!WHO.length) WHO.push(...d.directory({}).filter((m) => /^MCG/.test(m.staffId) && !['Left', 'Starting soon'].includes(m.status)).map((m): [string, string] => [`${m.name} · ${m.dept}, ${m.branch}`, `${m.title} · ${m.staffId}`]).sort((a, b) => a[0].localeCompare(b[0])))
  return json
}
type A = Pick<Api, 'app'>
interface Marked { title: string; file: string }
/** `files`: the ones the MD marked as wrong while reading the preview. */
interface Tender { status: 'approved' | 'rejected'; text?: string; at: string; withdrawn?: boolean; by?: string; files?: Marked[] }
interface Sent { t: number; round: number; fixed?: boolean; files?: Marked[]; to?: string; until?: string }
const md = (a: A) => a.app.s.flags['md:tender'] as Tender | undefined
const sent = (a: A) => a.app.s.flags['compliance:tender'] as Sent | undefined
export const tenderAt = (a: A) => { const d = md(a), s = sent(a); return d?.status === 'approved' ? 'K5.07' : s?.fixed ? 'K5.11' : d ? 'K5.09' : s ? 'K5.05' : 'K5.01' }
const at = (a: A, p: string) => (a.app.s.flags['compliance:at:/compliance' + p] as { f: string } | undefined)?.f
/** The Kano receipt, once checked. */
export const kano = (a: A) => (at(a, '/remittances/kano') === 'K2.09' ? 'ok' : at(a, '/remittances/kano') === 'K2.13' ? 'no' : undefined)
interface Cert { number: string; issued: string; until: string }
const certs = (a: A) => (a.app.s.flags['compliance:certs'] as Record<string, Cert> | undefined) ?? {}
const renewing = (a: A) => (a.app.s.flags['compliance:renew'] as string[] | undefined) ?? []
const listSent = (a: A) => at(a, '/insurance') === 'K8.03'
const PEN = 'Pension compliance certificate', TAX = 'Tax clearance certificate 2026', NHF = 'National Housing Fund (NHF)'
export const complianceTodo = (a: A) => [tenderAt(a) === 'K5.01' || tenderAt(a) === 'K5.09' || tenderAt(a) === 'K5.11', !kano(a), renewing(a).length < 2, !listSent(a)].filter(Boolean).length

/* Months before November are fully paid and confirmed. */
type Amounts = [lagos: string, kano: string, pension: string, nhf: string, nsitf: string]
const MONTHS: Record<string, { ref: string; mm: string; due: [string, string, string, string]; paid: string[]; a: Amounts }> = {
  'October 2026': { ref: 'MCG/FIN/2026/377', mm: '1026', due: ['10/11/2026', '30/10/2026', '25/11/2026', '30/11/2026'], paid: ['04/11/2026 · LIRS-PAYE-5519870214', '05/11/2026 · KIRS/PAYE/1026/86944', '29/10/2026 · PCRS-MCG-102026-0389', '20/11/2026 · FMBN/1026/40817', '02/11/2026 · NSITF/ECS/1026/29871'], a: ['₦3,831,900.00', '₦2,104,600.00', '₦9,050,467.50', '₦627,300.00', '₦670,405.00'] },
  'September 2026': { ref: 'MCG/FIN/2026/341', mm: '0926', due: ['10/10/2026', '02/10/2026', '25/10/2026', '31/10/2026'], paid: ['06/10/2026 · LIRS-PAYE-5519544108', '06/10/2026 · KIRS/PAYE/0926/85102', '30/09/2026 · PCRS-MCG-092026-0356', '21/10/2026 · FMBN/0926/39655', '02/10/2026 · NSITF/ECS/0926/29140'], a: ['₦3,799,850.00', '₦2,086,900.00', '₦8,974,800.00', '₦622,050.00', '₦664,800.00'] },
}
const PAID: Record<string, Doc> = {
  'PAYE (income tax) · Lagos': ['PAYE · Lagos · November 2026', [['Paid to', 'Lagos State Internal Revenue Service (LIRS)'], ['Amount', '₦3,912,400.00'], ['Paid', '05/12/2026 by Ibrahim Musa (payroll) · due 10/12/2026'], ['Receipt', 'LIRS-PAYE-5520194377 · confirmed']], 'pdf'],
  'Pension · 6 PFAs': ['Pension · November 2026', [['Paid to', '6 pension fund administrators (PFAs), through PenCom’s PCRS'], ['Amount', '₦9,240,300.00'], ['Paid', '02/12/2026 by Ibrahim Musa (payroll) · due 04/12/2026'], ['Receipt', 'PCRS-MCG-112026-0417 · confirmed']], 'pdf'],
  'NSITF (employee compensation)': ['NSITF · November 2026', [['Paid to', 'Nigeria Social Insurance Trust Fund (NSITF)'], ['Amount', '₦684,500.00'], ['Paid', '01/12/2026 by Ibrahim Musa (payroll) · due 31/12/2026'], ['Receipt', 'NSITF/ECS/1126/30544 · confirmed']], 'pdf'],
}
const LAGOS_TO = 'procurement@health.lagosstate.gov.ng'
const FROM: Record<string, Doc> = {
  'Certificate of incorporation': ['Certificate of incorporation', [['From', 'Corporate Affairs Commission (CAC) · RC 1184207'], ['Folder', 'Company'], ['Valid until', 'No expiry'], ['File', 'CAC_certificate.pdf · PDF']], 'pdf'],
  'Tax clearance 2026, 2025 and 2024': ['Tax clearance 2026, 2025 and 2024', [['From', 'Lagos State Internal Revenue Service (LIRS)'], ['Folder', 'Tax'], ['Valid until', 'The 2026 certificate is valid until 31/12/2026'], ['Files', '3 files · PDF']], 'pdf'],
  'BPP registration (IRR)': ['BPP registration (IRR)', [['From', 'Bureau of Public Procurement (BPP)'], ['Folder', 'Tenders'], ['Valid until', '01/02/2027'], ['File', 'BPP_IRR_2026.pdf · PDF']], 'pdf'],
  'Audited accounts 2023–2025': ['Audited accounts 2023–2025', [['From', 'Chidi Nwosu (finance)'], ['Folder', 'Finance'], ['Files', '3 files · PDF']], 'pdf'],
  'Accident notice': ['Accident notice', [['For', 'Emeka Obi · case MCG/CMP/2026/011'], ['Form', 'ECS.CCF01'], ['Submitted', '04/12/2026 · receipt attached']], 'pdf'],
  'Doctor’s note': ['Doctor’s note', [['For', 'Emeka Obi · case MCG/CMP/2026/011'], ['From', 'Aminu Kano Teaching Hospital'], ['Days off', '03/12 – 09/12/2026'], ['File', 'Doctors_note_Emeka_Obi.pdf']], 'pdf'],
  'Medical report': ['Medical report', [['For', 'Emeka Obi · case MCG/CMP/2026/011'], ['Where it is', 'Requested from the hospital 07/12/2026 · not received yet'], ['Needed by', '23/12/2026, when the claim is due']]],
  'Emeka’s statement': ['Emeka’s statement', [['For', 'Emeka Obi · case MCG/CMP/2026/011'], ['Where it is', 'Form sent to him in the app · not returned yet'], ['Needed by', '23/12/2026, when the claim is due']]],
  'Group life · GL/2026/00418': ['Group life · GL/2026/00418', [['Insurer', 'Leadway Assurance'], ['Cover', '3 times each person’s annual pay'], ['Covers', '204 of 207 staff'], ['Ends', '31/01/2027']], 'pdf'],
  'Health (HMO)': ['Health (HMO)', [['Provider', 'Hygeia HMO'], ['Cover', 'Silver and Gold plans'], ['Covers', '207 of 207 staff'], ['Ends', '30/06/2027']], 'pdf'],
  'Employer’s liability · EL/2026/1172': ['Employer’s liability · EL/2026/1172', [['Insurer', 'AIICO Insurance'], ['Covers', 'All premises · Lagos HQ and Kano'], ['Ends', '31/12/2026 · renew it from Add a policy']], 'pdf'],
  'Lagos State Ministry of Health · staffing support': ['Lagos State Ministry of Health', [['Pack', 'Staffing support'], ['Sent to', LAGOS_TO], ['Approved', '14/10/2026 by Adebayo Okafor (MD)'], ['Link', 'Expired 31/10/2026']]],
}
const RETURNS: Record<string, Doc> = {
  'ITF · 2026': ['ITF · 2026', [['Description', 'Industrial Training Fund (ITF) · 1% of payroll'], ['Amount', '₦7,890,000.00'], ['Paid', '28/03/2026']], 'pdf'],
}
const certDoc = (a: A, t: string): Doc => {
  const base: Record<string, [string, string, string, string]> = { 'NSITF compliance certificate': ['Nigeria Social Insurance Trust Fund (NSITF)', 'NSITF/ECS/KN/26/0912', '08/12/2026', '07/12/2027'], 'ITF compliance certificate': ['Industrial Training Fund (ITF)', 'ITF/CC/LAG/2026/7714', '15/04/2026', '31/03/2027'], [PEN]: ['National Pension Commission (PenCom)', 'PENCOM/CC/2026/18842', '12/01/2026', '31/12/2026'], [TAX]: ['Lagos State Internal Revenue Service (LIRS)', 'LIRS/TCC/2026/330915', '20/01/2026', '31/12/2026'] }
  const c = certs(a)[t], b = base[t]
  return [t, [['Number', c?.number ?? b?.[1] ?? '—'], ['From', b?.[0] ?? 'Uploaded by Amaka Obi'], ['Issued', c?.issued ?? b?.[2] ?? '—'], ['Valid until', c?.until ?? b?.[3] ?? '—']], 'pdf']
}
const DOCS: Record<string, { p: string; f: string; docs: Record<string, Doc> }> = {
  'K2.01': { p: '/remittances', f: 'K-PAID', docs: PAID }, 'K2.25': { p: '', f: 'K-RET', docs: RETURNS },
  'K4.01': { p: '', f: 'K-VAULT', docs: FROM }, 'K7.09': { p: '', f: 'K-INJ', docs: FROM }, 'K8.01': { p: '', f: 'K-POL', docs: FROM }, 'K8.03': { p: '', f: 'K-POL', docs: FROM }, 'K6.07': { p: '', f: 'K-LINK', docs: FROM }, 'K6.09': { p: '', f: 'K-LINK', docs: FROM },
}
const monthRows = (m: string): Cell[][] => {
  const x = MONTHS[m], [lag, kan, pen, nhf, nsi] = x.a
  return [
    [['PAYE (income tax) · Lagos', 'Lagos State Internal Revenue Service'], lag, x.due[0], 'Paid ' + x.paid[0], { b: 'Confirmed' }], [['PAYE · Kano', 'Kano State Internal Revenue Service'], kan, x.due[0], 'Paid ' + x.paid[1], { b: 'Confirmed' }],
    [['Pension · 6 PFAs', 'Through PenCom’s PCRS'], pen, x.due[1], 'Paid ' + x.paid[2], { b: 'Confirmed' }], [[NHF, 'Federal Mortgage Bank'], nhf, x.due[2], 'Paid ' + x.paid[3], { b: 'Confirmed' }],
    [['NSITF (employee compensation)', 'Nigeria Social Insurance Trust Fund'], nsi, x.due[3], 'Paid ' + x.paid[4], { b: 'Confirmed' }],
  ]
}
const memo = (title: string, from: string, text: string[], btn: string) => pageFrame('Internal Memo', 'Memos', [{ k: 'card', body: text.map((x): Block => ({ k: 'body', x })) }, { k: 'buttons', items: [{ l: btn, v: 'primary' }] }], { h1: title, sub: from })

const bad = (api: Api, text: string) => api.app.toast({ text, tone: 'error' })
const num = (d: string) => Number(d.split('/').reverse().join(''))
const saveCert = (api: Api) => {
  const v = (k: string) => (api.vals[k] ?? '').trim()
  const c0 = v('Certificate'), c = c0 === 'Tax clearance certificate' ? TAX : c0 === 'Other' ? v('Certificate name') : c0
  const until = v('Valid until')
  if (num(until) <= num(v('Issued'))) return bad(api, 'Valid until must be after the date it was issued.')
  api.put('certs', { ...certs(api), [c]: { number: v('Number'), issued: v('Issued'), until } })
  api.put('renew', renewing(api).filter((x) => x !== c))
  api.toast(`${c.replace(' compliance', '')} saved. Valid until ${until}.`); api.nav('/compliance/certificates')
}
const caseId = () => new URLSearchParams(window.location.search).get('id')
const saveInjury = (api: Api) => {
  const v = (k: string) => (api.vals[k] ?? '').trim()
  const date = v('Date it happened'), from = v('First day off work'), to = v('Last day off work')
  if (num(date) > 20261209) return bad(api, 'The date it happened cannot be after today, 09/12/2026.')
  if ((from && num(from) < num(date)) || (to && !from) || (from && to && num(to) < num(from))) return bad(api, 'Check the days off work: they start on or after the injury, and end after they start.')
  const [name, unit] = v('Who was hurt').split(' · '), F = api.app.s.flags
  const x: Injury = { id: Date.now().toString(36), ref: nextRef(F), name, unit, branch: v('Branch'), place: v('Where in the branch'), witness: v('Witness'), date, time: v('Time it happened'), what: v('Description of the incident'), care: v('Treatment'), hospital: v('Hospital or clinic'), from, to, note: v('Doctor’s note'), photo: v('Photo of the place') }
  api.app.setFlag(INJURIES, [...injuriesOf(F), x])
  api.nav(`/compliance/injuries/case?id=${x.id}`)
}
const notified = (api: Api) => { api.app.setFlag(INJURIES, injuriesOf(api.app.s.flags).map((x) => (x.id === caseId() ? { ...x, notified: '09/12/2026' } : x))); api.toast('The accident notice is marked as submitted.') }
/** The page of a case Amaka reported herself. */
const caseSide = (side: Side, x: Injury, phone: boolean): Side => {
  const d = (s: string) => s.slice(0, 5), t = injuryTitle(x), sub = [x.place ? `${x.branch} · ${x.place}` : x.branch, offText(x), `case ${x.ref}`].filter(Boolean).join(' · ')
  const file = { l: 'Download file', v: 'secondary' }, send = { l: 'Mark the notice as submitted', v: 'primary' }
  const row = (n: string, s: string, l: string, chev?: 1): RowData => ({ icon: 'FileText', t: n, s, badge: [l === 'Done' ? 'success' : 'warning', l], chev })
  return {
    ...side, h1: t, sub, acts: phone ? undefined : [file],
    body: [
      ...(phone ? [{ k: 'h3', x: t } as Block, { k: 'body2', x: sub } as Block] : []),
      { k: 'steps', items: [
        { t: 'Reported', s: 'Amaka Obi · 09/12', st: 'done', n: '' },
        x.notified ? { t: 'NSITF notified', s: `Notice submitted · ${d(x.notified)}`, st: 'done', n: '' } : { t: 'Notify NSITF', s: `By ${d(notifyBy(x))} · ${leftText(notifyBy(x))}`, st: 'now', n: '2' },
        { t: 'Claim sent', s: `Due ${d(claimBy(x))}`, st: x.notified ? 'now' : 'todo', n: '3' }, { t: 'NSITF decides', s: 'Usually within 30 days', st: 'todo', n: '4' }] },
      { k: 'label', x: 'For the claim (ECS.CCF02)' },
      { k: 'list', rows: [
        row('Accident notice', x.notified ? `Submitted ${d(x.notified)}` : 'ECS.CCF01 · ready', x.notified ? 'Done' : 'To submit', 1),
        row('Doctor’s note', x.note || 'Not received yet', x.note ? 'Done' : 'Waiting'), row('Medical report', x.hospital ? `To be requested from ${x.hospital}` : 'Not requested yet', 'Waiting'), row(`Statement from ${x.name}`, 'Form sent in the app', 'Waiting')] },
      { k: 'label', x: 'The report' },
      { k: 'details', rows: ([['Name', `${x.name} · ${x.unit}`], ['When', `${x.date}, ${x.time}`], ['Description', x.what], ['Witness', x.witness], ['Treatment', [x.care, x.hospital].filter(Boolean).join(' · ')], ['Days off work', x.from ? `${x.from}${x.to ? ` – ${x.to}` : ''}` : ''], ['Photo of the place', x.photo]] as [string, string][]).filter(([, y]) => y) },
      ...(x.notified ? (phone ? [{ k: 'buttons', items: [file] } as Block] : []) : [{ k: 'buttons', items: phone ? [send, file] : [send] } as Block]),
    ],
  }
}
const sendPack = (api: Api) => {
  const s = sent(api)
  api.put('tender', { t: Date.now(), round: (s?.round ?? 0) + 1, to: api.vals['Send to'] ?? s?.to, until: api.vals['Link works'] ?? s?.until } satisfies Sent)
  api.app.setFlag('md:tender', undefined); api.app.setFlag('md:open:tender', true)
  api.nav('/compliance/tender-packs/fct')
}
const changeMarked = (api: Api) => {
  const fs = md(api)?.files ?? []
  api.put('tender', { ...(sent(api) ?? { t: 0, round: 1 }), fixed: true, files: fs })
  api.toast(`${fs.length === 1 ? `${fs[0].title} changed` : `${fs.length} files changed`}. Resubmit it to the MD.`)
}
const go2 = (p: string) => '~' + p

export const compliance: PortalDef = {
  id: 'compliance', base: '/compliance', load,
  pages: [
    { p: '', fs: ['K1.01'], offline: 'K1.05', top: true },
    { p: '/pay-runs', fs: ['K1.09'], back: '/compliance' },
    { p: '/remittances', fs: ['K2.01'], top: true },
    { p: '/remittances/paid', fs: ['K-PAID'] },
    { p: '/remittances/kano', fs: ['K2.05', 'K2.09', 'K2.13'] },
    { p: '/remittances/nhf', fs: ['K2.15', 'K2.17'] },
    { p: '/remittances/reminders', fs: ['K2.19', 'K2.23'] },
    { p: '/remittances/annual', fs: ['K2.25'] },
    { p: '/remittances/annual/return', fs: ['K-RET'] },
    { p: '/certificates', fs: ['K3.01'], top: true },
    { p: '/certificates/upload', fs: ['K3.03'] },
    { p: '/certificates/renew', fs: ['K3.11'] },
    { p: '/certificates/renew-tax', fs: ['K3.11'] },
    { p: '/certificates/view', fs: ['K-CERT'] },
    { p: '/vault', fs: ['K4.01'], top: true },
    { p: '/vault/upload', fs: ['K4.03', 'K4.07'] },
    { p: '/vault/document', fs: ['K-VAULT'] },
    { p: '/tender-packs', fs: ['K6.09'], top: true },
    { p: '/tender-packs/fct', fs: ['K5.01', 'K5.05', 'K5.07', 'K5.09', 'K5.11'], live: true, start: tenderAt },
    { p: '/shared-links', fs: ['K6.07'], top: true },
    { p: '/shared-links/fct', fs: ['K6.01', 'K6.05'], live: true, start: (a) => (md(a)?.withdrawn ? 'K6.05' : 'K6.01') },
    { p: '/shared-links/pack', fs: ['K-LINK'] },
    { p: '/injuries', fs: ['K7.01'], top: true },
    { p: '/injuries/report', fs: ['K7.03'] },
    { p: '/injuries/case', fs: ['K-CASE'] },
    { p: '/injuries/emeka', fs: ['K7.09'] },
    { p: '/injuries/emeka/file', fs: ['K-INJ'] },
    { p: '/insurance', fs: ['K8.01', 'K8.03'], top: true },
    { p: '/insurance/add', fs: ['K8.05'] },
    { p: '/insurance/policy', fs: ['K-POL'] },
    { p: '/passport', fs: ['K9.01'], top: true },
    { p: '/passport/november', fs: ['K9.03'] },
    { p: '/passport/earlier', fs: ['K-PAST'] },
    { p: '/memos', fs: ['K10.01'], top: true },
    { p: '/memos/nhf', fs: ['K-MEMO1'] },
    { p: '/memos/starters', fs: ['K-MEMO2'] },
    { p: '/reports', fs: ['K-REP'], top: true },
    { p: '/me', fs: ['K1.11'], top: true },
    { p: '/settings', fs: ['K-SET'], back: '/compliance/me' },
  ],
  extra: {
    'K-PAID': docFrame('Remittances'), 'K-RET': docFrame('Annual returns'), 'K-CERT': docFrame('Certificates'), 'K-VAULT': docFrame('Document vault'), 'K-LINK': docFrame('Shared links'), 'K-INJ': docFrame('Injury case'), 'K-POL': docFrame('Insurance'),
    'K-CASE': pageFrame('Injury case', 'Work injuries', []),
    'K-PAST': pageFrame('October 2026', 'Contribution passport', [{ k: 'list', rows: [] }], { h1: 'Contribution passport · October 2026' }),
    'K-MEMO1': memo('NHF for November is due on 25/12', 'From Ibrahim Musa, payroll officer · 08/12/2026', ['The National Housing Fund (NHF) payment for November is ₦640,500.00. It is due on 25/12/2026, which is Christmas Day, so it should be paid by 24/12.', 'It is with Chidi Nwosu (finance) to approve the payment.'], 'View the NHF payment'),
    'K-MEMO2': memo('New starters on 04/01/2027: add to group life', 'From Funke Adeyemi, HR manager · 07/12/2026', ['Ifeoma Chukwu (accountant, Lagos HQ) and Khadija Umar (sales officer, Kano) start on 04/01/2027.', 'Please send their names to Leadway Assurance with Hauwa Sani’s, so that they are covered from their first day.'], 'View insurance cover'),
    'K-REP': reportsFrame('Reports download as spreadsheets. Each download is in the audit log.', [{ t: 'Remittance register', s: 'Every statutory payment, by month · due, paid and confirmed' }, { t: 'Certificates and expiry dates', s: '4 certificates · 2 expire on 31/12/2026' }, { t: 'Shared links and downloads', s: 'Who opened what, and when' }, { t: 'Work injuries 2026', s: '1 open case · dates notified and claimed' }, { t: 'Insurance cover', s: 'Policies, end dates and staff not covered yet' }]),
    'K-SET': pageFrame('Settings', 'Me', [{ k: 'label', x: 'Notify me about' }, { k: 'list', rows: [{ t: 'Remittances that are due', s: 'In the app and by email', chev: 1 }, { t: 'Certificates that expire', s: '60, 30 and 7 days before', chev: 1 }, { t: 'Opened shared links', s: 'In the app', chev: 1 }] }, { k: 'list', rows: [{ icon: 'Key', t: 'Password', s: 'Change your password', chev: 1 }, { icon: 'DeviceMobile', t: 'Devices', s: 'Where you are signed in', chev: 1 }] }]),
  },
  acts: {
    '*|November remittances': '~/remittances', '*|Certificates': '~/certificates', '*|Tender packs': '~/tender-packs', '*|Work injuries': '~/injuries', '*|Insurance': '~/insurance', '*|Contribution passport': '~/passport', '*|Shared links': '~/shared-links', '*|Reports': '~/reports', '*|Memos': '~/memos', '*|Documents': '~/vault',
    'K1.01|Build the FCT Water Board tender pack': '~/tender-packs/fct', 'K1.01|Check the Kano PAYE receipt': '~/remittances/kano', 'K1.01|Pension and tax clearance certificates': '~/certificates', 'K1.01|3 staff not on group life': '~/insurance',
    'K1.09|Back to Home': '~',
    'K2.01|PAYE · Kano': '~/remittances/kano', ['K2.01|' + NHF]: '~/remittances/nhf', 'K2.01|Annual returns': '~/remittances/annual', 'K2.01|Reminders and escalation': '~/remittances/reminders',
    'K2.05|Does not match': '#K2.11', 'K2.07|Mark as confirmed': '@K2.09', 'K2.11|Does not match': '@K2.13',
    'K2.15|Remind Chidi now': '@K2.17', 'K2.19|Save': '@K2.23', 'K2.23|Save': '@K2.23',
    'K2.25|NSITF certificate': (api) => api.show('K-CERT', docSub(certDoc(api, 'NSITF compliance certificate'))),
    'K2.25|Form H1 · Lagos State (2026)': 'toast:Ibrahim Musa is preparing it. You will see the receipt here once it is filed.', 'K2.25|Form H1 · Kano State (2026)': 'toast:Ibrahim Musa is preparing it. You will see the receipt here once it is filed.',
    '*|Add a certificate': '~/certificates/upload', 'K3.03|Save certificate': saveCert,
    'K3.11|Mark as renewing': (api) => { const t = window.location.pathname.endsWith('tax') ? TAX : PEN; api.put('renew', [...new Set([...renewing(api), t])]); api.toast('Marked as renewing. We will remind you on 28/12 if it has not arrived.'); api.nav('/compliance/certificates') },
    'K4.01|Upload': '~/vault/upload', '*|Build a tender pack': '~/tender-packs/new',
    'K4.03|File too large': '@K4.07', 'K4.07|File too large': '@K4.07', 'K4.07|Choose another file': (api) => api.reset('/vault/upload'), 'K4.07|Upload': (api) => api.reset('/vault/upload'),
    'K4.03|Upload': (api) => { const v = (k: string) => (api.vals[k] ?? '').trim(); const n = v('Document name'); api.put('docs', [...(api.get<Cell[][]>('docs') ?? []), [n, 'Uploaded by Amaka Obi', v('Folder'), v('Valid until') || 'No expiry']]); api.toast(`${n} is in the vault.`); api.nav('/compliance/vault') },
    'K5.01|Save draft': (api) => { api.put('draft:K5.01', { ...api.vals }); api.toast('Draft saved.'); api.nav('/compliance/tender-packs') }, 'K5.11|Save draft': (api) => { api.put('draft:K5.11', { ...api.vals }); api.toast('Draft saved.'); api.nav('/compliance/tender-packs') },
    'K5.01|Send to the MD for approval': sendPack, 'K5.11|Resubmit to the MD': sendPack, 'K5.11|Send to the MD for approval': sendPack,
    'K5.09|Change the accounts file': (api) => { api.put('tender', { ...(sent(api) ?? { t: 0, round: 1 }), fixed: true }); api.toast('Audited 2025 accounts added. Resubmit it to the MD.') },
    'K5.09|Change this file': changeMarked, 'K5.09|Change these files': changeMarked,
    'K5.07|View who opens it': '~/shared-links/fct',
    '*|FCT Water Board': (api) => api.nav('/compliance' + (api.frame === 'K6.07' ? '/shared-links/fct' : '/tender-packs/fct')),
    'K6.01|Withdraw link': '#K6.03', 'K6.03|Withdraw link': (api) => { api.app.setFlag('md:tender', { ...(md(api) ?? { status: 'approved', at: TENDER.at }), withdrawn: true, by: 'amaka' }); api.close() },
    '*|Report a work injury': '~/injuries/report', 'K7.01|Emeka Obi': '~/injuries/emeka', 'K7.03|Save and prepare the notice': saveInjury, 'K-CASE|Mark the notice as submitted': notified, 'K-CASE|Download file': (api) => api.review('injury', caseId() ?? undefined), 'K-CASE|Accident notice': (api) => api.review('injury', caseId() ?? undefined),
    'K7.09|Download file': 'review:injury',
    'K8.01|Send list to Leadway': '@K8.03', '*|Add a policy': '~/insurance/add',
    'K8.05|Save policy': (api) => { const v = (k: string) => (api.vals[k] ?? '').trim(); if (num(v('Ends')) <= num(v('Starts'))) { bad(api, 'The policy must end after it starts.'); return } api.put('policies', [...(api.get<Cell[][]>('policies') ?? []), [`${v('Type')} · ${v('Policy number')}`, v('Insurer'), v('Covers') || '—', v('Ends'), { b: num(v('Starts')) > 20261209 ? `Starts ${v('Starts')}` : 'Active' }]]); api.toast(`${v('Type')} saved. We will remind you 60, 30 and 7 days before it ends on ${v('Ends')}.`); api.nav('/compliance/insurance') },
    'K9.01|November 2026': '~/passport/november', 'K9.01|October 2026': (api) => api.show('K-PAST', { 'October 2026': 'October 2026' }), 'K9.01|September 2026': (api) => api.show('K-PAST', { 'October 2026': 'September 2026' }),
    'K10.01|NHF for November is due on 25/12': (api) => { api.put('memoRead', true); api.nav('/compliance/memos/nhf') }, 'K10.01|New starters on 04/01/2027: add to group life': '~/memos/starters',
    'K-MEMO1|View the NHF payment': '~/remittances/nhf', 'K-MEMO2|View insurance cover': '~/insurance',
    'K1.11|Switch to My Space': mySpaceAct, 'K1.11|Settings': '~/settings', '*|Sign out': signOutAct,
    'K-SET|Password': '/me/security', 'K-SET|Devices': '/me/security', 'K-SET|Remittances that are due': '~/remittances/reminders', 'K-SET|Certificates that expire': '/me/notifications', 'K-SET|Opened shared links': '/me/notifications',
    '*|Download': (api) => api.record('The download is in the audit log.'),
  },
  opts: {
    'K7.03|Who was hurt': WHO,
    Branch: ['Kano', 'Lagos HQ'], 'First reminder': ['7 days before', '5 days before', '3 days before'], 'Second reminder': ['3 days before', '2 days before', '1 day before'], 'Who is reminded': ['Ibrahim Musa, Chidi Nwosu and me', 'Ibrahim Musa and Chidi Nwosu', 'Only me'],
    Downloads: ['Allowed · every open and download is recorded', 'View only · no downloads'],
  },
  noFilter: ['Month'],
  go: (label, api) => {
    const f = api.frame
    if (['K1.01', 'K6.07', 'K6.09'].includes(f)) {
      // A pack Amaka built opens as itself.
      const p = packsOf(api.app.s.flags).find((x) => packTitle(api.app.s.flags, x) === label)
      if (p) return go2(`/${f === 'K6.07' ? 'shared-links' : 'tender-packs'}/${p.id}`)
    }
    if (f === 'K-REP' && ['Remittance register', 'Certificates and expiry dates', 'Shared links and downloads', 'Work injuries 2026', 'Insurance cover'].includes(label)) return `download:compliance-report:${label}`
    if (f === 'K2.01' && MONTHS[api.vals.Month]) {
      const r = monthRows(api.vals.Month).find((x) => (x[0] as string[])[0] === label)
      if (r) return (a) => a.show('K-PAID', docSub([`${label.replace(' (income tax)', '').replace(NHF, 'NHF')} · ${api.vals.Month}`, [['Paid to', (r[0] as string[])[1]], ['Amount', String(r[1])], ['Paid', `${String(r[3]).split(' · ')[0].slice(5)} by Ibrahim Musa (payroll) · due ${String(r[2])}`], ['Receipt', `${String(r[3]).split(' · ')[1]} · confirmed`]], 'pdf']))
    }
    if (f === 'K3.01') {
      if (label === PEN && !certs(api)[PEN] && !renewing(api).includes(PEN)) return go2('/certificates/renew')
      if (label === TAX && !certs(api)[TAX] && !renewing(api).includes(TAX)) return go2('/certificates/renew-tax')
      if (/certificate/.test(label) && label !== 'Add a certificate') return (a) => a.show('K-CERT', docSub(certDoc(a, label)))
    }
    if (f === 'K4.01' && /compliance certificate$/.test(label)) return (a) => a.show('K-VAULT', docSub(certDoc(a, label)))
    const own = f === 'K4.01' ? (api.get<Cell[][]>('docs') ?? []).find((r) => r[0] === label) : f.startsWith('K8.0') ? (api.get<Cell[][]>('policies') ?? []).find((r) => r[0] === label) : undefined
    if (own) return (a) => a.show(f === 'K4.01' ? 'K-VAULT' : 'K-POL', docSub(f === 'K4.01' ? [label, [['From', 'Uploaded by Amaka Obi · 09/12/2026'], ['Folder', String(own[2])], ['Valid until', String(own[3])]], 'pdf'] : [label, [['Insurer', String(own[1])], ['Covers', String(own[2])], ['Ends', String(own[3])]], 'pdf']))
    if (f === 'K7.01') { const x = injuriesOf(api.app.s.flags).find((y) => injuryTitle(y) === label); if (x) return go2(`/injuries/case?id=${x.id}`) }
    const d = DOCS[f], hit = d?.docs[label]
    return hit ? (a) => a.show(d.f, docSub(hit)) : undefined
  },
  hide: (row, api) => {
    if (api.frame !== 'K1.01') return false
    if (row === 'Build the FCT Water Board tender pack') return !['K5.01', 'K5.09', 'K5.11'].includes(tenderAt(api))
    if (row === 'Check the Kano PAYE receipt') return !!kano(api)
    if (row === 'Pension and tax clearance certificates') return renewing(api).length > 1
    if (row === '3 staff not on group life') return listSent(api)
    return false
  },
  tweak: (side0, api) => {
    let side = side0
    const f = api.frame, T = tenderAt(api), k = kano(api)
    const body = (fn: (b: Block) => Block | Block[] | null) => { side = { ...side, body: mapBlocks(side.body, fn) } }
    const rows = (fn: (r: RowData) => RowData, tr: (r: Cell[]) => Cell[]) => body((b) => b.k === 'list' ? { ...b, rows: b.rows.map(fn) } : b.k === 'table' ? { ...b, rows: b.rows.map(tr) } : b)
    const badge = (t: string, l: string, s?: string) => rows((r) => r.t === t ? { ...r, badge: ['neutral', l], s: s ?? r.s } : r, (r) => (Array.isArray(r[0]) ? r[0][0] : r[0]) === t ? [...r.slice(0, -1), { b: l }] : r)
    const add = (more: Cell[][], icon: string) => { if (more.length) body((b) => b.k === 'table' ? { ...b, rows: [...b.rows, ...more] } : b.k === 'list' ? { ...b, rows: [...b.rows, ...more.map((r) => ({ t: String(r[0]), s: r.slice(1).filter((x) => typeof x === 'string').join(' · '), icon, chev: 1 as const, badge: ['neutral', (r.find((x) => typeof x === 'object') as { b: string } | undefined)?.b ?? ''] as [string, string] })).map((r) => (r.badge[1] ? r : { ...r, badge: undefined }))] } : b) }
    if (f.startsWith('K-')) side = { ...side, body: docTweak(side.body) }
    if (f === 'K1.01') {
      body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'November remittances' && k ? { ...x, v: k === 'ok' ? '4 of 5 paid' : x.v, m: k === 'ok' ? 'NHF due 25/12' : 'PAYE Kano back with payroll' } : x.l === 'Tender packs' && T !== 'K5.01' ? { ...x, v: T === 'K5.05' ? '1 with the MD' : T === 'K5.07' ? '1 sent' : '1 to correct' } : x.l === 'Certificates' && renewing(api).length ? { ...x, m: `${renewing(api).length} being renewed` } : x) } : b)
      rows((r) => r.t === 'Build the FCT Water Board tender pack' && T !== 'K5.01' ? { ...r, t: 'FCT Water Board · correct the pack', s: md(api)?.files?.length ? `Rejected by the MD · ${md(api)!.files!.length === 1 ? md(api)!.files![0].title : `${md(api)!.files!.length} files to correct`}` : md(api)?.text && md(api)!.text !== TENDER.reason ? 'Rejected by the MD · see the reason' : 'Rejected by the MD · use the audited 2025 accounts', badge: ['error', 'To correct'] } : r.t === 'PAYE Lagos, pension and NSITF' && k === 'ok' ? { ...r, t: 'PAYE Lagos and Kano, pension and NSITF' } : r.t === 'Memos' && api.get('memoRead') ? { ...r, s: 'Nothing new' } : r, (r) => r)
    }
    if (f === 'K2.01') {
      const m = api.vals.Month
      if (MONTHS[m]) {
        const rs = monthRows(m)
        body((b) => b.k === 'table' ? { ...b, rows: rs } : b.k === 'list' ? { ...b, rows: rs.map((r): RowData => ({ t: (r[0] as string[])[0], s: `${String(r[1])} · due ${String(r[2])} · ${String(r[3])}`, icon: 'Bank', chev: 1, badge: ['success', 'Confirmed'] })) } : b.k === 'small' ? { ...b, x: `Built from the approved ${m.split(' ')[0]} pay run (${MONTHS[m].ref}), so amounts match payslips.` } : b)
      } else if (k) badge('PAYE · Kano', k === 'ok' ? 'Confirmed' : 'Back with payroll')
      side = { ...side, body: [...side.body, { k: 'list', rows: [{ t: 'Annual returns', s: 'Industrial Training Fund (ITF), Form H1 and the NSITF certificate', icon: 'ClipboardText', chev: 1 }, { t: 'Reminders and escalation', s: 'Who is notified before a payment is due, and when it is late', icon: 'Bell', chev: 1 }] }] }
    }
    if (f === 'K2.17' && !side.body.some((b) => b.k === 'alert')) side = { ...side, body: [...side.body, { k: 'alert', tone: 'info', x: 'Chidi Nwosu was reminded on 09/12/2026, 11:40.' }] }
    if (f === 'K3.01') {
      const c = certs(api), rn = renewing(api)
      for (const [t, v] of Object.entries(c)) { const day = v.until, known = [PEN, TAX, 'NSITF compliance certificate', 'ITF compliance certificate'].includes(t); if (known) rows((r) => r.t === t ? { ...r, s: `${v.number} · valid until ${day}`, badge: ['success', 'Valid'] } : r, (r) => r[0] === t ? [t, v.number, v.issued, day, { b: 'Valid' }] : r); else add([[t, v.number, v.issued, day, { b: 'Valid' }]], 'ShieldCheck') }
      rn.forEach((t) => badge(t, 'Renewing', 'Valid until 31/12/2026 · renewal sent 15/12' + (t === PEN ? ' · Amaka Obi' : '')))
      const left = [PEN, TAX].filter((t) => !c[t] && !rn.includes(t))
      if (left.length < 2) body((b) => b.k !== 'alert' ? b : left.length ? { ...b, title: 'One expires on 31/12/2026', x: `${left[0] === PEN ? 'Pension compliance' : 'Tax clearance'}. Send the renewal by 15/12 so tenders in January are not held up.` } : null)
    }
    if (f === 'K3.11' && window.location.pathname.endsWith('tax')) {
      side = swap(side, { [PEN]: TAX, 'pension compliance certificate': 'tax clearance certificate 2026', 'PENCOM/CC/2026/18842': 'LIRS/TCC/2026/330915', 'PenCom needs': 'Lagos State IRS needs', 'Proof of November pension remittance (PCRS-MCG-112026-0417) and the group life policy': 'Receipts for company income tax and PAYE for 2024, 2025 and 2026', 'Sent to PenCom on': 'Sent to Lagos State IRS on', 'Applied on the PenCom portal. Reference PCC-REN-2026-55107.': 'Applied on the LIRS eTax portal.' })
    }
    if (f === 'K4.01') { add(api.get<Cell[][]>('docs') ?? [], 'Vault'); side = setCounts(side, { Documents: 7 + (api.get<Cell[][]>('docs') ?? []).length }) }
    if (f.startsWith('K5.')) {
      const s = sent(api), d = md(api)
      if (s?.to || s?.until) side = swap(side, { ...(s.to ? { 'procurement@fctwaterboard.gov.ng': s.to } : {}), ...(s.until && f === 'K5.07' ? { '18/12/2026': s.until.startsWith('Until') ? '15/12/2026' : s.until.startsWith('30') ? '08/01/2027' : '18/12/2026' } : {}) })
      if (f === 'K5.07' && d) body((b) => b.k === 'hero' ? { ...b, x: b.x.replace('09/12/2026, 16:20', d.at) } : b.k === 'details' && d.withdrawn ? { ...b, rows: b.rows.map(([a, c]): [string, string] => [a, a === 'Link works until' ? 'Withdrawn' : c]) } : b)
      if (f === 'K5.09' && d?.files?.length) {
        const fs = d.files
        body((b) => b.k === 'alert' ? [b, { k: 'label', x: fs.length === 1 ? 'File to correct' : 'Files to correct' }, { k: 'list', rows: fs.map((x) => ({ icon: 'FileText', t: x.title, s: x.file, badge: ['error', 'To correct'] as [string, string] })) }] : b.k === 'buttons' ? { ...b, items: b.items.map((x) => ({ ...x, l: fs.length === 1 ? 'Change this file' : 'Change these files' })) } : b)
      }
      if (f === 'K5.09' && d?.text) body((b) => b.k === 'alert' ? { ...b, x: `${d.at}: “${d.text}” Nothing was sent.` } : b)
    }
    if (f === 'K6.09') { const l: Record<string, string> = { 'K5.05': 'With the MD', 'K5.07': md(api)?.withdrawn ? 'Withdrawn' : 'Sent', 'K5.09': 'Rejected', 'K5.11': 'To correct' }; if (l[T]) badge(TENDER.title, l[T], `${l[T] === 'With the MD' ? 'Sent to Adebayo Okafor 09/12/2026' : l[T] === 'Sent' ? 'Approved 09/12/2026 · link works until 18/12/2026' : l[T] === 'Withdrawn' ? 'Approved 09/12/2026 · link withdrawn' : 'Rejected by the MD 09/12/2026'} · tender closes 15/12/2026`) }
    // Packs Amaka built from the empty form, above the sample ones.
    const F = api.app.s.flags, packs = packsOf(F)
    if (f === 'K6.09' && packs.length) {
      const own = packs.map((p): RowData => {
        const st = packState(F, p), d = packDec(F, p), end = p.closes ? ` · tender closes ${p.closes}` : ''
        const s = st === 'draft' ? `Draft · ${p.reqs.length ? `${readyCount(F, p)} of ${countText(p.reqs.length, 'document')} ready` : 'no requirements yet'}${end}` : st === 'waiting' ? `Sent to Adebayo Okafor ${p.sent!.at.slice(0, 10)}${end}` : st === 'rejected' ? `Rejected by the MD ${d!.at.slice(0, 10)}${end}` : `Approved ${d!.at.slice(0, 10)} · ${st === 'withdrawn' ? 'link withdrawn' : `link works until ${packUntil(p)}`}${end}`
        return { icon: 'Files', t: packTitle(F, p), s, badge: ['neutral', PACK_WORD[st]], chev: 1 }
      })
      body((b) => b.k === 'list' ? { ...b, rows: [...own, ...b.rows] } : b)
    }
    // Every form for something new opens empty.
    if (f === 'K3.03') {
      side = blankForm(side, ['Number', 'File'])
      body((b) => b.k === 'alert' ? { ...b, x: 'The certificate it replaces moves to Past years. Tender packs use the new one immediately.' } : b.k === 'select' && b.l === 'Certificate' && api.vals.Certificate === 'Other' ? [b, { k: 'field', l: 'Certificate name', v: '', req: 1 }] : b)
    }
    if (f === 'K4.03') side = blankForm(side, ['File'])
    if (f === 'K8.05') side = blankForm(side, ['Insurer', 'Policy number'])
    const own = injuriesOf(F)
    if (f === 'K7.03') {
      side = blankForm(side, ['Branch'])
      const day = api.vals['Date it happened'], ok = !!parseDate(day)
      body((b) => b.k === 'details' ? { ...b, rows: [['Notify NSITF by', ok ? `${notifyBy({ date: day })} · ${leftText(notifyBy({ date: day }))}` : '7 days after the injury'], ['Claim by', ok ? claimBy({ date: day }) : '21 days after the injury']] } : b.k === 'small' ? { ...b, x: b.x.replace('His days off are', 'Days off are') } : b)
    }
    if (f === 'K-CASE') { const x = injuryOf(F, caseId()); if (x) side = caseSide(side, x, api.mobile); else side = { ...side, body: [{ k: 'body2', x: 'This case is not on file.' }] } }
    if (own.length) {
      if (f === 'K7.01') body((b) => b.k === 'list' ? { ...b, rows: [...[...own].reverse().map((x): RowData => ({ icon: 'FirstAidKit', t: injuryTitle(x), s: `Case ${x.ref} · ${x.notified ? `NSITF notified ${x.notified.slice(0, 5)}` : `notify NSITF by ${notifyBy(x).slice(0, 5)}`} · claim due ${claimBy(x).slice(0, 5)}`, badge: [!x.notified && daysLeft(notifyBy(x)) < 0 ? 'error' : 'warning', injuryBadge(x)], chev: 1 })), ...b.rows] } : b)
      const wait = own.filter((x) => !x.notified).length, open = own.length + 1
      if (f === 'K1.01') body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'Work injuries' ? { ...x, v: `${open} open`, m: wait ? countText(wait, 'notice') + ' to send' : x.m } : x) } : b.k === 'list' ? { ...b, rows: b.rows.map((y) => y.t === 'Work injuries' ? { ...y, s: `${open} open cases` } : y) } : b)
      if (f === 'K-REP') body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((y) => y.t === 'Work injuries 2026' ? { ...y, s: (y.s ?? '').replace('1 open case', `${open} open cases`) } : y) } : b)
    }
    if (f === 'K1.01' && packs.length) {
      const by = (st: string) => packs.filter((p) => packState(F, p) === st)
      const act = [...by('rejected'), ...by('draft')]
      const parts = [[act.length - by('rejected').length + (T === 'K5.01' ? 1 : 0), 'to build'], [by('rejected').length + (T === 'K5.09' || T === 'K5.11' ? 1 : 0), 'to correct'], [by('waiting').length + (T === 'K5.05' ? 1 : 0), 'with the MD'], [by('approved').length + (T === 'K5.07' && !md(api)?.withdrawn ? 1 : 0), 'sent']].filter(([n]) => n).map(([n, w]) => `${n} ${w}`)
      const more = act.map((p): RowData => packState(F, p) === 'draft' ? { icon: 'Files', t: packTitle(F, p), s: `Tender pack draft · ${readyCount(F, p)} of ${countText(p.reqs.length, 'document')} ready${p.closes ? ` · closes ${p.closes}` : ''}`, badge: ['warning', 'Draft'], chev: 1 } : { icon: 'Files', t: packTitle(F, p), s: `Rejected by the MD · “${packDec(F, p)?.text ?? ''}”`, badge: ['error', 'To correct'], chev: 1 })
      let first = true
      body((b) => b.k === 'kpis' ? { ...b, items: b.items.map((x) => x.l === 'Tender packs' ? { ...x, v: parts[0] ?? 'None open', m: parts.slice(1).join(' · ') || countText(packs.length + 2, 'pack') } : x) }
        : b.k === 'label' && b.x.startsWith('Requires your attention') ? { ...b, x: `Requires your attention · ${4 + more.length}` }
          : b.k === 'list' ? { ...b, rows: first ? (first = false, [...b.rows, ...more]) : b.rows.map((r) => (r.t === 'Tender packs' ? { ...r, s: parts.join(' · ') } : r)) } : b)
    }
    // Real visits to the link in this demo room, above the sample ones, newest first.
    const visits = shareVisits(api.app.s.flags)
    if ((f === 'K6.01' || f === 'K6.03') && visits.length) body((b) => b.k === 'list' ? { ...b, rows: [...visits.map(visitRow), ...[...b.rows].reverse()] } : b)
    if (f === 'K6.05' && md(api)?.by === 'md') side = swap(side, { 'The MD has been notified': 'The MD withdrew it' })
    if (f === 'K6.07') {
      if (T !== 'K5.07' && !visits.length) body((b) => b.k === 'table' ? { ...b, rows: b.rows.filter((r) => r[0] !== TENDER.title) } : b.k === 'list' ? { ...b, rows: b.rows.filter((r) => r.t !== TENDER.title) } : b)
      else if (md(api)?.withdrawn) badge(TENDER.title, 'Withdrawn', 'Withdrawn 12/12/2026, 09:15')
    }
    if (f === 'K6.07') {
      const out = packs.filter((p) => ['approved', 'withdrawn'].includes(packState(F, p)))
      if (out.length) body((b) => b.k === 'table' ? { ...b, rows: [...out.map((p): Cell[] => { const w = packState(F, p) === 'withdrawn'; return [packTitle(F, p), p.to, w ? `Withdrawn ${packDec(F, p)!.withdrawn!.at.slice(0, 10)}` : `Until ${packUntil(p)}`, { b: w ? 'Withdrawn' : 'Active' }] }), ...b.rows] }
        : b.k === 'list' ? { ...b, rows: [...out.map((p): RowData => { const w = packState(F, p) === 'withdrawn', n = shareVisits(F, p.id).filter((v) => v.kind === 'open').length; return { icon: 'ShareNetwork', t: packTitle(F, p), s: `${p.to} · ${n ? `opened ${n === 1 ? 'once' : `${n} times`}` : 'not opened yet'} · ${w ? 'Withdrawn' : `Until ${packUntil(p)}`}`, badge: ['neutral', w ? 'Withdrawn' : 'Active'], chev: 1 } }), ...b.rows] } : b)
    }
    if (f === 'K8.01' || f === 'K8.03') {
      if (listSent(api)) { badge('Group life · GL/2026/00418', '3 sent'); body((b) => b.k === 'label' && b.x === 'Not on group life yet' ? { ...b, x: 'Sent to Leadway, waiting for them to confirm' } : b.k === 'buttons' ? { ...b, items: b.items.filter((x) => !x.l.startsWith('Send list')) } : b); side = { ...side, sub: side.sub ?? 'Group life cover is required by the Pension Reform Act 2014: at least 3 times each person’s annual pay.', acts: api.mobile ? undefined : [{ l: 'Add a policy', v: 'secondary' }] }; if (api.mobile && !side.body.some((b) => b.k === 'buttons')) side = { ...side, body: [...side.body, { k: 'buttons', items: [{ l: 'Add a policy', v: 'secondary' }] }] } }
      const ps = api.get<Cell[][]>('policies') ?? []
      let n = 0
      if (ps.length) body((b) => (b.k === 'table' || (b.k === 'list' && !n++)) ? b.k === 'table' ? { ...b, rows: [...b.rows, ...ps] } : { ...b, rows: [...b.rows, ...ps.map((r) => ({ t: String(r[0]), s: `${r[1]} · ${r[2]} · until ${r[3]}`, icon: 'Umbrella', chev: 1 as const, badge: ['neutral', (r[4] as { b: string }).b] as [string, string] }))] } : b)
    }
    if (f === 'K9.01' && k === 'ok') rows((r) => norm(r.t) === 'November 2026' ? { ...r, s: 'Pension waiting for 6 PFAs to confirm · NHF due 25/12 · Kano PAYE confirmed' } : r, (r) => r)
    if (f === 'K9.03' && k) badge('PAYE · Kano · ₦2,148,750.00', k === 'ok' ? 'Confirmed' : 'Back with payroll')
    if (f === 'K-PAST') {
      const m = (side.title ?? 'October 2026'), a = MONTHS[m]
      if (a) body((b) => b.k === 'list' ? { ...b, rows: ([['Pension', 2, 2], ['NHF', 3, 3], ['PAYE · Lagos', 0, 0], ['PAYE · Kano', 1, 1]] as [string, number, number][]).map(([t, i, j]): RowData => ({ t: `${t} · ${a.a[i]}`, s: 'Paid ' + a.paid[j], icon: 'Bank', badge: ['success', 'Confirmed'] })) } : b)
    }
    if (f === 'K10.01') {
      // Amaka receives memos but never sends or archives them, so there is one list.
      body((b) => (b.k === 'tabs' || b.k === 'select' ? null : b))
      if (api.get('memoRead')) badge('NHF for November is due on 25/12', 'Read')
    }
    return side
  },
  onPage: (api) => {
    // The MD decides about 20 seconds later, unless he is signed in on another device.
    const s = sent(api)
    if (!s || s.fixed || md(api) || api.here('adebayo') || api.here('olumide')) return
    const no = !!api.app.account?.packNo && s.round === 1
    const t = setTimeout(() => {
      api.app.setFlag('md:tender', no ? { status: 'rejected', text: TENDER.reason, at: TENDER.at } : { status: 'approved', at: TENDER.at })
    }, Math.max(0, s.t + 20000 - Date.now()))
    return () => clearTimeout(t)
  },
}

/** Amaka's My space (K1.13). */
export const complianceMine: PortalDef = {
  id: 'complianceme', base: '/my-compliance', load,
  pages: [{ p: '', fs: ['K1.13'], top: true }],
  acts: { 'K1.13|Your requests': '/requests', 'K1.13|Last payslip': '/payslips', 'K1.13|Your contribution passport': '/passport' },
  tweak: (side: Side) => side,
}
