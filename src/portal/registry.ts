// The portals drawn from Figma frames and their menus (Figma Side nav and Bottom nav for each workspace).
// Kept light: Shell, sign-in and workspace switching read it; the pages themselves load when a portal opens.
import {
  HouseIcon, ClipboardTextIcon, FileTextIcon, UsersThreeIcon, CoinsIcon, CalculatorIcon, NotebookIcon, FolderIcon, BuildingsIcon, UserCircleIcon,
  BankIcon, ShieldCheckIcon, FirstAidKitIcon, UmbrellaIcon, ListChecksIcon, VaultIcon, FilesIcon, ShareNetworkIcon, ChartBarIcon, ClockCounterClockwiseIcon,
  PackageIcon, UsersIcon, MoneyIcon, BookOpenTextIcon, CalendarBlankIcon, CreditCardIcon, PercentIcon, HeadsetIcon, LifebuoyIcon, PiggyBankIcon, type Icon,
} from '@phosphor-icons/react'

export type PortalRole = 'coop' | 'compliance' | 'auditor' | 'platform'
export interface PNav { to: string; label: string; icon: Icon; match?: string[]; count?: string }
export interface Portal {
  id: PortalRole
  base: string
  /** name in the workspace switcher and what it covers */
  label: string
  sub: string
  icon: Icon
  back: string
  mySpace: boolean
  offline: string
  search: string
  nav: { group?: string; items: PNav[] }[]
  tabs: PNav[]
}
const p = (base: string, to: string, label: string, icon: Icon, o: Partial<PNav> = {}): PNav => ({ to: base + to, label, icon, ...o, match: o.match?.map((m) => base + m) })

