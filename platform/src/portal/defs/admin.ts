// Company settings (Figma: Role · HR admin, A0–A9). Funke Adeyemi opens them from her HR workspace; there is no separate login.
import { actingRules, ruleRows } from '../../data/acting'
import { accountViews } from '../../data/payTo'
import { inviteOf, invitesOf, requester, roleAsks, sampleReplaced, SAMPLE_INVITE, type Invite } from '../../data/invites'
import { blankForm, mapBlocks, norm, setCounts, setRows, swap } from '../lib'
import type { Entry } from '../auditLog'
import type { Api, Block, Cell, PortalDef, RowData, Side } from '../types'

// The staff directory comes with the page data, so Users can list everyone.
let D: typeof import('../../data/directory')
let AL: typeof import('../auditLog')
const load = async () => { const [data, dir, log] = await Promise.all([import('../data/admin.json'), import('../../data/directory'), import('../auditLog')]); D = dir; AL = log; return data }
const ROLE_OF: Record<string, string> = { 'Adebayo Okafor': 'Managing Director, super admin', 'Olumide Bankole': 'Executive director, super admin', 'Bala Usman': 'Employee, head of department', 'Chidi Nwosu': 'Employee, finance manager', 'Tolulope Ade': 'Employee, recruiter', 'Amaka Obi': 'Employee, compliance officer', 'Chiamaka Okeke': 'Employee, cooperative treasurer' }
const lastSeen = (id: string) => { const n = Number(id.slice(4)); return n % 4 === 3 ? 'Yesterday' : `Today ${String(7 + (n % 2)).padStart(2, '0')}:${String((n * 13) % 60).padStart(2, '0')}` }
/** Staff who are not in the designed rows of Users. */
const others = (rows: Cell[][]) => { const has = new Set(rows.map((r) => (r[0] as string[])[0])); return D.directory({}).filter((x) => !has.has(x.name)) }
const personShown = () => { const id = new URLSearchParams(window.location.search).get('who'); return D.directory({}).find((x) => x.staffId === id) }

/** Whose account the page is about: Hauwa and Ngozi have their own pages, everyone else is /users/person?who=. */
const accountShown = () => { const p = window.location.pathname, n = p.includes('/users/hauwa') ? 'Hauwa Sani' : p.includes('/users/ngozi') ? 'Ngozi Eze' : ''; return n ? D.directory({}).find((x) => x.name === n) : p.includes('/users/person') ? personShown() : undefined }
const SUPER = ['Adebayo Okafor', 'Olumide Bankole']
interface Susp { why: string; at: string }
const SUSP = 'admin:suspended', LOG = 'admin:log'
const suspended = (api: A) => (api.app.s.flags[SUSP] as Record<string, Susp> | undefined) ?? {}
/** Funke's own entry at the top of the audit log. */
const logIt = (api: Api, what: string, rec: string, why = '') => api.app.setFlag(LOG, [['03/12/2026, 10:30', 'Funke Adeyemi', 'HR manager', what, rec, why], ...((api.app.s.flags[LOG] as Entry[] | undefined) ?? [])])

interface MdDec { status: 'approved' | 'rejected'; text?: string; at: string }
type Who = 'hauwa' | 'yetunde' | 'oluwaseun'
type A = Pick<Api, 'app'>
const start = (api: A) => !!api.app.account?.accessStart
const sent = (api: A, w: string) => api.app.s.flags['admin:sent:' + w] as number | undefined
const dec = (api: A, w: string) => api.app.s.flags['md:dec:' + w] as MdDec | undefined
/** Keep an invite with what HR typed; an auditor also waits for a super admin. */
const invite = (api: Api, v: Omit<Invite, 'key' | 't'>) => {
  const t = Date.now(), key = 'inv-' + t
  api.app.setFlag('admin:invites', [...invitesOf(api.app.s.flags), { ...v, key, t }])
  if (v.role === 'auditor') { api.app.setFlag('admin:sent:' + key, t); api.app.setFlag('md:open:' + key, true) }
  return key
}
/** The invite whose page is open (?who=), when it isn't the sample auditor's. */
const openInvite = (api: A) => inviteOf(api.app.s.flags, new URLSearchParams(window.location.search).get('who'))
const asked = (api: A, w: Who) => !start(api) || !!sent(api, w)
const at = (api: A, p: string) => (api.app.s.flags['admin:at:/hr/settings' + p] as { f: string } | undefined)?.f

const NAMES: Record<Who, string> = { hauwa: 'Hauwa Sani', yetunde: 'Yetunde Bakare', oluwaseun: 'Oluwaseun Adebayo' }
const ask = (w: Who) => (api: Api) => {
  api.app.setFlag('admin:sent:' + w, Date.now())
  api.app.setFlag('md:dec:' + w, undefined)
  api.app.setFlag('md:open:' + w, true)
  if (w === 'oluwaseun') api.app.setFlag('md:auditorEnded', undefined)
}

