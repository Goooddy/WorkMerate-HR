// Search. Figma has no design for search results yet (RESERVATIONS #38), so this is a modest stand-in:
// a list under the bar on a computer, a full-screen page on the phone. Searches pages, memos, payslips and her requests.
import { recPath } from '../data/memos'
import { docRows } from '../screens/memos/HrDocs'
import { portalOf } from '../portal/registry'
import { packTitle, packsOf } from '../data/packs'
import { portalHits } from '../portal/find'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { MagnifyingGlassIcon, XIcon, ClockCounterClockwiseIcon, ArrowRightIcon, FileTextIcon, ReceiptIcon, ClipboardTextIcon, MegaphoneIcon } from '@phosphor-icons/react'
import { useApp, type AppState } from '../store/app'
import { paidIn2026, previews } from '../screens/pay/Payslips'
import { earlierSlips } from '../data/earlierPay'
import { CIRCULAR } from '../screens/memos/Circular'
import { onPlan, STATUS_LABEL, STATUS_TONE } from '../data/requests'
import { menuName } from './menuNames'
import { Badge, Row } from './ui'
import { addedRow, addedStaff } from '../data/contracts'
import { HR_SEARCH_HALIMA, HR_STAFF_SEARCH, HR_PAGES } from '../data/hr'
import { hrDecision, loanGone } from '../screens/hr/state'
import { flowState } from '../screens/pay/state'
import { payReady, storyLoanReq } from '../data/loans'
import { GlobeIcon, UserIcon, UserListIcon, BriefcaseIcon, CertificateIcon, HandCoinsIcon, BankIcon, PercentIcon, StampIcon } from '@phosphor-icons/react'
import { CANDS, REC_JOBS_SEARCH, STAGE_TONE, STAGE_WORD } from '../data/rec'
import { offerOf, stageOf, timeOf } from '../screens/rec/state'
import { waitingList } from '../screens/md/state'
import { companies, companyHome, companyOf } from '../data/group'
import { EPC_STAFF, GROUP_REPORTS } from '../data/epc'

export interface Hit { group: string; title: string; sub: string; to: string; icon: ReactNode; status?: string; tone?: string; date?: string }

const PAGES: [string, string, string, string?, string?][] = [
  ['Home', '/', 'Home', 'dashboard start'],
  ['Request leave', '/leave/new', 'Leave', 'holiday annual sick casual off days'],
  ['Leave balance', '/leave/balance', 'Leave', 'days left annual'],
  ['Clock in', '/clock', 'My time', 'attendance clock out overtime'],
  ['My times', '/clock/times', 'My time', 'attendance hours late'],
  ['Requests', '/requests', 'Requests', 'track status'],
  ['Payslips', '/payslips', 'My pay', 'salary pay slip net'],
  ['Tax summary', '/tax', 'My pay', 'PAYE income tax'],
  ['Claim rent relief', '/tax/rent-relief', 'My pay', 'tax rent'],
  ['Tax reliefs', '/me/tax-reliefs', 'My pay', 'life insurance mortgage home loan interest'],
  ['My contract', '/me/contract', 'My file', 'terms notice'],
  ['Loans and advances', '/loans', 'My pay', 'loan borrow salary advance', 'full'],
  ['Apply for a staff loan', '/loans/staff', 'My pay', 'loan borrow', 'full'],
  ['Salary advance', '/loans/advance', 'My pay', 'advance borrow', 'full'],
  ['Cooperative', '/cooperative', 'My pay', 'savings coop', 'full'],
  ['Expenses', '/expenses', 'My pay', 'claim receipt refund'],
  ['New expense claim', '/requests/new/expense', 'My pay', 'claim receipt refund'],
  ['Contribution passport', '/passport', 'My pay', 'pension NHF PAYE contributions'],
  ['Letters', '/letters', 'My file', 'employment letter certificate'],
  ['Request a letter', '/requests/new/letter', 'My file', 'employment letter embassy visa bank'],
  ['Memos', '/memos', 'My file', 'circulars internal memos'],
  ['Documents', '/me/documents', 'My file', 'certificates upload id'],
  ['Me', '/me', 'My profile', 'profile account'],
  ['Personal details', '/me/details', 'My profile', 'phone address next of kin email'],
  ['Beneficiaries', '/me/beneficiaries', 'My profile', 'group life'],
  ['Bank account', '/me/bank', 'My profile', 'change bank account'],
  ['Pension', '/me/pension', 'My profile', 'RSA PFA retirement'],
  ['National Housing Fund (NHF)', '/me/nhf', 'My profile', 'nhf housing'],
  ['Tax ID and NIN', '/me/tax-id', 'My profile', 'TIN NIN BVN'],
  ['Job', '/me/job', 'My profile', 'grade title manager'],
  ['My assets', '/me/assets', 'My profile', 'laptop id card'],
  ['My insurance', '/me/insurance', 'My profile', 'HMO health life'],
  ['Appraisals', '/appraisals', 'My growth', 'review performance self-review'],
  ['My goals', '/appraisals/goals', 'My growth', 'targets'],
  ['Training', '/training', 'My growth', 'course learning'],
  ['Request training', '/requests/new/training', 'My growth', 'course'],
  ['Raise a concern', '/requests/new/concern', 'Help', 'whistleblow report grievance'],
  ['Ask a question', '/me/ask', 'Help', 'help faq'],
  ['Refer someone for a job', '/me/refer', 'More', 'referral vacancy'],
  ['Resign', '/me/resign', 'More', 'leave the company quit'],
  ['Your settings', '/me/settings', 'Settings', 'dark light theme'],
  ['Notification settings', '/me/notifications', 'Settings', 'email sms'],
  ['Sign-in and security', '/me/security', 'Settings', 'password devices'],
  ['Privacy and consent', '/me/privacy', 'Settings', 'data location'],
]

