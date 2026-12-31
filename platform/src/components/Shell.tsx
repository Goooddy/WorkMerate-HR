import { recMemoCount } from '../data/memos'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  HouseIcon, FileTextIcon, CalendarBlankIcon, FingerprintIcon, ClipboardTextIcon, ReceiptIcon, HandCoinsIcon,
  CurrencyNgnIcon, ListChecksIcon, StarIcon, GraduationCapIcon, CertificateIcon, UserCircleIcon, GearIcon,
  SidebarSimpleIcon, BellIcon, CaretDownIcon, CaretLeftIcon, ArrowLeftIcon, SignOutIcon,
  WifiSlashIcon, CheckIcon, StampIcon, UsersThreeIcon, ClockIcon, BriefcaseIcon, type Icon,
  SquaresFourIcon, UsersIcon, UserPlusIcon, GavelIcon, UserMinusIcon, ChartBarIcon,
  FilePlusIcon, UserListIcon, UserFocusIcon, BookmarkSimpleIcon,
  MoneyIcon, StackIcon, PiggyBankIcon, FlowArrowIcon, BookOpenTextIcon, ScalesIcon, PackageIcon, BankIcon,
  GlobeIcon, ShieldCheckIcon, FilesIcon, FlagIcon, UserGearIcon, CreditCardIcon, LifebuoyIcon, ClockCounterClockwiseIcon,
} from '@phosphor-icons/react'
import { Logo } from './Logo'
import { TopbarSearch, SearchButton } from './Search'
import { Avatar, Btn, Sheet, Tabs, cx } from './ui'
import { menuName, nameMenus } from './menuNames'
import { useApp } from '../store/app'
import { useIsMobile } from './useIsMobile'
import { isShared, useHod, useNotes, useSpace } from '../screens/hod/state'
import { useHr } from '../screens/hr/state'
import { HR_SPACE_SUB } from '../data/hr'
import { REC_SPACE_SUB } from '../data/rec'
import { useRec } from '../screens/rec/state'
import { useRecHodItems } from '../screens/rec/Hod'
import { usePay, PAY_SPACE_SUB } from '../screens/pay/state'
import { NoteRow } from './NoteRow'
import { useMd } from '../screens/md/state'
import { navOn, officeOf, portalOf, PORTALS, PORTAL_TOPS } from '../portal/registry'
import { usePortalCounts } from '../portal/notes'
import { companies, companyHome, companyIn } from '../data/group'

interface NavItem { to: string; label: string; icon: Icon; full?: boolean; match?: string[]; count?: boolean | 'memos' | 'leave' | 'reqs' | 'interviews' | 'pay' | 'payMemos' | 'payLoans' | 'payExp' | 'payStat' | 'md' | 'mdMemos' | 'mdComp' | 'requests' }
const NAV: { group?: string; items: NavItem[] }[] = [
  { items: [{ to: '/', label: 'Home', icon: HouseIcon }, { to: '/memos', label: 'Memos', icon: FileTextIcon }] },
  { group: 'My time', items: [
    { to: '/leave', label: 'Leave', icon: CalendarBlankIcon },
    { to: '/clock', label: 'Clock In', icon: FingerprintIcon },
    { to: '/requests', label: 'Requests', icon: ClipboardTextIcon },
  ] },
  { group: 'My pay', items: [
    { to: '/payslips', label: 'Payslips', icon: ReceiptIcon, match: ['/tax'] },
    { to: '/loans', label: 'Loans & Cooperative', icon: HandCoinsIcon, full: true, match: ['/cooperative'] },
    { to: '/expenses', label: 'Expenses', icon: CurrencyNgnIcon },
    { to: '/passport', label: 'Contribution Passport', icon: ListChecksIcon },
  ] },
  { group: 'My growth', items: [
    { to: '/appraisals', label: 'Appraisals', icon: StarIcon },
    { to: '/training', label: 'Training', icon: GraduationCapIcon },
  ] },
  { group: 'My file', items: [
    { to: '/letters', label: 'Letters', icon: CertificateIcon },
    { to: '/me', label: 'My Profile', icon: UserCircleIcon },
  ] },
]

/** Head of department side menu (Figma Side nav, Head of department variant). */
const HOD_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/hod', label: 'Home', icon: HouseIcon, match: ['/hod/resignation', '/hod/leaving'] },
    { to: '/hod/approvals', label: 'Approvals', icon: StampIcon, count: true, match: ['/hod/delegate'] },
    { to: '/hod/memos', label: 'Memos', icon: FileTextIcon },
  ] },
  { group: 'My team', items: [
    { to: '/hod/team', label: 'Team', icon: UsersThreeIcon, match: ['/hod/probation', '/hod/plan'] },
    { to: '/hod/team-leave', label: 'Team Leave', icon: CalendarBlankIcon },
    { to: '/hod/attendance', label: 'Attendance', icon: ClockIcon },
    { to: '/hod/hiring', label: 'Hiring', icon: BriefcaseIcon, match: ['/hod/scorecard'] },
    { to: '/hod/performance', label: 'Performance', icon: StarIcon },
  ] },
]