/** Everyone in Users, with where their account stands now. */
function users(api: A): Cell[][] {
  const st = (w: Who): string => { const d = dec(api, w); return d ? (d.status === 'approved' ? 'Active' : 'Declined by the MD') : asked(api, w) ? 'Waiting for the MD' : 'Active' }
  const peter = at(api, '/users/peter') === 'A1.27'
  const rows: Cell[][] = [
    [['Funke Adeyemi', 'MCG-0071'], 'HR manager, admin', 'Today 08:12', { b: 'Active' }],
    [['Ibrahim Musa', 'MCG-0112'], 'Payroll officer', 'Today 08:05', { b: 'Active' }],
    [['Ngozi Eze', 'Head of Sales'], 'Employee, head of department, hiring manager', 'Today 07:58', { b: 'Active' }],
    [['Hauwa Sani', 'MCG-0264'], asked(api, 'hauwa') && dec(api, 'hauwa')?.status !== 'rejected' ? 'HR officer · Kano' : 'Employee', asked(api, 'hauwa') ? 'Requested 02/12' : 'Yesterday', { b: st('hauwa') }],
    [['Yetunde Bakare', 'Cooperative secretary'], 'Cooperative secretary · renewal for 2027', 'Requested 01/12', { b: start(api) && !dec(api, 'yetunde') ? 'Waiting for the MD' : st('yetunde') }],
    ...(asked(api, 'oluwaseun') && !sampleReplaced(api.app.s.flags) ? [[['Oluwaseun Adebayo', 'PKF'], 'External auditor (read only)', 'Requested by Chidi 30/11', { b: st('oluwaseun') }] as Cell[]] : []),
    ...invitesOf(api.app.s.flags).filter((i) => i.role !== 'staff').map((i): Cell[] => {
      const d = dec(api, i.key)
      return i.role === 'employee' ? [[i.name, i.org], 'Employee', 'Invited 03/12', { b: 'Invited, not activated' }]
        : [[i.name, i.org], 'External auditor (read only)', `Requested by ${requester(i)} 03/12`, { b: !d ? 'Waiting for the MD' : d.status === 'approved' ? 'Active' : 'Declined by the MD' }]
    }),
    ...(api.app.s.flags['admin:invite'] === 'gone' ? [] : [[['Emeka Obi', 'MCG-0266'], 'Employee', 'Invited 26/11', { b: 'Invited, not activated' }] as Cell[]]),
    [['Peter Okon', 'MCG-0172'], 'Employee', peter ? 'Reactivated today' : 'Since 28/11', { b: peter ? 'Active' : 'Suspended' }],
    [['Tunde Bakare', 'MCG-0166'], 'Employee', 'Yesterday', { b: 'Ends at exit, 31/12' }],
  ]
  return rows
}
/** The roles on someone's account, with the ones the MD has approved. */
const rolesOf = (api: A, name: string, staffId: string) => [...(ROLE_OF[name] ?? (name === 'Ngozi Eze' ? 'Employee, head of department, hiring manager' : 'Employee')).split(', '), ...roleAsks(api.app.s.flags, staffId).filter((i) => dec(api, i.key)?.status === 'approved').map((i) => i.what!).reverse()]
/** A row in Users with what HR did to the account: a role waiting or approved, or the account suspended. */
function withAccount(api: A, r: Cell[]): Cell[] {
  const [name, no] = r[0] as string[], id = /^MCG-/.test(no) ? no : name === 'Ngozi Eze' ? 'MCG-0062' : '', asks = id ? roleAsks(api.app.s.flags, id) : []
  if (suspended(api)[id]) return [r[0], r[1], 'Since 03/12', { b: 'Suspended' }]
  if (!asks.length) return r
  const got = asks.filter((i) => dec(api, i.key)?.status === 'approved').map((i) => i.what!).reverse()
  return [r[0], [String(r[1]), ...got].join(', '), dec(api, asks[0].key) ? r[2] : 'Requested 03/12', dec(api, asks[0].key) ? r[3] : { b: 'Waiting for the MD' }]
}
const is = (r: Cell[], x: string) => (r[3] as { b: string }).b.startsWith(x)

const LEAVE = 'admin:leave', HOL = 'admin:holiday', DEPT = 'admin:dept', BRANCH = 'admin:branch', ROLE = 'admin:role', TPL = 'admin:template', RULES = 'admin:steps'
/** The ten entries Figma draws. */
const FIRST_LOG: Entry[] = [
  ['03/12/2026, 10:15', 'Funke Adeyemi', 'HR manager', 'Approved a bank change', 'Halima Bello · MCG-0187 · sent to the MD for second approval', 'Called Halima to confirm'],
  ['03/12/2026, 09:40', 'Ibrahim Musa', 'Payroll officer', 'Imported clock-ins', '1,284 punches · Kano front door · 21/11 – 02/12', ''],
  ['03/12/2026, 09:30', 'Funke Adeyemi', 'HR manager', 'Sent the 2027 headcount plan', '221 places · to the MD', ''],
  ['03/12/2026, 09:20', 'Funke Adeyemi', 'HR manager', 'Changed the employer profile', 'Payslip footer', ''],
  ['03/12/2026, 09:12', 'Adebayo Okafor', 'Managing Director', 'Changed a company rule', 'Staff loan limit ₦1,500,000 → ₦1,000,000 · signed', 'Too many large loans this year'],
  ['03/12/2026, 09:10', 'Funke Adeyemi', 'HR manager', 'Published a template', 'Reference letter', ''],
  ['03/12/2026, 09:02', 'Funke Adeyemi', 'HR manager', 'Changed an approval chain', 'Staff loan · remind after 3 → 2 working days', ''],
  ['02/12/2026, 19:42', 'Halima Bello', 'Customer service officer', 'Asked to change bank account', 'GTBank ••••4412 → Access Bank ••••7781', 'Confirmed with phone code'],
  ['01/12/2026, 16:05', 'Funke Adeyemi', 'HR manager', 'Showed a hidden salary for 60 seconds', 'Kunle Adebisi · MCG-0149', 'To prepare his query (MCG/HRM/2026/402)'],
  ['28/11/2026, 16:40', 'Funke Adeyemi', 'HR manager', 'Suspended an account', 'Peter Okon · MCG-0172', 'Requested by Ngozi Eze while a staff matter is investigated.'],
]
/** What HR added on a settings page, oldest first. */
const added = (api: A, k: string) => { const v = api.app.s.flags[k] as string[] | string[][] | undefined; return (!v ? [] : Array.isArray(v[0]) ? v : [v]) as string[][] }
const add = (api: Api, k: string, row: string[]) => api.app.setFlag(k, [...added(api, k), row])
const STEPS = ['The staff member’s line manager', 'HR manager · Funke Adeyemi', 'Managing Director · Adebayo Okafor']
const FIELDS = ['full_name', 'job_title', 'department', 'branch', 'start_date', 'signer_name', 'signer_title', 'staff_id']
const publish = (api: Api) => {
  const text = api.vals['Letter text'] ?? (api.frame === 'A4.16' ? '{{bank_name}}' : '')
  const bad = [...text.matchAll(/\{\{\s*([\w ]+?)\s*\}\}/g)].map((m) => m[1]).find((x) => !FIELDS.includes(x))
  if (bad) { if (api.frame === 'A4.16') api.toast(`{{${bad}}} is still in the letter. Remove it, then publish again.`); else api.show('A4.16', { bank_name: bad, '… since {{start_date}}. Salary is paid into {{bank_name}}.': text }) }
  else { const n = api.vals['Template name']; if (window.location.pathname.endsWith('/templates/new') && n) add(api, TPL, [n, 'HR approves', 'Funke Adeyemi, HR manager', '03/12/2026']); api.show('A4.15', n && n !== 'Reference letter' ? { 'reference letter': n.toLowerCase(), 'reference letters': n.toLowerCase() + 's' } : {}) }
}
const blank = (side: Side, names: string[]): Side => ({ ...side, body: mapBlocks(side.body, (b) => (b.k === 'field' || b.k === 'area') && names.includes(b.l) ? { ...b, v: '' } : b) })
const rename = (side: Side, title: string): Side => ({ ...side, title, h1: title })
const WHAT: Record<string, RegExp> = { Approvals: /^Approved/, 'Changes to settings': /^(Changed|Published|Sent the|Imported)/, 'Hidden data shown': /^Showed/, 'Sign-ins and accounts': /^(Signed in|Suspended|Reactivated|Requested)/ }

