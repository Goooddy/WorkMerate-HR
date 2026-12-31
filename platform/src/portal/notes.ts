// Bell notifications and side-menu counts for the portals drawn from Figma frames.
import { useApp, type AppState } from '../store/app'
import type { Note } from '../data/notifications'
import { shareVisits, visitTime } from '../data/shares'
import { packDec, packState, packTitle, packsOf } from '../data/packs'
import { coopQueue, societyPays } from './coopState'
import { kano, tenderAt } from './defs/compliance'
import { supportAt, taxAt } from './defs/platform'
import type { PortalRole } from './registry'

type N = Omit<Note, 'personas'> & { unread: boolean }

export function portalNotes(s: AppState, role: PortalRole): N[] {
  const out: N[] = []
  const push = (id: string, x: Omit<N, 'id' | 'unread'>, unread = true) => out.push({ ...x, id, unread: unread && !s.readNotes.includes(id) })
  if (role === 'coop') {
    const q = coopQueue(s)
    for (const r of q.waiting) push('cn-' + r.key, { icon: 'HourglassMedium', title: `${r.what} · ${r.who} is awaiting your action`, sub: r.detail, time: r.received.slice(0, 5), to: r.to })
    if (s.persona === 'yetunde') {
      for (const x of societyPays(s)) if (x.paid) push('cn-paid-' + x.key, { icon: 'CheckCircle', title: `Chiamaka Okeke paid ${x.who}`, sub: `₦${x.amount.toLocaleString('en-NG')} · ${x.paid.ref}`, time: x.paid.date.slice(0, 5), to: '/coop-officer/requests?tab=Done' })
      push('cn-dec', { icon: 'FileText', title: 'December deductions: payroll pays on 24/12', sub: 'From Ibrahim Musa (payroll) · confirm you have read it', time: '03/12', to: '/coop-officer/memos/december' }, !s.flags['coop:at:/coop-officer/memos'])
      push('cn-nov', { icon: 'CheckCircle', title: 'November month-end closed', sub: '102 member statements sent', time: '30/11', to: '/coop-officer/month-end' }, false)
    }
  }
  const a = { app: { s } } as never
  if (role === 'compliance') {
    const T = tenderAt(a), d = s.flags['md:tender'] as { at: string; text?: string; withdrawn?: boolean; by?: string } | undefined, n = (s.flags['compliance:tender'] as { round: number } | undefined)?.round ?? 1
    for (const v of shareVisits(s.flags).filter((x) => x.kind === 'blocked').slice(0, 5)) push('kn-try-' + v.t, { icon: 'Warning', title: 'Someone else tried the FCT Water Board link', sub: `${v.email} · stopped: not the named email`, time: visitTime(v.t).replace('Today, ', ''), to: '/compliance/shared-links/fct' })
    if (d?.withdrawn && d.by === 'md') push('kn-wd-' + n, { icon: 'XCircle', title: 'The MD withdrew the FCT Water Board link', sub: 'No one can open the pack now', time: 'Just now', to: '/compliance/shared-links/fct' })
    if (T === 'K5.07') push('kn-ok-' + n, { icon: 'CheckCircle', title: 'The MD approved the FCT Water Board pack', sub: 'The link has gone to the tender board', time: d!.at.slice(-5), to: '/compliance/tender-packs/fct' })
    if (T === 'K5.09') push('kn-no-' + n, { icon: 'XCircle', title: 'The MD rejected the FCT Water Board pack', sub: d!.text ? `“${d!.text}”` : 'Use the audited 2025 accounts, not the draft', time: d!.at.slice(-5), to: '/compliance/tender-packs/fct' })
    for (const p of packsOf(s.flags)) {
      const st = packState(s.flags, p), x = packDec(s.flags, p), k = `${p.id}-${p.sent?.round ?? 0}`, name = packTitle(s.flags, p), link = `/compliance/shared-links/${p.id}`
      for (const v of shareVisits(s.flags, p.id).filter((y) => y.kind === 'blocked').slice(0, 5)) push(`kn-try-${p.id}-${v.t}`, { icon: 'Warning', title: `Someone else tried the ${p.buyer} link`, sub: `${v.email} · stopped: not the named email`, time: visitTime(v.t).replace('Today, ', ''), to: link })
      if (st === 'withdrawn' && x?.withdrawn?.by === 'md') push('kn-wd-' + k, { icon: 'XCircle', title: `The MD withdrew the ${p.buyer} link`, sub: 'No one can open the pack now', time: x.withdrawn.at.slice(-5), to: link })
      if (st === 'approved') push('kn-ok-' + k, { icon: 'CheckCircle', title: `The MD approved the ${p.buyer} pack`, sub: name, time: x!.at.slice(-5), to: `/compliance/tender-packs/${p.id}` })
      if (st === 'rejected') push('kn-no-' + k, { icon: 'XCircle', title: `The MD rejected the ${p.buyer} pack`, sub: `“${x!.text ?? ''}”`, time: x!.at.slice(-5), to: `/compliance/tender-packs/${p.id}` })
    }
    push('kn-kano', { icon: 'Bank', title: 'Kano PAYE is paid: check the receipt', sub: 'From Ibrahim Musa · ₦2,148,750.00', time: '09:40', to: '/compliance/remittances/kano' }, !kano(a))
    push('kn-nhf', { icon: 'FileText', title: 'NHF for November is due on 25/12', sub: 'Memo from Ibrahim Musa (payroll)', time: '08/12', to: '/compliance/memos/nhf' }, !s.flags['compliance:memoRead'])
    push('kn-life', { icon: 'FileText', title: 'New starters on 04/01/2027: add to group life', sub: 'Memo from Funke Adeyemi (HR)', time: '07/12', to: '/compliance/memos/starters' }, false)
  }
  if (role === 'auditor') {
    push('un-pack', { icon: 'Package', title: 'The November audit pack is ready', sub: 'Chidi Nwosu closed November', time: '23/12', to: '/auditor/pack/november' })
    push('un-in', { icon: 'CheckCircle', title: 'Your read-only access is open until 31/03/2027', sub: 'Approved by Adebayo Okafor (MD)', time: '04/12', to: '/auditor/me' }, false)
  }
  if (role === 'platform') {
    const v = supportAt(a), tax = taxAt(a), E = s.persona === 'emekan'
    const sup = s.flags['md:support'] as { ended?: boolean; by?: string } | undefined, n = (s.flags['platform:support'] as { t: number } | undefined)?.t
    if (!E && sup?.ended && sup.by === 'md') push('pn-end-' + n, { icon: 'XCircle', title: 'McGeorge ended your access', sub: 'Ticket WM-SUP-20418 · Adebayo Okafor', time: 'Just now', to: '/platform/support' })
    if (!E && v !== 'P-SUP' && v !== 'P4.07') push('pn-ans-' + n, { icon: v === 'P4.13' ? 'XCircle' : 'CheckCircle', title: v === 'P4.13' ? 'McGeorge declined access' : 'Access granted by McGeorge', sub: 'Ticket WM-SUP-20418 · Adebayo Okafor', time: '09:25', to: '/platform/support' }, v !== 'P4.15')
    if (!E && tax) push('pn-tax', { icon: tax === 'ok' ? 'CheckCircle' : 'XCircle', title: tax === 'ok' ? 'Tax tables 2027.1 are published' : 'Tax tables 2027.1 were returned', sub: 'Checked by Emeka Nnaji', time: '10:15', to: '/platform/tax-tables/check' })
    if (!E) push('pn-tkt', { icon: 'Headset', title: 'WM-SUP-20418 needs access to McGeorge', sub: 'Ibrahim Musa: the Kano PAYE Excel file is missing two columns', time: '08:40', to: '/platform/tickets/20418' }, v === 'P-SUP')
    if (E) push('pn-chk', { icon: 'Percent', title: 'Tax tables 2027.1 are ready to check', sub: 'From Tolu Adewale', time: '21/12', to: '/platform/tax-tables/check' }, !tax)
  }
  return out
}
/** Things to act on, by side-menu item. */
export function usePortalCounts(): Record<string, number> {
  const { s, account } = useApp()
  return { requests: account?.role === 'coop' ? coopQueue(s).waiting.length : 0 }
}
