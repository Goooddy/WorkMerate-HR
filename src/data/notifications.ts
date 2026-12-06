// Bell notifications. Figma S3 · 04 (Home › Bell). Items with `to` open the matching flow.
import type { AppState } from '../store/app'
import type { PersonaId } from './people'

export interface Note {
  id: string
  icon: 'Stamp' | 'ChatText' | 'PaperPlaneTilt' | 'Receipt' | 'Warning' | 'CheckCircle' | 'XCircle' | 'ArrowUUpLeft' | 'Megaphone' | 'Star' | 'GraduationCap' | 'HandCoins' | 'FileText' | 'MapPin'
  title: string
  sub: string
  time: string
  to?: string
  personas?: PersonaId[]
  unread?: boolean
}

export const NOTES: Note[] = [
  { id: 'n1', icon: 'Stamp', title: 'Pay run waiting for your approval', sub: 'November 2026 · ₦54,427,550.00 for 205 staff', time: '2 min ago', unread: true },
  { id: 'n2', icon: 'ChatText', title: 'Ibrahim Musa added a minute', sub: '“Request to approve November 2026 payroll”', time: '1 h ago', unread: true },
  { id: 'n3', icon: 'PaperPlaneTilt', title: 'Your leave request was sent', sub: '14/12/2026 – 18/12/2026 · waiting for your HOD', time: '3 h ago', unread: true, to: '/requests' },
  { id: 'n4', icon: 'Receipt', title: 'November payslip is ready', sub: 'Net pay ₦265,000.00', time: '25/11/2026', to: '/payslips' },
  { id: 'n5', icon: 'Warning', title: 'Add your National Identification Number (NIN)', sub: 'Payroll needs it by 20/12/2026', time: '24/11/2026', to: '/me/tax-id' },
]

export function notesFor(s: AppState): (Note & { unread: boolean })[] {
  const decided = s.requests
    .filter((r) => r.persona === s.persona && r.decidedAt && ['approved', 'rejected', 'returned'].includes(r.status))
    .map<Note & { unread: boolean }>((r) => ({
      id: 'req-' + r.id + '-' + r.status,
      icon: r.status === 'approved' ? 'CheckCircle' : r.status === 'rejected' ? 'XCircle' : 'ArrowUUpLeft',
      title: `${r.title}: ${r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'not approved' : 'sent back to you'}`,
      sub: r.status === 'approved' ? 'Tap to see what happens next' : (r.status === 'rejected' ? r.rejectReason : r.returnReason) ?? '',
      time: r.decidedAt ?? 'Just now',
      to: r.to ?? '/requests/' + r.id,
      unread: !s.readNotes.includes('req-' + r.id + '-' + r.status),
    }))
  const base = NOTES.filter((n) => !n.personas || n.personas.includes(s.persona)).map((n) => ({ ...n, unread: !!n.unread && !s.readNotes.includes(n.id) }))
  return [...decided, ...base]
}

export const unreadCount = (s: AppState) => notesFor(s).filter((n) => n.unread).length
