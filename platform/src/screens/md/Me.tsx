// MD Memos (M1 · 24–31), Me (M1 · 25), Settings (M29), Delegation (M28) and My space (M30).
import { lastPay } from '../../data/myPay'
import { useMemo087 } from '../memos/Memo087'
import { STEP_WORD } from '../../data/memos'
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  UsersThreeIcon, MoneyIcon, FilesIcon, ChartBarIcon, FlagIcon, UserGearIcon, CreditCardIcon, LifebuoyIcon, ClockCounterClockwiseIcon,
  ArrowsLeftRightIcon, UserSwitchIcon, GearIcon, SignOutIcon, FileTextIcon, MegaphoneIcon, DownloadSimpleIcon, CalendarBlankIcon, ReceiptIcon,
  ClipboardTextIcon, InfoIcon, EyeIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Check, DateField, Details, Empty, Kpi, Row, Select, Skeleton, Toggle, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { greeting } from '../home/Home'
import { RouteTabs } from '../hr/parts'
import { ResultPage } from '../pay/parts'
import { flowState } from '../pay/state'
import { MD_CIRCULAR, MD_ADMINS } from '../../data/md'
import { DelegAlert } from './Approvals'
import { DecideSheet } from './parts'
import { isWaiting, itemOf, useMd } from './state'
import { review } from '../../docs'

/* ================= Memos (M1 · 24, 27, 29, 31) ================= */
export function MdMemos() {
  const md = useMd()
  const [q] = useSearchParams()
  const tab = (q.get('tab') ?? 'inbox') as 'inbox' | 'sent' | 'drafts'
  const loading = useLoading()
  const runWaits = flowState(md.f, 'run') === 'md'
  const toSign = [
    ...(runWaits ? [{ key: 'run', title: 'Request to approve December 2026 payroll', sub: 'Ibrahim Musa · 21/12 · through Chidi Nwosu', to: '/md/approvals/md-run' }] : []),
    ...['memo087', 'apr'].map((k) => itemOf(k)!).filter((it) => isWaiting(md.s, it)).map((it) => ({ key: it.key, title: it.title, sub: it.line, to: `/md/memos/${it.key}` })),
  ]
  const memo087 = itemOf('memo087')!
  const d087 = md.dec('memo087')
  const m087 = useMemo087()
  const signed087 = m087.step === 'signed'
  const reminded = md.get<boolean>('circReminded')
  return (
    <Page title="Internal Memos" tab>
      <RouteTabs value={tab} base="/md/memos" tabs={[{ value: 'inbox', label: 'Inbox', count: toSign.length || undefined }, { value: 'sent', label: 'Sent' }, { value: 'drafts', label: 'Drafts' }]} />
      {loading ? <Skeleton lines={4} /> : tab === 'inbox' ? (
        <>
          <DelegAlert memos />
          {toSign.length > 0 && (
            <section className="stack gsm">
              <h2 className="label c2 num">To sign · {toSign.length}</h2>
              <div className="list card flush">{toSign.map((m) => <Row key={m.key} lead={<FileTextIcon />} leadPlain title={m.title} sub={<span className="num">{m.sub}</span>} end={<Badge tone="warning">Sign</Badge>} to={m.to} />)}</div>
            </section>
          )}
          <section className="stack gsm">
            <h2 className="label c2">Signed for you</h2>
            <div className="list card flush">
              <Row lead={<FileTextIcon />} leadPlain title="Sales team end-of-year review day" sub={<span className="num">MCG/SAL/2026/031 · Funke Adeyemi signed for you · 17/12/2026, 08:40</span>} end={<Badge>Read</Badge>} to="/md/memos/031" />
            </div>
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Earlier</h2>
            <div className="list card flush">
              {!isWaiting(md.s, memo087) && <Row lead={<FileTextIcon />} leadPlain title={memo087.title} sub={<span className="num">MCG/OPS/2026/087 · {d087 ? (d087.status === 'approved' ? `you signed ${d087.at}` : `you returned it ${d087.at}`) : signed087 ? `you signed ${m087.last?.at.slice(0, 10)}` : 'on its way to you'}</span>} end={signed087 || d087 ? undefined : <Badge tone={STEP_WORD[m087.step][1]}>{STEP_WORD[m087.step][0]}</Badge>} to={signed087 || d087 ? '/md/done/memo087' : '/md/memos/087'} />}
              <Row lead={<FileTextIcon />} leadPlain title="Overtime policy 2026" sub={<span className="num">Funke Adeyemi · 19/11/2026</span>} chevron={false} />
            </div>
          </section>
        </>
      ) : tab === 'sent' ? (
        <div className="list card flush">
          <Row lead={<MegaphoneIcon />} leadPlain title={MD_CIRCULAR.title} sub={<span className="num">Circular {MD_CIRCULAR.ref} · 01/12/2026 · Kano staff{reminded ? ' · 2 reminded' : ''}</span>} end={<Badge tone="warning">87 of 89</Badge>} to="/md/memos/circular" />
        </div>
      ) : (
        <div className="card ap-empty"><Empty icon={<FileTextIcon />} title="No drafts">Memos you start and do not send are kept here.</Empty></div>
      )}
    </Page>
  )
}