/** HR manager side menu (Figma Side nav, Workspace=HR manager). Payroll and Compliance stay hidden. */
const HR_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/hr', label: 'Dashboard', icon: SquaresFourIcon, match: ['/hr/tasks'] },
    { to: '/hr/approvals', label: 'Approvals', icon: StampIcon, count: true },
    { to: '/hr/memos', label: 'Memos', icon: FileTextIcon, count: 'memos' },
  ] },
  { group: 'People', items: [
    { to: '/hr/staff', label: 'Staff', icon: UsersIcon },
    { to: '/hr/recruitment', label: 'Recruitment', icon: BriefcaseIcon },
    { to: '/hr/onboarding', label: 'Onboarding', icon: UserPlusIcon },
    { to: '/hr/leave', label: 'Leave', icon: CalendarBlankIcon, count: 'leave' },
    { to: '/hr/attendance', label: 'Attendance', icon: ClockIcon },
    { to: '/hr/performance', label: 'Performance and Learning', icon: StarIcon, match: ['/hr/probation', '/hr/learning'] },
    { to: '/hr/relations', label: 'Employee Relations', icon: GavelIcon },
    { to: '/hr/exit', label: 'Exit', icon: UserMinusIcon },
  ] },
  { group: 'Company', items: [
    { to: '/hr/letters', label: 'Letters', icon: CertificateIcon },
    { to: '/hr/reports', label: 'Reports', icon: ChartBarIcon },
  ] },
]

/** Recruitment side menu (Figma Side nav, Workspace=Recruitment). */
const REC_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/rec', label: 'Home', icon: HouseIcon },
    { to: '/rec/memos', label: 'Memos', icon: FileTextIcon, count: 'memos' },
  ] },
  { group: 'Recruitment', items: [
    { to: '/rec/requisitions', label: 'Requisitions', icon: FilePlusIcon, count: 'reqs' },
    { to: '/rec/jobs', label: 'Jobs', icon: BriefcaseIcon, match: ['/rec/ai'] },
    { to: '/rec/candidates', label: 'Candidates', icon: UserListIcon, match: ['/rec/referrals'] },
    { to: '/rec/interviews', label: 'Interviews', icon: UserFocusIcon, count: 'interviews' },
    { to: '/rec/offers', label: 'Offers', icon: CertificateIcon, match: ['/rec/onboarding'] },
    { to: '/rec/talent-pool', label: 'Talent Pool', icon: BookmarkSimpleIcon },
  ] },
]

/** Payroll and finance side menu (Figma Side nav, Workspace=Payroll and finance). The MD sees only Approvals. */
const PAY_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/payroll', label: 'Home', icon: HouseIcon },
    { to: '/payroll/approvals', label: 'Approvals', icon: StampIcon, count: 'pay' },
    { to: '/payroll/memos', label: 'Memos', icon: FileTextIcon, count: 'payMemos' },
  ] },
  { group: 'Payroll', items: [
    { to: '/payroll/runs', label: 'Pay Runs', icon: MoneyIcon },
    { to: '/payroll/structures', label: 'Salary Structures', icon: StackIcon },
    { to: '/payroll/loans', label: 'Loans and Advances', icon: HandCoinsIcon, count: 'payLoans' },
    { to: '/payroll/cooperative', label: 'Cooperative', icon: PiggyBankIcon },
    { to: '/payroll/expenses', label: 'Expenses', icon: CurrencyNgnIcon, count: 'payExp' },
  ] },
  { group: 'Accounting', items: [
    { to: '/payroll/mapping', label: 'Account Mapping', icon: FlowArrowIcon },
    { to: '/payroll/journals', label: 'Journals', icon: BookOpenTextIcon },
    { to: '/payroll/reconciliation', label: 'Reconciliation', icon: ScalesIcon },
    { to: '/payroll/audit', label: 'Audit Pack', icon: PackageIcon },
  ] },
  { group: 'Company', items: [
    { to: '/payroll/statutory', label: 'Statutory', icon: BankIcon, count: 'payStat' },
    { to: '/payroll/reports', label: 'Reports', icon: ChartBarIcon },
  ] },
]
/** Managing Director side menu (Figma Side nav, MD variant, M1 · 06). */
const MD_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/md', label: 'Home', icon: HouseIcon },
    { to: '/md/approvals', label: 'Approvals', icon: StampIcon, count: 'md', match: ['/md/done'] },
    { to: '/md/memos', label: 'Memos', icon: FileTextIcon, count: 'mdMemos' },
  ] },
  { group: 'Company', items: [
    { to: '/md/people', label: 'People', icon: UsersIcon },
    { to: '/md/payroll', label: 'Payroll', icon: MoneyIcon },
    { to: '/md/compliance', label: 'Compliance', icon: ShieldCheckIcon, count: 'mdComp' },
    { to: '/md/tender-packs', label: 'Tender Packs', icon: FilesIcon },
    { to: '/md/reports', label: 'Reports', icon: ChartBarIcon },
  ] },
  { group: 'Admin', items: [
    { to: '/md/rules', label: 'Company Rules', icon: FlagIcon },
    { to: '/md/admin-users', label: 'Admin Users', icon: UserGearIcon },
    { to: '/md/plan', label: 'Plan and Billing', icon: CreditCardIcon },
    { to: '/md/support', label: 'Support Access', icon: LifebuoyIcon },
    { to: '/md/audit', label: 'Audit Log', icon: ClockCounterClockwiseIcon },
  ] },
]