/** HR manager (S9 · 03): staff, their requests, letters and memos, and HR pages. Pay and bank details stay hidden. */
function hrHits(s: AppState, has: (h: string) => boolean): Hit[] {
  const out: Hit[] = []
  HR_STAFF_SEARCH.forEach((p) => { if (has(`${p.title} ${p.sub}`)) out.push({ group: 'Staff', title: p.title, sub: p.sub, to: p.to, icon: <UserIcon /> }) })
  addedStaff(s.flags).map(addedRow).forEach((r) => { if (has(`${r.name} ${r.title} ${r.staffId}`)) out.push({ group: 'Staff', title: r.name, sub: `${r.title} · ${r.dept}, ${r.branch} · ${r.staffId}`, to: `/hr/staff/${r.id}`, icon: <UserIcon /> }) })
  if (has('halima bello')) {
    HR_SEARCH_HALIMA.requests.forEach((r) => {
      const d = 'ap' in r && r.ap ? hrDecision(s, r.ap) : undefined
      if (!d && 'ap' in r && r.ap && loanGone(s, r.ap, 'hr')) return
      const status = d ? (d.status === 'approved' ? 'Done' : d.status === 'rejected' ? 'Not approved' : 'Returned') : r.status
      const tone = d ? (d.status === 'approved' ? 'success' : d.status === 'rejected' ? 'error' : 'warning') : r.tone
      out.push({ group: 'Requests', title: r.title, sub: d ? `Decided by you · ${d.at.slice(0, 10)}` : r.sub, to: 'ap' in r && r.ap ? `/hr/approvals/${r.ap}` : (r as { to: string }).to, icon: <ClipboardTextIcon />, status, tone })
    })
    HR_SEARCH_HALIMA.letters.forEach((l) => out.push({ group: 'Letters and memos', title: l.title, sub: l.sub, to: l.to, icon: <FileTextIcon /> }))
  }
  HR_PAGES.forEach(([title, to, sec, k]) => { if (has(`${title} ${sec} ${k}`)) out.push({ group: 'Pages', title, sub: sec, to, icon: <ArrowRightIcon /> }) })
  return out
}