export function MdMemo031() {
  const { toast } = useMd()
  const mobile = useIsMobile()
  return (
    <Page title="Sales team end-of-year review day" back="/md/memos" backLabel="Memos" bar={mobile ? <Btn block v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('memo-031')}>Download signed PDF</Btn> : undefined}>
      <Alert tone="success" title="Approved and signed on your behalf"><span className="num">Signed by Funke Adeyemi (acting MD, 15/12/2026 – 02/01/2027) on 17/12/2026 at 08:40.</span></Alert>
      <section className="card"><Details variant="stacked" rows={[['Registry number', 'MCG/SAL/2026/031'], ['From', 'Ngozi Eze, Head of Sales'], ['To', 'Adebayo Okafor, Managing Director'], ['Through', 'Funke Adeyemi (HR)']]} /></section>
      {!mobile && <div><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('memo-031')}>Download signed PDF</Btn></div>}
    </Page>
  )
}

export function MdCircular() {
  const md = useMd()
  const mobile = useIsMobile()
  const reminded = md.get<boolean>('circReminded')
  const btn = <Btn block={mobile} disabled={reminded} onClick={() => { md.put('circReminded', true); md.toast('Reminder sent to Aminat Yusuf and Yusuf Garba.') }}>{reminded ? 'Reminded' : 'Remind the 2'}</Btn>
  return (
    <Page title={`Circular ${MD_CIRCULAR.ref}`} back="/md/memos?tab=sent" backLabel="Memos" bar={mobile ? btn : undefined}>
      <section className="card"><Details variant="stacked" rows={[['Subject', MD_CIRCULAR.title], ['Sent', <span className="num">01/12/2026 · to 89 Kano staff · confirm by 11/12/2026</span>], ['Says', MD_CIRCULAR.says]]} /></section>
      <div className="kpi-grid">
        <Kpi label="Confirmed" value={<span className="num">87 of 89</span>} meta="Halima Bello confirmed 04/12" icon={<EyeIcon />} />
        <Kpi label="Not yet" value={<span className="num">2</span>} meta="Past 11/12" icon={<ClipboardTextIcon />} />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Not yet confirmed</h2>
        <div className="list card flush">{MD_CIRCULAR.notYet.map(([a, b]) => <Row key={a} title={a} sub={<span className="num">{b}</span>} end={reminded ? <Badge tone="info">Reminded</Badge> : undefined} chevron={false} />)}</div>
      </section>
      {!mobile && <div>{btn}</div>}
    </Page>
  )
}