/** The group view, for accounts that manage several companies (PRD ENT-01, Figma A9). */
const GROUP_NAV: { group?: string; items: NavItem[] }[] = [
  { items: [
    { to: '/group', label: 'Group Home', icon: HouseIcon },
    { to: '/group/companies', label: 'Group Companies', icon: GlobeIcon },
    { to: '/group/reports', label: 'Group Reports', icon: ChartBarIcon },
  ] },
]
/** One subsidiary's own menu. McGeorge Consulting keeps the MD menu. */
const companyNav = (id: string): { group?: string; items: NavItem[] }[] => [
  { items: [
    { to: `/company/${id}`, label: 'Home', icon: HouseIcon },
    { to: `/company/${id}/staff`, label: 'Staff', icon: UsersIcon },
    { to: `/company/${id}/payroll`, label: 'Payroll', icon: MoneyIcon },
    { to: `/company/${id}/remittances`, label: 'Remittances', icon: BankIcon },
    { to: `/company/${id}/settings`, label: 'Company Settings', icon: GearIcon },
  ] },
]
const isCompanyHome = (p: string) => /^\/company\/[^/]+$/.test(p)

nameMenus([...[NAV, HOD_NAV, HR_NAV, REC_NAV, PAY_NAV, MD_NAV, GROUP_NAV, companyNav('')].flat(), ...Object.values(PORTALS).flatMap((x) => x.nav)].flatMap((g) => g.items.map((i) => i.label)))

/** Pages reached straight from the side menu: no "← parent" link on the computer. */
const TOP_PATHS = new Set([...NAV.flatMap((g) => g.items.map((i) => i.to)), ...HOD_NAV.flatMap((g) => g.items.map((i) => i.to)), ...HR_NAV.flatMap((g) => g.items.map((i) => i.to)), ...REC_NAV.flatMap((g) => g.items.map((i) => i.to)), ...PAY_NAV.flatMap((g) => g.items.map((i) => i.to)), ...MD_NAV.flatMap((g) => g.items.map((i) => i.to)), '/md/me', '/payroll/me', '/payroll/accounting', '/hod/me', '/hr/me', '/hr/settings', '/rec/me', ...PORTAL_TOPS, '/cooperative', '/me/settings', '/notifications', '/search'])

const TABS: NavItem[] = [
  { to: '/', label: 'Home', icon: HouseIcon },
  { to: '/leave', label: 'Leave', icon: CalendarBlankIcon },
  { to: '/payslips', label: 'Payslips', icon: ReceiptIcon },
  { to: '/requests', label: 'Requests', icon: ClipboardTextIcon },
  { to: '/me', label: 'Me', icon: UserCircleIcon },
]

const HOD_TABS: NavItem[] = [
  { to: '/hod', label: 'Home', icon: HouseIcon },
  { to: '/hod/approvals', label: 'Approvals', icon: StampIcon },
  { to: '/hod/team', label: 'Team', icon: UsersThreeIcon },
  { to: '/hod/memos', label: 'Memos', icon: FileTextIcon },
  { to: '/hod/me', label: 'Me', icon: UserCircleIcon },
]

const HR_TABS: NavItem[] = [
  { to: '/hr', label: 'Home', icon: HouseIcon },
  { to: '/hr/approvals', label: 'Approvals', icon: StampIcon },
  { to: '/hr/staff', label: 'Staff', icon: UsersIcon },
  { to: '/hr/memos', label: 'Memos', icon: FileTextIcon },
  { to: '/hr/me', label: 'Me', icon: UserCircleIcon },
]

const REC_TABS: NavItem[] = [
  { to: '/rec', label: 'Home', icon: HouseIcon },
  { to: '/rec/jobs', label: 'Jobs', icon: BriefcaseIcon },
  { to: '/rec/candidates', label: 'Candidates', icon: UserListIcon },
  { to: '/rec/interviews', label: 'Interviews', icon: UserFocusIcon },
  { to: '/rec/me', label: 'Me', icon: UserCircleIcon },
]

const PAY_TABS: NavItem[] = [
  { to: '/payroll', label: 'Home', icon: HouseIcon },
  { to: '/payroll/approvals', label: 'Approvals', icon: StampIcon },
  { to: '/payroll/runs', label: 'Payroll', icon: MoneyIcon, match: ['/payroll/structures', '/payroll/loans', '/payroll/cooperative', '/payroll/expenses', '/payroll/statutory', '/payroll/reports', '/payroll/memos'] },
  { to: '/payroll/accounting', label: 'Accounting', icon: BookOpenTextIcon, match: ['/payroll/mapping', '/payroll/journals', '/payroll/reconciliation', '/payroll/audit'] },
  { to: '/payroll/me', label: 'Me', icon: UserCircleIcon },
]
const GROUP_TABS: NavItem[] = GROUP_NAV[0].items.map((x) => ({ ...x, label: x.label.replace('Group ', '') }))
const companyTabs = (id: string): NavItem[] => companyNav(id)[0].items.map((x) => ({ ...x, label: x.label === 'Remittances' ? 'Remit' : x.label.replace('Company ', '') }))
const MD_TABS: NavItem[] = [
  { to: '/md', label: 'Home', icon: HouseIcon },
  { to: '/md/approvals', label: 'Approvals', icon: StampIcon, match: ['/md/done'] },
  { to: '/md/compliance', label: 'Compliance', icon: ShieldCheckIcon },
  { to: '/md/memos', label: 'Memos', icon: FileTextIcon },
  { to: '/md/me', label: 'Me', icon: UserCircleIcon, match: ['/md/people', '/md/payroll', '/md/tender-packs', '/md/reports', '/md/rules', '/md/admin-users', '/md/plan', '/md/support', '/md/audit', '/md/delegate', '/md/settings'] },
]

