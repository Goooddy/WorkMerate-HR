// Recruitment workspace routes (Tolulope Ade, HR officer).
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { Page } from '../../components/Shell'
import { Alert, Btn } from '../../components/ui'
import { RecHome, RecMe, RecMemos } from './Home'

function RecOnly({ children }: { children: ReactNode }) {
  const { account } = useApp()
  if (account?.role !== 'rec') return <Navigate to="/no-access" replace />
  return <>{children}</>
}

const R = (path: string, element: ReactNode) => ({ path, element: <RecOnly>{element}</RecOnly> })
export const recRoutes = [
  R('/rec', <RecHome />),
  R('/rec/me', <RecMe />),
  R('/rec/memos', <RecMemos />),
  R('/rec/*', <RecComingSoon />),
]

function RecComingSoon() {
  return (
    <Page title="Coming in the next batch" back="/rec" backLabel="Home" width="narrow">
      <Alert tone="info" title="Coming in the next batch">This part of Recruitment is being built now. Home, the side menu and your account already work.</Alert>
      <Btn to="/rec">Back to Home</Btn>
    </Page>
  )
}
