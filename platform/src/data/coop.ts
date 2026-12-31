// Cooperative savings of the demo members (Figma E5). Savings balances are shown on the Cooperative page and statement.
import type { PersonaId } from './people'

export interface CoopMember {
  balance: number
  monthly: number
  since: string
  dividend: number
  /** what they saved each month up to December 2025, before raising it from January 2026 */
  earlier: number
}
export const COOP_MEMBERS: Partial<Record<PersonaId, CoopMember>> = {
  halima: { balance: 260000, monthly: 20000, since: '03/2024', dividend: 12400, earlier: 5000 },
  tunde: { balance: 145000, monthly: 10000, since: '06/2025', dividend: 0, earlier: 5000 },
  yetunde: { balance: 240000, monthly: 15000, since: '03/2024', dividend: 11500, earlier: 5000 },
  chiamaka: { balance: 275000, monthly: 20000, since: '03/2024', dividend: 12900, earlier: 5000 },
  zainab: { balance: 180000, monthly: 15000, since: '07/2024', dividend: 8600, earlier: 5000 },
}