const SETTINGS_PATHS = ['/me/settings', '/me/notifications', '/me/security', '/me/privacy']
const inSettings = (p: string) => SETTINGS_PATHS.some((s) => p === s || p.startsWith(s + '/'))
function isActive(path: string, it: NavItem) {
  if (inSettings(path)) return false
  if (it.to === '/' || it.to === '/hod' || it.to === '/hr' || it.to === '/rec' || it.to === '/payroll' || it.to === '/md' || it.to === '/group' || isCompanyHome(it.to)) return path === it.to || !!it.match?.some((m) => path.startsWith(m))
  return path === it.to || path.startsWith(it.to + '/') || !!it.match?.some((m) => path.startsWith(m))
}

/** Where the side menu was scrolled to. Each page draws its own menu, so this keeps the place between pages. */
let navScroll = 0

function SideNav({ collapsed, onCollapse, at }: { collapsed: boolean; onCollapse: () => void; at?: string }) {
  const { full, s } = useApp()
  const space = useSpace()
  const company = companyIn(useLocation().pathname, s.flags) ?? 'epc'
  const hod = space === 'hod'
  const { waiting: hodWaiting } = useHod()
  const hr = useHr()
  const rec = useRec()
  const recHod = useRecHodItems()
  const waiting = space === 'hr' ? hr.waiting : hodWaiting
  const pay = usePay()
  const md = useMd()
  const base = { pay: pay.waiting.length, payMemos: pay.memoCount, payLoans: pay.loanCount, payExp: pay.expCount, payStat: pay.statCount, md: md.waiting.length, mdMemos: md.memoCount, mdComp: md.complianceCount }
  const counts: Record<string, number> = space === 'rec' ? { ...base, memos: recMemoCount(s.flags), leave: 0, reqs: rec.reqCount, interviews: rec.interviewCount } : { ...base, memos: hr.memoCount, leave: hr.leaveCount, reqs: 0, interviews: 0 }
  const here = useLocation().pathname
  const pathname = here.startsWith('/requests/') && at ? at : here
  const portal = portalOf(space)
  const portalCounts = usePortalCounts()
  const nav = portal ? portal.nav as { group?: string; items: NavItem[] }[] : hod ? HOD_NAV : space === 'hr' ? HR_NAV : space === 'rec' ? REC_NAV : space === 'payroll' ? PAY_NAV : space === 'md' ? MD_NAV : space === 'group' ? GROUP_NAV : space === 'company' ? companyNav(company) : NAV
  const settingsOn = inSettings(pathname) || pathname.startsWith('/hr/settings') || (!!portal && pathname.startsWith(portal.base + '/settings'))
  const body = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = body.current
    if (!el) return
    el.scrollTop = navScroll
    // Bring the active item into view only when it's hidden
    const on = el.querySelector<HTMLElement>('.sidenav-item.on')
    if (on) {
      const top = on.offsetTop - el.offsetTop, pad = 8
      if (top < el.scrollTop) el.scrollTop = top - pad
      else if (top + on.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = top + on.offsetHeight - el.clientHeight + pad
    }
    navScroll = el.scrollTop
  }, [pathname])
  return (
    <nav className={cx('sidenav', collapsed && 'collapsed')} aria-label={portal ? portal.label : hod ? 'Head of Department' : space === 'hr' ? 'HR Manager' : space === 'rec' ? 'Recruitment' : space === 'payroll' ? 'Payroll and Finance' : space === 'md' ? 'Managing Director' : space === 'group' ? 'Group' : space === 'company' ? 'Company' : 'My Space'}>
      <div className="sidenav-head">{collapsed ? <img src="/icon.svg" width={36} height={36} alt="WorkMerate HR" /> : <Logo width={205} version="auto" />}</div>
      <div className="sidenav-body" ref={body} onScroll={(e) => { navScroll = e.currentTarget.scrollTop }}>
        {nav.map((g, i) => (
          <div key={i} className="sidenav-group">
            {g.group && !collapsed && <span className="overline sidenav-label">{g.group}</span>}
            {g.items.filter((it) => full || !it.full).map((it) => {
              const on = portal ? navOn(pathname, portal.nav.flatMap((x) => x.items), it as never) : isActive(pathname, it)
              const I = it.icon
              return (
                <Link key={it.to} to={it.to} className={cx('sidenav-item', on && 'on')} aria-current={on ? 'page' : undefined} title={collapsed ? it.label : undefined}>
                  <I weight={on ? 'fill' : 'regular'} />{!collapsed && <span className="grow">{it.label}</span>}
                  {it.count === true && (() => { const n = waiting.length + (hod ? recHod.length : 0); return n > 0 && !collapsed && <span className="nav-count num" aria-label={`${n} waiting`}>{n}</span> })()}
                  {portal && it.count && !collapsed && portalCounts[it.count as string] > 0 && <span className="nav-count num" aria-label={`${portalCounts[it.count as string]} to act on`}>{portalCounts[it.count as string]}</span>}
                  {!portal && typeof it.count === 'string' && counts[it.count] > 0 && !collapsed && <span className="nav-count num" aria-label={`${counts[it.count]} to act on`}>{counts[it.count]}</span>}
                </Link>
              )
            })}
          </div>
        ))}
      </div>
      <div className="sidenav-foot">
        <Link to={space === 'hr' ? '/hr/settings' : portal ? portal.base + '/settings' : '/me/settings'} className={cx('sidenav-item', settingsOn && 'on')} title={collapsed ? 'Settings' : undefined}>
          <GearIcon weight={settingsOn ? 'fill' : 'regular'} />{!collapsed && <span>Settings</span>}
        </Link>
        <button className="sidenav-item" onClick={onCollapse} title={collapsed ? 'Expand Menu' : undefined}>
          <SidebarSimpleIcon />{!collapsed && <span>Collapse Menu</span>}
        </button>
      </div>
    </nav>
  )
}

