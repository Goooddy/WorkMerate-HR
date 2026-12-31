// Settings and help: Your settings (S3 · 15, 17), Sign-in and security (E8 · 15 – 17), Privacy and consent (E14 · 03 – 05),
// Ask a question (E17 · 01 – 03) and Sign out (S1 · 12).
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BellIcon, LockIcon, UserCircleIcon, SignOutIcon, DeviceMobileIcon, DesktopIcon, CheckCircleIcon, DownloadSimpleIcon, QuestionIcon, GlobeIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, RadioCards, Row, Toggle } from '../../components/ui'
import { useApp, type Theme } from '../../store/app'
import { COOP_MEMBERS } from '../../data/coop'
import { fmtDate, TODAY } from '../../data/dates'
import { startOf } from '../../data/mine'
import { leaveFor } from '../../data/leave'
import { PasswordRules } from '../auth/SignIn'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead, useManager } from '../common'
import { portalOf } from '../../portal/registry'
import { download, review } from '../../docs'

/* ---------------- Your settings ---------------- */
export function SettingsPage() {
  const { s, set, pflag, setPflag, toast, person, account } = useApp()
  // The auditor and the WorkMerate team have no HR record here.
  const outside = portalOf(account?.role)
  const nav = useNavigate()
  const mobile = useIsMobile()
  const pick = (v: string) => {
    const prev = s.theme
    set({ theme: v as Theme })
    const word = v === 'dark' ? 'Dark theme on' : v === 'light' ? 'Light theme on' : 'Now matching your device'
    toast({ text: `${word}. It is saved to your account.`, undo: () => set({ theme: prev }) })
  }
  const themeRadios = (
    <RadioCards name="theme" value={s.theme} onChange={pick} options={[
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark', sub: 'Reduces eye strain in low light and saves battery on many phones' },
      { value: 'system', label: 'Match my device', sub: 'Follows your phone or computer’s setting' },
    ]} />
  )
  if (!mobile) {
    const others = !pflag<boolean>('othersSignedOut')
    const out = () => { setPflag('othersSignedOut', true); toast({ text: 'Signed out of your other devices.', tone: 'success', undo: () => setPflag('othersSignedOut', undefined) }) }
    return (
      <Page title="Your settings" section="Settings" width="full" bare dSub="Only you can see and change these. Company settings are for HR admins.">
        <div className="cols-main-side">
          <div className="stack gxl">
            <section className="card stack gmd">
              <h2 className="h3">Sign-in and security</h2>
              <Details variant="boxed" className="plain" rows={[
                ['Email', person.email],
                ['Password', <span className="num">Changed {pflag<string>('pwChanged') ?? '14/09/2026'}</span>],
                ['Sign-in code', <span className="num">Texted to {person.phoneMasked} on a new device</span>],
              ]} />
              <div><Btn v="secondary" size="sm" to="/me/security/password">Change password</Btn></div>
            </section>
            <section className="card stack gmd">
              <div className="stack g2xs"><h2 className="h3">Where you are signed in</h2><p className="small c2">Sign out anywhere you do not recognise, then change your password.</p></div>
              <div className="list flush">
                <Row leadPlain lead={<GlobeIcon />} chevron={false} title="Chrome on Windows" sub="Kano · now" end={<Badge tone="success">This device</Badge>} />
                {others && <Row leadPlain lead={<DeviceMobileIcon />} chevron={false} title="WorkMerate on Android · Tecno Spark 10" sub="Last active today, 08:02" end={<button className="link small" onClick={out}>Sign out</button>} />}
                {others && <Row leadPlain lead={<DeviceMobileIcon />} chevron={false} title="Safari on iPhone" sub={<span className="num">Lagos · 12/11/2026</span>} end={<button className="link small" onClick={out}>Sign out</button>} />}
              </div>
              {others && <div><Btn v="secondary" size="sm" onClick={out}>Sign out of all other devices</Btn></div>}
            </section>
          </div>
          <div className="stack gxl">
            <section className="card stack gmd">
              <div className="stack g2xs"><h2 className="h3">Appearance</h2><p className="small c2">Saved to your account, so it is the same on every device you sign in on.</p></div>
              {themeRadios}
            </section>
            <section className="card stack gmd">
              <div className="stack g2xs"><h2 className="h3">Notifications</h2><p className="small c2">Choose what reaches you in the app, by email and by SMS.</p></div>
              <div><Btn v="secondary" size="sm" to="/me/notifications">Open notification settings</Btn></div>
            </section>
            {!(outside && !outside.mySpace) && <section className="card stack gmd">
              <div className="stack g2xs"><h2 className="h3">Your name, phone and email</h2><p className="small c2">These come from your HR record. To change them, send a change request from My Profile.</p></div>
              <div><Btn v="secondary" size="sm" to="/me">Open My Profile</Btn></div>
            </section>}
            <section className="card stack gmd">
              <div className="stack g2xs"><h2 className="h3">Privacy and consent</h2><p className="small c2">What you have agreed to, like location when you clock in. You can change it at any time.</p></div>
              <div><Btn v="secondary" size="sm" to="/me/privacy">Open privacy and consent</Btn></div>
            </section>
          </div>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Your settings" back="/me" backLabel="Me" section="Settings" width="narrow">
      <div className="stack gsm">
        <div className="stack g2xs"><h2 className="h4">Appearance</h2><p className="small c2">Saved to your account, so it is the same on every device you sign in on.</p></div>
        {themeRadios}
      </div>
      <div className="list card flush">
        <Row lead={<BellIcon />} title="Notifications" sub="App, email and SMS" to="/me/notifications" />
        <Row lead={<LockIcon />} title="Change password" sub={<span className="num">Changed {pflag<string>('pwChanged') ?? '14/09/2026'}</span>} to="/me/security/password" />
        <Row lead={<LockIcon />} title="Where you are signed in" sub="3 devices" to="/me/security" />
        <Row lead={<UserCircleIcon />} title="Your name, phone and email" sub="From your HR record" to="/me/details" />
        <Row className="danger" lead={<SignOutIcon />} title="Sign Out" chevron={false} onClick={() => nav('/me/sign-out')} />
      </div>
    </Page>
  )
}

/* ---------------- Sign-in and security ---------------- */
export function SecurityPage() {
  const { pflag, setPflag, toast } = useApp()
  const others = !pflag<boolean>('othersSignedOut')
  return (
    <Page title="Sign-in and security" back="/me" backLabel="Me" section="Settings" width="narrow">
      <div className="stack gsm">
        <h2 className="h4">Password</h2>
        <Details variant="stacked-boxed" rows={[['Last changed', <span className="num">{pflag<string>('pwChanged') ?? '14/09/2026'}</span>]]} />
        <Btn block v="secondary" to="/me/security/password">Change password</Btn>
      </div>
      <div className="stack gsm">
        <h2 className="h4">Signed in on</h2>
        <div className="list card flush">
          <Row chevron={false} title="WorkMerate on Android · Tecno Spark 10" sub="This phone · today, 08:02" />
          <Row chevron={false} title="Chrome on Windows · Kano" sub="Computer · now" />
          {others && <Row chevron={false} title="Safari on iPhone · Lagos" sub={<span className="num">Last used 12/11/2026</span>} />}
        </div>
        {others && <Btn block v="secondary" onClick={() => { setPflag('othersSignedOut', true); toast({ text: 'Signed out of your other devices.', tone: 'success', undo: () => setPflag('othersSignedOut', undefined) }) }}>Sign out of other devices</Btn>}
      </div>
    </Page>
  )
}

export function ChangePassword() {
  const { person, setPflag, toast } = useApp()
  const nav = useNavigate()
  const [cur, setCur] = useState('')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [err, setErr] = useState<{ cur?: string; a?: string; b?: string }>({})
  const name = person.first.toLowerCase()
  const save = () => {
    const e: typeof err = {}
    if (!cur) e.cur = 'Enter your current password.'
    if (!(a.length >= 10 && /[\d\W_]/.test(a) && !a.toLowerCase().includes(name))) e.a = 'The new password does not meet all the rules below.'
    if (!e.a && a !== b) e.b = 'The passwords do not match.'
    setErr(e)
    if (Object.keys(e).length) return
    setPflag('pwChanged', fmtDate(new Date(2026, 11, 5)))
    setPflag('othersSignedOut', true)
    toast({ text: 'Password changed. Your other devices are signed out.', tone: 'success' })
    nav('/me/security', { replace: true })
  }
  return (
    <Page title="Change password" back="/me/security" backLabel="Sign-in and security" section="Settings" width="narrow" bar={<Btn block onClick={save}>Save password</Btn>}>
      <Field label="Current password" type="password" autoComplete="current-password" value={cur} onChange={setCur} error={err.cur} />
      <div className="stack gsm">
        <Field label="New password" type="password" autoComplete="new-password" value={a} onChange={setA} error={err.a} />
        <PasswordRules pw={a} name={name} />
      </div>
      <Field label="Confirm new password" type="password" autoComplete="new-password" value={b} onChange={setB} error={err.b} />
      <p className="small c3">Prototype: demo accounts still sign in with Demo@2026.</p>
    </Page>
  )
}

/* ---------------- Privacy and consent ---------------- */
export function PrivacyPage() {
  const { s, pflag, toast } = useApp()
  const loc = pflag<string>('locationOff')
  const member = COOP_MEMBERS[s.persona], coop = !!member
  const partner = s.requests.find((r) => r.persona === s.persona && r.type === 'partner' && r.status !== 'cancelled')
  return (
    <Page title="Privacy and consent" back="/me" backLabel="Me" section="Settings" width="narrow">
      <div className="stack gsm">
        <h2 className="h4">What you have agreed to</h2>
        <div className="list card flush">
          <Row title="Privacy notice" sub={`Agreed ${startOf(s)}`} onClick={() => review('privacy')} end={<Badge tone="success">Agreed</Badge>} />
          <Row title="Location when clocking in" sub={loc ? `Withdrawn on ${loc}` : `Agreed ${startOf(s)}`} to="/me/privacy/location" end={<Badge tone={loc ? '' : 'success'}>{loc ? 'Withdrawn' : 'Agreed'}</Badge>} />
          <Row title="Cooperative deductions" sub={member ? `Signed ${member.since}` : 'Only asked if you join'} chevron={false} end={<Badge tone={coop ? 'success' : ''}>{coop ? 'Agreed' : 'Not yet'}</Badge>} />
          <Row title="Sharing with a partner lender" sub={partner ? `Agreed when you applied · ${partner.created}` : 'Only asked if you apply'} chevron={false} end={<Badge tone={partner ? 'success' : ''}>{partner ? 'Agreed' : 'Not yet'}</Badge>} />
        </div>
      </div>
      <Alert tone="info">Withdrawing stops that use from now on. It does not delete records the law makes us keep.</Alert>
      <div className="stack gsm">
        <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('my-data', undefined, 'A copy is in your work email too.')}>Download my data</Btn>
        <Btn block v="tertiary" to="/me/ask">Contact HR about my data</Btn>
      </div>
    </Page>
  )
}

