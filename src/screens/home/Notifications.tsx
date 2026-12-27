import { useState } from 'react'
import { useIsMobile } from '../../components/useIsMobile'
import { useNavigate } from 'react-router-dom'
import * as I from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Btn, Skeleton, Toggle, useLoading, Empty, Tabs, Alert } from '../../components/ui'
import { useNotes, useSpace } from '../hod/state'
import { useSwitchSpace } from '../../components/Shell'
import { useApp } from '../../store/app'
import { NoteRow } from '../../components/NoteRow'

type Cat = 'requests' | 'pay' | 'memos' | 'approvals' | 'other'
function catOf(n: { id: string; icon: string; to?: string }): Cat {
  const to = n.to ?? ''
  if (to.startsWith('/hod/approvals') || to.startsWith('/hr/approvals') || n.icon === 'Stamp') return 'approvals'
  if (to.startsWith('/hod/memos') || to.startsWith('/hr/memos')) return 'memos'
  if (n.icon === 'Receipt' || to.startsWith('/payslips') || to.startsWith('/tax')) return 'pay'
  if (to.startsWith('/memos') || to.startsWith('/notifications/survey') || to.startsWith('/transfer') || n.icon === 'Megaphone') return 'memos'
  if (n.id.startsWith('req-') || /^\/(requests|loans|clock|leave|guarantee|cooperative|expenses)/.test(to)) return 'requests'
  return 'other'
}
/** S3 · 02: groups by when it arrived. Story "today" is early December 2026. */
function whenOf(time: string): 'Today' | 'Earlier this week' | 'Earlier' {
  if (/ago|Just now|Today/i.test(time)) return 'Today'
  const m = time.match(/^(\d{2})\/(\d{2})\/(\d{4})/)
  if (m && ((m[2] === '12' && Number(m[1]) <= 6 && m[3] === '2026') || (m[2] === '11' && Number(m[1]) >= 30 && m[3] === '2026'))) return 'Earlier this week'
  return 'Earlier'
}

export function Notifications() {
  const { s, set } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const notes = useNotes()
  const space = useSpace()
  const hod = space !== 'me'
  const home = space === 'hod' ? '/hod' : space === 'hr' ? '/hr' : space === 'rec' ? '/rec' : space === 'payroll' ? '/payroll' : space === 'md' ? '/md' : space === 'group' ? '/group' : space === 'company' ? `/company/${String(s.flags.space).slice(3)}` : '/'
  const switchTo = useSwitchSpace()
  const unread = notes.filter((n) => n.unread)
  const [tab, setTab] = useState<'all' | 'unread' | Cat>('all')
  const markRead = (ids: string[]) => set({ readNotes: Array.from(new Set([...s.readNotes, ...ids])) })
  const open = (n: (typeof notes)[number]) => { markRead([n.id]); if (n.to === '@myspace') switchTo('me'); else if (n.to) nav(n.to) }
  if (mobile) {
    return (
      <Page title="Notifications" back={home} backLabel="Home">
        {loading ? <Skeleton lines={5} /> : (
          <div className="stack gsm">
            <div className="row gsm">
              <span className="label grow num">{unread.length ? `${unread.length} unread` : 'All read'}</span>
              {unread.length > 0 && <button className="link" onClick={() => markRead(unread.map((n) => n.id))}>Mark all as read</button>}
              <button className="icon-btn" aria-label="Notification settings" onClick={() => nav('/notifications/settings')}><I.GearIcon /></button>
            </div>
            {notes.length === 0 ? <Empty icon={<I.BellIcon />} title="No notifications">No outstanding items.</Empty> : (
              <div className="list bare notif-list">{notes.map((n) => <NoteRow key={n.id} n={n} onOpen={() => open(n)} />)}</div>
            )}
          </div>
        )}
      </Page>
    )
  }
  // Computer: S3 · 02 Notifications page (shared design 88:2265), with employee tabs (RESERVATIONS #78)
  const count = (c: Cat) => notes.filter((n) => n.unread && catOf(n) === c).length
  const tabLabel = (t: string, n: number) => <span className="row gsm">{t}{n > 0 && <span className="count-pill num">{n}</span>}</span>
  const shown = notes.filter((n) => tab === 'all' || (tab === 'unread' ? n.unread : catOf(n) === tab))
  const groups = (['Today', 'Earlier this week', 'Earlier'] as const).map((g) => [g, shown.filter((n) => whenOf(n.time) === g)] as const).filter(([, l]) => l.length)
  return (
    <Page title="Notifications" back={home} backLabel="Home">
      <div className="row gmd tabs-row">
        <div className="grow"><Tabs value={tab} onChange={setTab} tabs={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: tabLabel('Unread', unread.length) },
          hod ? { value: 'approvals', label: tabLabel('Approvals', count('approvals')) } : { value: 'requests', label: tabLabel('Requests', count('requests')) },
          { value: 'pay', label: tabLabel('Pay', count('pay')) },
          { value: 'memos', label: tabLabel('Memos', count('memos')) },
        ]} /></div>
        {unread.length > 0 && <button className="link" onClick={() => markRead(unread.map((n) => n.id))}>Mark all as read</button>}
        <Btn v="secondary" size="sm" icon={<I.GearIcon />} to="/notifications/settings">Settings</Btn>
      </div>
      {loading ? <Skeleton lines={5} /> : groups.length === 0 ? (
        <div className="card"><Empty icon={<I.BellIcon />} title={tab === 'unread' ? 'Nothing unread' : 'No notifications'}>No outstanding items.</Empty></div>
      ) : groups.map(([g, list]) => (
        <section key={g} className="stack gsm">
          <h2 className="overline c2">{g}</h2>
          <div className="card flush notif-list notif-card">{list.map((n) => <NoteRow key={n.id} n={n} onOpen={() => open(n)} />)}</div>
        </section>
      ))}
    </Page>
  )
}

