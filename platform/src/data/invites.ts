// People HR invites from Settings › Users › Invite someone, with the details HR typed. The sample auditor
// (Oluwaseun Adebayo) keeps his own key, `oluwaseun`; anyone else is a row in the shared flag `admin:invites`.
// An auditor waits for a super admin under the same flags as other accounts: md:open:<key>, md:dec:<key>.
import type { MdItem } from './md'

export interface Invite { key: string; name: string; org: string; by: string; role: 'auditor' | 'employee'; ends?: string; t: number }
type Flags = Record<string, unknown>

export const SAMPLE_INVITE = { name: 'Oluwaseun Adebayo', org: 'PKF', by: 'Chidi Nwosu · Finance manager', ends: '31/03/2027' }
export const invitesOf = (f: Flags) => (f['admin:invites'] as Invite[] | undefined) ?? []
export const inviteOf = (f: Flags, key: string | null | undefined) => invitesOf(f).find((x) => x.key === key)
export const requester = (i: Invite) => i.by.split(' · ')[0]
/** The sample auditor was invited again with other details: the new invite stands in his place. */
export const sampleReplaced = (f: Flags) => invitesOf(f).some((x) => x.role === 'auditor' && x.name.toLowerCase() === SAMPLE_INVITE.name.toLowerCase())
export const endedFlag = (key: string) => (key === 'oluwaseun' ? 'auditorEnded' : 'auditorEnded:' + key)

/** An invited auditor as the MD sees the request. */
export function inviteItem(i: Invite): MdItem {
  const by = requester(i), role = `Auditor (read only) · until ${i.ends}`
  return {
    key: i.key, group: 'People', section: 'Admin users', title: `Admin account · ${i.name}`, line: `Auditor (read only) · ${i.org} · requested by ${by} · 03/12`, since: 'Waiting',
    sub: `Requested by ${i.by.replace(' · ', ', ')} · 03/12/2026`,
    rows: [['Name', `${i.name} · Auditor · ${i.org}`], ['Role', role], ['Access granted', 'Payroll, accounting and compliance · read only'], ['Cannot do', 'Approve, pay, change or download staff IDs']],
    approve: { button: 'Approve', title: `Give ${i.name} read-only access?`, text: `Access ends on ${i.ends} automatically. Every page they open is in the audit log.`,
      head: 'Account approved', result: `${i.name} has been invited, with read-only access until ${i.ends}. ${by} has been notified.`, rows: [['Role', role], ['Approved', '{at}']] },
    reject: { button: 'Decline', title: `Decline access for ${i.name}`, text: `${by} sees your reason.`, label: 'Reason (needed)', required: true, value: '',
      head: 'Account declined', result: `Declined. ${by} can see your reason.`, rows: [['Your reason', '{text}'], ['Decided', '{at}']], tone: 'error' },
    at: '03/12/2026, 09:25', done: 'Auditor (read only) · approved 03/12/2026',
  }
}
