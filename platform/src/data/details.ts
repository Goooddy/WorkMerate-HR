// Personal details on each person's record, and what a change request changes: what was there before and what HR approved.
import { beneficiaryChanges, beneficiaryText } from './beneficiaries'
import { PEOPLE, type PersonaId } from './people'
import type { Req } from './requests'

type State = { requests: Req[]; flags: Record<string, unknown> }

interface Info { dob: string; street: string; lga: string; state: string; kin: string; kinPhone: string }
const INFO: Record<PersonaId, Info> = {
  halima: { dob: '14/06/1996', street: '14 Zoo Road, Kano', lga: 'Nassarawa', state: 'Kano', kin: 'Abdullahi Bello · spouse', kinPhone: '+234 806 221 1190' },
  kunle: { dob: '02/09/1991', street: '22 Adeniran Ogunsanya Street, Surulere', lga: 'Surulere', state: 'Lagos', kin: 'Bisi Adebisi · spouse', kinPhone: '+234 802 114 7731' },
  tunde: { dob: '19/03/1988', street: '22 Murtala Mohammed Way, Kano', lga: 'Nassarawa', state: 'Kano', kin: 'Kemi Bakare · sister', kinPhone: '+234 805 330 2290' },
  aisha: { dob: '11/08/2000', street: '3 Gidan Murtala Road, Kano', lga: 'Nassarawa', state: 'Kano', kin: 'Musa Lawal · father', kinPhone: '+234 803 440 6612' },
  peace: { dob: '02/02/1999', street: '7 Admiralty Way, Lekki Phase 1', lga: 'Eti-Osa', state: 'Lagos', kin: 'Grace Uche · mother', kinPhone: '+234 803 551 2290' },
  ngozi: { dob: '07/05/1982', street: '9 Admiralty Way, Lekki', lga: 'Eti-Osa', state: 'Lagos', kin: 'Chinedu Eze · spouse', kinPhone: '+234 803 118 9054' },
  bala: { dob: '21/10/1979', street: '27 Sultan Road, Kano', lga: 'Nassarawa', state: 'Kano', kin: 'Amina Usman · spouse', kinPhone: '+234 806 551 4410' },
  funke: { dob: '22/03/1985', street: '5 Adeola Odeku Street, Victoria Island, Lagos', lga: 'Eti-Osa', state: 'Lagos', kin: 'Tayo Adeyemi · spouse', kinPhone: '+234 803 118 2290' },
  tolulope: { dob: '11/09/1992', street: '21 Allen Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', kin: 'Bisi Ade · mother', kinPhone: '+234 802 650 4471' },
  ibrahim: { dob: '14/03/1990', street: '8 Adeniyi Jones Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', kin: 'Amina Musa · spouse', kinPhone: '+234 803 441 2290' },
  chidi: { dob: '02/10/1982', street: '5 Bourdillon Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', kin: 'Ngozi Nwosu · spouse', kinPhone: '+234 809 310 6612' },
  adebayo: { dob: '19/06/1970', street: '12 Glover Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', kin: 'Folake Okafor · spouse', kinPhone: '+234 802 555 1180' },
  olumide: { dob: '19/06/1970', street: '12 Glover Road, Ikoyi, Lagos', lga: 'Eti-Osa', state: 'Lagos', kin: 'Folake Okafor · spouse', kinPhone: '+234 802 555 1180' },
  yetunde: { dob: '11/05/1988', street: '6 Maiduguri Road, Tarauni, Kano', lga: 'Tarauni', state: 'Kano', kin: 'Segun Bakare · spouse', kinPhone: '+234 803 118 7140' },
  chiamaka: { dob: '23/01/1994', street: '19 Allen Avenue, Ikeja, Lagos', lga: 'Ikeja', state: 'Lagos', kin: 'Obinna Okeke · brother', kinPhone: '+234 806 240 3315' },
  amaka: { dob: '30/08/1987', street: '4 Bode Thomas Street, Surulere, Lagos', lga: 'Surulere', state: 'Lagos', kin: 'Uche Obi · spouse', kinPhone: '+234 805 772 8821' },
  oluwaseun: { dob: '—', street: '—', lga: '—', state: '—', kin: '—', kinPhone: '—' },
  platform: { dob: '—', street: '—', lga: '—', state: '—', kin: '—', kinPhone: '—' },
  emekan: { dob: '—', street: '—', lga: '—', state: '—', kin: '—', kinPhone: '—' },
  zainab: { dob: '25/01/1993', street: '8 Ibrahim Taiwo Road, Kano', lga: 'Fagge', state: 'Kano', kin: 'Ibrahim Sani · brother', kinPhone: '+234 809 772 5521' },
}