export function LocationConsent() {
  const { s, pflag, setPflag, toast } = useApp()
  const m = useManager()
  const off = pflag<string>('locationOff')
  const branch = s.persona === 'halima' || s.persona === 'zainab' || s.persona === 'aisha' ? 'Kano branch' : 'head office'
  const change = (on: boolean) => {
    setPflag('locationOff', on ? undefined : fmtDate(new Date(2026, 11, 5)))
    toast({ text: on ? 'Saved. Location is checked again when you clock in.' : 'Saved. Location will not be used when you clock in.', tone: 'success', undo: () => setPflag('locationOff', off) })
  }
  return (
    <Page title="Location when clocking in" back="/me/privacy" backLabel="Privacy and consent" section="Settings" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Status', <span className="num">{off ? `Withdrawn on ${off}` : `Agreed on ${startOf(s)}`}</span>],
        ['Used for', `Checking you are at ${branch} when you select Clock in or Clock out`],
      ]} />
      <div className="card">
        <Toggle label="Allow location when I clock in" sub={off ? `Off: ${m.first} records your times` : 'On: checked only when you clock in'} checked={!off} onChange={change} />
      </div>
      <Alert tone="info">If you turn this off, {m.first} records your clock-in and clock-out instead.</Alert>
    </Page>
  )
}