/* ================= Me (M1 · 25) and Settings (M29 · 02) ================= */
export function MdMe() {
  const md = useMd()
  const go = useSwitchSpace()
  const nav = useNavigate()
  const tenderWaits = !!md.get('open:tender') && !md.get('tender')
  const d = md.deleg
  const p = md.person
  const company: [typeof UsersThreeIcon, string, string, string][] = [
    [UsersThreeIcon, 'People', 'Everyone at McGeorge, reports of wrongdoing', '/md/people'],
    [MoneyIcon, 'Payroll', 'Pay runs and payslips, view only', '/md/payroll'],
    [FilesIcon, 'Tender Packs', tenderWaits ? '1 waiting' : 'No pending items', '/md/tender-packs'],
    [ChartBarIcon, 'Reports', 'Headcount, payroll cost, turnover', '/md/reports'],
    [FlagIcon, 'Company Rules', 'Second approvers and limits', '/md/rules'],
    [UserGearIcon, 'Admin Users', `${MD_ADMINS.length} people`, '/md/admin-users'],
    [CreditCardIcon, 'Plan and Billing', 'Compliance plan', '/md/plan'],
    [LifebuoyIcon, 'Support Access', md.get('open:support') && !md.get('support') ? '1 waiting' : 'WorkMerate requires your approval before viewing data', '/md/support'],
    [ClockCounterClockwiseIcon, 'Audit Log', 'Everything super admins signed', '/md/audit'],
  ]
  return (
    <Page title="Me" tab>
      <div className="row gmd person-head">
        <Avatar initials={p.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{p.first} {p.last}</span><span className="small c2 num">{p.title}</span></div>
      </div>
      <section className="card"><Details variant="stacked" rows={[
        ['Name', `${p.first} ${p.last} · ${p.title}`], ['Staff ID', <span className="num">{p.staffId} · {p.dept} · {p.location}</span>], ['Role', `Client super admin, with ${md.olumide ? 'Adebayo Okafor' : 'Olumide Bankole'}`],
      ]} /></section>
      <section className="stack gsm">
        <h2 className="label c2">More for the company</h2>
        <div className="list card flush">{company.map(([I, t, s, to]) => <Row key={t} lead={<I />} title={t} sub={s} to={to} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">You</h2>
        <div className="list card flush">
          <Row lead={<ArrowsLeftRightIcon />} title="Switch to My Space" sub="Your own payslips, leave and requests" onClick={() => go('me')} />
          {!md.olumide && <Row lead={<UserSwitchIcon />} title="Delegate Approvals" sub={<span className="num">{d.stopped || !d.who ? 'No one is acting for you' : `${d.who} acts for you until ${d.to}`}</span>} to="/md/delegate" />}
          <Row lead={<GearIcon />} title="Settings" sub="Notifications, password and devices" to="/md/settings" />
          <Row className="danger" lead={<SignOutIcon />} title="Sign Out" sub="On this device" onClick={() => nav('/me/sign-out')} chevron={false} />
        </div>
      </section>
    </Page>
  )
}

const NOTIFS: [string, string, string, boolean][] = [
  ['second', 'Second approvals', 'Phone, email and text message', true],
  ['compliance', 'Compliance alerts', 'Phone and email · overdue items also by text', true],
  ['memos', 'Memos to sign', 'Phone and email', true],
  ['summary', 'Daily summary', 'Email at 08:00, Monday to Friday', true],
  ['staff', 'Staff joining and leaving', 'Off', false],
]
export function MdSettings() {
  const md = useMd()
  const saved = md.get<Record<string, boolean>>('notif') ?? {}
  const on = (k: string, def: boolean) => saved[k] ?? def
  const set = (k: string, v: boolean) => { md.put('notif', { ...saved, [k]: v }); md.toast(v ? 'Turned on.' : 'Turned off.') }
  return (
    <Page title="Settings" back="/md/me" backLabel="Me">
      <section className="card stack gsm">
        <h2 className="label">Notifications</h2>
        {NOTIFS.map(([k, t, sub, def]) => <Toggle key={k} label={t} sub={on(k, def) ? (k === 'staff' ? 'Phone and email' : sub) : 'Off'} checked={on(k, def)} onChange={(v) => set(k, v)} />)}
      </section>
      <section className="card stack gsm">
        <h2 className="label">Security</h2>
        <div className="list flush">
          <Row title="Password" sub={<span className="num">Changed 02/10/2026</span>} to="/me/security" />
          <Row title="Two-factor sign-in" sub={<span className="num">Code by text to {md.person.phoneMasked}</span>} end={<Badge tone="success">On</Badge>} to="/me/security" />
          <Row title="Devices" sub={<span className="num">iPhone · Lagos · today 08:44 · and 1 laptop</span>} to="/me/security" />
        </div>
      </section>
    </Page>
  )
}

/* ================= Delegation (M28) ================= */
interface Deleg { who?: string; from?: string; to?: string; at?: string; stopped?: boolean; stoppedAt?: string; what?: string[] }
const ACTING = [
  { value: 'Funke Adeyemi', label: 'Funke Adeyemi · HR manager' },
  { value: 'Olumide Bankole', label: 'Olumide Bankole · Executive Director' },
  { value: 'Chidi Nwosu', label: 'Chidi Nwosu · Finance manager' },
]
const ROLE_OF: Record<string, string> = { 'Funke Adeyemi': 'HR manager', 'Olumide Bankole': 'Executive Director', 'Chidi Nwosu': 'Finance manager' }
const pronoun = (who: string) => (who.startsWith('Funke') ? 'She' : 'He')

export function MdDelegate() {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [stop, setStop] = useState(false)
  const d = md.deleg as Deleg
  const [who, setWho] = useState('Funke Adeyemi')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [what, setWhat] = useState({ memos: true, leave: true, letters: true })
  const [tried, setTried] = useState(false)
  if (md.olumide) return <Navigate to="/md/me" replace />
  const active = !d.stopped && !!d.who
  if (active) {
    const btn = <Btn block={mobile} v="danger" onClick={() => setStop(true)}>Stop delegation</Btn>
    return (
      <Page title="Delegate approvals" back="/md/me" backLabel="Me" bar={mobile ? btn : undefined}>
        <section className="card stack gsm">
          <h2 className="h4">{d.who} is acting for you</h2>
          <p className="body c2 num">{d.from} – {d.to} · {(d.what ?? ['memos', 'leave', 'letters']).join(', ')}. {pronoun(d.who!)} has signed {d.who === 'Funke Adeyemi' && d.from === '15/12/2026' ? '1 memo' : 'nothing'} for you.</p>
        </section>
        {!mobile && <div>{btn}</div>}
        {stop && <DecideSheet danger d={{ button: 'Stop now', title: 'Stop the delegation?', text: `Anything waiting with ${d.who!.split(' ')[0]} comes back to you now. What ${pronoun(d.who!).toLowerCase()} already signed stays signed.`, head: '', result: '', rows: [] }}
          onClose={() => setStop(false)} onDone={() => { md.put('deleg', { ...d, stopped: true, stoppedAt: '28/12/2026, 09:00' }); nav('/md/delegate/stopped', { replace: true }) }} />}
      </Page>
    )
  }
  const err = { from: tried && !from ? 'Select the first day.' : undefined, to: tried && !to ? 'Select the last day.' : undefined }
  const none = !what.memos && !what.leave && !what.letters
  const start = () => {
    setTried(true)
    if (!from || !to || none) return
    const list = [what.memos && 'memos', what.leave && 'leave', what.letters && 'letters'].filter(Boolean) as string[]
    md.put('deleg', { who, from, to, at: '22/12/2026, 10:20', what: list } satisfies Deleg)
    nav('/md/delegate/done', { replace: true })
  }
  const btns = <><Btn block={mobile} onClick={start}>Start delegation</Btn><Btn block={mobile} v="secondary" onClick={() => nav('/md/me')}>Cancel</Btn></>
  return (
    <Page title="Delegate approvals" back="/md/me" backLabel="Me" width="form" sub="Choose someone to act for you while you are away. Memos they sign show “signed on behalf of Adebayo Okafor”." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Select label="Acting officer" required value={who} onChange={setWho} options={ACTING} help="They must already have access to the areas below." />
      <div className="form-grid">
        <DateField label="From" required value={from} onChange={setFrom} error={err.from} />
        <DateField label="To" required value={to} onChange={setTo} error={err.to} />
      </div>
      <section className="stack gsm">
        <h2 className="label">Permissions while you are away</h2>
        <Check checked={what.memos} onChange={(v) => setWhat({ ...what, memos: v })}>Approve and sign memos</Check>
        <Check checked={what.leave} onChange={(v) => setWhat({ ...what, leave: v })}>Approve leave requests</Check>
        <Check checked={what.letters} onChange={(v) => setWhat({ ...what, letters: v })}>Sign letters</Check>
        {tried && none && <p className="small err">Choose at least one.</p>}
      </section>
      <Alert tone="info" icon={<InfoIcon />}>Second approvals (pay runs, payouts, bank changes, pay changes) cannot be handed over. Olumide Bankole, the other super admin, can give them.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
export function MdDelegateDone() {
  const md = useMd()
  const d = md.deleg as Deleg
  if (d.stopped || !d.who) return <Navigate to="/md/delegate" replace />
  const what = (d.what ?? ['memos', 'leave', 'letters']).map((x, i) => (i === 0 ? x[0].toUpperCase() + x.slice(1) : x)).join(', ')
  return <ResultPage title="Delegation set up" head="Delegation set up" text={`${d.who} acts for you from ${d.from} to ${d.to}. ${pronoun(d.who)} has been notified by email and text.`}
    rows={[['Acting officer', `${d.who}, ${ROLE_OF[d.who] ?? ''}`], ['Can act on', what], ['Not included', 'Pay runs and payouts'], ['Set up', d.at ?? '']]}
    back="/md/me" backLabel="Me" button="Back to Me" second="Stop delegation" secondTo="/md/delegate" />
}
export function MdDelegateStopped() {
  const md = useMd()
  const d = md.deleg as Deleg
  if (!d.stopped) return <Navigate to="/md/delegate" replace />
  return <ResultPage title="Delegation stopped" head="Delegation stopped" text={`Memos, leave and letters come to you again. ${d.who} has been notified.`}
    rows={[['Stopped', d.stoppedAt ?? '28/12/2026, 09:00'], ['Signed while delegated', d.who === 'Funke Adeyemi' && d.from === '15/12/2026' ? '1 memo · MCG/SAL/2026/031' : 'Nothing']]} back="/md/me" backLabel="Me" button="Back to Me" />
}

/* ================= My space (M30 · 02) ================= */
export function MdMySpaceHome() {
  const md = useMd()
  const nav = useNavigate()
  const loading = useLoading()
  const mine = md.s.requests.filter((r) => r.persona === md.s.persona)
  const open = mine.filter((r) => r.status === 'waiting' || r.status === 'returned')
  const used27 = mine.filter((r) => r.type === 'leave' && r.status === 'approved' && r.data?.kind === 'annual').reduce((n, r) => n + Number(r.data?.days ?? 0), 0)
  const boss = md.olumide ? 'Adebayo Okafor' : 'Olumide Bankole'
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {md.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {md.person.first}</h1>
      </div>
      {loading ? <Skeleton lines={3} kpis={3} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Leave balance" value={<span className="num">{24 - used27} days</span>} meta="Annual · resets 01/01/2027" icon={<CalendarBlankIcon />} link="Request leave" to="/leave/new" />
            <Kpi label="Last pay" value={<span className="num">₦•••••••</span>} meta={<span className="num">{lastPay(md.s).paid} · select to show</span>} icon={<ReceiptIcon />} to="/payslips" />
            <Kpi label="Requests" value={<span className="num">{open.length ? `${open.length} open` : 'None'}</span>} meta={open.length ? `Waiting for ${boss}` : 'No open requests'} icon={<ClipboardTextIcon />} link="View requests" to="/requests" />
          </div>
          <div className="list card flush">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub={`Goes to ${boss}`} onClick={() => nav('/leave/new')} />
            <Row lead={<ReceiptIcon />} title="Payslips" sub="Your own pay only" to="/payslips" />
          </div>
          <Alert tone="info" icon={<InfoIcon />}>Your own requests go to {boss}.</Alert>
        </>
      )}
    </Page>
  )
}