/** Recruitment (R4 · 03): candidates, jobs, requisitions and offers only. Staff records aren't open to recruiters. */
function recHits(s: AppState, has: (h: string) => boolean): Hit[] {
  const out: Hit[] = []
  const JOB: Record<string, string> = { '021': 'Sales officer · Kano (MCG/SAL/2026/021)', '093': 'Store keeper · Kano (MCG/OPS/2026/093)', '029': 'Sales officer · Kano (MCG/SAL/2026/029)' }
  CANDS.forEach((c) => {
    if (!has(`${c.name} ${c.now} ${JOB[c.job]}`)) return
    const st = stageOf(s.flags, c)
    const t = timeOf(s.flags, c.id)
    out.push({ group: 'Candidates', title: c.name, sub: `${JOB[c.job]}${st === 'interview' && t ? ` · interview today, ${t}` : ''}`, to: `/rec/candidates/${c.id}`, icon: <UserListIcon />, status: STAGE_WORD[st], tone: STAGE_TONE[st] })
  })
  ;[...docRows(s, 'tolulope').map((d) => ({ title: d.title, sub: d.meta, to: recPath(d.to) })), { title: 'Staff engagement survey', sub: 'Survey · closes 11/12/2026', to: '/rec/memos/survey' }, { title: 'Christmas closure', sub: 'Circular · MCG/ADM/2026/044', to: '/rec/memos/old/christmas-closure' }, { title: 'Overtime policy', sub: 'Circular · MCG/HR/2026/0158', to: '/rec/memos/old/overtime-policy' }]
    .forEach((m) => { if (has(`${m.title} ${m.sub} memo circular`)) out.push({ group: 'Memos', ...m, icon: <FileTextIcon /> }) })
  REC_JOBS_SEARCH.forEach((j) => { if (has(`${j.title} ${j.sub} job requisition`)) out.push({ group: 'Jobs', title: j.title, sub: j.sub, to: j.to, icon: <BriefcaseIcon /> }) })
  ;(['khadija', 'aminu'] as const).forEach((w) => {
    const o = offerOf(s.flags, w)
    const name = w === 'khadija' ? 'Khadija Umar' : 'Aminu Bello'
    if (o && has(`${name} offer letter`)) out.push({ group: 'Offers', title: `${name} · Sales officer, Kano`, sub: w === 'khadija' ? 'Memo MCG/HRM/2026/446' : 'Memo MCG/HRM/2026/447', to: `/rec/offers/${w}`, icon: <CertificateIcon /> })
  })
  return out
}

/** Payroll and finance (S9 · 03): staff pay records, loans, bank and pay changes, and payroll pages. */
const PAY_PAGES: [string, string, string, string][] = [
  ['Pay runs', '/payroll/runs', 'Payroll', 'december run payroll'],
  ['Single payslips', '/payroll/runs/payslips', 'Payroll', 'one person payslip'],
  ['Salary rules', '/payroll/structures/rules', 'Payroll', 'allowance deduction rule'],
  ['One-off payments', '/payroll/runs/oneoff', 'Payroll', 'arrears bonus'],
  ['Acting allowances', '/payroll/runs/acting', 'Payroll', 'acting appointment supervisor'],
  ['Leavers', '/payroll/runs/leavers', 'Payroll', 'final settlement tunde'],
  ['Salary structures', '/payroll/structures', 'Payroll', 'grade step'],
  ['Loans and advances', '/payroll/loans', 'Payroll', 'loan salary advance'],
  ['Cooperative', '/payroll/cooperative', 'Payroll', 'society savings'],
  ['Expenses', '/payroll/expenses', 'Payroll', 'claims'],
  ['Statutory', '/payroll/statutory', 'Company', 'PAYE pension NHF remittance'],
  ['Reports', '/payroll/reports', 'Company', 'payroll cost'],
  ['Journals', '/payroll/journals', 'Accounting', 'export ledger'],
  ['Reconciliation', '/payroll/reconciliation', 'Accounting', 'bank close period'],
]
/** Where Halima's ₦600,000 loan is, as payroll sees it. */
function payLoanStatus(s: AppState): { status: string; tone: string } {
  const f = flowState(s.flags, 'loan'), st = storyLoanReq(s)?.status
  if (f === 'approved') return { status: 'Paid 09/12/2026', tone: 'success' }
  if (f === 'chidi') return { status: 'With Chidi Nwosu', tone: 'info' }
  if (payReady(s, 'loan')) return { status: 'To be paid', tone: 'warning' }
  return st === 'waiting' ? { status: 'Waiting for approval', tone: 'warning' } : { status: st === 'rejected' ? 'Not approved' : 'Closed', tone: st === 'rejected' ? 'error' : '' }
}
function payHits(s: AppState, has: (h: string) => boolean): Hit[] {
  const out: Hit[] = []
  if (has('Halima Bello Customer service officer Operations Kano MCG-0187')) {
    out.push({ group: 'Staff', title: 'Halima Bello', sub: 'Customer service officer · Operations, Kano · MCG-0187', to: '/payroll/runs/dec/register', icon: <UserIcon /> })
    out.push(
      { group: 'Pay and loans', title: 'December 2026 payslip (draft)', sub: 'Net ₦390,484.53 · leave allowance and overtime', to: '/payroll/runs/dec/register', icon: <ReceiptIcon /> },
      { group: 'Pay and loans', title: 'Staff loan · ₦600,000.00', sub: 'Repayments from January 2027', to: '/payroll/loans/halima', icon: <HandCoinsIcon />, ...payLoanStatus(s) },
      { group: 'Pay and loans', title: 'Bank account · Access Bank ••••7781', sub: 'Approved 04/12 · used from December pay', to: '/payroll/runs/dec', icon: <BankIcon />, status: 'Applied', tone: 'success' },
      { group: 'Changes that affect pay', title: 'Rent relief · tenancy agreement', sub: 'From January 2027 · checked 08/12/2026', to: '/payroll/approvals/rent/halima', icon: <PercentIcon />, status: 'Applied', tone: 'success' },
      { group: 'Changes that affect pay', title: 'National Housing Fund (NHF) stopped', sub: 'From January 2027 · recorded 05/12, 18:55', to: '/payroll/approvals/nhf-halima', icon: <PercentIcon /> },
    )
  }
  PAY_PAGES.forEach(([title, to, sec, k]) => { if (has(`${title} ${sec} ${k}`)) out.push({ group: 'Pages', title, sub: sec, to, icon: <ArrowRightIcon /> }) })
  return out
}

