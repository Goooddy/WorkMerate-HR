// Who receives each person's group life cover, and the changes HR approved.
import type { PersonaId } from './people'
import type { Req } from './requests'

type State = { requests: Req[]; flags: Record<string, unknown> }

export interface Ben { name: string; rel: string; phone: string; share: string }
const BENS: Record<PersonaId, Ben[]> = {
  halima: [{ name: 'Abdullahi Bello', rel: 'Spouse', phone: '+234 806 221 1190', share: '60' }, { name: 'Hauwa Bello', rel: 'Mother', phone: '+234 803 445 7712', share: '40' }],
  kunle: [{ name: 'Bisi Adebisi', rel: 'Spouse', phone: '+234 802 114 7731', share: '70' }, { name: 'Tolu Adebisi', rel: 'Son', phone: '', share: '30' }],
  tunde: [{ name: 'Kemi Bakare', rel: 'Sister', phone: '+234 805 330 2290', share: '100' }],
  zainab: [{ name: 'Ibrahim Sani', rel: 'Brother', phone: '+234 809 772 5521', share: '100' }],
  aisha: [{ name: 'Musa Lawal', rel: 'Father', phone: '+234 803 440 6612', share: '100' }],
  peace: [{ name: 'Grace Uche', rel: 'Mother', phone: '+234 803 551 2290', share: '100' }],
  ngozi: [{ name: 'Chinedu Eze', rel: 'Spouse', phone: '+234 803 118 9054', share: '100' }],
  bala: [{ name: 'Amina Usman', rel: 'Spouse', phone: '+234 806 551 4410', share: '100' }],
  funke: [{ name: 'Tayo Adeyemi', rel: 'Spouse', phone: '+234 803 118 2290', share: '100' }],
  tolulope: [{ name: 'Bisi Ade', rel: 'Mother', phone: '+234 802 650 4471', share: '100' }],
  ibrahim: [{ name: 'Amina Musa', rel: 'Spouse', phone: '+234 803 441 2290', share: '100' }],
  chidi: [{ name: 'Ngozi Nwosu', rel: 'Spouse', phone: '+234 809 310 6612', share: '100' }],
  adebayo: [{ name: 'Folake Okafor', rel: 'Spouse', phone: '+234 802 555 1180', share: '100' }],
  olumide: [{ name: 'Titi Bankole', rel: 'Spouse', phone: '+234 802 555 3307', share: '100' }],
  yetunde: [{ name: 'Segun Bakare', rel: 'Spouse', phone: '+234 803 118 7140', share: '100' }],
  chiamaka: [{ name: 'Obinna Okeke', rel: 'Brother', phone: '+234 806 240 3315', share: '100' }],
  amaka: [{ name: 'Uche Obi', rel: 'Spouse', phone: '+234 805 772 8821', share: '100' }],
  oluwaseun: [],
  platform: [],
  emekan: [],
}

/** Halima's beneficiary change in the story (HR approvals ben-halima). */
const STORY_LIST: Ben[] = [{ ...BENS.halima[0], share: '50' }, { ...BENS.halima[1], share: '30' }, { name: 'Amina Bello', rel: 'Daughter', phone: '', share: '20' }]
export const storyBeneficiaries = (s: State, p: PersonaId): { status: 'approved' | 'rejected'; rejectReason?: string; at?: string } | undefined => {
  const d = p === 'halima' ? (s.flags['hr:dec:ben-halima'] as { status: string; text?: string; at?: string } | undefined) : undefined
  return d && (d.status === 'approved' || d.status === 'rejected') ? { status: d.status, rejectReason: d.text, at: d.at } : undefined
}

export const isBeneficiaries = (r: Req) => r.type === 'details' && r.data?.kind === 'beneficiaries'
/** Every approved change to the list, oldest first, with the list before and after it. */
export function beneficiaryChanges(s: State, p: PersonaId): { before: Ben[]; after: Ben[]; at?: string }[] {
  const story = storyBeneficiaries(s, p)
  const lists = [
    ...(story?.status === 'approved' ? [{ after: STORY_LIST, at: story.at }] : []),
    ...[...s.requests].reverse().filter((r) => r.persona === p && isBeneficiaries(r) && r.status === 'approved').map((r) => ({ after: r.data!.list as Ben[], at: (r.data?.hr as { at?: string } | undefined)?.at })),
  ]
  return lists.map((x, n) => ({ ...x, before: n ? lists[n - 1].after : BENS[p] }))
}
export const beneficiariesNow = (s: State, p: PersonaId): Ben[] => beneficiaryChanges(s, p).pop()?.after ?? BENS[p]
export const beneficiaryText = (list: Ben[]) => list.map((b) => `${b.name} (${b.rel.toLowerCase()}) ${b.share}%`).join(' · ')
