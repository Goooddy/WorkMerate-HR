// Head of department · Approvals (Figma "Role · Head of department · 2 · Approvals").
// Computer: the list on the left, the chosen request on the right (D1 · 01 / D2 · 01). Phone: a list, then a page per request.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  InfoIcon, UserSwitchIcon, TrayIcon, WarningCircleIcon, WifiSlashIcon, LockIcon, HourglassMediumIcon, FilesIcon, FileTextIcon,
  DownloadSimpleIcon, SignatureIcon, NotePencilIcon, ChatTextIcon, ArrowCounterClockwiseIcon, DotsThreeIcon, PaperPlaneTiltIcon,
  CheckCircleIcon, CaretRightIcon, PaperclipIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Logo } from '../../components/Logo'
import { Alert, Avatar, Badge, Btn, Check, DateField, Details, Empty, Field, Select, Sheet, Skeleton, Tabs, TextLink, Toggle, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ACTING, ACTING_HR, ACTING_SCOPES, APPROVALS, DONE_BALA, DONE_NGOZI, FORWARD_TO, GROUP_ORDER, MEMO_087, type ApItem } from '../../data/hod'
import { parseDate, workingDays } from '../../data/dates'
import { BlockView, DecideDialog, PersonHead } from './parts'
import { hrOn, hrWord, useHod } from './state'
import { ResultHead } from '../common'
import { RecHodList, useRecHodItems } from '../rec/Hod'

const groupsOf = (list: ApItem[]) => GROUP_ORDER.map((g) => [g, list.filter((x) => x.group === g)] as const).filter(([, l]) => l.length)

/* ---------------- Acting officer card (D1 · 01 bottom, D1 · 51) ---------------- */
function ActingCard() {
  const { get, put, plan, toast, me } = useHod()
  const nav = useNavigate()
  const d = get<{ who: string; from: string; to: string }>('delegation')
  if (plan !== 'full') return null // Essentials and Growth plans have no acting officer (D1 · 78)
  if (d) {
    return (
      <div className="stack gsm">
        <Alert tone="info" title={`${d.who} is acting for you`}><span className="num">From {d.from} to {d.to}. New requests go to {d.who.split(' ')[0]}, and you can still act on them.</span></Alert>
        <Btn block v="secondary" icon={<UserSwitchIcon />} onClick={() => { put('delegation', undefined); toast({ text: `Delegation ended. Requests come to you again.`, undo: () => put('delegation', d) }) }}>End delegation</Btn>
      </div>
    )
  }
  return (
    <div className="stack gsm">
      <Alert tone="info" title="Going on leave?">Hand your approvals to an acting officer so nothing waits for you.</Alert>
      <Btn block v="secondary" icon={<UserSwitchIcon />} onClick={() => nav('/hod/delegate')} data-me={me}>Choose an acting officer</Btn>
    </div>
  )
}