export interface DetailsRecord { phone: string; street: string; lga: string; state: string; kin: string; kinPhone: string }
export interface DetailsChange { label: string; before: string; after: string }

export const maskPhone = (p: string) => p.replace(/^(\+234\s?\d{3})\s?\d{3}\s?(\d{4})$/, '$1 ••• $2')
export const homeAddress = (r: DetailsRecord) => {
  if (r.state === '—') return '—'
  // The street line often ends with the city, which the state already says: "14 Zoo Road, Kano".
  const street = r.street.endsWith(`, ${r.state}`) ? r.street.slice(0, -r.state.length - 2) : r.street
  const state = r.state === 'Federal Capital Territory' ? r.state : `${r.state} State`
  return street.endsWith(`, ${r.lga}`) ? `${street} Local Government Area (LGA), ${state}` : `${street}, ${r.lga} Local Government Area (LGA), ${state}`
}
export const dateOfBirth = (p: PersonaId) => INFO[p].dob
const firstRecord = (p: PersonaId): DetailsRecord => {
  const { dob: _, ...rest } = INFO[p]
  return { phone: PEOPLE[p].phone, ...rest }
}

/** Halima's phone change in the story (HR approvals ph-halima). */
const STORY_PHONE = '+234 812 334 9020'
const storyPhone = (s: State, p: PersonaId) => {
  const d = p === 'halima' ? (s.flags['hr:dec:ph-halima'] as { status: string; text?: string; at?: string } | undefined) : undefined
  return d && (d.status === 'approved' || d.status === 'rejected') ? d : undefined
}

const isPersonal = (r: Req) => r.type === 'details' && r.data?.kind === 'personal'
/** The record before a request and as the request asks for it. */
function sides(r: Req): { before: DetailsRecord; after: DetailsRecord } {
  const d = r.data ?? {}
  if (d.before && d.after) return { before: d.before as DetailsRecord, after: d.after as DetailsRecord }
  // Requests sent before the old values were kept: only the new ones are listed, as text.
  const before = firstRecord(r.persona), after = { ...before }
  for (const [k, v] of (d.changes as [string, string][] | undefined) ?? []) {
    if (k === 'New phone number') after.phone = v
    const a = k === 'New address' && v.match(/^(.*), ([^,]+), ([^,]+) State$/)
    if (a) [, after.street, after.lga, after.state] = a
    const n = k === 'Next of kin' && v.match(/^(.*) · ([^·]+)$/)
    if (n) [, after.kin, after.kinPhone] = n
  }
  return { before, after }
}
/** What differs between two records. The old phone numbers stay masked; the new ones show in full, to be checked. */
export function changesBetween(before: DetailsRecord, after: DetailsRecord): DetailsChange[] {
  const out: DetailsChange[] = []
  if (before.phone !== after.phone) out.push({ label: 'Phone', before: maskPhone(before.phone), after: after.phone })
  if (before.street !== after.street || before.lga !== after.lga || before.state !== after.state) out.push({ label: 'Home address', before: homeAddress(before), after: homeAddress(after) })
  if (before.kin !== after.kin) out.push({ label: 'Next of kin', before: before.kin, after: after.kin })
  if (before.kinPhone !== after.kinPhone) out.push({ label: 'Next of kin phone', before: maskPhone(before.kinPhone), after: after.kinPhone })
  return out
}
export const changesOf = (r: Req): DetailsChange[] => { const x = sides(r); return changesBetween(x.before, x.after) }