/** MD (M1 · 11): people, approvals waiting on him, memos, and the MD pages. */
const MD_PAGES: [string, string, string, string][] = [
  ['Approvals', '/md/approvals', 'MD', 'second approval waiting done'],
  ['Memos', '/md/memos', 'MD', 'sign circular internal memos'],
  ['Compliance', '/md/compliance', 'Company', 'NHF PAYE pension NSITF certificate remittance'],
  ['Tender packs', '/md/tender-packs', 'Company', 'FCT water board'],
  ['Reports', '/md/reports', 'Company', 'payroll cost'],
  ['Company rules', '/md/rules', 'Admin', 'limit second approver'],
  ['Acting rules', '/md/rules/acting', 'Admin', 'acting appointment allowance longest period role'],
  ['Admin users', '/md/admin-users', 'Admin', 'auditor accounts'],
  ['Plan and billing', '/md/plan', 'Admin', 'invoice'],
  ['Support access', '/md/support', 'Admin', 'workmerate'],
  ['Audit log', '/md/audit', 'Admin', 'signed'],
  ['Delegate approvals', '/md/delegate', 'Me', 'acting officer'],
]
function mdHits(s: AppState, has: (h: string) => boolean): Hit[] {
  const out: Hit[] = []
  if (has('Tunde Bakare Sales officer Kano leaving')) out.push({ group: 'People', title: 'Tunde Bakare · Sales officer', sub: 'Sales · Kano · leaving 31/12/2026', to: '/md/people', icon: <UserIcon /> })
  if (has('Halima Bello Customer service officer Operations Kano MCG-0187')) out.push({ group: 'People', title: 'Halima Bello · Customer service officer', sub: 'Operations · Kano · MCG-0187', to: '/md/people', icon: <UserIcon /> })
  waitingList(s).forEach((w) => { if (has(`${w.title} ${w.line}`)) out.push({ group: 'Awaiting your action', title: w.title, sub: w.line, to: w.to, icon: <StampIcon />, status: w.badge, tone: w.tone || undefined }) })
  if (has('Final settlement Tunde Bakare memo')) out.push({ group: 'Memos', title: 'Final settlement · Tunde Bakare', sub: 'From Ibrahim Musa · 21/12/2026, 14:30', to: '/md/approvals/md-settle', icon: <FileTextIcon /> })
  if (has('Resignation Tunde Bakare memo')) out.push({ group: 'Memos', title: 'Resignation · Tunde Bakare', sub: 'Accepted by Ngozi Eze · 02/12/2026', to: '/md/memos', icon: <FileTextIcon /> })
  if (has('Sales team end-of-year review day memo MCG/SAL/2026/031')) out.push({ group: 'Memos', title: 'Sales team end-of-year review day', sub: 'MCG/SAL/2026/031 · signed for you', to: '/md/memos/031', icon: <FileTextIcon /> })
  if (has('New closing time Kano branch circular MCG/ADM/2026/208')) out.push({ group: 'Memos', title: 'New closing time for the Kano branch', sub: 'Circular MCG/ADM/2026/208 · 87 of 89', to: '/md/memos/circular', icon: <MegaphoneIcon /> })
  packsOf(s.flags).filter((p) => p.sent).forEach((p) => { if (has(`${packTitle(s.flags, p)} tender pack ${p.ref}`)) out.push({ group: 'Tender packs', title: packTitle(s.flags, p), sub: `From Amaka Obi · closes ${p.closes}`, to: `/md/tender-packs/${p.id}`, icon: <FileTextIcon /> }) })
  MD_PAGES.forEach(([title, to, sec, k]) => { if (has(`${title} ${sec} ${k}`)) out.push({ group: 'Pages', title, sub: sec, to, icon: <ArrowRightIcon /> }) })
  return out
}

