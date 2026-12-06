import { useState } from 'react'
import { useIsMobile } from '../../components/useIsMobile'
import { useNavigate } from 'react-router-dom'
import * as I from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Btn, Skeleton, Toggle, useLoading, Empty } from '../../components/ui'
import { notesFor } from '../../data/notifications'
import { useApp } from '../../store/app'

const ICONS: Record<string, I.Icon> = {
  Stamp: I.StampIcon, ChatText: I.ChatTextIcon, PaperPlaneTilt: I.PaperPlaneTiltIcon, Receipt: I.ReceiptIcon, Warning: I.WarningIcon,
  CheckCircle: I.CheckCircleIcon, XCircle: I.XCircleIcon, ArrowUUpLeft: I.ArrowUUpLeftIcon, Megaphone: I.MegaphoneIcon, Star: I.StarIcon,
  GraduationCap: I.GraduationCapIcon, HandCoins: I.HandCoinsIcon, FileText: I.FileTextIcon, MapPin: I.MapPinIcon,
}

/** Lead circle colour by kind (S3 · 04): waiting = warning, messages = info, done = success, problems = error. */
const TONE: Record<string, string> = { Stamp: 'warning', ChatText: 'info', PaperPlaneTilt: 'info', ArrowUUpLeft: 'warning', Receipt: 'success', CheckCircle: 'success', Warning: 'error', XCircle: 'error' }

export function Notifications() {
  const { s, set } = useApp()
  const nav = useNavigate()
  const loading = useLoading()
  const notes = notesFor(s)
  const unread = notes.filter((n) => n.unread)
  const markRead = (ids: string[]) => set({ readNotes: Array.from(new Set([...s.readNotes, ...ids])) })
  return (
    <Page title="Notifications" back="/" backLabel="Home" width="form"
      actions={<Btn v="secondary" size="sm" icon={<I.GearIcon />} to="/notifications/settings" className="only-desktop">Notification settings</Btn>}>
      {loading ? <Skeleton lines={5} /> : (
        <div className="stack gsm">
          <div className="row gsm">
            <span className="label grow num">{unread.length ? `${unread.length} unread` : 'All read'}</span>
            {unread.length > 0 && <button className="link" onClick={() => markRead(unread.map((n) => n.id))}>Mark all as read</button>}
            <button className="icon-btn only-mobile" aria-label="Notification settings" onClick={() => nav('/notifications/settings')}><I.GearIcon /></button>
          </div>
          {notes.length === 0 ? <Empty icon={<I.BellIcon />} title="No notifications">You’re all caught up.</Empty> : (
            <div className="list bare notif-list">
              {notes.map((n) => {
                const Ic = ICONS[n.icon] ?? I.BellIcon
                return (
                  <button key={n.id} className="lrow" style={{ alignItems: 'flex-start' }}
                    onClick={() => { markRead([n.id]); if (n.to) nav(n.to) }}>
                    <span className={`lead round ${TONE[n.icon] ?? ''}`}><Ic /></span>
                    <span className="t">
                      <span className="n">{n.title}{n.unread && <span className="sr-only"> (unread)</span>}</span>
                      <span className="s">{n.sub}</span>
                      <span className="small c3 num">{n.time}</span>
                    </span>
                    {n.unread && <span aria-hidden style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--color-bg-brand)', marginTop: 8, flex: 'none' }} />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </Page>
  )
}

const GROUPS = [
  { key: 'approvals', label: 'Approvals waiting on you', def: [true, true, true] },
  { key: 'leave', label: 'Leave and requests', def: [true, true, false] },
  { key: 'pay', label: 'Payslips', def: [true, true, true] },
]

export function NotificationSettings({ back = '/notifications', backLabel = 'Notifications' }: { back?: string; backLabel?: string }) {
  const { flag, setFlag, toast } = useApp()
  const saved = flag<Record<string, boolean[]>>('notifPrefs') ?? Object.fromEntries(GROUPS.map((g) => [g.key, g.def]))
  const [prefs, setPrefs] = useState(saved)
  const mobile = useIsMobile()
  const save = (next: Record<string, boolean[]>) => { setPrefs(next); setFlag('notifPrefs', next); toast('Notification settings saved.') }
  return (
    <Page title="Notification settings" section="Notifications" back={!mobile && back === '/me' ? '/me/settings' : back} backLabel={!mobile && back === '/me' ? 'Settings' : backLabel} width="narrow">
      <p className="body c2">Sign-in codes and security alerts are always on.</p>
      {GROUPS.map((g) => (
        <div key={g.key} className="card stack gxs tight">
          <h2 className="h4">{g.label}</h2>
          {['In the app', 'Email', 'Text message (SMS)'].map((ch, i) => (
            <Toggle key={ch} label={ch} checked={prefs[g.key][i]} onChange={(v) => { const arr = prefs[g.key].slice(); arr[i] = v; save({ ...prefs, [g.key]: arr }) }} />
          ))}
        </div>
      ))}
    </Page>
  )
}