/** The record as it stands now, with every approved change applied, oldest first. */
export function detailsNow(s: State, p: PersonaId): DetailsRecord {
  const now = firstRecord(p)
  if (storyPhone(s, p)?.status === 'approved') now.phone = STORY_PHONE
  for (const r of [...s.requests].reverse()) {
    if (r.persona !== p || !isPersonal(r) || r.status !== 'approved') continue
    const { before, after } = sides(r)
    for (const k of Object.keys(after) as (keyof DetailsRecord)[]) if (after[k] !== before[k]) now[k] = after[k]
  }
  return now
}

/** The day HR decides in the story, when a decision carries no date of its own. */
export const DECIDED_ON = '07/12/2026'
/** Approved changes for the change history HR keeps, newest first. */
export function recordHistory(s: State, p: PersonaId) {
  const row = (at: string | undefined) => (x: DetailsChange) => ({ when: at?.slice(0, 10) ?? DECIDED_ON, what: x.label, change: `${x.before} → ${x.after}`, by: `${PEOPLE[p].first} ${PEOPLE[p].last}`, how: 'request', approved: 'Funke Adeyemi', kind: 'personal' })
  const story = storyPhone(s, p), first = firstRecord(p)
  const rows = [
    ...beneficiaryChanges(s, p).reverse().map((x) => row(x.at ?? '08/12/2026')({ label: 'Beneficiaries', before: beneficiaryText(x.before), after: beneficiaryText(x.after) })),
    ...s.requests.filter((r) => r.persona === p && isPersonal(r) && r.status === 'approved').flatMap((r) => changesOf(r).map(row((r.data?.hr as { at?: string } | undefined)?.at))),
    ...(story?.status === 'approved' ? changesBetween(first, { ...first, phone: STORY_PHONE }).map(row(story.at)) : []),
  ]
  const day = (d: string) => d.split('/').reverse().join('')
  return rows.sort((a, b) => day(b.when).localeCompare(day(a.when)))
}
/** Rows of a staff file with the approved details in place of the sample ones; anything unchanged keeps its designed wording. */
export function withApproved(s: State, p: PersonaId, rows: [string, string][]): [string, string][] {
  const now = detailsNow(s, p), changed = new Set(changesBetween(firstRecord(p), now).map((x) => x.label))
  const kin = changed.has('Next of kin') || changed.has('Next of kin phone')
  return rows.map(([k, v]) => [k, k === 'Phone' && changed.has('Phone') ? maskPhone(now.phone) : k === 'Home address' && changed.has('Home address') ? homeAddress(now) : k === 'Next of kin' && kin ? `${now.kin} · ${maskPhone(now.kinPhone)}` : v])
}

export interface ChangeRequest { status: 'waiting' | 'approved' | 'rejected'; reason?: string; at?: string; changes: DetailsChange[] }
/** One change request (by id), or the last one this person sent. */
export function changeRequest(s: State, p: PersonaId, id?: string | null): ChangeRequest | undefined {
  const r = s.requests.find((x) => x.persona === p && isPersonal(x) && (id ? x.id === id : x.status !== 'cancelled'))
  if (r) {
    if (r.status !== 'waiting' && r.status !== 'approved' && r.status !== 'rejected') return undefined
    return { status: r.status, reason: r.rejectReason, at: (r.data?.hr as { at?: string } | undefined)?.at, changes: changesOf(r) }
  }
  const d = id ? undefined : storyPhone(s, p)
  if (!d) return undefined
  const before = firstRecord(p)
  return { status: d.status as 'approved' | 'rejected', reason: d.text, at: d.at, changes: changesBetween(before, { ...before, phone: STORY_PHONE }) }
}
