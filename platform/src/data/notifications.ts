// Bell notifications. Figma S3 · 04 (Home › Bell). Items with `to` open the matching flow.
import { societyPaid } from './payTo'
import type { AppState } from '../store/app'
import { PEOPLE, type PersonaId } from './people'
import { actingData, appointments, isActing, period } from './acting'
import { concernLines, concernNoun, guaranteesFor } from './live'
import { contractOf } from './contracts'
import { months2026 } from './myPay'
import { MONTHS, paidSlips, slipState } from './payroll'
import { naira } from './dates'

export interface Note {
  id: string
  icon: 'Stamp' | 'ChatText' | 'PaperPlaneTilt' | 'Receipt' | 'Warning' | 'CheckCircle' | 'XCircle' | 'ArrowUUpLeft' | 'Megaphone' | 'Star' | 'GraduationCap' | 'HandCoins' | 'FileText' | 'MapPin' | 'Gavel' | 'Briefcase' | 'Bank' | 'UserMinus' | 'UserFocus' | 'UserList' | 'FilePlus' | 'Certificate' | 'Exam' | 'Tray' | 'HourglassMedium' | 'Package' | 'Headset' | 'Percent' | 'CurrencyNgn' | 'Flag'
  title: string
  sub: string
  time: string
  to?: string
  personas?: PersonaId[]
  unread?: boolean
}

export const NOTES: Note[] = [
  { id: 'n1', icon: 'Stamp', title: 'Pay run waiting for your approval', sub: 'November 2026 · ₦54,427,550.00 for 205 staff', time: '2 min ago', unread: true, personas: [] },  // approver notification from the shared design; employees never get it
  { id: 'n2', icon: 'ChatText', title: 'Ibrahim Musa added a minute', sub: '“Request to approve November 2026 payroll”', time: '1 h ago', unread: true, personas: [] },
  { id: 'n3', icon: 'PaperPlaneTilt', title: 'Your leave request was sent', sub: '14/12/2026 – 18/12/2026 · waiting for your HOD', time: '3 h ago', unread: true, to: '/requests' },
  { id: 'n4', icon: 'Receipt', title: 'November payslip is ready', sub: 'View it in Payslips', time: '25/11/2026', to: '/payslips' },
  // Page 5 · things that come to her
  { id: 'z-car', icon: 'HandCoins', title: 'Guarantee Halima Bello’s car loan', sub: '₦2,400,000 over 36 months · accept or decline', time: '1 h ago', unread: true, to: '/guarantee/car', personas: ['zainab'] },
  { id: 'z-coop', icon: 'HandCoins', title: 'Guarantee Halima Bello’s cooperative loan', sub: '₦200,000 over 10 months · accept or decline', time: '05/12/2026', unread: true, to: '/guarantee/coop', personas: ['zainab'] },
  { id: 'k-query', icon: 'FileText', title: 'Query: reply by Fri 04/12, 17:00', sub: 'Absent without permission on 24/11 and 25/11 · from HR', time: '02/12/2026', unread: true, to: '/memos/query', personas: ['kunle'] },
  { id: 'k-warn', icon: 'FileText', title: 'Outcome of your hearing', sub: 'Written warning · you can appeal by 17/12', time: '10/12/2026', unread: true, to: '/memos/outcome/warning', personas: ['kunle'] },
  { id: 'k-susp', icon: 'FileText', title: 'Outcome that affects your pay', sub: 'Suspension without pay, 14/12 – 18/12', time: '10/12/2026', unread: true, to: '/memos/outcome/suspension', personas: ['kunle'] },
  { id: 'k-dem', icon: 'FileText', title: 'Outcome that affects your pay', sub: 'Demotion from 01/01/2027', time: '10/12/2026', to: '/memos/outcome/demotion', personas: ['kunle'] },
  { id: 'k-slip', icon: 'Receipt', title: 'December payslip is ready', sub: 'Net pay ₦184,273.09 · shows the unpaid suspension', time: '24/12/2026', to: '/payslips/kunle-2026-12', personas: ['kunle'] },
  { id: 'h-self', icon: 'Star', title: 'Your 2026 self-review is due', sub: 'Due 12/12/2026 · Bala Usman reviews it next', time: '01/12/2026', unread: true, to: '/appraisals/self-review', personas: ['halima', 'zainab'] },
  { id: 'h-survey', icon: 'Megaphone', title: 'Staff engagement survey · December 2026', sub: 'Anonymous · answer by 11/12', time: '01/12/2026', to: '/notifications/survey', personas: ['halima', 'zainab', 'kunle', 'tunde'] },
  { id: 'h-med', icon: 'Warning', title: 'Your medical certificate expires soon', sub: 'Expires 31/03/2027 · upload a new one', time: '30/11/2026', to: '/me/documents?expiring=1', personas: ['halima'] },
  { id: 'h-train', icon: 'GraduationCap', title: 'Training request: CRM admin', sub: 'Open to check whether your place is confirmed', time: '03/12/2026', to: '/requests/TR-0077', personas: ['halima'] },
  { id: 'h-result', icon: 'Star', title: 'Your 2026 appraisal result is ready', sub: '4 · Exceeds expectations · step increase', time: '12/01/2027', to: '/appraisals/result', personas: ['halima'] },
  { id: 'h-transfer', icon: 'MapPin', title: 'You are being transferred to Lagos HQ', sub: 'From 01/02/2027 · read the transfer letter', time: '15/01/2027', to: '/transfer', personas: ['halima'] },
  { id: 'p-prob', icon: 'CheckCircle', title: 'Your probation is confirmed', sub: 'Permanent from 18/12/2026 · your letter is in Me › Letters', time: '07/12/2026', unread: true, to: '/probation', personas: ['peace'] },
  { id: 'a-prob', icon: 'CheckCircle', title: 'Your probation is confirmed', sub: 'Permanent from 04/11/2026 · your letter is in Me › Letters', time: '04/11/2026', to: '/probation', personas: ['aisha'] },
  { id: 'n5', icon: 'Warning', title: 'Add your National Identification Number (NIN)', sub: 'Payroll needs it by 20/12/2026', time: '24/11/2026', to: '/me/tax-id' },
]

