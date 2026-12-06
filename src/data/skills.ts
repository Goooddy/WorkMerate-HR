// Skills for "My skills" (E · Training › My skills). Rated by the manager and HR at the appraisal.
// Kunle has two skills below his role's level, so testers can see a request for more than one.
import type { PersonaId } from './people'

export interface Skill { name: string; level: number; required: number }

export function skillsFor(persona: PersonaId, crmDone: boolean): Skill[] {
  if (persona === 'kunle') return [
    { name: 'Customer care', level: 2, required: 2 },
    { name: 'Sales negotiation', level: 1, required: 2 },
    { name: 'CRM admin', level: crmDone ? 2 : 1, required: 2 },
    { name: 'Report writing', level: 2, required: 1 },
  ]
  return [
    { name: 'Customer care', level: 3, required: 2 },
    { name: 'CRM admin', level: crmDone ? 2 : 1, required: 2 },
    { name: 'Complaint handling', level: 2, required: 2 },
    { name: 'Report writing', level: 2, required: 1 },
  ]
}
export const devNeeded = (list: Skill[]) => list.filter((k) => k.level < k.required).map((k) => k.name)