const C = '/coop-officer', K = '/compliance', U = '/auditor', W = '/platform'
export const PORTALS: Record<PortalRole, Portal> = {
  coop: {
    id: 'coop', base: C, label: 'Cooperative Officer', sub: 'McGeorge Staff Cooperative', icon: PiggyBankIcon, back: 'You are back in the cooperative.', mySpace: true,
    offline: 'You are offline. You can read requests you opened today. Approving or paying waits until you are back online.', search: 'Search members, loans, memos',
    nav: [
      { items: [p(C, '', 'Home', HouseIcon), p(C, '/requests', 'Requests', ClipboardTextIcon, { count: 'requests' }), p(C, '/memos', 'Memos', FileTextIcon)] },
      { group: 'Cooperative', items: [p(C, '/members', 'Members', UsersThreeIcon), p(C, '/loans', 'Society Loans', CoinsIcon), p(C, '/month-end', 'Month-End', CalculatorIcon), p(C, '/books', 'Society Books', NotebookIcon), p(C, '/statements', 'Statements', FolderIcon)] },
      { group: 'Setup', items: [p(C, '/setup', 'Society Setup', BuildingsIcon)] },
    ],
    tabs: [p(C, '', 'Home', HouseIcon), p(C, '/requests', 'Requests', ClipboardTextIcon), p(C, '/members', 'Members', UsersThreeIcon), p(C, '/month-end', 'Month-End', CalculatorIcon), p(C, '/me', 'Me', UserCircleIcon)],
  },
  compliance: {
    id: 'compliance', base: K, label: 'Compliance Officer', sub: 'Remittances, certificates, vault and tender packs', icon: ShieldCheckIcon, back: 'You are back in compliance.', mySpace: true,
    offline: 'You are offline. You can read what you opened today. Uploading and sending wait until you are back online.', search: 'Search payments, certificates, documents',
    nav: [
      { items: [p(K, '', 'Home', HouseIcon), p(K, '/memos', 'Memos', FileTextIcon)] },
      { group: 'Compliance', items: [p(K, '/remittances', 'Remittances', BankIcon), p(K, '/certificates', 'Certificates', ShieldCheckIcon), p(K, '/injuries', 'Work Injuries', FirstAidKitIcon), p(K, '/insurance', 'Insurance', UmbrellaIcon), p(K, '/passport', 'Contribution Passport', ListChecksIcon)] },
      { group: 'Documents', items: [p(K, '/vault', 'Document Vault', VaultIcon), p(K, '/tender-packs', 'Tender Packs', FilesIcon), p(K, '/shared-links', 'Shared Links', ShareNetworkIcon), p(K, '/reports', 'Reports', ChartBarIcon)] },
    ],
    tabs: [p(K, '', 'Home', HouseIcon), p(K, '/remittances', 'Payments', BankIcon), p(K, '/vault', 'Vault', VaultIcon), p(K, '/tender-packs', 'Tenders', FilesIcon), p(K, '/me', 'Me', UserCircleIcon)],
  },
  auditor: {
    id: 'auditor', base: U, label: 'Auditor (Read Only)', sub: 'Read-only records and the audit log', icon: ClockCounterClockwiseIcon, back: '', mySpace: false,
    offline: 'You are offline. Records need a connection.', search: 'Search records and the audit log',
    nav: [
      { items: [p(U, '/log', 'Audit Log', ClockCounterClockwiseIcon), p(U, '/pack', 'Audit Pack', PackageIcon), p(U, '/reports', 'Reports', ChartBarIcon)] },
      { group: 'Read-only records', items: [p(U, '/staff', 'Staff Records', UsersIcon), p(U, '/pay-runs', 'Pay Runs', MoneyIcon), p(U, '/journals', 'Journals', BookOpenTextIcon), p(U, '/remittances', 'Remittances', BankIcon), p(U, '/leave', 'Leave and Attendance', CalendarBlankIcon), p(U, '/compliance', 'Compliance', ShieldCheckIcon)] },
    ],
    tabs: [p(U, '/log', 'Audit Log', ClockCounterClockwiseIcon), p(U, '/staff', 'Records', UsersIcon, { match: ['/remittances', '/journals', '/leave', '/compliance'] }), p(U, '/pay-runs', 'Pay Runs', MoneyIcon), p(U, '/pack', 'Audit Pack', PackageIcon), p(U, '/me', 'Me', UserCircleIcon)],
  },
  platform: {
    id: 'platform', base: W, label: 'WorkMerate Platform', sub: 'Client companies, tax tables and support', icon: BuildingsIcon, back: '', mySpace: false,
    offline: 'You are offline. Publishing and support access need a connection.', search: 'Search clients and tickets',
    nav: [
      { items: [p(W, '', 'Home', HouseIcon)] },
      { group: 'Clients', items: [p(W, '/clients', 'Client Companies', BuildingsIcon), p(W, '/plans', 'Plans and Billing', CreditCardIcon)] },
      { group: 'Platform', items: [p(W, '/tax-tables', 'Tax Tables', PercentIcon), p(W, '/tickets', 'Support Tickets', HeadsetIcon), p(W, '/support', 'Support Access', LifebuoyIcon), p(W, '/audit', 'Audit Log', ClockCounterClockwiseIcon)] },
    ],
    tabs: [p(W, '', 'Home', HouseIcon), p(W, '/clients', 'Clients', BuildingsIcon), p(W, '/tax-tables', 'Tax Tables', PercentIcon), p(W, '/tickets', 'Support', HeadsetIcon), p(W, '/me', 'Me', UserCircleIcon)],
  },
}
export const portalOf = (role?: string): Portal | undefined => PORTALS[role as PortalRole]
/** The office someone holds in a workspace, when it isn't their job title. */
export const officeOf = (space: string, persona: string) => space === 'coop' ? (persona === 'chiamaka' ? 'Cooperative treasurer' : 'Cooperative secretary') : space === 'auditor' ? 'External auditor · PKF' : undefined
/** The portal a path belongs to. */
export const portalAt = (path: string): Portal | undefined => Object.values(PORTALS).find((x) => path === x.base || path.startsWith(x.base + '/'))
export const PORTAL_TOPS = Object.values(PORTALS).flatMap((x) => [...x.nav.flatMap((g) => g.items.map((i) => i.to)), x.base + '/me', x.base + '/settings'])
export const PORTAL_TABS = Object.values(PORTALS).flatMap((x) => x.tabs.map((t) => t.to))
/** Longest match wins, so Home isn't lit on every page. */
export const navOn = (path: string, items: PNav[], it: PNav) => {
  const hit = (x: PNav) => Math.max(path === x.to || path.startsWith(x.to + '/') ? x.to.length : 0, ...(x.match ?? []).map((m) => (path === m || path.startsWith(m + '/') ? m.length : 0)))
  const best = Math.max(...items.map(hit))
  return best > 0 && hit(it) === best && (it.to !== portalAt(path)?.base || path === it.to)
}
