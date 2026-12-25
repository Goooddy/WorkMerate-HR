import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FingerprintIcon, CalendarBlankIcon, MoneyIcon, PiggyBankIcon, CertificateIcon, HandCoinsIcon, ReceiptIcon, CaretRightIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Badge, Btn, Details, Kpi, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { useIsMobile } from '../../components/useIsMobile'
import { homeFor } from '../../data/story'
import { useClock } from '../clock/Clock'

/** E19 add-to-home-screen and notification prompts, shown once after the first sign-in. */
function InstallPrompts() {
  const { flag, setFlag, toast } = useApp()
  const mobile = useIsMobile()
  const step = flag<string>('e19')
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  if (!step || step === 'done') return null
  const close = (next: string) => setFlag('e19', next)
  if (step === 'install') {
    return (
      <Sheet title={mobile ? 'Add WorkMerate HR to your home screen' : 'Install WorkMerate HR on this computer'} onClose={() => close('notify')}>
        {ios && mobile ? (
          <Details variant="stacked" rows={[
            ['1', 'Select Share (the square with an arrow) at the bottom of Safari'],
            ['2', 'Scroll down and select Add to Home Screen'],
            ['3', 'Select Add, then open WorkMerate HR from your home screen'],
          ]} />
        ) : (
          <Details variant="stacked" rows={[
            ['Opens as an app', mobile ? 'Full screen, straight from your home screen' : 'Its own window, straight from your desktop or dock'],
            ['Notifications', 'Payslips, leave and items that require your attention'],
            ['Works on a weak network', 'View your latest payslips and clock in without internet'],
          ]} />
        )}
        <p className="small c2">{ios && mobile ? 'This is required only once. On iPhone, notifications work only after this.' : 'It uses almost no space on your phone. Nothing to download from a store.'}</p>
        <div className="stack gsm">
          <Btn block onClick={async () => {
            const ev = (window as unknown as { __installPrompt?: { prompt: () => Promise<void> } }).__installPrompt
            if (ev && !ios) { try { await ev.prompt() } catch { /* ignore */ } } else if (!ios) toast('Use your browser’s menu › Install app or Add to Home screen.')
            close('notify')
          }}>{ios && mobile ? 'Done' : mobile ? 'Add to home screen' : 'Install'}</Btn>
          <Btn block v="secondary" onClick={() => close('notify')}>Not at this time</Btn>
        </div>
      </Sheet>
    )
  }
  return (
    <Sheet title="Turn on notifications?" onClose={() => close('done')}>
      <Details variant="stacked" rows={[
        ['Pay', 'When your payslip is ready'],
        ['Requests', 'When leave, a loan or a letter is approved or returned'],
        ['To do', 'When a memo or circular requires your attention'],
      ]} />
      <p className="small c2">Your device will request permission next. You can change this at any time in Me › Notifications.</p>
      <div className="stack gsm">
        <Btn block onClick={async () => { try { if ('Notification' in window) await Notification.requestPermission() } catch { /* ignore */ } close('done') }}>Turn on</Btn>
        <Btn block v="secondary" onClick={() => close('done')}>Not at this time</Btn>
      </div>
    </Sheet>
  )
}