/** The group view and a subsidiary's own workspace: a company's search never shows another company's staff. */
export const isGroup = (space: unknown) => space === 'group' || String(space).startsWith('co:')
function groupHits(s: AppState, has: (h: string) => boolean): Hit[] {
  const all = s.flags.space === 'group', id = String(s.flags.space).slice(3)
  const out: Hit[] = []
  if (all) companies(s.flags).forEach((c) => { if (has(`${c.name} ${c.rc} ${c.state} company`)) out.push({ group: 'Companies', title: c.name, sub: `${c.rc} · ${c.state}`, to: companyHome(c.id), icon: <GlobeIcon /> }) })
  if (all || id === 'epc') EPC_STAFF.forEach((p) => { if (has(`${p.name} ${p.title} ${p.id}`)) out.push({ group: 'Staff', title: p.name, sub: `${p.title} · McGeorge EPC Ltd · ${p.id}`, to: '/company/epc/staff', icon: <UserIcon /> }) })
  const pages: [string, string, string][] = all
    ? [['Group Home', '/group', 'all companies'], ['Group Companies', '/group/companies', 'add a company subsidiary'], ...(Object.entries(GROUP_REPORTS).map(([k, r]) => [r.title, `/group/reports/${k}`, 'group report ' + r.sub] as [string, string, string]))]
    : [['Staff', `/company/${id}/staff`, 'people'], ['Payroll', `/company/${id}/payroll`, 'pay run grades salary'], ['Remittances', `/company/${id}/remittances`, 'PAYE pension NSITF tax'], ['Company Settings', `/company/${id}/settings`, 'salary account approver']]
  pages.forEach(([title, to, k]) => { if (has(`${title} ${k}`)) out.push({ group: 'Pages', title, sub: all ? 'Group' : companyOf(s.flags, id)?.name ?? '', to, icon: <ArrowRightIcon /> }) })
  return out
}

/** Pages are listed by their menu names. */
export const hitsFor = (s: AppState, q: string): Hit[] => allHits(s, q).map((h) => h.group === 'Pages' ? { ...h, title: menuName(h.title), sub: menuName(h.sub) } : h)

