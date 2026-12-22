// Auditor (Figma: Role · Auditor, U1–U4): Oluwaseun Adebayo of PKF, read only. Story day Tuesday 29/12/2026.
import { mapBlocks, swap } from '../lib'
import type { Api, Block, Cell, Frame, PageDef, PortalDef } from '../types'
import { docFrame, docSub, docTweak, pageFrame, reportsFrame, signOutAct, type Doc } from './common'

const access = (a: Pick<Api, 'app'>) => a.app.account?.access

/* Things Figma lists without drawing the page behind them, taken from the same story. */
const LOG: Record<string, Doc> = {
  'Approved Tunde Bakare’s final settlement · ₦212,290.91': ['Final settlement approved', [['What', 'Tunde Bakare’s final settlement · ₦212,290.91'], ['Who', 'Adebayo Okafor (MD)'], ['When', '23/12/2026, 10:40'], ['Reference', 'MCG/FIN/2026/478']]],
  'Allowed WorkMerate support in for 4 hours': ['WorkMerate support allowed in', [['What', 'Read-only support access for 4 hours'], ['Who', 'Adebayo Okafor (MD)'], ['When', '22/12/2026, 09:25'], ['Reference', 'Ticket WM-SUP-20418']]],
  'Reviewed the December 2026 pay run': ['December 2026 pay run reviewed', [['What', 'Finance review of the December 2026 pay run'], ['Who', 'Chidi Nwosu (finance)'], ['When', '21/12/2026, 17:20'], ['Reference', 'MCG/FIN/2026/471']]],
  'Confirmed the Kano PAYE receipt for November': ['Kano PAYE receipt confirmed', [['What', 'Receipt for November 2026 PAYE · Kano'], ['Who', 'Amaka Obi (compliance)'], ['When', '09/12/2026, 11:40'], ['Reference', 'KIRS/PAYE/1126/88210']]],
  'Paid Halima Bello’s staff loan · ₦600,000.00': ['Staff loan paid', [['What', 'Halima Bello’s staff loan · ₦600,000.00'], ['Who', 'Ibrahim Musa (payroll)'], ['When', '09/12/2026, 10:22'], ['Reference', 'JV-2026-0327']]],
  'Approved read-only access for Oluwaseun Adebayo (PKF)': ['Auditor access approved', [['What', 'Read-only access for Oluwaseun Adebayo (PKF)'], ['Who', 'Adebayo Okafor (MD)'], ['When', '04/12/2026, 08:40'], ['Ends', '31/03/2027']]],
}
const STAFF: Record<string, Doc> = {
  'Kunle Adebisi': ['Kunle Adebisi', [['Job', 'Sales officer · Sales · Lagos HQ'], ['Manager', 'Ngozi Eze · Head of Sales'], ['State of residence', 'Lagos State · PAYE to Lagos State Internal Revenue Service'], ['Bank account', 'Zenith Bank ••••2045']]],
  'Tunde Bakare': ['Tunde Bakare', [['Job', 'Sales officer · Sales · Kano'], ['Manager', 'Ngozi Eze · Head of Sales'], ['State of residence', 'Kano State · PAYE to Kano State Internal Revenue Service'], ['Leaves', '31/12/2026 · final settlement approved 23/12/2026']]],
  'Hauwa Sani': ['Hauwa Sani', [['Job', 'HR officer · Kano · MCG-0264'], ['Manager', 'Funke Adeyemi · HR manager'], ['Joined', '01/12/2026'], ['State of residence', 'Kano State · PAYE to Kano State Internal Revenue Service']]],
}
const JOURNALS: Record<string, Doc> = Object.fromEntries(([
  ['JV-2026-0318', 'November 2026 pay run', '25/11/2026', 'MCG/FIN/2026/412'], ['JV-2026-0320', 'Pension payable against the salaries bank account · ₦9,240,300.00', '02/12/2026', 'PCRS-MCG-112026-0417'], ['JV-2026-0322', 'Cooperative payable against the salaries bank account · ₦1,335,000.00', '27/11/2026', 'ZEN/TRF/27112026/4471'],
  ['JV-2026-0327', 'Staff loans receivable · Halima Bello · ₦600,000.00', '09/12/2026', 'Staff loan paid by Ibrahim Musa (payroll)'], ['JV-2026-0349', 'NHF payable against the salaries bank account · ₦640,500.00', '22/12/2026', 'FMBN/ECOL/221226/0091'],
] as string[][]).map(([j, w, d, r]) => [j, [j, [['What it is', w], ['Posted', `${d} to Workmerate ERP`], ['Reference', r]]] as Doc]))
const RECEIPTS: Record<string, Doc> = Object.fromEntries(([
  ['PAYE · Lagos', 'Lagos State Internal Revenue Service (LIRS)', '₦3,912,400.00', '05/12/2026', 'LIRS-PAYE-5520194377'], ['Pension · 6 PFAs', '6 pension fund administrators (PFAs), through PenCom’s PCRS', '₦9,240,300.00', '02/12/2026', 'PCRS-MCG-112026-0417'],
  ['NHF', 'Federal Mortgage Bank of Nigeria · National Housing Fund (NHF)', '₦640,500.00', '22/12/2026', 'FMBN/ECOL/221226/0091'], ['NSITF', 'Nigeria Social Insurance Trust Fund (NSITF)', '₦684,500.00', '01/12/2026', 'NSITF/ECS/1126/30544'],
] as string[][]).map(([k, to, a, d, r]) => [k, [`${k} · November 2026`, [['Paid to', to], ['Amount', a], ['Paid', `${d} by Ibrahim Musa`], ['Receipt', r]], 'pdf'] as Doc]))
const DOCS: Record<string, [string, Record<string, Doc>]> = { 'U2.01': ['U-LOG', LOG], 'U3.01': ['U-STAFF', STAFF], 'U3.11': ['U-JV', JOURNALS], 'U4.01': ['U-RCPT', RECEIPTS] }