/* ---------------- Ask a question ---------------- */
const SUGGEST = [
  { q: 'How many leave days do I have left?', from: 'From your leave record' },
  { q: 'Why did my tax change?', from: 'From your payslips' },
  { q: 'When is my next payday?', from: 'From the pay calendar' },
  { q: 'How do I change my bank account?', from: 'From McGeorge’s policy' },
]
export function AskQuestion() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [tried, setTried] = useState(false)
  const ask = (text = q) => { setTried(true); if (!text.trim()) return; nav('/me/ask/answer', { state: { q: text.trim() } }) }
  return (
    <Page title="Ask a question" back="/me" backLabel="Me" width="narrow" bar={<Btn block onClick={() => ask()}>Ask</Btn>}>
      <p className="small c2">Ask about your leave, pay or McGeorge’s policies. Answers come from your own records.</p>
      <Field label="Your question" required multiline maxLength={300} count value={q} onChange={setQ} placeholder="How many leave days do I have left?" error={tried && !q.trim() ? 'Enter your question.' : undefined} />
      <div className="stack gsm">
        <h2 className="h4">Frequently asked</h2>
        <div className="list card flush">
          {SUGGEST.map((x) => <Row key={x.q} title={x.q} sub={x.from} onClick={() => { setQ(x.q); ask(x.q) }} />)}
        </div>
      </div>
    </Page>
  )
}

