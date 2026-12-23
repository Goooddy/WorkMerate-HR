// The sign-in and activation layout. Kept apart from Shell so the sign-in page doesn't download the whole portal.
import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { cx } from './ui'

export function AuthLayout({ children, center }: { children: ReactNode; center?: boolean }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <Logo version="onGreen" width={284} />
        <div className="stack gmd" style={{ maxWidth: 432 }}>
          <p className="auth-headline">People, Process and Payroll all in one place.</p>
          <p className="body-lg" style={{ opacity: .9 }}>Approve pay runs, sign memos and manage your team — from your desk or your phone.</p>
        </div>
        <p className="small" style={{ opacity: .85 }}>McGeorge Consulting Ltd · Lagos</p>
      </aside>
      <div className="auth-main">
        <div className="only-mobile auth-mlogo"><Logo width={190} version="auto" /></div>
        <div className={cx('auth-form', center && 'center')}>{children}</div>
      </div>
    </div>
  )
}