/** Workspaces a person can switch between (S6 · 01). Employees have only My space, so the section stays hidden.
 *  Heads of department have Head of department and My space. */
export interface Workspace { id: string; label: string; sub: string; icon: ReactNode; to: string }
function useWorkspaces(): Workspace[] {
  const { account, person } = useApp()
  const portal = portalOf(account?.role)
  if (portal) {
    if (!portal.mySpace) return []
    return [
      { id: portal.id, label: portal.label, sub: portal.sub, icon: <portal.icon />, to: portal.base },
      { id: 'me', label: 'My Space', sub: portal.id === 'coop' ? 'Your own pay, leave and savings' : 'Your own pay, leave and requests', icon: <UserCircleIcon />, to: '/' },
    ]
  }
  if (account?.role === 'md') {
    if (person.id !== 'adebayo') return []
    return [
      { id: 'md', label: 'MD', sub: 'Second approvals, compliance and company rules', icon: <StampIcon />, to: '/md' },
      { id: 'me', label: 'My Space', sub: 'Your payslips, leave and requests', icon: <UserCircleIcon />, to: '/' },
    ]
  }
  if (account?.role === 'payroll') {
    return [
      { id: 'payroll', label: 'Payroll and Finance', sub: PAY_SPACE_SUB, icon: <MoneyIcon />, to: '/payroll' },
      { id: 'me', label: 'My Space', sub: 'Your payslips, leave and requests', icon: <UserCircleIcon />, to: '/' },
    ]
  }
  if (account?.role === 'rec') {
    return [
      { id: 'rec', label: 'Recruitment', sub: REC_SPACE_SUB, icon: <BriefcaseIcon />, to: '/rec' },
      { id: 'me', label: 'My Space', sub: 'Your payslips, leave and requests', icon: <UserCircleIcon />, to: '/' },
    ]
  }
  if (account?.role === 'hr') {
    return [
      { id: 'hr', label: 'HR Manager', sub: HR_SPACE_SUB, icon: <UsersIcon />, to: '/hr' },
      { id: 'me', label: 'My Space', sub: 'Your payslips, leave and requests', icon: <UserCircleIcon />, to: '/' },
    ]
  }
  if (account?.role !== 'hod') return []
  const staff = person.id === 'ngozi' ? '93 staff' : '87 staff'
  return [
    { id: 'hod', label: 'Head of Department', sub: `${person.dept} · ${staff}`, icon: <UsersThreeIcon />, to: '/hod' },
    { id: 'me', label: 'My Space', sub: 'Your payslips, leave and requests', icon: <UserCircleIcon />, to: '/' },
  ]
}

/** Switch workspace (S6 · 01 / D8 · 01 / D8 · 05): lands on that workspace's Home with a toast. */
export function useSwitchSpace() {
  const { setFlag, toast, account } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const go = (id: string, to?: string) => {
    setFlag('space', id)
    if (id === 'me') {
      nav(to ?? '/')
      toast({ text: `You are now in My Space. Switch back at any time from your ${mobile ? 'initials' : 'name'} at the top.`, action: mobile ? undefined : { label: 'Switch back', onClick: () => go(account?.role === 'hr' || account?.role === 'rec' || account?.role === 'payroll' || account?.role === 'md' || portalOf(account?.role) ? account!.role : 'hod') } })
    } else if (portalOf(id)) {
      nav(portalOf(id)!.base)
      toast({ text: portalOf(id)!.back })
    } else if (id === 'md') {
      nav('/md')
      toast({ text: 'You are back in MD.' })
    } else if (id === 'payroll') {
      nav('/payroll')
      toast({ text: 'You are back in Payroll and Finance.' })
    } else if (id === 'rec') {
      nav('/rec')
      toast({ text: 'You are back in Recruitment.' })
    } else if (id === 'hr') {
      nav('/hr')
      toast({ text: 'You are back in HR Manager.' })
    } else {
      nav('/hod')
      toast({ text: 'You are back in Head of Department.' })
    }
  }
  return go
}

function SpaceList({ spaces, current, onPick }: { spaces: Workspace[]; current: string; onPick: (id: string) => void }) {
  return (
    <>
      {spaces.map((w) => (
        <button key={w.id} className={cx('menu-item space-item', w.id === current && 'on')} role="menuitemradio" aria-checked={w.id === current} onClick={() => onPick(w.id)}>
          {w.icon}<span className="grow stack g2xs"><span>{w.label}</span><span className="small c2">{w.sub}</span></span>
          {w.id === current && <CheckIcon className="check-mark" />}
        </button>
      ))}
    </>
  )
}

/** Phone: the initials at the top open "Switch workspace" while in My space (D8 · 04). */
function SwitchSheet({ onClose }: { onClose: () => void }) {
  const spaces = useWorkspaces()
  const current = useSpace()
  const go = useSwitchSpace()
  return (
    <Sheet title="Switch Workspace" onClose={onClose}>
      <div className="stack" role="menu"><SpaceList spaces={spaces} current={current} onPick={(id) => { onClose(); if (id !== current) go(id) }} /></div>
      <Btn block v="secondary" onClick={onClose}>Cancel</Btn>
    </Sheet>
  )
}