export const admin: PortalDef = {
  id: 'admin', base: '/hr/settings', load,
  pages: [
    { p: '', fs: ['A0.02'], offline: 'A0.10', top: true },
    { p: '/search', fs: ['A0.04'] },
    { p: '/users', fs: ['A1.10'], sameActs: true, tabs: ['A1.11', 'A1.22', 'A1.23', 'A1.29'] },
    { p: '/users/hauwa', fs: ['A1.12', 'A1.16', 'A1.18', 'A1.20'], live: true, start: (api) => (dec(api, 'hauwa') ? (dec(api, 'hauwa')!.status === 'approved' ? 'A1.18' : 'A1.20') : start(api) && !sent(api, 'hauwa') ? 'A1.12' : 'A1.16') },
    { p: '/users/hauwa/role', fs: ['A1.14'] },
    { p: '/users/peter', fs: ['A1.26', 'A1.27', 'A1.25'] },
    { p: '/users/ngozi', fs: ['A1.30'] },
    { p: '/users/ngozi/role', fs: ['A1.14'] },
    { p: '/users/funke', fs: ['A1.36'] },
    { p: '/users/yetunde', fs: ['A1.38'] },
    { p: '/users/person', fs: ['A1.36'] },
    { p: '/users/person/role', fs: ['A1.14'], keepWho: true },
    { p: '/users/invite', fs: ['A1.32'] },
    { p: '/users/invite/end-date', fs: ['A1.33'], back: '/hr/settings/users/invite' },
    { p: '/users/auditor', fs: ['A1.35'] },
    { p: '/roles', fs: ['A2.10'] },
    { p: '/roles/kano', fs: ['A2.11', 'A2.12'] },
    { p: '/roles/new', fs: ['A2.11', 'A2.12'] },
    { p: '/approval-rules', fs: ['A3.10'] },
    { p: '/approval-rules/staff-loan', fs: ['A3.11', 'A3.12', 'A3.13'] },
    { p: '/company-rules', fs: ['A3.14'] },
    { p: '/templates', fs: ['A4.10'], sameActs: true, tabs: ['A4.11', 'A4.18', 'A4.21'] },
    { p: '/templates/reference', fs: ['A4.12', 'A4.15', 'A4.16'] },
    { p: '/templates/new', fs: ['A4.12', 'A4.15', 'A4.16'] },
    { p: '/templates/reference/preview', fs: ['A4.13'] },
    { p: '/templates/hr-letters', fs: ['A4.19'] },
    { p: '/structure', fs: ['A5.10'], tabs: ['A5.11', 'A5.12'] },
    { p: '/structure/plan', fs: ['A5.13'] },
    { p: '/structure/department', fs: ['A5.14'] },
    { p: '/structure/branch', fs: ['A5.14'] },
    { p: '/profile', fs: ['A5.15'] },
    { p: '/profile/edit', fs: ['A5.17'] },
    { p: '/leave', fs: ['A6.10'], tabs: ['A6.11'] },
    { p: '/leave/new', fs: ['A6.12'] },
    { p: '/leave/holiday', fs: ['A6.15'] },
    { p: '/statutory', fs: ['A-STAT'] },
    { p: '/plan', fs: ['A5.21'] },
    { p: '/group', fs: ['A9.10'] },
    { p: '/audit', fs: ['A7.10'] },
    { p: '/audit/bank-change', fs: ['A7.13'] },
    { p: '/data-protection', fs: ['A8.10'], tabs: ['A8.11', 'A8.13'] },
  ],
  extra: (() => {
    const body: Block[] = [
      { k: 'details', rows: [['PAYE (income tax)', 'Goes to the state where each person lives: Lagos State IRS and Kano State IRS'], ['Pension', 'Employee 8% · employer 10%'], ['National Housing Fund (NHF)', '2.5% of basic · staff can opt out'], ['NSITF (employee compensation)', '1% of payroll · employer'], ['ITF (Industrial Training Fund)', '1% of payroll · annual, employer']] },
      { k: 'alert', tone: 'info', x: 'View only. Ibrahim Musa (payroll) manages these settings, and the rates come from WorkMerate’s tax tables.' },
    ]
    return { 'A-STAT': { n: 'Statutory', cap: '', m: { title: 'Statutory', back: 'Company settings', body }, d: { title: 'Statutory', h1: 'Statutory', sub: 'View only', back: 'Company settings', body } } }
  })(),
  acts: {
    '*|Users': '~/users', '*|Roles': '~/roles', '*|Approval rules': '~/approval-rules', '*|Letters and memos': '~/templates', '*|Registry numbers': '~/templates?tab=Registry numbers', '*|Company structure': '~/structure',
    '*|Employer profile': '~/profile', '*|Leave and holidays': '~/leave', '*|Statutory': '~/statutory', '*|Company rules': '~/company-rules', '*|Group companies': '~/group', '*|Plan and billing': '~/plan', '*|Data protection': '~/data-protection', '*|Audit log': '~/audit',
    'A0.04|Approval rules › Staff loan': '~/approval-rules/staff-loan', 'A0.04|Company rules › Loan approval': '~/company-rules', 'A0.04|Memo templates › Loan request': '~/templates?tab=Memo templates',
    '*|Invite someone': '~/users/invite', '*|Funke Adeyemi': '~/users/funke', '*|Ngozi Eze': '~/users/ngozi', '*|Hauwa Sani': '~/users/hauwa', '*|Yetunde Bakare': '~/users/yetunde', '*|Oluwaseun Adebayo': '~/users/auditor', '*|Emeka Obi': '~/users?tab=Invited', '*|Peter Okon': '~/users/peter',
    'A1.22|Emeka Obi': 'toast:Emeka Obi · MCG-0266 · invited to his personal email on 26/11/2026.', 'A1.23|Emeka Obi': 'toast:Emeka Obi · MCG-0266 · invite resent on 03/12/2026.',
    'A1.22|Resend invite': '@A1.23', 'A1.22|Cancel invite': (api) => { api.app.setFlag('admin:invite', 'gone'); api.toast('Invite to Emeka Obi cancelled. The link no longer works.'); api.nav('/hr/settings/users') },
    'A0.06|Go to dashboard': '/rec',
    'A1.29|Back to all users': '~/users',
    'A1.12|Add a role': '~/users/hauwa/role', 'A1.12|Suspend account': '#A1.25', 'A1.16|Suspend account': '#A1.25', 'A1.18|Suspend account': '#A1.25', 'A1.20|Suspend account': '#A1.25', 'A1.30|Suspend account': '#A1.25', 'A1.36|Suspend account': '#A1.25',
    '*|Reactivate account': (api) => { const x = accountShown(); if (!x) return; const { [x.staffId]: _, ...rest } = suspended(api); api.app.setFlag(SUSP, rest); logIt(api, 'Reactivated an account', `${x.name} · ${x.staffId}`); api.toast(`${x.name} can sign in again. They have been notified.`) },
    'A1.14|Send to the MD': (api) => {
      const x = accountShown(), what = api.vals.Role ?? '', why = (api.vals['Reason for the role'] ?? '').trim()
      if (!x || (x.name === 'Hauwa Sani' && what.startsWith('HR officer (admin)'))) { ask('hauwa')(api); api.show('A1.16'); return }
      if (rolesOf(api, x.name, x.staffId).some((r) => r.toLowerCase() === norm(what).toLowerCase())) { api.toast(`${x.name} already has this role. Choose another one.`); return }
      const t = Date.now(), key = 'inv-' + t
      api.app.setFlag('admin:invites', [...invitesOf(api.app.s.flags), { key, t, role: 'staff', name: x.name, first: x.name.split(' ')[0], org: `${x.title} · ${x.branch}`, by: 'Funke Adeyemi · HR manager', staffId: x.staffId, what, why } satisfies Invite])
      api.app.setFlag('admin:sent:' + key, t); api.app.setFlag('md:open:' + key, true)
      logIt(api, 'Requested a role', `${x.name} · ${x.staffId} · ${what}`, why)
      api.toast('Sent to the MD. The role starts when a super admin approves it.')
      api.nav(window.location.pathname.replace(/\/role$/, '') + window.location.search)
    },
    'A1.26|Reactivate account': '@A1.27', 'A1.27|Suspend account': '#A1.25', 'A1.25|Suspend': (api) => {
      const x = accountShown()
      if (!x) { api.close(); api.show('A1.26'); return }
      const why = (api.vals['Reason (needed)'] ?? '').trim()
      api.app.setFlag(SUSP, { ...suspended(api), [x.staffId]: { why, at: '03/12/2026, 10:30' } }); logIt(api, 'Suspended an account', `${x.name} · ${x.staffId}`, why)
      api.close(); api.toast(`${x.name}’s account is suspended. They have been notified.`)
    },
    'A1.30|Add a role': '~/users/ngozi/role', 'A1.36|Add a role': (api) => api.nav('/hr/settings/users/person/role' + window.location.search),
    'A1.32|Next: access end date': (api) => {
      const v = (k: string) => (api.vals[k] ?? '').trim(), who = { name: v('Full name'), org: v('Organisation'), by: v('Requested by') }
      if (norm(api.vals.Role ?? '') === 'Employee') { invite(api, { ...who, role: 'employee' }); api.toast(`Invite sent to ${who.name}. It lasts 14 days.`); api.nav('/hr/settings/users'); return }
      api.app.setFlag('admin:invitee', who); api.nav('/hr/settings/users/invite/end-date')
    },
    'A1.33|Send to the MD': (api) => {
      const who = { ...SAMPLE_INVITE, ...(api.app.s.flags['admin:invitee'] as Partial<Invite> | undefined), ends: api.vals['Access ends'] ?? '' }
      api.app.setFlag('admin:invitee', undefined)
      const sample = (Object.keys(SAMPLE_INVITE) as (keyof typeof SAMPLE_INVITE)[]).every((k) => who[k] === SAMPLE_INVITE[k])
      if (sample && !sampleReplaced(api.app.s.flags)) { ask('oluwaseun')(api); api.show('A1.35') }
      else api.nav('/hr/settings/users/auditor?who=' + invite(api, { ...who, role: 'auditor' }))
    },
    'A1.36|Contact a super admin': 'toast:Sent to Adebayo Okafor and Olumide Bankole. They will reply in the app.',
    'A2.10|HR officer · Kano': '~/roles/kano', 'A2.10|Create a role': '~/roles/new', 'A2.11|Delete role': '#A2.13',
    'A2.11|Save role': (api) => { const n = api.vals['Role name']?.trim(); if (n && window.location.pathname.endsWith('/roles/new')) add(api, ROLE, [n, `Staff records, leave, attendance, hiring and letters · ${(api.vals['Records it can open'] ?? 'Kano branch only').toLowerCase().replace('kano', 'Kano').replace('lagos hq', 'Lagos HQ')}`, 'No one yet']); api.show('A2.12', n ? { 'HR officer · Kano': n } : {}) },
    'A3.10|Staff loan': '~/approval-rules/staff-loan',
    'A3.11|Save chain': (api) => ((api.get<string[]>('steps') ?? []).length >= STEPS.length ? api.show('A3.13') : api.show('A3.12')),
    'A3.13|Add a step': (api) => { api.put('steps', []); api.reset('/approval-rules/staff-loan'); api.toast('The staff member’s line manager, HR and the MD are back on the chain.') },
    '*|New template': '~/templates/new', 'A4.10|Reference letter': '~/templates/reference', 'A4.18|HR letters': '~/templates/hr-letters', 'A4.21|HR letters': '~/templates/hr-letters', 'A4.12|Preview': '~/templates/reference/preview', 'A4.13|Back to editing': '~/templates/reference',
    'A4.12|Publish': publish, 'A4.16|Publish': publish, 'A4.13|Publish': '@A4.15',
    'A4.19|Save': '@A4.21',
    '*|Add branch': '~/structure/branch', '*|Add department': '~/structure/department', '*|Send 2027 plan to the MD': '@A5.13', '*|Download plan': (api) => api.sheet('Headcount_plan_2027.xlsx', 'Headcount plan 2027'),
    'A5.14|Add department': (api) => { const n = (api.vals['Department name'] ?? '').trim(), b = api.vals.Branches ?? ''; add(api, DEPT, [n, (api.vals.Head || 'No head yet').split(' · ')[0], '0', '0', b]); api.toast(`${n} added to ${b}. It is in the audit log.`); api.nav('/hr/settings/structure') },
    'A5.14|Add branch': (api) => { const n = (api.vals['Branch name'] ?? '').trim(); add(api, BRANCH, [n, (api.vals.Head || 'No head yet').split(' · ')[0]]); api.toast(`${n} added. Its departments can be added next.`); api.nav('/hr/settings/structure') },
    'A5.15|Edit': '~/profile/edit', 'A5.17|Save': (api) => { api.app.setFlag('admin:footer', api.vals['Payslip footer'] ?? 'Questions about your pay? Contact HR on +234 700 626 4367 or hr@mcgeorgeconsulting.com.'); api.toast('Employer profile saved. December payslips use the new footer.'); api.nav('/hr/settings/profile') },
    '*|Add leave type': '~/leave/new', '*|Add a holiday': '~/leave/holiday',
    'A6.12|Save': (api) => { const v = (k: string) => (api.vals[k] ?? '').trim(); const n = v('Name'); add(api, LEAVE, [n, `${v('Days a year')} · ${v('Pay').toLowerCase()}`, '—', v('Who approves')]); api.toast(`${n} leave added. Staff can request it from today.`); api.nav('/hr/settings/leave') },
    'A6.15|Add holiday': (api) => { const d = api.vals.Date ?? '', [dd, mm, yy] = d.split('/').map(Number); const day = new Date(yy, mm - 1, dd).toLocaleDateString('en-GB', { weekday: 'short' }); add(api, HOL, [`${day} ${d}`, (api.vals.Holiday ?? '').trim(), `${api.vals['Applies to'] ?? ''} · confirmed`]); api.toast('Holiday added to every calendar.'); api.nav('/hr/settings/leave?tab=Public holidays') },
    'A9.10|View plans': '~/plan',
    'A7.10|Export': (api) => api.sheet('Audit_log_2026-11-01_to_2026-12-03.xlsx', undefined, 'The export is logged too.'),
    'A8.10|Download records': (api) => api.sheet('Consent_records_2026-12.xlsx', 'Consent records', 'The download is in the audit log.'),
    'A8.11|Save rules': (api) => { api.put('rules', true); api.toast('Rules saved. They are in the audit log.') },
  },
  opts: {
    'Requested by': ['Chidi Nwosu · Finance manager', 'Funke Adeyemi · HR manager', 'Adebayo Okafor · MD'],
    Then: ['Move it to their acting officer', 'Move it to the next step', 'Keep reminding them'],
    'Start again': ['At 0001 every January', 'Never · keep counting'],
    Head: ['Funke Adeyemi · HR manager', 'Bala Usman · Head of Operations', 'Ngozi Eze · Head of Sales', 'Chidi Nwosu · Finance manager'],
    'Fiscal year': ['January to December', 'April to March'], Pay: ['Full pay', 'Half pay', 'No pay'], 'Applies to': ['Everyone', 'Lagos HQ', 'Kano branch'],
    'A7.10|Name': ['Anyone', 'Funke Adeyemi', 'Ibrahim Musa', 'Chiamaka Okeke', 'Adebayo Okafor', 'Chidi Nwosu', 'Ngozi Eze', 'Bala Usman', 'Tolulope Ade', 'Halima Bello'], When: ['01/11 – 31/12/2026', '03/12/2026', '01/12 – 03/12/2026'],
  },
  noFilter: ['Activity', 'When', 'Head', 'Branches'],
  go: (label, api) => {
    if (['A1.10', 'A1.11', 'A1.22', 'A1.23'].includes(api.frame)) {
      const i = invitesOf(api.app.s.flags).filter((x) => x.name === label).pop()
      if (i) return i.role === 'auditor' ? '~/users/auditor?who=' + i.key : `toast:${i.name} · ${i.org} · invited on 03/12/2026. The invite lasts 14 days.`
    }
    if (api.frame === 'A1.10') { const x = others(users(api)).find((y) => y.name === label); if (x) return '~/users/person?who=' + x.staffId }
    if (window.location.pathname.endsWith('/users/person') && label === 'View staff record') { const x = personShown(); return x && '/hr/staff/' + x.id }
    if (api.frame === 'A3.11' && STEPS.includes(label)) return (a) => { a.put('steps', [...(a.get<string[]>('steps') ?? []), label]); a.app.toast({ text: `${label.split(' · ')[0]} removed from the chain. Save to keep it.`, action: { label: 'Undo', onClick: () => a.put('steps', a.get<string[]>('steps') ?? []) } }) }
    if (api.frame === 'A7.10' && /^03\/12\/2026, 10:15/.test(label)) return '~/audit/bank-change'
    if (api.frame === 'A0.02' && label === 'Search settings') return undefined
    return undefined
  },
  tweak: (side0, api) => {
    let side = side0
    const f = api.frame, here = window.location.pathname
    const body = (fn: (b: Block) => Block | Block[] | null) => { side = { ...side, body: mapBlocks(side.body, fn) } }
    if (f === 'A0.02') {
      const waiting = users(api).filter((r) => is(r, 'Waiting')).length + invitesOf(api.app.s.flags).filter((i) => i.role === 'staff' && !dec(api, i.key)).length
      const q = (api.vals['Search settings'] ?? '').trim().toLowerCase()
      const extra: Block[] = q.length > 1 ? [{ t: 'Approval rules › Staff loan', s: 'Line manager → HR manager → MD · changed 03/12/2026', icon: 'ArrowsDownUp' }, { t: 'Company rules › Loan approval', s: 'Staff loans and salary advances also go to Adebayo Okafor (MD), any amount · set by the MD, view only', icon: 'Flag' }, { t: 'Memo templates › Loan request', s: 'Used for staff loans and salary advances', icon: 'NotePencil' }].filter((r) => `${r.t} ${r.s}`.toLowerCase().includes(q)).map((r): Block => ({ k: 'list', rows: [r] })) : []
      body((b) => b.k === 'list' ? { ...b, rows: b.rows.map((r) => r.t === 'Users' ? { ...r, s: `207 people can sign in${waiting ? ` · ${waiting} waiting for the MD` : ''}` } : r) } : b)
      const search: Block = { k: 'field', l: 'Search settings', v: 'Users, loans, templates…' }
      if (!q) side = { ...side, body: [search, ...side.body] }
      else {
        const hits = [...extra.flatMap((b) => (b.k === 'list' ? b.rows : [])), ...side.body.flatMap((b) => (b.k === 'list' ? b.rows : [])).filter((r) => `${r.t} ${r.s ?? ''}`.toLowerCase().includes(q))]
        side = { ...side, body: [search, { k: 'body2', x: hits.length ? `${hits.length} setting${hits.length === 1 ? ' matches' : 's match'} “${api.vals['Search settings']}”.` : `No setting matches “${api.vals['Search settings']}”. Try another search term.` }, ...(hits.length ? [{ k: 'list', rows: hits } as Block] : [])] }
      }
    }
    if (['A1.10', 'A1.11', 'A1.22', 'A1.23', 'A1.29'].includes(f)) {
      const named = users(api), v = norm(api.view ?? 'All'), all = [...named, ...others(named).map((x): Cell[] => [[x.name, x.staffId], ROLE_OF[x.name] ?? 'Employee', lastSeen(x.staffId), { b: 'Active' }])].map((r) => withAccount(api, r)), n = { All: all.length, Waiting: all.filter((r) => is(r, 'Waiting')).length, Invited: all.filter((r) => is(r, 'Invited')).length, Suspended: all.filter((r) => is(r, 'Suspended')).length }
      if (f === 'A1.10' || f === 'A1.11') {
        const rows = f === 'A1.11' || v === 'Waiting' ? all.filter((r) => is(r, 'Waiting')) : v === 'Suspended' ? all.filter((r) => is(r, 'Suspended')) : v === 'Invited' ? all.filter((r) => is(r, 'Invited')) : all
        if (f === 'A1.10' && v === 'All') side = { ...side, body: side.body.flatMap((b): Block[] => b.k === 'table' || b.k === 'list' ? [{ k: 'field', l: 'Search users', v: 'Name or staff ID' }, b] : [b]) }
        side = rows.length ? setRows(side, rows, 0, () => 'UserCircle') : { ...side, body: side.body.map((b): Block => b.k === 'table' || b.k === 'list' ? { k: 'state', type: 'empty', icon: 'Users', t: v === 'Suspended' ? 'No suspended accounts' : 'No pending requests', x: v === 'Suspended' ? 'Accounts you suspend show here.' : 'Admin access you request shows here until a super admin decides.' } : b).filter((b) => !(b.k === 'alert' && f === 'A1.11')) }
      } else if (!n.Invited && f !== 'A1.29') side = { ...side, body: side.body.flatMap((b): Block[] => b.k === 'list' ? [{ k: 'state', type: 'empty', icon: 'Users', t: 'No open invites', x: 'People you invite show here until they activate their account.' }] : b.k === 'alert' || b.k === 'buttons' ? [] : [b]) }
      if (f === 'A1.22' || f === 'A1.23') {
        const more = invitesOf(api.app.s.flags).filter((i) => i.role === 'employee').map((i): RowData => ({ icon: 'UserCircle', t: i.name, s: `${i.org} · Employee · invited 03/12/2026`, badge: ['neutral', 'Not activated'], chev: 1 }))
        const gone = api.app.s.flags['admin:invite'] === 'gone'
        if (more.length) side = { ...side, body: side.body.filter((b) => !gone || (b.k !== 'alert' && b.k !== 'buttons')).map((b): Block => b.k === 'list' ? { ...b, rows: [...(gone ? [] : b.rows), ...more] } : b) }
      }
      side = setCounts(side, n)
    }
    if (f === 'A1.36' && here.endsWith('/users/person')) {
      const x = personShown()
      if (x) side = { ...side, h1: x.name, title: x.name, body: [{ k: 'details', rows: [['Name', `${x.name} · ${x.title} · ${x.branch} · ${x.staffId}`], ['Roles', rolesOf(api, x.name, x.staffId).join(', ')], ['Last activity', lastSeen(x.staffId)], ['Status', 'Active']] },
        ...(SUPER.includes(x.name) ? [{ k: 'alert', tone: 'info', x: 'Only WorkMerate and the other super admin can change a super admin’s roles or suspend their account.' } as Block] : []),
        { k: 'buttons', items: [...(SUPER.includes(x.name) ? [] : [{ l: 'Add a role', v: 'primary' }, { l: 'Suspend account', v: 'secondary' }]), { l: 'View staff record', v: 'secondary' }] }] }
    }
    if (f === 'A1.14') {
      const x = accountShown()
      side = blankForm(x && x.name !== 'Hauwa Sani' ? swap(side, { 'Hauwa Sani': x.name }) : side, ['Reason for the role'])
    }
    if (f === 'A1.16' || f === 'A1.18' || f === 'A1.20' || f === 'A1.30') side = { ...side, body: side.body.some((b) => b.k === 'buttons') ? mapBlocks(side.body, (b) => b.k === 'buttons' ? { ...b, items: [...b.items, { l: 'Suspend account', v: 'secondary' }] } : b) : [...side.body, { k: 'buttons', items: [{ l: 'Suspend account', v: 'secondary' }] }] }
    if (['A1.12', 'A1.16', 'A1.18', 'A1.20', 'A1.30', 'A1.36'].includes(f)) {
      const x = accountShown(), off = x && suspended(api)[x.staffId], ask1 = x && roleAsks(api.app.s.flags, x.staffId)[0], ans = ask1 && dec(api, ask1.key)
      if (x && f === 'A1.30' && ask1 && ans?.status === 'approved') body((b) => b.k === 'list' ? { ...b, rows: [...b.rows, ...roleAsks(api.app.s.flags, x.staffId).filter((i) => dec(api, i.key)?.status === 'approved').reverse().map((i): RowData => ({ icon: 'IdentificationCard', t: i.what!, s: `Approved by the MD · ${dec(api, i.key)!.at}` }))] } : b)
      if (ask1) side = { ...side, body: [ans ? { k: 'alert', tone: ans.status === 'approved' ? 'success' : 'error', title: ans.status === 'approved' ? 'Role approved by the MD' : 'Role declined by the MD', x: ans.status === 'approved' ? `${ask1.what} · ${ans.at}` : `${ask1.what} · ${ans.text ?? 'No reason given'}` } : { k: 'alert', tone: 'warning', title: 'Waiting for the MD', x: `${ask1.what} · sent 03/12/2026. ${ask1.first} keeps their present access until then.` }, ...side.body] }
      if (ask1 && !ans) body((b) => b.k === 'buttons' ? { ...b, items: b.items.filter((i) => i.l !== 'Add a role') } : b)
      if (x && off) {
        side = { ...side, body: [{ k: 'alert', tone: 'error', title: 'Account suspended', x: `${x.name.split(' ')[0]} cannot sign in. Suspended by Funke Adeyemi · ${off.at}. Reason: ${off.why}` }, ...side.body] }
        body((b) => b.k === 'buttons' ? { ...b, items: [{ l: 'Reactivate account', v: 'primary' }, ...b.items.filter((i) => i.l !== 'Suspend account' && i.l !== 'Add a role')] } : b.k === 'details' ? { ...b, rows: b.rows.map(([k, v]): [string, string] => k === 'Status' ? [k, 'Suspended'] : [k, v]) } : b)
      }
    }
    if (f === 'A1.16' || f === 'A1.18' || f === 'A1.20' || f === 'A1.35') {
      const inv = f === 'A1.35' ? openInvite(api) : undefined, d = dec(api, inv?.key ?? (f === 'A1.35' ? 'oluwaseun' : 'hauwa'))
      if (d) body((b) => b.k === 'details' ? { ...b, rows: b.rows.map(([k, v]): [string, string] => /^(Approved by|Decided by)$/.test(k) ? [k, `Adebayo Okafor (MD) · ${d.at}`] : k === 'His reason' && d.text ? [k, d.text] : [k, v]) } : b)
      if (f === 'A1.35' && d) body((b) => b.k === 'hero' ? { ...b, tone: d.status === 'approved' ? 'success' : 'error', icon: d.status === 'approved' ? 'CheckCircle' : 'XCircle', t: d.status === 'approved' ? 'Approved by the MD' : 'Declined by the MD', x: d.status === 'approved' ? 'Oluwaseun Adebayo has been invited. The access is read only and ends on 31/03/2027 automatically.' : `Nothing was sent to Oluwaseun Adebayo.${d.text ? ` “${d.text}”` : ''}` } : b)
      if (f === 'A1.35' && d) side = { ...side, h1: d.status === 'approved' ? 'Approved' : 'Declined', title: d.status === 'approved' ? 'Approved' : 'Declined' }
      if (inv) side = swap(side, { [SAMPLE_INVITE.name]: inv.name, PKF: inv.org, [SAMPLE_INVITE.ends]: inv.ends!, 'Chidi Nwosu · 30/11/2026': `${requester(inv)} · 03/12/2026` })
    }
    if (f === 'A1.38' && dec(api, 'yetunde')) body((b) => b.k === 'alert' ? { ...b, x: dec(api, 'yetunde')!.status === 'approved' ? `Adebayo Okafor (MD) renewed her secretary access for 2027 on ${dec(api, 'yetunde')!.at}.` : 'The MD did not renew her secretary access. It stops on 31/12/2026 and she keeps her employee access.' } : b)
    if (f === 'A1.26') body((b) => b.k === 'buttons' ? { ...b, items: [{ l: 'Reactivate account', v: 'primary' }, ...b.items] } : b)
    if (f === 'A3.14') body((b) => b.k === 'details' ? { ...b, rows: [...b.rows, ...ruleRows(actingRules(api.app.s.flags)).map(([k, v]): [string, string] => [`Acting appointment · ${k.toLowerCase().startsWith('all ') ? k.toLowerCase() : k}`, v])] } : b)
    if (f === 'A1.27') side = { ...side, body: [...side.body, { k: 'buttons', items: [{ l: 'Suspend account', v: 'danger' }] }] }
    if (f === 'A2.11') {
      if (here.endsWith('/roles/new')) side = rename(blank(side, ['Role name']), 'Create a role')
      else side = { ...side, body: [...side.body, { k: 'buttons', items: api.mobile ? [] : [{ l: 'Delete role', v: 'danger' }] }] }
      if (here.endsWith('/roles/new')) body((b) => b.k === 'select' ? { ...b, help: undefined } : b)
      if (api.mobile && !here.endsWith('/roles/new')) { const bs = side.body.filter((b) => b.k !== 'buttons'), last = side.body.filter((b) => b.k === 'buttons').flatMap((b) => (b.k === 'buttons' ? b.items : [])); side = { ...side, body: [...bs, { k: 'buttons', items: [...last, { l: 'Delete role', v: 'danger' }] }] } }
    }
    if (f === 'A3.11') { const gone = api.get<string[]>('steps') ?? []; body((b) => b.k === 'list' ? (gone.length >= STEPS.length ? { k: 'body2', x: 'No steps yet.' } : { ...b, rows: b.rows.filter((r) => !gone.includes(r.t)) }) : b) }
    if (f === 'A4.12' && here.endsWith('/templates/new')) side = rename(blank(side, ['Template name', 'Letter text']), 'New template')
    if (f === 'A5.14' && !here.endsWith('/structure/branch')) side = blankForm(side)
    if (f === 'A6.12') side = blankForm(side, ['Pay'])
    if (f === 'A6.15') side = blankForm(side, ['Applies to'])
    if (f === 'A1.32') side = blankForm(side, ['Requested by'])
    if (f === 'A1.33') side = blankForm(side)
    if (f === 'A5.14' && here.endsWith('/structure/branch')) {
      side = rename({ ...side, acts: side.acts?.map((x) => ({ ...x, l: x.l.replace('department', 'branch') })) }, 'Add a branch')
      body((b) => b.k === 'field' ? { ...b, l: 'Branch name', v: '' } : b.k === 'select' ? (b.l === 'Branches' ? null : { ...b, l: 'Head', v: '' }) : b.k === 'body2' ? { ...b, x: 'Add the branch first, then the departments that work there.' } : b.k === 'buttons' ? { ...b, items: b.items.map((x) => ({ ...x, l: x.l.replace('department', 'branch') })) } : b)
    }
    if (f === 'A5.10') for (const dept of added(api, DEPT)) {
      let done = false
      body((b) => {
        if (b.k === 'table') { const i = b.rows.findIndex((r) => (Array.isArray(r[0]) ? r[0][0] : String(r[0])).startsWith(dept[4].startsWith('Kano') ? '\u0000' : 'Kano branch')); const at = i < 0 ? b.rows.length : i; return { ...b, rows: [...b.rows.slice(0, at), ['    ' + dept[0], dept[1], dept[2], dept[3]], ...b.rows.slice(at)] } }
        if (b.k === 'list' && !done) { done = true; return { ...b, rows: [...b.rows, { t: dept[0], s: `${dept[1]} · 0 of 0`, icon: 'TreeStructure' }] } }
        return b
      })
    }
    if (f === 'A5.10') for (const [n, head] of added(api, BRANCH)) {
      const phone = !side.body.some((b) => b.k === 'table')
      if (phone) side = { ...side, body: [...side.body.filter((b) => b.k !== 'alert' && b.k !== 'buttons'), { k: 'label', x: `${n} · 0 of 0 places filled` }, { k: 'list', rows: [{ t: 'No departments yet', s: `Head: ${head}`, icon: 'TreeStructure' }] }, ...side.body.filter((b) => b.k === 'alert' || b.k === 'buttons')] }
      else body((b) => b.k === 'table' ? { ...b, rows: [...b.rows, [[n, head], '', '0', '0']] } : b)
    }
    if (f === 'A2.10' || f === 'A4.10') {
      const more = added(api, f === 'A2.10' ? ROLE : TPL)
      let done = false
      body((b) => {
        if (b.k === 'table') return { ...b, rows: [...b.rows, ...more.map((r): Cell[] => (f === 'A2.10' ? [...r, { b: 'Custom' }] : r))] }
        if (b.k === 'list' && !done) { done = true; return { ...b, rows: [...b.rows, ...more.map((r) => ({ t: r[0], s: f === 'A2.10' ? `${r[1]} · ${r[2]}` : `${r[1]} · signed by ${r[2]}`, icon: f === 'A2.10' ? 'IdentificationCard' : 'Certificate' }))] } }
        return b
      })
      if (f === 'A4.10' && more.length) side = setCounts(side, { 'Letter templates': 9 + more.length })
    }
    const footer = api.app.s.flags['admin:footer'] as string | undefined
    const prof = api.get<Record<string, string>>('kept:/profile/edit')
    if (f === 'A5.15' && prof) body((b) => b.k === 'details' ? { ...b, rows: b.rows.map(([k, v]): [string, string] => [k, prof[k] ?? v]) } : b)
    if (f === 'A3.12') { const v = api.get<Record<string, string>>('kept:/approval-rules/staff-loan') ?? {}; body((b) => b.k === 'details' ? { ...b, rows: [['Remind them after', v['Remind them after'] ?? '2 working days'], ['Then', v.Then ?? 'Move it to their acting officer'], ...b.rows.slice(1)] } : b) }
    if (f === 'A5.15' && footer) body((b) => b.k === 'details' ? { ...b, rows: [...b.rows.map(([k, v]): [string, string] => k === 'Payslip branding' ? [k, `McGeorge logo · footer: “${footer}”`] : [k, v]), ['Changed by', 'Funke Adeyemi · 03/12/2026, 09:20']] } : b)
    const lvs = added(api, LEAVE), hols = added(api, HOL)
    if (f === 'A6.10' && lvs.length) {
      for (const lv of lvs) body((b) => b.k === 'table' ? { ...b, rows: [...b.rows, lv] } : b.k === 'list' ? { ...b, rows: [...b.rows, { t: lv[0], s: `${lv[1]} · ${lv[3]} approves`, icon: 'CalendarBlank', badge: ['success', 'New'] }] } : b)
      side = setCounts(side, { 'Leave types': 6 + lvs.length })
    }
    if (f === 'A6.11' && hols.length) {
      for (const hol of hols) body((b) => b.k === 'table' ? { ...b, rows: [hol, ...b.rows] } : b.k === 'list' ? { ...b, rows: [{ t: `${hol[0]} · ${hol[1]}`, s: hol[2], icon: 'CalendarCheck', badge: ['success', 'Added'] }, ...b.rows] } : b)
      side = { ...side, body: [...side.body, { k: 'alert', tone: 'info', x: 'Anyone with approved leave that day has the day credited, and they are notified.' }] }
    }
    if (f === 'A7.10') {
      // Account numbers shown to the people who pay by hand, newest first.
      const views = accountViews(api.app.s.flags).map((v): Entry => { const [when, who, what, rec, why] = v as [string, [string, string], string, string, string]; return [when, who[0], who[1], what, rec, why] })
      body((b) => b.k === 'select' && b.l === 'When' ? { ...b, v: b.v.replace('03/12/2026', '31/12/2026') } : b)
      const re = WHAT[api.vals.Activity ?? ''], when = api.vals.When
      const day = when === '03/12/2026' ? /^03\/12/ : when?.startsWith('01/12') ? /^0[1-3]\/12/ : undefined
      const rows = [...views, ...((api.app.s.flags[LOG] as Entry[] | undefined) ?? []), ...AL.auditLog(FIRST_LOG, D.directory({}))].filter((r) => (!re || re.test(r[3])) && (!day || day.test(r[0])))
      body((b) => b.k === 'table' ? { ...b, rows: rows.map((r): Cell[] => [r[0], [r[1], r[2]], r[3], r[4], r[5]]) }
        : b.k === 'list' ? { ...b, rows: rows.map((r): RowData => ({ icon: 'ClockCounterClockwise', t: r[3], s: `${r[0]} · ${r[1]} · ${r[4]}${r[5] ? ` · “${r[5]}”` : ''}` })) }
        : b.k === 'body2' && b.x.startsWith('Showing') ? null : b)
    }
    if (f === 'A8.11' && api.get('rules')) body((b) => b.k === 'alert' ? { k: 'alert', tone: 'info', x: 'After the time set, data is deleted or anonymised automatically. You are shown a list a week before, and can hold anything under investigation.' } : b)
    return side
  },
  ovWords: (ov) => {
    const x = ov === 'A1.25' ? accountShown() : undefined, first = x?.name.split(' ')[0]
    return x && { 'Suspend Peter’s account?': `Suspend ${first}’s account?`, 'Peter cannot sign in while his account is suspended. His records, pay and leave do not change.': `${first} cannot sign in while the account is suspended. Their records, pay and leave do not change.`, 'Requested by Ngozi Eze while a staff matter is investigated.': '' }
  },
  onPage: (api) => {
    // The MD answers about 20 seconds later, unless a super admin decides in their own portal first.
    const invites = invitesOf(api.app.s.flags)
    const w = ['hauwa', 'oluwaseun', ...invites.map((i) => i.key)].find((x) => sent(api, x) && !dec(api, x))
    if (!w || api.here('adebayo') || api.here('olumide')) return
    const no = api.app.account?.md === 'rejected'
    const t = setTimeout(() => {
      api.app.setFlag('md:dec:' + w, { status: no ? 'rejected' : 'approved', text: no ? (w === 'hauwa' ? 'Give her employee access for her first month, then submit the request again.' : (inviteOf(api.app.s.flags, w)?.role === 'staff' ? 'Their present access is enough for now. Submit the request again next quarter.' : `Ask ${inviteOf(api.app.s.flags, w)?.org ?? 'PKF'} for their engagement letter first.`)) : undefined, at: '03/12/2026, 09:15', t: Date.now() })
      if (w === 'hauwa' || w === 'oluwaseun') api.reset(w === 'hauwa' ? '/users/hauwa' : '/users/auditor')
    }, Math.max(0, sent(api, w)! + 20000 - Date.now()))
    return () => clearTimeout(t)
  },
}