const BASE_GROUPS = [
  { key: 'memos', label: 'Memos and replies', sub: 'Circulars, queries, outcomes and HR’s replies', def: [true, true, true] },
  { key: 'leave', label: 'Leave and requests', sub: 'Updates on your requests', def: [true, true, false] },
  { key: 'pay', label: 'Payslips', sub: 'When a new payslip is ready', def: [true, true, true] },
  { key: 'deadlines', label: 'Deadlines and reminders', sub: 'Self-reviews, surveys, document expiry', def: [true, false, false] },
]
const CHANNELS = ['In-app', 'Email', 'SMS']

const HR_GROUPS = [
  { key: 'approvals', label: 'Approvals awaiting your action', sub: '', def: [true, true, true] },
  { key: 'leave', label: 'Leave and requests', sub: '', def: [true, true, false] },
  { key: 'pay', label: 'Payslips', sub: '', def: [true, true, true] },
]
// R15 · 03: the recruiter's three cards
const PAY_GROUPS = [
  { key: 'approvals', label: 'Approvals and second approvals', sub: 'Pay runs, payouts, remittances and corrections', def: [true, true, false] },
  { key: 'deadlines', label: 'Statutory deadlines', sub: 'Reminders before PAYE, pension, NHF and NSITF are due', def: [true, true, true] },
  { key: 'changes', label: 'Changes that affect pay', sub: 'Bank changes, new staff, leavers, rent relief and NHF', def: [true, false, false] },
]
const REC_GROUPS = [
  { key: 'applicants', label: 'New applicants', sub: '', def: [true, true, false] },
  { key: 'interviews', label: 'Interviews and scorecards', sub: '', def: [true, true, true] },
  { key: 'offers', label: 'Offers and approvals', sub: '', def: [true, true, true] },
]
const HOD_GROUP = { key: 'approvals', label: 'Approvals awaiting your action', sub: 'Leave, overtime, loans, memos and resignations from your team', def: [true, true, false] }