function allHits(s: AppState, q: string): Hit[] {
  const t = q.trim().toLowerCase()
  if (!t) return []
  const words = t.split(/\s+/)
  const has = (hay: string) => { const h = hay.toLowerCase(); return words.every((w) => h.includes(w)) }
  if (s.flags.space === 'hr') return hrHits(s, has)
  if (s.flags.space === 'rec') return recHits(s, has)
  if (s.flags.space === 'payroll') return payHits(s, has)
  if (s.flags.space === 'md') return mdHits(s, has)
  if (isGroup(s.flags.space)) return groupHits(s, has)
  const portal = portalOf(s.flags.space as string)
  if (portal) return portalHits(portal.id, has, s.flags).map((h) => ({ ...h, icon: <ArrowRightIcon /> }))
  const full = s.plan === 'full'
  const out: Hit[] = []
  PAGES.filter((p) => p[4] !== 'full' || full).forEach(([title, to, sec, k]) => { if (has(`${title} ${sec} ${k ?? ''}`)) out.push({ group: 'Pages', title, sub: sec, to, icon: <ArrowRightIcon /> }) })
  const memos = [
    ...(s.persona === 'halima' || s.persona === 'zainab' ? [{ title: CIRCULAR.title, sub: `Circular · ${CIRCULAR.ref}`, to: `/memos/${CIRCULAR.id}`, icon: <MegaphoneIcon /> }] : []),
    { title: 'Christmas closure', sub: 'Circular · MCG/ADM/2026/044', to: '/memos/old/christmas-closure', icon: <MegaphoneIcon /> },
    { title: 'Overtime policy', sub: 'Circular · MCG/HR/2026/0158', to: '/memos/old/overtime-policy', icon: <FileTextIcon /> },
  ]
  memos.forEach((m) => { if (has(`${m.title} ${m.sub} memo circular`)) out.push({ group: 'Memos', ...m }) })
  if (s.persona !== 'aisha') [...previews(s), ...paidIn2026(s), ...earlierSlips(s)].forEach((p) => { if (has(`${p.name} ${p.year} payslip pay ${p.net}`)) out.push({ group: 'Payslips', title: `${p.name} ${p.year}`, sub: `${p.preview ? 'Preview · ' : ''}Net pay ${p.net}`, to: `/payslips/${p.id}`, icon: <ReceiptIcon /> }) })
  s.requests.filter((r) => r.persona === s.persona && r.status !== 'cancelled' && onPlan(r, s.plan)).forEach((r) => {
    if (has(`${r.title} ${r.sub} ${r.id} ${r.type} request ${STATUS_LABEL[r.status]}`)) out.push({ group: 'Requests', title: r.title, sub: `${STATUS_LABEL[r.status]} · ${r.id}`, to: r.to ?? `/requests/${r.id}`, icon: <ClipboardTextIcon />, status: STATUS_LABEL[r.status], tone: STATUS_TONE[r.status], date: r.created })
  })
  return out
}