/* ---------------- The list (D1 · 01) ---------------- */
function ApList({ list, selected, bulk, picked, onPick, onBulk, onOpen }: {
  list: ApItem[]; selected?: string; bulk: boolean; picked: string[]; onPick: (id: string, on: boolean) => void; onBulk: () => void; onOpen: (it: ApItem) => void
}) {
  const mobile = useIsMobile()
  const { s } = useHod()
  return (
    <div className="stack glg">
      {groupsOf(list).map(([g, items]) => {
        const canBulk = g === 'Leave' && items.filter((x) => x.bulk).length > 1
        return (
          <section key={g} className="stack gsm">
            <div className="row gsm">
              <h2 className="label grow num">{g} · {items.length}</h2>
              {canBulk && !bulk && s.online && <button className="link" onClick={onBulk}>Approve several</button>}
            </div>
            <div className="list card flush ap-list">
              {items.map((it) => {
                const showBox = bulk && g === 'Leave'
                if (showBox) {
                  return (
                    <label key={it.id} className={cx('lrow ap-row', !it.bulk && 'muted')}>
                      <input type="checkbox" className="box" checked={picked.includes(it.id)} disabled={!it.bulk} onChange={(e) => onPick(it.id, e.target.checked)} aria-label={`Approve ${it.who}’s leave`} />
                      <Avatar initials={it.initials} size="sm" />
                      <span className="t"><span className="n">{it.who}</span><span className="s num">{it.line}</span></span>
                      <span className="end small c2 num">{it.date}</span>
                    </label>
                  )
                }
                return (
                  <button key={it.id} type="button" className={cx('lrow ap-row', selected === it.id && 'sel')} aria-current={selected === it.id ? 'true' : undefined} onClick={() => onOpen(it)}>
                    <Avatar initials={it.initials} size="sm" />
                    <span className="t"><span className="n">{it.who}</span><span className="s num">{it.line}</span></span>
                    <span className="end small c2 num">{it.date}</span>
                    {mobile && <CaretRightIcon className="chev" />}
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function DoneList() {
  const { me } = useHod()
  const list = me === 'bala' ? DONE_BALA : DONE_NGOZI
  const { decided, items, s } = useHod()
  const mine = items.filter((x) => decided[x.id] || hrOn(s, x.id)).map((x) => {
    const d = decided[x.id]
    const hr = hrOn(s, x.id)
    // After HR (and the MD) act, Done shows their outcome, with HR's reason when there is one.
    if (hr && (!d || d.status === 'approved')) {
      const [word, tone] = hrWord(hr)
      const by = d ? 'You approved' : 'Approved by you'
      return { group: x.group, who: x.who, initials: x.initials, line: `${x.line} · ${by} · ${hr.status === 'approved' ? 'Funke Adeyemi (HR) approved' : `Funke Adeyemi (HR): ${hr.text ?? word}`}`, date: 'Today', tone, status: word }
    }
    const word = d.status === 'approved' ? 'Approved' : d.status === 'rejected' ? 'Not approved' : d.status === 'returned' ? 'Returned' : 'Forwarded'
    return { group: x.group, who: x.who, initials: x.initials, line: `${x.line} · ${word} today`, date: 'Today', tone: d.status === 'approved' ? 'success' : d.status === 'rejected' ? 'error' : 'info', status: word }
  })
  const all = [...mine, ...list]
  const groups = GROUP_ORDER.map((g) => [g, all.filter((x) => x.group === g)] as const).filter(([, l]) => l.length)
  return (
    <div className="stack glg">
      {groups.map(([g, l]) => (
        <section key={g} className="stack gsm">
          <h2 className="label num">{g} · {l.length}</h2>
          <div className="list card flush">
            {l.map((x, i) => (
              <div key={i} className="lrow ap-row">
                <Avatar initials={x.initials} size="sm" />
                <span className="t"><span className="n">{x.who}</span><span className="s num">{x.line}</span></span>
                <span className="end"><Badge tone={x.tone}>{x.status}</Badge></span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/* ---------------- Detail (D2 · 01, D1 · 02, D1 · 61, D4 · 01, D4 · 06, D1 · 65, D6 · 01, D7 · 01) ---------------- */
function useDecide(it: ApItem | undefined, after: () => void) {
  const h = useHod()
  const navD = useNavigate()
  const [dlg, setDlg] = useState<'approve' | 'reject' | null>(null)
  const [minute, setMinute] = useState(it?.minute?.value ?? '')
  useEffect(() => { setMinute(it?.minute?.value ?? ''); setDlg(null) }, [it?.id, it?.minute?.value])
  if (!it) return { dlg: null, buttons: null, minuteField: null }
  const finish = (status: 'approved' | 'rejected', text?: string) => {
    h.decide(it, status, text)
    // D2 · 12: Aisha's maternity leave has its own done screen.
    if (it.id === 'ml-aisha') { h.toast({ text: it.approvedToast, tone: undefined }); navD('/hod/approvals/ml-aisha/done', { replace: true }); return }
    if (it.id === 'rs-tunde' && status === 'approved') h.put('resignAccepted', true)
    h.toast({ text: status === 'approved' ? it.approvedToast : it.rejectedToast, tone: undefined })
    after()
  }
  const approve = () => (it.approve ? setDlg('approve') : finish('approved', minute))
  const offline = !h.s.online
  const buttons = (
    <>
      {it.reject && <Btn v="secondary" disabled={offline} onClick={() => setDlg('reject')}>Reject</Btn>}
      {!it.noApprove && <Btn disabled={offline} onClick={approve}>{it.approveLabel ?? 'Approve'}</Btn>}
    </>
  )
  const minuteField = it.minute && (
    <Field label={it.id === 'rs-tunde' ? 'Minute' : it.minute.label} optional multiline value={minute} onChange={setMinute} maxLength={500} count />
  )
  const dialog = dlg === 'approve' && it.approve ? <DecideDialog d={it.approve} onClose={() => setDlg(null)} onDone={(t) => finish('approved', t)} />
    : dlg === 'reject' && it.reject ? <DecideDialog d={it.reject} danger onClose={() => setDlg(null)} onDone={(t) => finish('rejected', t)} />
    : null
  return { dlg: dialog, buttons, minuteField }
}

function ResignationBody() {
  return (
    <>
      <div className="stack gxs">
        <div className="row gsm wrap-row"><span className="h3 grow">Tunde Bakare is resigning</span><Badge tone="warning">Waiting for you</Badge></div>
        <span className="small c2 num">Sales officer · Kano · joined 08/01/2022 · sent 01/12/2026</span>
      </div>
      <Details variant="stacked-boxed" rows={[
        ['Last working day', <span className="num">Thu 31/12/2026 · 1 month’s notice, as in his contract</span>],
        ['Unused annual leave', <span className="num">5 days · paid in his final settlement</span>],
        ['His note to you', '“Thank you for the last four years.”'],
        ['Why he’s leaving', 'Only HR sees his reason'],
      ]} />
      <Alert tone="info">You can’t refuse a resignation, but you can agree a different last day with him and HR. Once you accept, he can only withdraw it with your agreement.</Alert>
    </>
  )
}

function DetailBody({ it }: { it: ApItem }) {
  if (it.id === 'rs-tunde') return <ResignationBody />
  return (
    <>
      <PersonHead initials={it.initials} name={it.who} role={it.role} status={it.id === 'ex-kunle' ? undefined : 'Waiting for you'} />
      {it.id === 'ex-kunle' && <p className="small c2 num">Sales officer, Lagos · sent 03/12/2026</p>}
      {it.blocks.map((b, i) => <BlockView key={i} b={b} />)}
    </>
  )
}

/** Right-hand pane on the computer. */
function DetailPane({ it, onDone }: { it: ApItem; onDone: () => void }) {
  const { dlg, buttons, minuteField } = useDecide(it, onDone)
  return (
    <div className="card pad-xl stack glg ap-detail">
      <DetailBody it={it} />
      {minuteField}
      <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{buttons}</div>
      {dlg}
    </div>
  )
}

/** A request on its own page: always on the phone; on the computer when opened from Home (D6 · 01, D7 · 01). */
export function ApprovalPage() {
  const { id = '' } = useParams()
  const h = useHod()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loc = useLocation()
  const [q] = useSearchParams()
  const fromHome = (loc.state as { from?: string } | null)?.from === 'home'
  const fromEmail = q.get('from') === 'email'
  const it = APPROVALS.find((x) => x.id === id && x.owner === h.me)
  const done = () => nav(it?.after && fromHome ? it.after : '/hod/approvals', { replace: true })
  const { dlg, buttons, minuteField } = useDecide(it, done)
  if (!it) return <Navigate to="/hod/approvals" replace />
  if (it.id === 'memo-087') return <MemoPage />
  if (h.decided[it.id]) return <Navigate to={fromHome ? '/hod' : '/hod/approvals'} replace />
  // Computer, from the Approvals list: the list and the request side by side
  if (!mobile && !fromHome && it.id !== 'rs-tunde') return <ApprovalsPage selected={it.id} fromEmail={fromEmail} />
  const dTitle = it.id === 'rs-tunde' ? 'Resignation · Tunde Bakare' : it.id === 'ex-kunle' ? 'Expense claim' : it.topTitle
  const back = fromHome || it.id === 'rs-tunde' ? '/hod' : '/hod/approvals'
  return (
    <Page title={it.topTitle} dTitle={dTitle} back={back} backLabel={back === '/hod' ? 'Home' : 'Approvals'} width="form" noHeading={mobile}
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      {!h.s.online && <Alert tone="info" icon={<WifiSlashIcon />}>You’re offline. You can approve and reject again when you’re back online.</Alert>}
      <DetailBody it={it} />
      {minuteField}
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{buttons}</div>}
      {dlg}
    </Page>
  )
}

/* ---------------- Approvals page (D1 · 01, D1 · 13, D1 · 69 – 71, D2 · 05, D1 · 75 – 78) ---------------- */
export function ApprovalsPage({ selected, fromEmail }: { selected?: string; fromEmail?: boolean }) {
  const h = useHod()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const [q] = useSearchParams()
  const [tab, setTab] = useState<'wait' | 'done'>('wait')
  const [bulk, setBulk] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [confirm, setConfirm] = useState(false)
  const failed = q.get('failed') === '1'
  const list = h.waiting
  const recItems = useRecHodItems()
  const sel = list.find((x) => x.id === selected)
  const bulkable = list.filter((x) => x.bulk)
  useEffect(() => { if (bulk) setPicked(bulkable.map((x) => x.id)) }, [bulk]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = (it: ApItem) => nav('/hod/approvals/' + it.id)
  const pickedItems = list.filter((x) => picked.includes(x.id))
  const tabs = (
    <Tabs value={tab} onChange={(v) => { setTab(v); setBulk(false) }} tabs={[
      { value: 'wait', label: <span className="row gsm">Waiting on you{list.length + recItems.length > 0 && <span className="count-pill num">{list.length + recItems.length}</span>}</span> },
      { value: 'done', label: 'Done' },
    ]} />
  )
  const bulkSummary = pickedItems.length
    ? `${pickedItems.length} selected: ${pickedItems.map((x) => x.bulkLabel).join(' and ')}`
    : 'None selected'
  const bulkBtns = (
    <>
      <Btn v="secondary" onClick={() => { setBulk(false); setPicked([]) }}>Cancel</Btn>
      <Btn disabled={!pickedItems.length} onClick={() => setConfirm(true)}>Approve {pickedItems.length || ''}</Btn>
    </>
  )
  const overlap = list.find((x) => x.group === 'Leave' && !x.bulk)
  const bulkNote = <p className="small c2">Tick the routine requests to approve together.{overlap ? ` ${overlap.who.split(' ')[0]}’s leave overlaps with two others in Customer service, so open it on its own.` : ''}</p>
  const bulkDialog = confirm && (
    <DecideDialog d={{ title: `Approve ${pickedItems.length} leave request${pickedItems.length === 1 ? '' : 's'}?`, text: 'Each of them is told, and the days go on the team leave calendar.', label: pickedItems.length > 1 ? 'Minute for both' : 'Minute', value: 'Approved. Enjoy the break.', button: `Approve ${pickedItems.length}` }}
      onClose={() => setConfirm(false)}
      onDone={(t) => {
        const dec = { ...h.decided }
        pickedItems.forEach((x) => { dec[x.id] = { status: 'approved', text: t, at: 'Just now' } })
        h.put('decided', dec)
        setConfirm(false); setBulk(false); setPicked([])
        h.toast(`${pickedItems.length} leave request${pickedItems.length === 1 ? '' : 's'} approved. ${pickedItems.map((x) => x.who.split(' ')[0]).join(' and ')} ${pickedItems.length === 1 ? 'has' : 'have'} been told.`)
      }}>
      <ul className="stack g2xs small">{pickedItems.map((x) => <li key={x.id} className="num">{x.who} · {x.line}</li>)}</ul>
    </DecideDialog>
  )

  let body: ReactNode
  if (loading) body = <Skeleton lines={6} />
  else if (failed) body = <div className="card"><Empty icon={<WarningCircleIcon />} title="Approvals didn’t load" action={<Btn v="secondary" onClick={() => nav('/hod/approvals', { replace: true })}>Try again</Btn>}>Check your connection and try again. Nothing you approved earlier is lost.</Empty></div>
  else if (tab === 'done') body = <DoneList />
  else if (list.length === 0 && recItems.length === 0) body = <div className="card"><Empty icon={<TrayIcon />} title="Nothing waiting for you">Requests from your team show here, grouped by type. We’ll send you a message when something arrives.</Empty></div>
  else body = <div className="stack glg">{!bulk && <RecHodList />}{list.length > 0 && <ApList list={list} selected={sel?.id} bulk={bulk} picked={picked} onPick={(id, on) => setPicked(on ? [...picked, id] : picked.filter((x) => x !== id))} onBulk={() => setBulk(true)} onOpen={open} />}</div>

  const offline = !h.s.online && (
    <div className="banner" role="status"><WifiSlashIcon /><span>You’re offline. This is what was waiting at 08:40. You can approve and reject again when you’re back online.</span></div>
  )

  if (mobile) {
    return (
      <Page title="Approvals" tab={!bulk} bar={bulk ? <div className="stack gsm"><span className="small c2 num">{bulkSummary}</span><div className="row gsm ap-bar">{bulkBtns}</div></div> : undefined}>
        {offline}
        {tabs}
        {bulk && bulkNote}
        {body}
        {!bulk && tab === 'wait' && !loading && <ActingCard />}
        {bulkDialog}
      </Page>
    )
  }
  return (
    <Page title="Approvals" sub="Everything waiting for you, grouped by type, oldest first.">
      {offline}
      <div className="ap-grid">
        <div className="stack glg">
          {tabs}
          {body}
          {tab === 'wait' && !loading && !failed && <ActingCard />}
        </div>
        <div className="ap-side">
          {bulk ? (
            <div className="card pad-xl stack gmd">
              <span className="label num">{bulkSummary}</span>
              {bulkNote}
              <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{bulkBtns}</div>
            </div>
          ) : sel ? (
            <>
              {fromEmail && <Alert tone="info">Opened from your email. Add a minute if you like, then approve.</Alert>}
              <DetailPane it={sel} onDone={() => nav('/hod/approvals', { replace: true })} />
            </>
          ) : tab === 'wait' && list.length > 0 && !loading ? (
            <div className="card ap-empty"><p className="body c2">Select a request on the left to see it here.</p></div>
          ) : null}
        </div>
      </div>
      {bulkDialog}
    </Page>
  )
}

/* ---------------- Approve from an email (D1 · 72) ---------------- */
export function ApprovalEmail() {
  const { me } = useHod()
  if (me !== 'bala') return <Navigate to="/hod/approvals" replace />
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)', display: 'flex', justifyContent: 'center', padding: 'var(--inset-xl) var(--grid-margin)' }}>
      <div className="stack gxl" style={{ width: '100%', maxWidth: 560 }}>
        <Logo width={190} version="auto" />
        <div className="card stack glg">
          <div className="stack g2xs small c2">
            <span>From: WorkMerate HR &lt;no-reply@workmerate.com&gt;</span>
            <span>Subject: Waiting for you: Musa Danjuma’s leave on Fri 11/12</span>
          </div>
          <hr className="divider" />
          {/* Copy audit #30: formal greeting */}
          <p className="body">Dear Bala, Musa Danjuma asked for 1 day of casual leave on Friday 11/12/2026. He has 3 casual days left, and nobody else in Customer service is off that day.</p>
          <Btn block to="/hod/approvals/lv-musa?from=email">Approve in WorkMerate HR</Btn>
          <p className="small c2">The button opens the request in WorkMerate HR, where you confirm. You’ll be asked to sign in if you aren’t already. To reject it or add a minute, use the same page.</p>
        </div>
        <TextLink to="/hod/approvals">← Back to Approvals (prototype)</TextLink>
      </div>
    </div>
  )
}

/* ---------------- Hand over approvals (D1 · 47 – D1 · 50) ---------------- */
export function DelegatePage() {
  const h = useHod()
  const nav = useNavigate()
  const hrm = h.s.persona === 'funke'
  const base = hrm ? '/hr' : '/hod'
  const people = hrm ? ACTING_HR : ACTING[h.me]
  const [who, setWho] = useState(people[0].value)
  const [from, setFrom] = useState('15/12/2026')
  const [to, setTo] = useState('02/01/2027')
  const [scopes, setScopes] = useState(Object.fromEntries(ACTING_SCOPES.map((x) => [x.key, x.on])))
  const [tell, setTell] = useState(true)
  const [tried, setTried] = useState(false)
  const first = who.split(' ')[0]
  const a = parseDate(from), b = parseDate(to)
  const bad = !a || !b || b < a
  const none = !Object.values(scopes).some(Boolean)
  if (h.plan !== 'full') return <Navigate to={base + '/approvals'} replace />
  const submit = () => {
    setTried(true)
    if (bad || none) return
    const can = ACTING_SCOPES.filter((x) => scopes[x.key]).map((x) => x.label.replace(/^Approve (and sign )?/, ''))
    h.put('delegation', { who, from, to, can, not: ACTING_SCOPES.filter((x) => !scopes[x.key]).map((x) => x.label.replace(/^Approve /, '')) })
    nav(base + '/delegate/done', { replace: true })
  }
  return (
    <Page title="Delegate approvals" dTitle="Hand over approvals" back={base + '/approvals'} backLabel="Approvals" width="form"
      sub={`Choose someone to act for you while you’re away. What they approve shows “on behalf of ${h.person.first} ${h.person.last}”.`}
      bar={<><Btn v="secondary" onClick={() => nav(base + '/approvals')}>Cancel</Btn><Btn onClick={submit}>Start delegation</Btn></>}>
      <div className="form-grid">
        <Select className="full" label="Acting officer" required value={who} onChange={setWho} options={people} help="They must already have access to the areas below." />
        <DateField label="From" required value={from} onChange={setFrom} error={tried && !a ? 'Select a date.' : undefined} />
        <DateField label="To" required value={to} onChange={setTo} error={tried && (!b || bad) ? 'Select a date after the start.' : undefined}
          help={!bad ? <span className="num">{workingDays(a, b)} working days</span> : undefined} />
      </div>
      <fieldset className="plain stack gsm">
        <legend className="label">What they can do for you</legend>
        {ACTING_SCOPES.map((x) => <Check key={x.key} checked={scopes[x.key]} onChange={(v) => setScopes({ ...scopes, [x.key]: v })}>{x.label}</Check>)}
        {tried && none && <p className="small ce">Select at least one thing they can do.</p>}
      </fieldset>
      <Alert tone="info" icon={<InfoIcon />}>{first} only sees what comes to you as {hrm ? 'HR manager' : 'head of department'}. Your own requests stay with you.</Alert>
      <Toggle checked={tell} onChange={setTell} label={`Tell ${first} by email and text message`} />
    </Page>
  )
}

export function DelegateDone() {
  const h = useHod()
  const nav = useNavigate()
  const hrm = h.s.persona === 'funke'
  const base = hrm ? '/hr' : '/hod'
  const d = h.get<{ who: string; from: string; to: string; can: string[]; not: string[] }>('delegation')
  if (!d) return <Navigate to={base + '/approvals'} replace />
  const first = d.who.split(' ')[0]
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
  return (
    <Page title="Done" dTitle="Delegation set up" back={base + '/approvals'} backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Delegation set up"><span className="num">{d.who} acts for you from {d.from} to {d.to}. {first === 'Zainab' ? 'She’s' : `${first}’s`} been told.</span></ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Acting officer', `${d.who}, ${(hrm ? ACTING_HR : ACTING[h.me]).find((x) => x.value === d.who)?.sub.split(' · ')[0] ?? ''}`],
        ['Can act on', cap(d.can.join(', ').replace(/, ([^,]*)$/, ' and $1'))],
        ['Not included', cap([...d.not, 'your own requests'].join(', ').replace(/, ([^,]*)$/, ' and $1'))],
      ]} />
      <div className="stack gsm">
        <Btn block to={base + '/approvals'}>Back to approvals</Btn>
        <Btn block v="danger-outline" onClick={() => { h.put('delegation', undefined); h.toast('Delegation stopped. Requests come to you again.'); nav(base + '/approvals', { replace: true }) }}>Stop delegation</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Memo waiting on you (D1 · 22 – D1 · 33) ---------------- */
type MemoDlg = 'approve' | 'reject' | 'return' | 'forward' | 'minute' | 'more' | null

export function MemoPage() {
  const h = useHod()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [dlg, setDlg] = useState<MemoDlg>(null)
  const it = APPROVALS.find((x) => x.id === 'memo-087')!
  const d = h.decided['memo-087']
  const minutes = h.get<{ text: string; at: string; file?: string }[]>('memoMinutes') ?? []
  const approved = d?.status === 'approved'
  const [read, setRead] = useState(false)
  const [fwd, setFwd] = useState('Kemi Adebayo')
  const [file, setFile] = useState(false)
  if (d && !approved) return <Navigate to="/hod/approvals" replace />
  const leave = (status: 'rejected' | 'returned' | 'forwarded', text: string, toast: string) => {
    h.decide(it, status, text); h.toast(toast); nav('/hod/approvals', { replace: true })
  }
  const download = () => h.toast(`Downloading MCG-OPS-2026-087${approved ? '-signed' : ''}.pdf…`)
  const trail = [
    ...MEMO_087.trail.map((t) => ({ ...t, icon: <NotePencilIcon />, badge: 'Created' })),
    ...minutes.map((m) => ({ who: 'Bala Usman', role: 'Head of Operations', action: 'Minute', when: m.at, text: m.text, icon: <ChatTextIcon />, badge: 'Minute' })),
    ...(approved ? [{ who: 'Bala Usman', role: 'Head of Operations', action: 'Approved · signed', when: '04/12/2026, 09:40', text: d.text || 'Approved.', icon: <CheckCircleIcon />, badge: 'Approved · signed' }] : []),
  ]
  // Phone: after approving, a done screen (D1 · 25 phone)
  if (approved && mobile) {
    return (
      <Page title="Memo" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Approved and sent on">It now goes to Funke Adeyemi (HR), then Adebayo Okafor (MD). Zainab Ibrahim has been told.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Registry number', <span className="num">{MEMO_087.ref}</span>], ['Signed', <span className="num">04/12/2026, 09:40</span>], ['Next step', 'HR review · Funke Adeyemi']]} />
        <div className="stack gsm">
          <Btn block to="/hod/approvals">Back to approvals</Btn>
          <Btn block v="tertiary" onClick={download}>View the signed memo</Btn>
        </div>
      </Page>
    )
  }
  const memo = (
    <article className="card pad-xl stack glg memo-view">
      <div className="stack gsm">
        <div className="row gsm wrap-row">
          <span className="small c2 num">{MEMO_087.ref}</span>
          <Badge tone="" dot={false} icon={<LockIcon />}>Internal</Badge>
          {approved ? <Badge tone="success">Approved</Badge> : <Badge tone="warning" dot={false} icon={<HourglassMediumIcon />}>Waiting on you</Badge>}
        </div>
        <h1 className="h2">{MEMO_087.title}</h1>
      </div>
      <Details rows={MEMO_087.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      <div className="stack gmd">{MEMO_087.body.map((p, i) => <p key={i} className="body num">{p}</p>)}</div>
      <div className="stack gsm">
        <h2 className="label">Attachments (2)</h2>
        {MEMO_087.files.map((f, i) => (
          <div key={f.name} className="file-row">
            {i === 0 ? <FilesIcon /> : <FileTextIcon />}
            <span className="grow stack g2xs" style={{ minWidth: 0 }}><span className="label ellipsis">{f.name}</span><span className="small c2">{f.meta}</span></span>
            <button className="icon-btn" aria-label={`Download ${f.name}`} onClick={() => h.toast(`Downloading ${f.name}…`)}><DownloadSimpleIcon /></button>
          </div>
        ))}
      </div>
      <hr className="divider" />
      <div className="row gmd"><span className="ring neutral sm"><SignatureIcon /></span><span className="stack g2xs"><span className="label">Signed by {MEMO_087.signed.by}</span><span className="small c2 num">{MEMO_087.signed.when}</span></span></div>
    </article>
  )
  const trailView = (
    <section className="stack gmd" aria-label="Minute trail">
      <h2 className="h4">Minute trail</h2>
      <ol className="trail">
        {trail.map((t, i) => (
          <li key={i} className="trail-item">
            <span className="trail-dot">{t.icon}</span>
            <div className="stack gxs" style={{ minWidth: 0 }}>
              <div className="row gsm wrap-row"><span className="label">{t.who}</span><span className="small c2">{t.role}</span></div>
              <div><Badge tone={t.badge.startsWith('Approved') ? 'success' : ''}>{t.badge}</Badge></div>
              <span className="small c3 num">{t.when}</span>
              <p className="trail-note small">{t.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
  const offline = !h.s.online
  const deskBar = !approved && (
    <div className="memo-bar">
      <div className="stack g2xs grow"><span className="label">Your decision is needed</span><span className="small c2 num">{MEMO_087.ask}</span></div>
      <button className="icon-btn bordered" aria-label="More actions" aria-haspopup="menu" aria-expanded={dlg === 'more'} onClick={() => setDlg('more')}><DotsThreeIcon /></button>
      <Btn v="secondary" icon={<ChatTextIcon />} disabled={offline} onClick={() => setDlg('minute')}>Add minute</Btn>
      <Btn v="secondary" icon={<ArrowCounterClockwiseIcon />} disabled={offline} onClick={() => setDlg('return')}>Return</Btn>
      <Btn v="danger" disabled={offline} onClick={() => setDlg('reject')}>Reject</Btn>
      <Btn disabled={offline} onClick={() => setDlg('approve')}>Approve</Btn>
    </div>
  )
  const phoneBar = !approved && (
    <div className="row gsm ap-bar">
      <button className="icon-btn bordered" aria-label="More actions" aria-haspopup="menu" aria-expanded={dlg === 'more'} onClick={() => setDlg('more')}><DotsThreeIcon /></button>
      <Btn v="danger" disabled={offline} onClick={() => setDlg('reject')}>Reject</Btn>
      <Btn disabled={offline} onClick={() => setDlg('approve')}>Approve</Btn>
    </div>
  )
  return (
    <Page title="Memo" dTitle={MEMO_087.title} noHeading back="/hod/approvals" backLabel="Approvals" bare bar={mobile ? phoneBar : undefined}>
      {approved && (
        <Alert tone="success" title={`Approved and sent on · ${MEMO_087.ref}`} action={<button className="link" onClick={download}>Download signed PDF</button>}>
          You signed on 04/12/2026 at 09:40. It now goes to Funke Adeyemi (HR), then the MD. Zainab Ibrahim has been told.
        </Alert>
      )}
      {!h.s.online && <Alert tone="info" icon={<WifiSlashIcon />}>You’re offline. You can act on this memo again when you’re back online.</Alert>}
      <div className="memo-grid">{memo}{trailView}</div>
      {!mobile && deskBar}

      {dlg === 'more' && (
        <Sheet title="More actions" onClose={() => setDlg(null)}>
          <div className="stack" role="menu">
            <button className="menu-item" role="menuitem" disabled={offline} onClick={() => setDlg('minute')}><ChatTextIcon />Add a minute</button>
            <button className="menu-item" role="menuitem" disabled={offline} onClick={() => setDlg('return')}><ArrowCounterClockwiseIcon />Return for correction</button>
            <button className="menu-item" role="menuitem" disabled={offline} onClick={() => setDlg('forward')}><PaperPlaneTiltIcon />Forward to someone</button>
            <button className="menu-item" role="menuitem" onClick={() => { setDlg(null); download() }}><DownloadSimpleIcon />Download as PDF</button>
          </div>
        </Sheet>
      )}
      {dlg === 'approve' && (
        <DecideDialog extraValid={read}
          d={{ title: 'Approve and sign', text: `You’re approving “${MEMO_087.title}”: ₦195,000.00 for one temporary officer. It goes to Funke Adeyemi (HR) next, then the MD.`, label: 'Add a minute', value: '', placeholder: 'e.g. Supported. The desk needs the cover over Christmas.', button: 'Approve and sign' }}
          onClose={() => { setDlg(null); setRead(false) }}
          onDone={(t) => { h.decide(it, 'approved', t || 'Approved.'); setDlg(null); h.toast(it.approvedToast) }}>
          <p className="small c2 row gsm"><SignatureIcon />Your signature on file · {h.person.first} {h.person.last}</p>
          {/* Consent wording made explicit and the button stays off until ticked (RESERVATIONS: consent checkboxes) */}
          <Check checked={read} onChange={setRead}>I have read the memo and both attachments, and I approve it with my signature.</Check>
        </DecideDialog>
      )}
      {dlg === 'reject' && (
        <DecideDialog danger d={{ title: 'Reject this memo?', text: 'It goes back to Zainab Ibrahim with your reason and doesn’t reach HR or the MD.', label: 'Reason (Zainab will see this)', required: true, value: 'Let’s cover December from the Lagos desk first. Ask Kemi which officer can move for three weeks.', button: 'Reject memo' }}
          onClose={() => setDlg(null)} onDone={(t) => leave('rejected', t, it.rejectedToast)} />
      )}
      {dlg === 'return' && (
        <DecideDialog d={{ title: 'Return for correction', text: 'The memo goes back to Zainab Ibrahim to fix. It comes back to you when she sends it again.', label: 'What needs fixing?', required: true, value: 'Please add last December’s call numbers by week, not just the month.', button: 'Return to sender' }}
          onClose={() => setDlg(null)} onDone={(t) => leave('returned', t, 'Returned to Zainab Ibrahim to fix.')} />
      )}
      {dlg === 'forward' && (
        <DecideDialog d={{ title: 'Forward to someone', text: 'They can read the memo and add a minute. It stays with you to approve.', label: 'Minute', value: '', placeholder: 'Tell them what you need', button: 'Forward' }}
          onClose={() => setDlg(null)} onDone={(t) => leave('forwarded', t, `Forwarded to ${fwd}.`)}>
          <Select label="Forward to" required value={fwd} onChange={setFwd} options={FORWARD_TO} />
        </DecideDialog>
      )}
      {dlg === 'minute' && (
        <DecideDialog d={{ title: 'Add a minute', text: 'Everyone on this memo will see your minute. It can’t be edited after you post it.', label: 'Minute', required: true, value: 'Please confirm the overtime figures for Operations before I approve.', button: 'Post minute' }}
          onClose={() => { setDlg(null); setFile(false) }}
          onDone={(t) => { h.put('memoMinutes', [...minutes, { text: t, at: '04/12/2026, 09:32', file: file ? 'Overtime – Operations.xlsx' : undefined }]); setDlg(null); setFile(false); h.toast('Minute added. Everyone on the memo can see it.') }}>
          {file ? <div className="file-row"><PaperclipIcon /><span className="grow ellipsis body">Overtime – Operations.xlsx</span><button className="link" onClick={() => setFile(false)}>Remove</button></div>
            : <Btn v="tertiary" icon={<PaperclipIcon />} onClick={() => setFile(true)}>Attach a file</Btn>}
        </DecideDialog>
      )}
    </Page>
  )
}


/** D2 · 12 Maternity leave approved (Ngozi). */
export function MaternityApproved() {
  const h = useHod()
  const d = h.decided['ml-aisha']
  if (!d) return <Navigate to="/hod/approvals/ml-aisha" replace />
  return (
    <Page title="Approved" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Aisha’s maternity leave is approved">Funke Adeyemi (HR) records it and tells payroll. Aisha has been told.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Leave', <span className="num">Maternity · 04/01/2027 – 23/04/2027 · 16 weeks</span>],
        ['You approved', <span className="num">03/12/2026, 11:10</span>],
        d.text ? ['Your minute', d.text] : null,
        ['Next', 'Funke Adeyemi (HR) records it'],
      ]} />
      <Btn block to="/hod/approvals">Back to Approvals</Btn>
    </Page>
  )
}
