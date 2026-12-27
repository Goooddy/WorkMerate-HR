// The story: sample data for each demo person. Where a Figma screen shows a figure, the screen wins.
import { HR_DETAILS, onbKeyOf, type DetailsBack } from './onboarding'
import { docsFor, readOn } from './memos'
import type { AppState } from '../store/app'
import type { PersonaId } from './people'
import { leaveFor } from './leave'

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

/** The leave card follows the Leave page: the person's balance, less what they have booked in the demo (Figma shows 8 days for Halima once 22/12 – 31/12 is booked). */
function leaveCard(s: AppState, idle = 'no leave booked yet') {
  const L = leaveFor(s)
  const next = L.booked.filter((r) => r.data?.kind === 'annual')[0]
  const range = next ? `${String(next.data?.from).slice(0, 5)} – ${String(next.data?.to).slice(0, 5)}` : ''
  return {
    leaveLeft: `${L.annualFree} days`,
    leaveMeta: next ? `Annual · ${range} ${next.status === 'approved' ? 'booked' : 'waiting'}` : `Annual · ${idle}`,
  }
}

export function homeFor(p: PersonaId, s: AppState): HomeData {
  const f = s.flags
  const bank = s.requests.find((r) => r.id === 'BNK-0412')
  const todo: TodoItem[] = []
  if (p === 'halima' || p === 'zainab') {
    if (!f[p + ':circularConfirmed']) todo.push({ key: 'circular', title: 'Read and confirm a circular', sub: 'MCG/ADM/2026/208 · confirm by 11/12', titleDesktop: 'Read and confirm circular MCG/ADM/2026/208', subDesktop: 'New closing time for the Kano branch · confirm by 11/12', to: '/memos/MCG-ADM-2026-208', action: 'Read' })
  }
  for (const d of docsFor(f, p)) if (d.by && !readOn(f, d.n, p)) todo.push({ key: 'doc-' + d.n, title: `Read and confirm: ${d.subject}`, sub: `${d.ref} · confirm by ${d.by.slice(0, 5)}`, to: `/memos/hr-${d.n}`, action: 'Read' })
  if (p === 'halima' && bank && bank.status === 'waiting') {
    todo.push({ key: 'bank', title: 'Bank change to Access Bank', sub: 'With HR, then the MD', to: '/requests/BNK-0412', badge: 'In progress' })
  }
  if (p === 'zainab' && !f.guaranteeDone) todo.push({ key: 'guarantee', title: 'Guarantee a colleague’s car loan', sub: 'Halima Bello asked you · reply by 11/12', to: '/notifications/guarantee', action: 'Open' })

  switch (p) {
    case 'aisha': {
      // Once her form is with HR there is nothing left for her to do; a returned item brings it back.
      const key = onbKeyOf(s.accountEmail)
      const own = (f[key] as { sent?: string } | undefined)?.sent
      const sent = own && key === 'onb' && (f[HR_DETAILS] as DetailsBack | undefined)?.status === 'returned' ? 'returned' : own
      const mine = sent === 'returned' ? [{ title: 'Correct your details', sub: 'HR returned your passport photo', to: '/onboarding', action: 'Open' }]
        : sent ? [] : [{ title: 'Finish your details', sub: 'HR needs them before your first pay', to: '/onboarding', action: 'Continue' }]
      return { date: DATE, ...leaveCard(s), lastPay: 'No pay yet', lastPayMeta: 'First pay on 25/05', lastPayTo: '/payslips', todo: [...todo, ...mine] }
    }
    case 'kunle':
      return { date: DATE, clockIn: '08:02', ...leaveCard(s, 'nothing booked'), lastPay: '₦206,153.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', todo }
    case 'tunde':
      return { date: DATE, clockIn: '07:48', ...leaveCard(s, 'paid out when you leave'), lastPay: '₦219,402.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', todo }
    case 'zainab':
      return { date: DATE, clockIn: '07:59', ...leaveCard(s, 'nothing booked'), lastPay: '₦251,880.00', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips', coop: '₦180,000.00', coopMeta: '₦15,000 a month', todo }
    default:
      return {
        date: DATE, ...leaveCard(s),
        lastPay: '₦233,270.50', lastPayMeta: 'November · paid 25/11', lastPayTo: '/payslips/2026-11',
        coop: '₦260,000.00', coopMeta: '₦20,000 a month', todo,
      }
  }
}