function answerFor(q: string, s: Parameters<typeof leaveFor>[0], bank: string) {
  const t = q.toLowerCase()
  const l = leaveFor(s)
  if (/leave|days/.test(t)) {
    const carry = Math.min(5, l.annualFree)
    return { a: `You have ${l.annualFree} annual leave days left for 2026, plus ${l.sickFree} sick days and ${l.casualFree} casual days. Up to 5 annual days carry into 2027.${l.annualFree > carry ? ` Book the other ${l.annualFree - carry} by 31/12/2026 or they will be forfeited.` : ''}`, from: `Your leave record on ${fmtDate(new Date(2026, 11, 5))} and McGeorge’s leave policy`, act: { label: 'Request leave', to: '/leave/new' } }
  }
  if (/tax|paye/.test(t)) return { a: 'Your PAYE (income tax) for January 2027 goes down because your rent relief is applied from that month. Stopping the National Housing Fund (NHF) removes its tax relief, so the drop is a little smaller.', from: 'Your payslips and tax summary', act: { label: 'View my tax summary', to: '/tax' } }
  if (/pay ?day|paid|salary/.test(t)) return { a: 'December pay comes early, on 24/12/2026, because the offices close for Christmas. After that, pay goes out on the 25th of each month, or the working day before.', from: 'McGeorge’s pay calendar', act: { label: 'View my payslips', to: '/payslips' } }
  if (/bank/.test(t)) return { a: `Go to Me › Bank account and send a change with a bank letter or statement. HR checks the name matches your record. Your salary will continue to be paid to ${bank} until it is approved.`, from: 'McGeorge’s bank change policy', act: { label: 'Change my bank account', to: '/me/bank' } }
  return { a: 'I could not find an answer to that in your records or McGeorge’s policies. Send it to HR and they will reply in Memos.', from: 'No matching record or policy', act: undefined }
}

export function AskAnswer() {
  const { s } = useApp()
  const st = useLocation().state as { q?: string } | null
  if (!st?.q) return <Navigate to="/me/ask" replace />
  const ans = answerFor(st.q, s, 'your current account')
  return (
    <Page title="Ask a question" back="/me/ask" backLabel="Ask a question" width="narrow">
      <Details variant="stacked-boxed" rows={[['Your question', st.q], ['Answer', ans.a], ['From', ans.from]]} />
      <div className="stack gsm">
        {ans.act && <Btn block to={ans.act.to}>{ans.act.label}</Btn>}
        <Btn block v={ans.act ? 'tertiary' : 'primary'} to="/me/ask/sent" state={{ q: st.q, a: ans.a }}>{ans.act ? 'Is this incorrect? Contact HR' : 'Send to HR'}</Btn>
      </div>
    </Page>
  )
}

export function AskSent() {
  const { s, addRequest } = useApp()
  const st = useLocation().state as { q?: string; a?: string } | null
  const [id] = useState(() => 'Q-' + Date.now().toString().slice(-4))
  useEffect(() => {
    if (!st?.q) return
    addRequest({ id, persona: s.persona, type: 'question', title: 'Question for HR', sub: `${st.q.slice(0, 60)} · with Funke Adeyemi`, status: 'waiting', waitingOn: 'With HR', to: `/requests/${id}`, data: { q: st.q } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!st?.q) return <Navigate to="/me/ask" replace />
  return (
    <Page title="Ask a question" back="/me" backLabel="Me" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Sent to HR">Funke Adeyemi in HR replies in Memos, usually within a working day.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Your question', st.q], ['Shared with HR', 'Your question and the answer you received']]} />
      <Btn block to="/">Back to Home</Btn>
    </Page>
  )
}

/* ---------------- Sign out ---------------- */
export function SignOutNow() {
  const { signOut, setFlag } = useApp()
  const nav = useNavigate()
  useEffect(() => { setFlag('justSignedOut', true); nav('/sign-in', { replace: true }); signOut() }, [signOut, setFlag, nav])
  return null
}
export const todayStr = () => fmtDate(TODAY)
