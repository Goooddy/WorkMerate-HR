// The rest of each head of department's team. Figma draws the first few people of 92 (Sales) or 86 (Operations); the others are
// staff from HR's directory, so names, jobs and start dates match. Load it with useTeam (screens/hod/useTeam.ts).
import { directory } from './directory'
import type { HodId, Member } from './hod'
import { HOD_TEAM } from './hodOps'

export type TeamMember = Member & { staffId?: string }
/** How many of the others work in each branch, so the totals match the page. */
const MORE: Record<HodId, { dept: string; lagos: number; kano: number; not: string[] }> = {
  ngozi: { dept: 'Sales', lagos: 57, kano: 28, not: ['Ngozi Eze'] },
  bala: { dept: 'Operations', lagos: 29, kano: 47, not: ['Bala Usman'] },
}
/** HR's status, as the team page shows it. Staff who start later are not on the team yet. */
const SHOWN: Record<string, Member['status']> = { Active: 'Active', 'On probation': 'On probation', Suspended: 'Suspended' }
const initials = (n: string) => n.split(' ').map((x) => x[0]).join('').slice(0, 2)
const cache: Partial<Record<HodId, TeamMember[]>> = {}

export function fullTeam(me: HodId): TeamMember[] {
  if (cache[me]) return cache[me]!
  const D = HOD_TEAM[me], M = MORE[me], staff = directory({}), first = D.team as Member[]
  const known: TeamMember[] = first.map((m) => ({ ...m, staffId: staff.find((x) => x.name === m.name)?.staffId }))
  // People the attendance page names (late or not in yet) belong to the team as well.
  const late: TeamMember[] = (D.late as { who: string; initials: string; branch: string }[]).filter((a) => !first.some((m) => m.name === a.who)).map((a, i) => ({ id: a.who.toLowerCase().replace(' ', '-'), name: a.who, initials: a.initials, title: 'Sales officer', branch: a.branch as Member['branch'], joined: ['14/02/2022', '05/09/2023', '18/01/2021', '03/07/2023', '22/11/2021'][i % 5], left: `${6 + ((i * 5) % 9)} days`, status: 'Active' }))
  const has = new Set([...known, ...late].map((m) => m.name).concat(M.not))
  const from = (branch: Member['branch'], n: number): TeamMember[] => staff.filter((x) => x.dept === M.dept && x.branch === branch && x.status in SHOWN && !has.has(x.name)).sort((a, b) => Number(b.status !== 'Active') - Number(a.status !== 'Active')).slice(0, n - late.filter((m) => m.branch === branch).length)
    .map((x) => ({ id: x.staffId, name: x.name, initials: initials(x.name), title: x.title, branch, joined: x.joined, left: `${3 + ((Number(x.staffId.slice(4)) * 7) % 16)} days`, status: SHOWN[x.status], staffId: x.staffId }))
  return (cache[me] = [...known, ...[...late, ...from('Lagos HQ', M.lagos), ...from('Kano', M.kano)].sort((a, b) => a.name.localeCompare(b.name))])
}

/** Everyone's clock-in today: people who are not on the page already came on time, or are off sick. */
export function restToday(me: HodId, shown: string[]) {
  const sick = me === 'ngozi' ? 3 : 1
  return fullTeam(me).filter((m) => !shown.includes(m.name) && m.status !== 'Suspended').map((m, i) => {
    const off = i % 11 === 6 && i < sick * 11, min = (i * 17) % 34
    return off ? { who: m.name, initials: m.initials, branch: m.branch, time: '—', what: 'Sick leave', status: 'On leave', tone: 'info', kind: 'leave' }
      : { who: m.name, initials: m.initials, branch: m.branch, time: min < 20 ? `07:${40 + min}` : `08:0${min % 10}`, what: min < 20 ? 'On time' : 'On time, within grace', status: 'On time', tone: 'success', kind: 'ok' }
  })
}
