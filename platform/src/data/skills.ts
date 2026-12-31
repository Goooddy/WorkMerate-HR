// Skills for "My skills" (E · Training › My skills). Rated by the manager and HR at the appraisal.
// Kunle has two skills below his role's level, so testers can see a request for more than one.
import type { PersonaId } from './people'

export interface Skill { name: string; level: number; required: number }

/** Managers and office roles: two core skills, data protection (their online course), and one more. */
const OFFICE_SKILLS: Partial<Record<PersonaId, [string, string, string]>> = {
  ngozi: ['Sales planning', 'Leading a team', 'Budgeting'], bala: ['Operations planning', 'Leading a team', 'Budgeting'], funke: ['Employment law', 'Employee relations', 'Workforce planning'],
  tolulope: ['Recruitment', 'Interviewing', 'Report writing'], ibrahim: ['Payroll processing', 'Tax and statutory rules', 'Report writing'], chidi: ['Financial control', 'Leading a team', 'Audit preparation'],
  adebayo: ['Strategy', 'Leading a team', 'Corporate governance'], olumide: ['Strategy', 'Leading a team', 'Corporate governance'], yetunde: ['Office administration', 'Records management', 'Report writing'],
  amaka: ['Statutory compliance', 'Records management', 'Report writing'],
}

export function skillsFor(persona: PersonaId, crmDone: boolean): Skill[] {
  if (persona === 'kunle') return [
    { name: 'Customer care', level: 2, required: 2 },
    { name: 'Sales negotiation', level: 1, required: 2 },
    { name: 'CRM admin', level: crmDone ? 2 : 1, required: 2 },
    { name: 'Report writing', level: 2, required: 1 },
  ]
  const o = OFFICE_SKILLS[persona]
  if (o) return [{ name: o[0], level: 3, required: 3 }, { name: o[1], level: 3, required: 2 }, { name: 'Data protection', level: crmDone ? 2 : 1, required: 2 }, { name: o[2], level: 2, required: 2 }]
  return [
    { name: 'Customer care', level: 3, required: 2 },
    { name: 'CRM admin', level: crmDone ? 2 : 1, required: 2 },
    { name: 'Complaint handling', level: 2, required: 2 },
    { name: 'Report writing', level: 2, required: 1 },
  ]
}
export const devNeeded = (list: Skill[]) => list.filter((k) => k.level < k.required).map((k) => k.name)
