// What the search bar finds in each portal drawn from Figma frames: its pages, and the records people look for.
import { PACK_WORD, packState, packTitle, packsOf } from '../data/packs'
import { injuriesOf, injuryTitle } from '../data/injuries'
import { PORTALS, type PortalRole } from './registry'

export interface Found { group: string; title: string; sub: string; to: string }
type R = [title: string, sub: string, to: string, words?: string]
const RECORDS: Record<PortalRole, Record<string, R[]>> = {
  coop: {
    Members: [['Halima Bello', '₦260,000.00 saved · ₦20,000 a month · MCG-0187', '/members/halima'], ['Members who left', 'Kept for 6 years', '/members?tab=Left', 'chika nnamdi joy etim peter ade']],
    'Requests and loans': [['Society loan · Halima Bello', '₦200,000 over 10 months', '/loans/request', 'guarantor'], ['Change saving · Halima Bello', '₦20,000 → ₦30,000 a month', '/requests/saving'], ['Withdraw part · Musa Lawal', '₦80,000 of ₦310,000', '/requests/withdraw'], ['Repaid loans', 'This year', '/loans?tab=Paid off', 'emeka obi joy eke']],
    'Books and month-end': [['Remittance schedule · November 2026', '102 members · ₦1,335,000.00', '/month-end/schedule'], ['Reconcile · November 2026', 'Closed 30/11/2026', '/month-end/reconcile'], ['Dividends', '2026 surplus so far ₦1,762,400.00', '/setup/dividends', 'agm annual general meeting']],
    Memos: [['December deductions: payroll pays on 24/12', 'From Ibrahim Musa · 03/12/2026', '/memos/december']],
  },
  compliance: {
    Payments: [['PAYE · Kano · November 2026', '₦2,148,750.00 · KIRS/PAYE/1126/88210', '/remittances/kano', 'income tax receipt'], ['National Housing Fund (NHF) · November 2026', '₦640,500.00 · due 25/12/2026', '/remittances/nhf'], ['Annual returns', 'ITF, Form H1 and NSITF', '/remittances/annual', 'industrial training fund'], ['Reminders and escalation', 'Who is notified, and when', '/remittances/reminders']],
    'Certificates and packs': [['NSITF compliance certificate', 'Valid until 07/12/2027', '/certificates'], ['Pension compliance certificate', 'Valid until 31/12/2026', '/certificates/renew', 'pencom renew'], ['FCT Water Board tender pack', 'Closes 15/12/2026', '/tender-packs/fct']],
    'Cover and injuries': [['Emeka Obi · wrist injury on 02/12/2026', 'MCG/CMP/2026/011', '/injuries/emeka', 'nsitf claim'], ['Group life', 'Leadway Assurance · 204 of 207 staff', '/insurance']],
  },
  auditor: {
    Records: [['Halima Bello', 'Customer service officer · Operations · Kano · MCG-0187', '/staff/halima'], ['December 2026 pay run', 'MCG/FIN/2026/471', '/log/december-pay-run', 'approved'], ['November 2026 pay run', 'MCG/FIN/2026/412', '/pay-runs/november'], ['PAYE · Kano · November 2026', 'KIRS/PAYE/1126/88210', '/remittances/kano'], ['Audit pack · November 2026', '18.4 MB', '/pack/november']],
  },
  platform: {
    Clients: [['McGeorge Consulting Ltd', 'Compliance plan · 207 active', '/clients/mcgeorge'], ['Zaria Agro Processing Ltd', 'Growth plan · setting up', '/clients/zaria']],
    'Tickets and tables': [['WM-SUP-20418', 'McGeorge · the Kano PAYE Excel file is missing two columns', '/support/ask', 'ticket ibrahim musa'], ['Tax tables 2027.1', 'Draft · goes live 01/01/2027', '/tax-tables/check', 'kaduna'], ['Tax table versions', '2027.1, 2026.4 and 2026.1', '/tax-tables/versions']],
  },
}
export function portalHits(role: PortalRole, has: (hay: string) => boolean, f: Record<string, unknown> = {}): Found[] {
  const P = PORTALS[role]
  const out: Found[] = []
  for (const [group, rows] of Object.entries(RECORDS[role])) for (const [title, sub, to, words] of rows) if (has(`${title} ${sub} ${words ?? ''}`)) out.push({ group, title, sub, to: P.base + to })
  if (role === 'compliance') for (const p of packsOf(f)) if (has(`${packTitle(f, p)} tender pack ${p.ref}`)) out.push({ group: 'Certificates and packs', title: packTitle(f, p), sub: `Tender pack · ${PACK_WORD[packState(f, p)]}`, to: `${P.base}/tender-packs/${p.id}` })
  if (role === 'compliance') for (const x of injuriesOf(f)) if (has(`${injuryTitle(x)} ${x.ref} nsitf claim`)) out.push({ group: 'Cover and injuries', title: injuryTitle(x), sub: x.ref, to: `${P.base}/injuries/case?id=${x.id}` })
  for (const g of P.nav) for (const i of g.items) if (has(i.label)) out.push({ group: 'Pages', title: i.label, sub: g.group ?? P.label, to: i.to })
  return out
}
