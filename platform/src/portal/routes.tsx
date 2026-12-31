// Routes for the portals drawn from Figma frames. Each page of a definition becomes one route, open only to its own role.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Role } from '../data/people'
import { useApp } from '../store/app'
import { admin } from './defs/admin'
import { auditor } from './defs/auditor'
import { compliance, complianceMine } from './defs/compliance'
import { coop, coopMine } from './defs/coop'
import { platform } from './defs/platform'
import { NewPack, PackLinkPage, PackPage } from '../screens/compliance/TenderPacks'
import { PortalPage, TAB_PATHS } from './PortalPage'
import { PORTAL_TABS, type Portal, type PortalRole } from './registry'
import type { PortalDef } from './types'

for (const t of PORTAL_TABS) TAB_PATHS.add(t)

/** `closed` is what an HR officer sees instead of company settings (A0 · 06). */
function Only({ role, closed, children }: { role: Role; closed?: ReactNode; children: ReactNode }) {
  const { account } = useApp()
  if (closed && account?.role === 'rec') return <>{closed}</>
  return account?.role === role ? <>{children}</> : <Navigate to="/no-access" replace />
}
const pages = (def: PortalDef, role: Role, closed?: ReactNode) => def.pages.map((p) => ({ path: def.base + p.p, element: <Only role={role} closed={closed}><PortalPage def={def} page={p} /></Only> }))

/** Tender packs Amaka builds herself are ordinary screens; a fixed address such as /tender-packs/fct comes first. */
const packRoutes = [['tender-packs/new', <NewPack />], ['tender-packs/:id', <PackPage />], ['shared-links/:id', <PackLinkPage />]].map(([p, el]) => ({ path: `/compliance/${p}`, element: <Only role="compliance">{el}</Only> }))

const MINE: Partial<Record<PortalRole, PortalDef>> = { coop: coopMine, compliance: complianceMine }
export const portalRoutes = [
  ...pages(coop, 'coop'), ...pages(coopMine, 'coop'), ...pages(compliance, 'compliance'), ...packRoutes, ...pages(auditor, 'auditor'), ...pages(platform, 'platform'),
  ...pages(admin, 'hr', <PortalPage def={admin} page={{ p: '/closed', fs: ['A0.06'], back: '/rec' }} />),
]
/** My space home for the people whose workspace is one of these portals. */
export function PortalMySpace({ portal }: { portal: Portal }) {
  const def = MINE[portal.id]
  return def ? <PortalPage def={def} page={def.pages[0]} /> : null
}