/** Accounts with several companies: which one is open, and the way to the others and to the group view. */
function CompanySwitch() {
  const { s, account, toast } = useApp()
  const space = useSpace()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const here = useLocation().pathname
  const [open, setOpen] = useState(false)
  if (!account?.group || space === 'me') return null
  const list = companies(s.flags)
  const now = space === 'group' ? 'group' : space === 'company' ? companyIn(here, s.flags) : 'mcg'
  const name = now === 'group' ? 'All companies' : list.find((c) => c.id === now)?.name ?? 'All companies'
  const pick = (id: string) => {
    setOpen(false)
    if (id === now) return
    nav(id === 'group' ? '/group' : companyHome(id))
    toast({ text: id === 'group' ? 'You are now viewing all companies.' : `You are now in ${list.find((c) => c.id === id)!.name}.` })
  }
  const items = [{ id: 'group', a: 'All companies', b: 'Group view and group reports' }, ...list.map((c) => ({ id: c.id, a: c.name, b: `${c.kind === 'parent' ? 'Parent' : 'Subsidiary'} · ${c.state}${c.status === 'Active' ? '' : ' · setting up'}` }))]
  const rows = items.map((x) => (
    <button key={x.id} className={cx('menu-item space-item', x.id === now && 'on')} role="menuitemradio" aria-checked={x.id === now} onClick={() => pick(x.id)}>
      <GlobeIcon /><span className="grow stack g2xs"><span>{x.a}</span><span className="small c2">{x.b}</span></span>{x.id === now && <CheckIcon className="check-mark" />}
    </button>
  ))
  return (
    <div className="co-switch" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <button className="co-btn" aria-haspopup={mobile ? 'dialog' : 'menu'} aria-expanded={open} aria-label={`Company: ${name}. Switch company`} onClick={() => setOpen(!open)}>
        <GlobeIcon size={20} /><span className="label ellipsis grow">{name}</span><CaretDownIcon size={16} className={open ? 'flip' : undefined} />
      </button>
      {open && (mobile
        ? <Sheet title="Switch Company" onClose={() => setOpen(false)}><div className="stack" role="menu">{rows}</div><Btn block v="secondary" onClick={() => setOpen(false)}>Cancel</Btn></Sheet>
        : <><div style={{ position: 'fixed', inset: 0, zIndex: 39 }} onClick={() => setOpen(false)} /><div className="popover co-pop" role="menu" aria-label="Switch Company">{rows}</div></>)}
    </div>
  )
}

function AccountMenu() {
  const { person, account } = useApp()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const spaces = useWorkspaces()
  const space = useSpace()
  const switchTo = useSwitchSpace()
  const go = (to: string) => { setOpen(false); nav(to) }
  return (
    <div style={{ position: 'relative' }} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <button className="topbar-user" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Avatar initials={person.initials} />
        <span className="stack" style={{ textAlign: 'left' }}>
          <span className="label">{person.first} {person.last}</span>
          <span className="small c2">{spaces.length && space === 'me' ? 'My Space' : officeOf(space, person.id) ?? person.title.replace(' (recruitment)', '')}</span>
        </span>
        <CaretDownIcon size={16} />
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 39 }} onClick={() => setOpen(false)} />
          <div className="popover account-pop" role="menu" aria-label="Account">
            <div className="account-head">
              <Avatar initials={person.initials} />
              <span className="stack" style={{ minWidth: 0 }}>
                <span className="label ellipsis">{person.first} {person.last}</span>
                <span className="small c2 ellipsis">{person.email}</span>
              </span>
            </div>
            {spaces.length > 0 && (
              <div className="account-group">
                <span className="overline c2 account-label">Switch Workspace</span>
                <SpaceList spaces={spaces} current={space === 'group' || space === 'company' ? 'md' : space} onPick={(id) => { setOpen(false); if (id !== space && !(id === 'md' && (space === 'group' || space === 'company'))) switchTo(id) }} />
              </div>
            )}
            <div className="account-group">
              <button className="menu-item" role="menuitem" onClick={() => { const pt = portalOf(account?.role); if (pt && !pt.mySpace) go(pt.base + '/me'); else if (space !== 'me') { setOpen(false); switchTo('me', '/me') } else go('/me') }}><UserCircleIcon />My Profile</button>
              <button className="menu-item" role="menuitem" onClick={() => go('/notifications/settings')}><BellIcon />Notification Settings</button>
            </div>
            <div className="account-group">
              <button className="menu-item danger" role="menuitem" onClick={() => go('/me/sign-out')}><SignOutIcon />Sign Out</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Bell() {
  const { s, set } = useApp()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const notes = useNotes()
  const n = notes.filter((x) => x.unread).length
  const switchTo = useSwitchSpace()
  const label = n ? `Notifications, ${n} unread` : 'Notifications'
  // Phone: the bell opens the Notifications page. Computer: a panel under the bell (admin design 88:1852, RESERVATIONS #70).
  if (mobile) return <Link to="/notifications" className="icon-btn" aria-label={label}><BellIcon />{n > 0 && <span className="dot" />}</Link>
  const markRead = (ids: string[]) => set({ readNotes: Array.from(new Set([...s.readNotes, ...ids])) })
  const go = (to: string) => { setOpen(false); nav(to) }
  return (
    <div style={{ position: 'relative' }} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <button className="icon-btn" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <BellIcon weight={open ? 'fill' : 'regular'} />{n > 0 && <span className="dot" />}
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 39 }} onClick={() => setOpen(false)} />
          <div className="popover bell-pop" role="dialog" aria-label="Notifications">
            <div className="bell-head">
              <span className="label grow">Notifications</span>
              {n > 0 && <button className="link" onClick={() => markRead(notes.filter((x) => x.unread).map((x) => x.id))}>Mark all as read</button>}
            </div>
            <div className="bell-list notif-list">
              {notes.length === 0
                ? <p className="small c2 bell-empty">No outstanding items.</p>
                : notes.slice(0, 5).map((x) => <NoteRow key={x.id} n={x} onOpen={() => { markRead([x.id]); setOpen(false); if (x.to === '@myspace') switchTo('me'); else go(x.to ?? '/notifications') }} />)}
            </div>
            <div className="bell-foot">
              <button className="link grow" onClick={() => go('/notifications/settings')}>Notification settings</button>
              <button className="link" onClick={() => go('/notifications')}>View all</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function OfflineBanner() {
  const { s } = useApp()
  const space = useSpace()
  if (s.online) return null
  if (portalOf(space)) return <div className="banner" role="status"><WifiSlashIcon /><span>{portalOf(space)!.offline}</span></div>
  if (space === 'md') return <div className="banner" role="status"><WifiSlashIcon /><span>You are offline. Showing what was saved at 08:45. You can read, but approving needs a connection.</span></div>
  if (space === 'payroll') return <div className="banner" role="status"><WifiSlashIcon /><span>You are offline. Showing Home as it was at 08:10. Pay runs, payments and journals need a connection.</span></div>
  return <div className="banner" role="status"><WifiSlashIcon /><span>You are offline. You can see saved payslips and clock in; we will send it when you are back online.</span></div>
}

