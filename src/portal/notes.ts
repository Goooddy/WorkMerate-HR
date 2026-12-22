// Bell notifications and side-menu counts for the portals drawn from Figma frames.
import { useApp, type AppState } from '../store/app'
import type { Note } from '../data/notifications'
import { coopQueue } from './coopState'
import type { PortalRole } from './registry'

type N = Omit<Note, 'personas'> & { unread: boolean }

export function portalNotes(s: AppState, role: PortalRole): N[] {
  const out: N[] = []
  const push = (id: string, x: Omit<N, 'id' | 'unread'>, unread = true) => out.push({ ...x, id, unread: unread && !s.readNotes.includes(id) })
  if (role === 'coop') {
    const q = coopQueue(s)
    for (const r of q.waiting) push('cn-' + r.key, { icon: 'HourglassMedium', title: `${r.what} · ${r.who} is waiting for you`, sub: r.detail, time: r.received.slice(0, 5), to: r.to })
    if (s.persona === 'yetunde') {
      push('cn-dec', { icon: 'FileText', title: 'December deductions: payroll pays on 24/12', sub: 'From Ibrahim Musa (payroll) · confirm you’ve read it', time: '03/12', to: '/coop-officer/memos/december' }, !s.flags['coop:at:/coop-officer/memos'])
      push('cn-nov', { icon: 'CheckCircle', title: 'November month-end closed', sub: '102 member statements sent', time: '30/11', to: '/coop-officer/month-end' }, false)
    }
  }
  return out
}
/** Things to act on, by side-menu item. */
export function usePortalCounts(): Record<string, number> {
  const { s, account } = useApp()
  return { requests: account?.role === 'coop' ? coopQueue(s).waiting.length : 0 }
}