export function notesFor(s: AppState): (Note & { unread: boolean })[] {
  const decided = s.requests
    .filter((r) => r.persona === s.persona && !isActing(r) && r.decidedAt && ['approved', 'rejected', 'returned'].includes(r.status))
    .map<Note & { unread: boolean }>((r) => ({
      id: 'req-' + r.id + '-' + r.status,
      icon: r.status === 'approved' ? 'CheckCircle' : r.status === 'rejected' ? 'XCircle' : 'ArrowUUpLeft',
      title: `${r.title}: ${r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'not approved' : 'returned to you'}`,
      sub: r.status === 'approved' ? 'Open to see the next steps' : (r.status === 'rejected' ? r.rejectReason : r.returnReason) ?? '',
      time: r.decidedAt ?? 'Just now',
      to: r.to ?? '/requests/' + r.id,
      unread: !s.readNotes.includes('req-' + r.id + '-' + r.status),
    }))
  // Zainab: a real request to guarantee a loan, in place of the sample one of the same kind.
  const asked = s.persona === 'zainab' ? guaranteesFor(s) : []
  const guar = asked.map<Note & { unread: boolean }>((r) => {
    const id = 'guar-' + r.id, p = PEOPLE[r.persona], car = r.type === 'loan'
    return { id, icon: 'HandCoins', title: `Guarantee ${p.first} ${p.last}’s ${r.title.toLowerCase()}`, sub: `₦${Number(r.data?.amount).toLocaleString('en-NG')} over ${r.data?.months} months · accept or decline`, time: 'Just now', to: `/guarantee/${car ? 'car' : 'coop'}?req=${r.id}`, unread: !s.readNotes.includes(id) }
  })
  const has = (car: boolean) => asked.some((r) => (r.type === 'loan') === car)
  const nov = months2026(s)[0]
  const base = NOTES.filter((n) => (!n.personas || n.personas.includes(s.persona)) && !(n.id === 'z-car' && has(true)) && !(n.id === 'z-coop' && has(false)) && !(n.id === 'n4' && s.persona === 'aisha')).map((n) => ({ ...n, sub: n.id === 'n4' && nov ? `Net pay ${naira(nov.net)}` : n.sub, unread: !!n.unread && !s.readNotes.includes(n.id) }))
  // A contract to sign, and payslips payroll paid outside the monthly run.
  const live: (Note & { unread: boolean })[] = [...guar]
  const push = (n: Note) => live.push({ ...n, unread: !s.readNotes.includes(n.id) })
  for (const r of appointments(s.requests, s.persona)) { const d = actingData(r); push({ id: `acting-${r.id}`, icon: 'Certificate', title: `You are appointed to act as ${d.title}`, sub: `${period(d)} · your letter is ready`, time: 'Just now', to: `/letters/acting-${r.id}` }) }
  // The society's treasurer paid what the secretary approved.
  for (const r of s.requests) if (r.persona === s.persona) {
    const paid = societyPaid(s.flags, r.id)
    if (paid) push({ id: `coop-paid-${r.id}`, icon: 'CheckCircle', title: `The society paid you ₦${Number(r.data?.amount).toLocaleString('en-NG')}`, sub: `Paid by Chiamaka Okeke (treasurer) on ${paid.date}`, time: 'Just now', to: r.to ?? '/requests/' + r.id })
  }
  // Each reply on a grievance or report sent with a name, and its outcome.
  for (const r of s.requests) if (r.persona === s.persona && r.type === 'concern') {
    const lines = concernLines(r).filter((x) => x.by === 'handler'), last = lines[lines.length - 1], to = r.to ?? '/requests/' + r.id
    if (r.status === 'done') push({ id: `req-${r.id}-done`, icon: 'CheckCircle', title: `Your ${concernNoun(r)} is closed`, sub: 'Open to view the outcome', time: 'Just now', to })
    else if (last && r.status === 'waiting') push({ id: `req-${r.id}-reply-${lines.length}`, icon: 'ChatText', title: `${last.who} replied to your ${concernNoun(r)}`, sub: 'Open to read it and reply', time: 'Just now', to })
  }
  const c = contractOf(s.flags, s.persona)
  if (c?.pending) push({ id: `ct-${c.id}-${c.pending.t}`, icon: 'FileText', title: 'Your contract is ready to sign', sub: `From Funke Adeyemi (HR) · ${c.pending.type}, from ${c.pending.start}`, time: 'Today', to: '/me/contract' })
  for (const x of paidSlips(s.flags, s.persona)) {
    const back = slipState(s.flags, x) === 'Reversed'
    push({ id: `slip-${x.id}${back ? '-back' : ''}`, icon: 'Receipt', title: back ? `Your ${MONTHS[x.month].label} payslip was reversed` : `Your ${MONTHS[x.month].label} payslip is ready`, sub: back ? 'Payroll will inform you of the next steps' : `Net pay ${naira(x.calc.net)} · pay day ${x.payOn}`, time: 'Today', to: `/payslips/slip-${x.id}` })
  }
  return [...live, ...decided, ...base]
}

export const unreadCount = (s: AppState) => notesFor(s).filter((n) => n.unread).length