interface PageProps {
  title: string
  /** computer: keep the back link but leave out the big title (the page draws its own head, e.g. a staff profile) */
  noH1?: boolean
  /** desktop top-bar title (the section). Defaults to title */
  section?: string
  /** path for the back arrow (phone) and the "← parent" link (computer) */
  back?: string
  backLabel?: string
  /** phone: show bottom nav (only on the five tab screens) */
  tab?: boolean
  /** hide the H1 in the content area on computer. A result card ("Request sent") always hides it: see .own-heading in shell.css */
  noHeading?: boolean
  heading?: ReactNode
  sub?: ReactNode
  actions?: ReactNode
  width?: 'full' | 'form' | 'narrow'
  /** computer: don't wrap a sub-page's content in the white page card */
  bare?: boolean
  /** computer: this page is a side-menu item, so no "← parent" link (the phone keeps its back arrow) */
  top?: boolean
  /** computer: page title and subtitle when they differ from the phone's */
  dTitle?: string
  /** computer: put a side-menu page's content in the white page card too */
  boxed?: boolean
  dSub?: ReactNode
  children: ReactNode
  /** phone action bar fixed at the bottom */
  bar?: ReactNode
}

/** The bar at the foot of a phone page can hold one, two or three buttons: the page ends that much higher, so nothing stays under it. */
function keepClear(el: HTMLDivElement | null) {
  const shell = el?.parentElement
  if (!el || !shell) return
  const ro = new ResizeObserver(() => shell.style.setProperty('--bar-h', el.offsetHeight + 'px'))
  ro.observe(el)
  return () => ro.disconnect()
}