export function Results({ q, onPick, recent, onRecent, onClear, cards }: { cards?: boolean; q: string; onPick: (h: Hit) => void; recent: string[]; onRecent: (r: string) => void; onClear: () => void }) {
  const { s } = useApp()
  const hits = hitsFor(s, q)
  if (!q.trim()) {
    if (!recent.length) return <p className="small c2 search-note">{portalOf(s.flags.space as string) ? portalOf(s.flags.space as string)!.search + '.' : 'Search pages, memos, payslips and your requests.'}</p>
    return (
      <div className="stack gxs">
        <div className="row search-head"><span className="label c2 grow">Recent searches</span><button className="link small" onClick={onClear}>Clear</button></div>
        {recent.map((r) => <button key={r} className="menu-item" onClick={() => onRecent(r)}><ClockCounterClockwiseIcon /><span className="ellipsis">{r}</span></button>)}
      </div>
    )
  }
  const hr = s.flags.space === 'hr'
  const rec = s.flags.space === 'rec'
  const pay = s.flags.space === 'payroll' || s.flags.space === 'md' || isGroup(s.flags.space)
  if (!hits.length) return <div className="search-note stack g2xs"><span className="label">No results for “{q.trim()}”</span><span className="small c2">{rec ? 'You can search candidates, jobs, requisitions and offers. Staff records are not open to recruiters.' : hr || pay ? 'Try a first name, a surname or a staff ID such as ' + (isGroup(s.flags.space) ? 'EPC-0004.' : 'MCG-0187.') : 'Try another search term, such as “leave”, “payslip” or “loan”. Staff names are not searchable from the employee portal.'}</span></div>
  const groups = [...new Set(hits.map((h) => h.group))]
  if (cards) return (
    <div className="stack glg" aria-label="Search results">
      {hr && <p className="small c2">HR sees everyone at McGeorge. Pay and bank details stay hidden here.</p>}
      {rec && <p className="small c2">You can search candidates, jobs, requisitions and offers. Staff records are not open to recruiters.</p>}
      {groups.map((g) => (
        <section key={g} className="stack gsm">
          <h2 className="h4">{g}</h2>
          <div className="list card flush">
            {hits.filter((h) => h.group === g).map((h) => (
              <Row key={h.group + h.to + h.title} leadPlain lead={h.icon} title={h.title} sub={h.sub} end={h.status ? <Badge tone={h.tone}>{h.status}</Badge> : undefined} onClick={() => onPick(h)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
  return (
    <div className="stack gsm" role="listbox" aria-label="Search results">
      {groups.map((g) => (
        <div key={g} className="stack g2xs">
          <span className="label c2 search-head">{g}</span>
          {hits.filter((h) => h.group === g).slice(0, 6).map((h) => (
            <button key={h.group + h.to + h.title} role="option" aria-selected={false} className="menu-item search-hit" onClick={() => onPick(h)}>
              {h.icon}<span className="stack g2xs grow" style={{ minWidth: 0 }}><span className="ellipsis">{h.title}</span><span className="small c2 ellipsis">{h.sub}</span></span>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}

export function useRecent() {
  const { flag, setFlag } = useApp()
  const recent = flag<string[]>('recentSearches') ?? []
  return {
    recent,
    remember: (q: string) => { const t = q.trim(); if (t) setFlag('recentSearches', [t, ...recent.filter((r) => r !== t)].slice(0, 5)) },
    clear: () => setFlag('recentSearches', []),
  }
}

/** Computer: the search bar in the top bar, with results in a list under it. */
export function TopbarSearch() {
  const { s } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { recent, remember, clear } = useRecent()
  useEffect(() => {
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', off)
    return () => document.removeEventListener('mousedown', off)
  }, [])
  const pick = (h: Hit) => { remember(q); setOpen(false); setQ(''); nav(h.to) }
  const input = useRef<HTMLInputElement>(null)
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
  useEffect(() => {
    // Ctrl K (⌘K on a Mac) or "/" jumps to search, unless she is typing in a field already
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.closest('input, textarea, select, [contenteditable="true"]')
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); input.current?.focus() }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  return (
    <div className="search-wrap" ref={box}>
      <label className="topbar-search"><MagnifyingGlassIcon size={16} />
        <input ref={input} placeholder={portalOf(s.flags.space as string)?.search ?? (s.flags.space === 'hr' || s.flags.space === 'payroll' || s.flags.space === 'md' ? 'Search staff, memos, payslips' : s.flags.space === 'rec' ? 'Search candidates, jobs, offers' : 'Search pages, memos, payslips')} aria-label="Search" aria-keyshortcuts={mac ? 'Meta+K /' : 'Control+K /'} value={q} onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' && q.trim()) { remember(q); setOpen(false); nav(`/search?q=${encodeURIComponent(q.trim())}`) } }} />
        {q ? <button className="icon-btn sm" aria-label="Clear search" onClick={() => setQ('')}><XIcon size={14} /></button> : <kbd className="kbd" aria-hidden>{mac ? '⌘K' : 'Ctrl K'}</kbd>}
      </label>
      {open && <div className="popover search-pop"><Results q={q} onPick={pick} recent={recent} onRecent={setQ} onClear={clear} />
        {q.trim() && <button className="menu-item search-all" onClick={() => { remember(q); setOpen(false); nav(`/search?q=${encodeURIComponent(q.trim())}`) }}><MagnifyingGlassIcon /><span className="grow ellipsis">View all results for “{q.trim()}”</span><kbd className="kbd" aria-hidden>Enter</kbd></button>}
      </div>}
    </div>
  )
}

/** Phone: the search icon in the top bar. */
export function SearchButton() {
  const nav = useNavigate()
  return <button className="icon-btn" aria-label="Search" onClick={() => nav('/search')}><MagnifyingGlassIcon /></button>
}