/** The other tabs of Halima's record, read only. */
const HALIMA: Record<string, Block[]> = {
  Pay: [{ k: 'details', rows: [['Monthly gross', '₦310,000.00'], ['November 2026 net pay', '₦233,270.50 · paid 25/11/2026'], ['December 2026 net pay', '₦385,790.50 · paid 24/12/2026, with the leave allowance of ₦186,000.00'], ['Staff loan', '₦600,000.00 paid 09/12/2026 · repaid over 12 months from January 2027']] }, { k: 'small', x: 'Read only. You can’t change pay or download one person’s payslip.' }],
  'Bank and IDs': [{ k: 'details', rows: [['Bank account', 'Access Bank ••••7781'], ['BVN (Bank Verification Number)', '•••••••••42'], ['NIN (National Identification Number)', '•••••••••18']] }, { k: 'alert', tone: 'info', title: 'Hidden for auditors', x: 'Bank and ID numbers stay hidden, and you can’t download them. If PKF needs to check one, ask Chidi Nwosu to confirm it with you.' }],
  'Leave and attendance': [{ k: 'details', rows: [['Annual leave', '20 days a year'], ['Booked', '22/12/2026 – 31/12/2026'], ['Works at', 'Kano branch · Bompai Road']] }, { k: 'small', x: 'Read only.' }],
  History: [{ k: 'details', rows: [['Bank account changed', 'GTBank ••••4412 to Access Bank ••••7781'], ['Staff loan', 'Approved and paid 09/12/2026 · JV-2026-0327']] }, { k: 'small', x: 'Read only. The audit log has every change.' }],
}
const time = (x: string) => { const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(x); return m ? +new Date(+m[3], +m[2] - 1, +m[1]) : 0 }
const WHO = ['Everyone', 'Adebayo Okafor', 'Chidi Nwosu', 'Ibrahim Musa', 'Funke Adeyemi', 'WorkMerate support visits']
const dialog = (title: string, body: Block[]): Frame => { const s = { body: [], ov: { kind: 'dialog' as const, title, body } }; return { n: title, cap: '', m: s, d: s } }
const ask = dialog('Ask Chidi Nwosu for more time', [{ k: 'area', l: 'Why do you need more time? Chidi Nwosu sees this', v: '', req: 1 }, { k: 'buttons', items: [{ l: 'Send to Chidi Nwosu', v: 'primary' }, { l: 'Cancel', v: 'secondary' }] }])