export function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export function Home() {
  const app = useApp()
  const { person, full, s } = app
  const nav = useNavigate()
  const loading = useLoading()
  const h = homeFor(s.persona, s)
  const { c } = useClock()
  const clockedOut = !!c.out
  const clockedIn = c.in

  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [, force] = useState(0)
  useEffect(() => { const t = setInterval(() => force((x) => x + 1), 60000); return () => clearInterval(t) }, [])

  const quick = [
    { label: 'Request leave', icon: <CalendarBlankIcon />, to: '/leave/new' },
    { label: 'Request a letter', icon: <CertificateIcon />, to: '/requests/new/letter' },
    ...(full ? [{ label: 'Loans', icon: <HandCoinsIcon />, to: '/loans' }, { label: 'Cooperative', icon: <PiggyBankIcon />, to: '/cooperative' }] : []),
  ]
  const quickDesktop = [
    { label: 'Request leave', icon: <CalendarBlankIcon />, to: '/leave/new' },
    { label: 'Request a letter', icon: <CertificateIcon />, to: '/requests/new/letter' },
    ...(full ? [{ label: 'Loans and Cooperative', icon: <HandCoinsIcon />, to: '/loans' }] : []),
    { label: 'Payslips and tax summary', icon: <ReceiptIcon />, to: '/payslips' },
  ]

  const clockLine = clockedOut ? `Clocked out at ${c.out}` : clockedIn ? `Clocked in at ${clockedIn}` : 'Not clocked in yet'

  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {person.first}</h1>
        <p className="small c2 num only-mobile">{h.date}</p>
        <p className="body c2 num only-desktop">{h.date}{clockedIn && !clockedOut ? ` · clocked in at ${clockedIn} · Day shift ends 17:00` : ''}</p>
      </div>

      {loading ? <Skeleton lines={4} kpis={3} /> : (
        <>
          {/* Phone: clock card + to do list */}
          <div className="only-mobile stack gxl">
            <div className="card brand row gmd" style={{ padding: 'var(--inset-md) var(--inset-lg)' }}>
              <FingerprintIcon size={28} className="cb" style={{ flex: 'none', color: 'var(--color-icon-brand)' }} />
              <div className="stack g2xs grow">
                <span className="label num">{clockLine}</span>
                <span className="small c2">{clockedIn ? 'Day shift ends 17:00' : 'Day shift starts 08:00'} · {person.location}</span>
              </div>
              {clockedOut ? <Btn v="secondary" onClick={() => nav('/clock')}>View times</Btn> : <Btn v={clockedIn ? 'secondary' : 'primary'} onClick={() => nav(clockedIn ? '/clock/out' : '/clock')}>{clockedIn ? 'Clock out' : 'Clock in'}</Btn>}
            </div>
            {h.todo.length > 0 && (
              <div className="stack gsm">
                <span className="label">To do · {h.todo.length}</span>
                <div className="list">
                  {h.todo.map((t) => (
                    <button key={t.title} className="lrow" onClick={() => nav(t.to)}>
                      <span className="t"><span className="n">{t.title}</span><span className="s">{t.sub}</span></span>
                      <CaretRightIcon className="chev" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="kpi-grid">
            <Kpi label="Leave left" value={h.leaveLeft} meta={h.leaveMeta} icon={<CalendarBlankIcon />} link="View leave" to="/leave" />
            <Kpi label="Last pay" value={h.lastPay} meta={h.lastPayMeta} icon={<MoneyIcon />} link="View payslip" to={h.lastPayTo} />
            {full && h.coop && <div className="only-desktop" style={{ display: 'contents' }}><Kpi label="Cooperative savings" value={h.coop} meta={h.coopMeta} icon={<PiggyBankIcon />} link="View statement" to="/cooperative" /></div>}
          </div>

          {/* Phone: quick links grid */}
          <div className="card only-mobile stack gsm" style={{ padding: 'var(--inset-xl)' }}>
            <h2 className="h3">Quick links</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {quick.map((q) => (
                <button key={q.label} className="card stack gxs" style={{ alignItems: 'center', padding: '16px 8px', color: 'inherit' }} onClick={() => nav(q.to)}>
                  <span style={{ color: 'var(--color-icon-brand)', display: 'flex', fontSize: 24 }}>{q.icon}</span>
                  <span className="label-sm center">{q.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Computer: to do + quick links */}
          <div className="only-desktop row gxl" style={{ alignItems: 'flex-start' }}>
            <div className="card grow stack gxs">
              <h2 className="h3">To do</h2>
              {h.todo.length === 0 && <p className="body c2">No action is required at this time.</p>}
              {h.todo.map((t, i) => (
                <div key={t.title} className="row gmd" style={{ padding: '8px 0', borderBottom: i < h.todo.length - 1 ? '1px solid var(--color-border-subtle)' : 0 }}>
                  <div className="stack g2xs grow"><span className="label">{t.titleDesktop ?? t.title}</span><span className="small c2">{t.subDesktop ?? t.sub}</span></div>
                  {t.badge ? <button className="badge info" style={{ border: 0, cursor: 'pointer' }} onClick={() => nav(t.to)}>{t.badge}</button>
                    : <Btn v="secondary" size="sm" onClick={() => nav(t.to)}>{t.action ?? 'Open'}</Btn>}
                </div>
              ))}
            </div>
            <div className="card stack gsm" style={{ width: 380, flex: 'none' }}>
              <h2 className="h3">Quick links</h2>
              {quickDesktop.map((q) => <Btn key={q.label} v="tertiary" icon={q.icon} onClick={() => nav(q.to)} style={{ justifyContent: 'flex-start' }}>{q.label}</Btn>)}
            </div>
          </div>
        </>
      )}
      <InstallPrompts />
      {false && <Badge>.</Badge>}
    </Page>
  )
}
