// The story: sample data for each demo person. Where a Figma screen shows a figure, the screen wins.
import type { AppState } from '../store/app'
import type { PersonaId } from './people'

export interface TodoItem { title: string; sub: string; to: string; titleDesktop?: string; subDesktop?: string; badge?: string; action?: string; key?: string }
export interface HomeData {
  date: string
  clockIn?: string
  leaveLeft: string
  leaveMeta: string
  lastPay: string
  lastPayMeta: string
  lastPayTo: string
  coop?: string
  coopMeta?: string
  todo: TodoItem[]
}

const DATE = 'Friday, 04/12/2026'

export function homeFor(p: PersonaId, s: AppState): HomeData {
  const f = s.flags
  const bank = s.requests.find((r) => r.id === 'BNK-0412')
  const todo: TodoItem[] = []
  if (p === 'halima' || p === 'zainab' || p === 'kunle' || p === 'tunde') {
    if (!f.circularConfirmed) todo.push({ key: 'circular', title: 'Read and confirm a circular', sub: 'MCG/ADM/2026/208 · confirm by tomorrow', titleDesktop: 'Read and confirm circular MCG/ADM/2026/208', subDesktop: 'New overtime rules · confirm by 05/12', to: '/memos/MCG-ADM-2026-208', action: 'Read' })
  }
  if (p === 'halima' && bank && bank.status === 'waiting') {
    todo.push({ key: 'bank', title: 'Bank change to Access Bank', sub: 'With HR, then the MD', to: '/requests/BNK-0412', badge: 'In progress' })
  }
  if (p === 'zainab' && !f.guaranteeDone) todo.push({ key: 'guarantee', title: 'Guarantee a colleague’s car loan', sub: 'Halima Bello asked you · reply by 11/12', to: '/notifications/guarantee', action: 'Open' })

  switch (p) {
    case 'aisha':
      return { date: DATE, leaveLeft: '20 days', leaveMeta: 'Annual · nothing booked yet', lastPay: 'No pay yet', lastPayMeta: 'First pay on 25/05', lastPayTo: '/payslips', todo: [{ title: 'Finish your details', sub: 'HR needs them before your first pay', to: '/onboarding', action: 'Continue' }] }
    case 'kunle':
      return { date: DATE, clockIn: '08:02', leaveLeft: '11 days', leaveMeta: 'Annual · nothing booked', lastPay: '₦206,153.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', todo }
    case 'tunde':
      return { date: DATE, clockIn: '07:48', leaveLeft: '6 days', leaveMeta: 'Annual · paid out when you leave', lastPay: '₦219,402.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', todo }
    case 'zainab':
      return { date: DATE, clockIn: '07:59', leaveLeft: '15 days', leaveMeta: 'Annual · nothing booked', lastPay: '₦251,880.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', coop: '₦180,000.00', coopMeta: '₦15,000 a month', todo }
    default:
      return {
        date: DATE, clockIn: '07:56', leaveLeft: '8 days', leaveMeta: 'Annual · 22/12 – 31/12 booked',
        lastPay: '₦233,270.50', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips/2026-11',
        coop: '₦260,000.00', coopMeta: '₦20,000 a month', todo,
      }
  }
}