const pages: PageDef[] = [
  { p: '', fs: ['U1.01'], top: true },
  { p: '/log', fs: ['U2.01'], offline: 'U1.15', top: true },
  { p: '/log/entry', fs: ['U-LOG'] },
  { p: '/log/december-pay-run', fs: ['U2.09'] },
  { p: '/staff', fs: ['U3.01'], top: true },
  { p: '/staff/halima', fs: ['U3.05'] },
  { p: '/staff/record', fs: ['U-STAFF'] },
  { p: '/pay-runs', fs: ['U3.07'], top: true },
  { p: '/pay-runs/november', fs: ['U3.09'] },
  { p: '/pay-runs/outside', fs: ['U1.09'] },
  { p: '/journals', fs: ['U3.11'], top: true },
  { p: '/journals/one', fs: ['U-JV'] },
  { p: '/remittances', fs: ['U4.01'], top: true },
  { p: '/remittances/kano', fs: ['U4.03'] },
  { p: '/remittances/receipt', fs: ['U-RCPT'] },
  { p: '/pack', fs: ['U4.05'], top: true },
  { p: '/pack/november', fs: ['U4.07'] },
  { p: '/pack/october', fs: ['U-OCT'] },
  { p: '/pack/december', fs: ['U4.11'] },
  { p: '/leave', fs: ['U-LEAVE'], top: true },
  { p: '/compliance', fs: ['U-COMP'], top: true },
  { p: '/reports', fs: ['U-REP'], top: true },
  { p: '/me', fs: ['U1.03'], top: true },
  { p: '/settings', fs: ['U-SET'], back: '/auditor/me' },
]
export const auditor: PortalDef = {
  id: 'auditor', base: '/auditor', load: () => import('../data/auditor.json'),
  // Once the access has ended, every page says so.
  pages: pages.map((p) => ({ ...p, live: true, start: (a) => (access(a) === 'ended' || a.app.s.flags['md:auditorEnded'] ? 'U1.07' : undefined) })),
  extra: {
    'U-LOG': docFrame('Audit log'), 'U-STAFF': docFrame('Staff records'), 'U-JV': docFrame('Journals'), 'U-RCPT': docFrame('Remittances'), 'U-ASK': ask,
    'U-OCT': pageFrame('Audit pack · October 2026', 'Audit pack', [{ k: 'details', rows: [['Closed', '13/11/2026 by Chidi Nwosu'], ['What’s in it', 'Pay register, payslips, journals, remittance receipts, explanations, approvals and minutes'], ['Pay run', 'MCG/FIN/2026/377 · 201 staff']] }, { k: 'buttons', items: [{ l: 'Download (ZIP)', v: 'primary' }] }]),
    'U-LEAVE': pageFrame('Leave and attendance', undefined, [{ k: 'table', cols: [{ l: 'Name', w: 300 }, { l: 'Leave', w: 400 }, { l: 'Dates', w: 418 }], rows: [['Halima Bello', 'Annual leave · approved by Bala Usman', '22/12/2026 – 31/12/2026'], ['Emeka Obi', 'Injury leave · case MCG/CMP/2026/011', '03/12/2026 – 09/12/2026']] }, { k: 'small', x: 'Read only. You see dates and decisions, not medical notes.' }], { sub: 'Read only · December 2026.' }),
    'U-COMP': pageFrame('Compliance', undefined, [{ k: 'table', cols: [{ l: 'Certificate', w: 400 }, { l: 'Number', w: 400 }, { l: 'Valid until', w: 318 }], rows: [['NSITF compliance certificate', 'NSITF/ECS/KN/26/0912', '07/12/2027'], ['Pension compliance certificate', 'PENCOM/CC/2026/18842', '31/12/2026'], ['Tax clearance certificate 2026', 'LIRS/TCC/2026/330915', '31/12/2026'], ['ITF compliance certificate', 'ITF/CC/LAG/2026/7714', '31/03/2027']] }, { k: 'list', rows: [{ t: 'Remittances', s: 'November 2026 · 5 of 5 paid and confirmed', icon: 'Bank', chev: 1 }] }], { sub: 'Read only. Amaka Obi (compliance officer) keeps these records.' }),
    'U-REP': reportsFrame('Read only · January – December 2026. Each download is in McGeorge’s audit log.', [{ t: 'Payroll summary by month', s: 'Gross, deductions and net pay' }, { t: 'PAYE by state', s: 'Lagos State and Kano State' }, { t: 'Headcount and staff cost', s: '207 staff in 2026' }, { t: 'Journals posted', s: 'Every payroll journal in Workmerate ERP' }]),
    'U-SET': pageFrame('Settings', 'Me', [{ k: 'list', rows: [{ icon: 'Key', t: 'Password', s: 'Change your password', chev: 1 }, { icon: 'ShieldCheck', t: 'Two-step sign-in', s: 'A code by text message on every new device', chev: 1 }] }]),
  },
  acts: {
    'U1.01|Open the audit log': '~/log', 'U1.07|Ask Chidi Nwosu for more time': '#U-ASK', 'U2.01|Ask for more time': '#U-ASK',
    'U-ASK|Send to Chidi Nwosu': (api) => { api.close(); api.toast('Sent to Chidi Nwosu. The MD approves any extension.') },
    'U1.03|Settings': '~/settings', '*|Sign out': signOutAct, 'U-SET|Password': '/me/security', 'U-SET|Two-step sign-in': '/me/security',
    'U1.09|Back to pay runs': '~/pay-runs',
    '*|Journals': '~/journals', '*|Remittances': '~/remittances', '*|Leave and attendance': '~/leave', '*|Compliance': '~/compliance', '*|Reports': '~/reports',
    'U2.01|Export (Excel)': (api) => { const [a, b] = (api.vals.When ?? '01/12/2026 – 29/12/2026').split(' – '); api.toast(`Audit log exported: ${a.slice(0, 5)}–${b.slice(0, 5)}/${b.slice(6)} (Excel). Your download is logged.`) },
    'U3.01|Halima Bello': '~/staff/halima',
    'U3.07|December 2026': '~/log/december-pay-run', 'U3.07|November 2026': '~/pay-runs/november', 'U3.07|Period=December 2025': '~/pay-runs/outside',
    'U3.09|Download the register (Excel)': 'toast:November pay register downloaded (Excel). McGeorge sees it in the audit log.',
    'U4.01|PAYE · Kano': '~/remittances/kano', 'U4.03|Download receipt (PDF)': 'toast:KIRS receipt.pdf downloaded. McGeorge sees it in the audit log.',
    'U4.05|November 2026': '~/pack/november', 'U4.05|October 2026': '~/pack/october', 'U4.05|December 2026': '~/pack/december', 'U4.11|Back to audit packs': '~/pack',
    'U4.07|Download (ZIP, 18.4 MB)': 'toast:MCG_audit_pack_2026-11.zip downloaded. McGeorge sees it in the audit log.', 'U-OCT|Download (ZIP)': 'toast:MCG_audit_pack_2026-10.zip downloaded. McGeorge sees it in the audit log.',
    '*|Download': 'toast:Downloaded. McGeorge sees it in the audit log.',
  },
  opts: { Who: WHO.map((x, i) => (i && i < 5 ? [x, ['MD · second approvals', 'Finance', 'Payroll', 'HR'][i - 1]] : x)), Period: ['January – December 2026', 'December 2025'], Department: [['All departments', '207 staff'], 'Operations', 'Sales', 'Finance', 'HR'] },
  noFilter: ['Who', 'When', 'Period'],
  go: (label, api) => {
    if (api.frame === 'U2.01' && label.endsWith('Approved the December 2026 pay run')) return '~/log/december-pay-run'
    if (api.frame === 'U-REP' && ['Payroll summary by month', 'PAYE by state', 'Headcount and staff cost', 'Journals posted'].includes(label)) return `toast:${label} downloaded (Excel). McGeorge sees it in the audit log.`
    const d = DOCS[api.frame]
    const k = d && Object.keys(d[1]).find((x) => label === x || (api.frame === 'U2.01' && label.endsWith(' · ' + x)))
    return k ? (a) => a.show(d[0], docSub(d[1][k])) : undefined
  },
  tweak: (side0, api) => {
    let side = side0
    const f = api.frame
    if (f === 'U1.07' && api.app.s.flags['md:auditorEnded']) side = swap(side, { 'closed on 31/03/2027': 'was ended by the MD' })
    if (f.startsWith('U-')) side = { ...side, body: docTweak(side.body) }
    if (f === 'U2.01') {
      const who = api.vals.Who ?? 'Everyone', when = api.vals.When ?? '01/12/2026 – 29/12/2026', [a, b] = when.split(' – ').map(time)
      const hit = (x: string) => { const t = time(x); return t >= a && t <= b && (who === 'Everyone' || (who.startsWith('WorkMerate') ? /WorkMerate support/.test(x) : x.includes(who))) }
      const none = (n: number, r: Block): Block => (n ? r : { k: 'state', type: 'no results', icon: 'MagnifyingGlass', t: `Nothing for ${who === 'Everyone' ? 'anyone' : who} in these dates`, x: 'Try a wider date range, or choose Everyone.', l: 'Clear filters' })
      side = { ...side, body: mapBlocks(side.body, (x) => {
        if (x.k === 'table') { const r = x.rows.filter((c: Cell[]) => hit(c.join(' '))); return none(r.length, { ...x, rows: r }) }
        if (x.k === 'list') { const r = x.rows.filter((c) => hit(`${c.t} ${c.s}`)); return none(r.length, { ...x, rows: r }) }
        return x
      }) }
      if (access(api) === 'soon') side = { ...side, sub: side.sub?.replace(' Tuesday 29/12/2026.', ''), body: [{ k: 'alert', tone: 'warning', title: 'Your access ends on 31/03/2027', x: '7 days left. If you need longer, ask Chidi Nwosu. The MD approves any extension.' }, { k: 'buttons', items: [{ l: 'Ask for more time', v: 'secondary' }] }, ...side.body.map((x): Block => x.k === 'body2' ? { ...x, x: x.x.replace(' Tuesday 29/12/2026.', '') } : x)] }
    }
    if (f === 'U3.01' && api.mobile) side = { ...side, body: [...side.body, { k: 'label', x: 'Other records' }, { k: 'list', rows: [{ t: 'Journals', s: 'Payroll journals posted to Workmerate ERP', icon: 'BookOpenText', chev: 1 }, { t: 'Remittances', s: 'Receipts for tax, pension, NHF and NSITF', icon: 'Bank', chev: 1 }, { t: 'Leave and attendance', s: 'Dates and decisions', icon: 'CalendarBlank', chev: 1 }, { t: 'Compliance', s: 'Certificates and their dates', icon: 'ShieldCheck', chev: 1 }, { t: 'Reports', s: 'Download as spreadsheets', icon: 'ChartBar', chev: 1 }] }] }
    if (f === 'U3.05') { const more = api.view ? HALIMA[api.view] : undefined; if (more) side = { ...side, body: [...side.body.filter((x) => x.k === 'tabs' || x.k === 'select'), ...more] } }
    if (f === 'U3.07') side = { ...side, body: [...side.body.filter((x) => x.k === 'body2'), { k: 'select', l: 'Period', v: 'January – December 2026' }, ...side.body.filter((x) => x.k !== 'body2')] }
    return side
  },
}