export function Page({ title: title0, noH1, section, back, backLabel: back0, tab, noHeading, heading: heading0, sub, actions, width = 'full', children, bar, bare, top, dTitle: dTitle0, dSub, boxed: boxedProp }: PageProps) {
  const title = menuName(title0), dTitle = menuName(dTitle0), heading = menuName(heading0), backLabel = menuName(back0)
  const here = useLocation().pathname
  const mobile = useIsMobile()
  const nav = useNavigate()
  const { person, full, account } = useApp()
  const space = useSpace()
  const [collapsed, setCollapsed] = useState(false)
  const [switching, setSwitching] = useState(false)
  // Shared pages (search, notifications, settings) stay in the company last opened.
  const { s, setFlag } = useApp()
  const at = space === 'company' ? 'co:' + companyIn(here, s.flags) : space
  useEffect(() => { if (account?.group && !isShared(here) && s.flags.space !== at) setFlag('space', at) }, [account?.group, here, at, s.flags.space, setFlag])
  if (mobile) {
    // Phone avatar: Me tab in Head of department; in a head of department's My space it opens Switch workspace (D8 · 04).
    const avatar = (account?.role === 'hod' || account?.role === 'hr' || account?.role === 'rec' || account?.role === 'payroll' || account?.role === 'md' || portalOf(account?.role)) && space === 'me'
      ? <button className="icon-btn" aria-label="Switch Workspace" aria-haspopup="dialog" onClick={() => setSwitching(true)}><Avatar initials={person.initials} /></button>
      : <Link to={portalOf(space) ? portalOf(space)!.base + '/me' : space === 'hod' ? '/hod/me' : space === 'hr' ? '/hr/me' : space === 'rec' ? '/rec/me' : space === 'payroll' ? '/payroll/me' : space === 'md' ? '/md/me' : space === 'group' || space === 'company' ? '/me/settings' : '/me'} className="icon-btn" aria-label="Me"><Avatar initials={person.initials} /></Link>
    return (
      <div className={cx('m-shell', tab && 'with-tabs', bar && 'with-bar')}>
        <header className="topbar">
          {back && <button className="icon-btn" aria-label={`Back${backLabel ? ' to ' + backLabel : ''}`} onClick={() => (back === '-1' ? nav(-1) : nav(back))}><CaretLeftIcon /></button>}
          <span className={cx('h3 grow ellipsis', !back && 'pad-l')}>{title}</span>
          {!back && <SearchButton />}
          <Bell />
          {avatar}
        </header>
        <OfflineBanner />
        <main className="m-content">
          {tab && <CompanySwitch />}
          {((heading && heading !== title) || sub) && !noHeading && <div className="stack g2xs">{heading && heading !== title && <h1 className="h2">{heading}</h1>}{sub && <p className="body c2">{sub}</p>}</div>}
          {children}
        </main>
        {bar && <div className="actionbar" ref={keepClear}>{bar}</div>}
        {tab && <BottomNav />}
        {switching && <SwitchSheet onClose={() => setSwitching(false)} />}
      </div>
    )
  }
  const toSettings = (back === '/me' || back === '/hod/me' || back === '/hr/me' || back === '/rec/me' || back === '/payroll/me' || back === '/md/me' || (!!back && portalOf(space)?.base + '/me' === back)) && inSettings(here) && here !== '/me/settings'
  const dBack = top || TOP_PATHS.has(here) || (tab && (space === 'group' || space === 'company')) ? undefined : toSettings ? '/me/settings' : back
  // Loans & Cooperative (E4/E5 desktop): every page sits in the white card. Only the two main pages carry the tabs; forms and details have the back link.
  const money = full && (here.startsWith('/loans') || here.startsWith('/cooperative'))
  const h1 = dTitle ?? (noHeading ? (money ? 'Loans & Cooperative' : title) : heading ?? title)
  const showH = !noH1 && (!noHeading || !!dBack || money)
  const subD = dSub ?? (noHeading ? undefined : sub)
  const boxed = !bare && ((dBack && width !== 'full') || money || boxedProp)
  const subIn = !!boxed && !dSub && !!subD
  return (
    <div className="d-shell">
      <SideNav collapsed={collapsed} onCollapse={() => setCollapsed(!collapsed)} at={back && back !== '-1' && back !== '/' ? back : undefined} />
      <div className="d-main">
        <header className="topbar">
          <CompanySwitch />
          <span className="grow" />
          <TopbarSearch />
          <Bell />
          <span className="vdiv" />
          <AccountMenu />
        </header>
        <OfflineBanner />
        <main className={cx('d-content', money ? 'full' : width, noHeading && !money && 'own-heading')}>
          {(showH || actions || (noH1 && dBack)) && (
            <div className="stack gsm">
              {dBack && dBack !== '-1' && <Link to={dBack} className="link backlink"><ArrowLeftIcon />{toSettings ? 'Settings' : dBack === '/me' && backLabel === 'Me' ? 'My Profile' : backLabel ?? 'Back'}</Link>}
              {dBack === '-1' && <button onClick={() => nav(-1)} className="link backlink"><ArrowLeftIcon />{backLabel ?? 'Back'}</button>}
              <div className={cx('row gmd wrap-row', !actions && 'only-h')}>
                {showH && <div className="stack g2xs grow page-h"><h1 className="h1">{h1}</h1>{subD && !subIn && <p className="body c2">{subD}</p>}</div>}
                {actions}
              </div>
            </div>
          )}
          {money && (here === '/loans' || here === '/cooperative') && <MoneyTabs here={here} />}
          {boxed ? (
            <div className="card pad-xl page-card">{subIn && <p className="body c2">{subD}</p>}{children}{bar && <div className="d-bar">{bar}</div>}</div>
          ) : (<>{children}{bar && <div className="d-bar">{bar}</div>}</>)}
        </main>
      </div>
    </div>
  )
}

function MoneyTabs({ here }: { here: string }) {
  const nav = useNavigate()
  const v = here.startsWith('/cooperative') ? 'coop' : 'loans'
  return <Tabs value={v} onChange={(t) => nav(t === 'coop' ? '/cooperative' : '/loans')} tabs={[{ value: 'loans', label: 'Loans and Advances' }, { value: 'coop', label: 'Cooperative' }]} />
}

export function BottomNav() {
  const { pathname } = useLocation()
  const space = useSpace()
  const { s } = useApp()
  const portal = portalOf(space)
  return (
    <nav className="bottomnav" aria-label="Main">
      {(portal ? portal.tabs as NavItem[] : space === 'hod' ? HOD_TABS : space === 'hr' ? HR_TABS : space === 'rec' ? REC_TABS : space === 'payroll' ? PAY_TABS : space === 'md' ? MD_TABS : space === 'group' ? GROUP_TABS : space === 'company' ? companyTabs(companyIn(pathname, s.flags) ?? 'epc') : TABS).map((t) => {
        const on = portal ? navOn(pathname, portal.tabs, t as never) : t.to === '/' || t.to === '/hod' || t.to === '/hr' || t.to === '/rec' || t.to === '/payroll' || t.to === '/md' || t.to === '/group' || isCompanyHome(t.to) ? pathname === t.to || (t.to === '/hr' && pathname.startsWith('/hr/tasks')) : pathname.startsWith(t.to) || !!t.match?.some((m) => pathname.startsWith(m))
        const I = t.icon
        return (
          <NavLink key={t.to} to={t.to} className={cx('bn-item', on && 'on')} aria-current={on ? 'page' : undefined}>
            <span className="ind"><I weight={on ? 'fill' : 'regular'} /></span>
            <span>{t.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

/* Auth layout: green brand panel on computer, plain on phone */