export function NotificationSettings({ back = '/notifications', backLabel = 'Notifications' }: { back?: string; backLabel?: string }) {
  const { flag, setFlag, toast, person } = useApp()
  const space = useSpace()
  // H17 · 03: the HR manager's settings are three cards with switches on phone and computer, saved as you go.
  const cards = space === 'hr' || space === 'rec' || space === 'payroll'
  const GROUPS = space === 'hr' ? HR_GROUPS : space === 'rec' ? REC_GROUPS : space === 'payroll' ? PAY_GROUPS : space === 'hod' ? [HOD_GROUP, ...BASE_GROUPS] : BASE_GROUPS
  const nav = useNavigate()
  const stored = flag<Record<string, boolean[]>>('notifPrefs') ?? {}
  const saved = Object.fromEntries(GROUPS.map((g) => [g.key, stored[g.key] ?? g.def]))
  const [prefs, setPrefs] = useState(saved)
  const mobile = useIsMobile()
  const save = (next: Record<string, boolean[]>) => { setPrefs(next); setFlag('notifPrefs', next); toast('Notification settings saved.') }
  const dBack = back === '/me' ? '/me/settings' : back, dLabel = back === '/me' ? 'Settings' : backLabel
  if (!mobile && !cards) {
    // S3 · 03 Notification settings (shared design 88:2711): one table, Save changes
    const dirty = JSON.stringify(prefs) !== JSON.stringify(saved)
    return (
      <Page title="Notification settings" section="Notifications" back={dBack} backLabel={dLabel}
        sub="Choose how we reach you. Sign-in codes and security alerts are always on, so you never miss one.">
        <div className="table-card">
          <table className="table notif-table">
            <colgroup><col /><col style={{ width: 128 }} /><col style={{ width: 128 }} /><col style={{ width: 128 }} /></colgroup>
            <thead><tr><th>Notification</th>{CHANNELS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {GROUPS.map((g) => (
                <tr key={g.key}>
                  <td><div className="stack"><span className="label">{g.label}</span><span className="small c2">{g.sub}</span></div></td>
                  {CHANNELS.map((c, i) => (
                    <td key={c}><input type="checkbox" role="switch" className="toggle" aria-label={`${g.label} by ${c}`} checked={prefs[g.key][i]}
                      onChange={(e) => { const arr = prefs[g.key].slice(); arr[i] = e.target.checked; setPrefs({ ...prefs, [g.key]: arr }) }} /></td>
                  ))}
                </tr>
              ))}
              <tr>
                <td><div className="stack"><span className="label">Sign-in codes and security alerts</span><span className="small c2">Always on · new device sign-in, password changes</span></div></td>
                {CHANNELS.map((c) => <td key={c}><span className="row gxs small c2"><I.LockIcon size={14} />Always on</span></td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <Alert>WhatsApp alerts are coming in a later version. SMS goes to <span className="num">{person.phoneMasked}</span>. Change it in My profile.</Alert>
        <div className="row gsm" style={{ justifyContent: 'flex-end' }}>
          <Btn v="secondary" onClick={() => nav(dBack)}>Cancel</Btn>
          <Btn disabled={!dirty} onClick={() => { save(prefs); nav(dBack) }}>Save changes</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Notification settings" section="Notifications" back={cards ? dBack : back} backLabel={cards ? 'Your settings' : backLabel} width="narrow">
      {cards && !mobile ? (
        <section className="card pad-xl stack gmd">
          <p className="body c2">Sign-in codes and security alerts are always on.</p>
          {GROUPS.map((g) => (
            <div key={g.key} className="card stack gxs tight">
              <h2 className="h4">{g.label}</h2>
              {['In the app', 'Email', 'Text message (SMS)'].map((ch, i) => (
                <Toggle key={ch} label={ch} checked={prefs[g.key][i]} onChange={(v) => { const arr = prefs[g.key].slice(); arr[i] = v; save({ ...prefs, [g.key]: arr }) }} />
              ))}
            </div>
          ))}
        </section>
      ) : <><p className="body c2">Sign-in codes and security alerts are always on.</p>
      {GROUPS.map((g) => (
        <div key={g.key} className="card stack gxs tight">
          <h2 className="h4">{g.label}</h2>
          {['In the app', 'Email', 'Text message (SMS)'].map((ch, i) => (
            <Toggle key={ch} label={ch} checked={prefs[g.key][i]} onChange={(v) => { const arr = prefs[g.key].slice(); arr[i] = v; save({ ...prefs, [g.key]: arr }) }} />
          ))}
        </div>
      ))}</>}
    </Page>
  )
}
