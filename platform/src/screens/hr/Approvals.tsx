// HR manager · Approvals (Figma "Role · HR manager" pages 2 and 3). Computer: the list on the left, the chosen
// request on the right (H8 · 03). Phone: a list, then a page per request. Every decision opens a sheet or dialog
// first, then a result screen. HR's step comes after the head of department; loans, transfers, the requisition
// and the memo then go to the MD.
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  TrayIcon, WarningCircleIcon, WifiSlashIcon, UserSwitchIcon, CaretRightIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon,
  HourglassMediumIcon, FileTextIcon, DownloadSimpleIcon, SignatureIcon, ChatTextIcon, DotsThreeIcon, PaperPlaneTiltIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Logo } from '../../components/Logo'
import { Alert, Avatar, Badge, Btn, Check, DateField, Details, Empty, Field, Sheet, Skeleton, Tabs, TextLink, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { HR_APPROVALS, HR_DONE_BASE, HR_GROUPS, HR_MEMO_087, type HrBlock, type HrItem } from '../../data/hr'
import { Checks, DecideDialog, PersonHead } from '../hod/parts'
import { ResultHead } from '../common'
import { useHr } from './state'
import { otherLoanCheck } from '../../data/loans'
import { useApp, type AppState } from '../../store/app'
import { askedFor, liveOfferRows } from '../../data/rec'
import { offerOf } from '../rec/state'
import type { OfferTerms } from '../rec/story'
import { ForwardDialog, MemoDoc, MemoSide, MinuteDialog, useMemo087 } from '../memos/Memo087'
import { review } from '../../docs'

const groupsOf = (list: HrItem[]) => HR_GROUPS.map((g) => [g, list.filter((x) => x.group === g)] as const).filter(([, l]) => l.length)
const pathOf = (it: HrItem) => it.opens ?? `/hr/approvals/${it.id}`

export function HrBlockView({ b }: { b: HrBlock }) {
  switch (b.t) {
    case 'head':
      return (
        <div className="card stack gxs">
          <span className="body c2">{b.label}</span>
          <span className="h2 num">{b.value}</span>
          <span className="body c2 num">{b.sub}</span>
        </div>
      )
    case 'section':
      return (
        <section className="stack gsm">
          <h2 className="label">{b.title}</h2>
          <Details variant="stacked-boxed" rows={b.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
        </section>
      )
    case 'checks':
      return <section className="stack gsm"><h2 className="label">{b.title}</h2><Checks items={b.items} /></section>
    case 'alert':
      return <Alert tone="info">{b.text}</Alert>
  }
}

/* ---------------- Acting officer card (H8 · 04 bottom) ---------------- */
function ActingCard() {
  const h = useHr()
  const nav = useNavigate()
  if (h.s.plan !== 'full') return null // H8 · 15: no acting officer on the Growth plan
  return (
    <div className="stack gsm">
      <Alert tone="info" title="Delegate approvals during leave">Hand your approvals to an acting officer so nothing waits for you.</Alert>
      <Btn block v="secondary" icon={<UserSwitchIcon />} onClick={() => nav('/hr/delegate')}>Choose an acting officer</Btn>
    </div>
  )
}

/* ---------------- The list (H8 · 04, H8 · 09) ---------------- */
function ApList({ list, selected, bulk, picked, onPick, onBulk }: {
  list: HrItem[]; selected?: string; bulk: boolean; picked: string[]; onPick: (id: string, on: boolean) => void; onBulk: () => void
}) {
  const mobile = useIsMobile()
  const nav = useNavigate()
  const { s } = useHr()
  return (
    <div className="stack glg">
      {groupsOf(list).map(([g, items]) => {
        const canBulk = g === 'Leave' && items.filter((x) => x.bulk).length > 1
        return (
          <section key={g} className="stack gsm">
            <div className="row gsm">
              <h2 className="label grow num">{g} · {items.length}</h2>
              {canBulk && !bulk && s.online && <button className="link" onClick={onBulk}>Record several</button>}
              {canBulk && bulk && <button className="link" onClick={() => onBulk()}>Cancel</button>}
            </div>
            {bulk && g === 'Leave' && <p className="small c2">Select the leave your heads of department have already approved to record it together. Payroll is notified about Aisha’s maternity leave.</p>}
            <div className="list card flush ap-list">
              {items.map((it) => {
                if (bulk && g === 'Leave') {
                  return (
                    <label key={it.id} className="lrow ap-row">
                      <input type="checkbox" className="box" checked={picked.includes(it.id)} onChange={(e) => onPick(it.id, e.target.checked)} aria-label={`Record ${it.who}’s leave`} />
                      <Avatar initials={it.initials} size="sm" />
                      <span className="t"><span className="n">{it.who}</span><span className="s num">{it.line}</span></span>
                      <span className="end small c2 num">{it.date}</span>
                    </label>
                  )
                }
                return (
                  <button key={it.id} type="button" className={cx('lrow ap-row', selected === it.id && 'sel')} aria-current={selected === it.id ? 'true' : undefined} onClick={() => nav(pathOf(it))}>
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

/* ---------------- Done (H8 · 17) ---------------- */
export function useDoneRows() {
  const h = useHr()
  const mine = Object.keys(h.decided).filter((id) => !h.waiting.some((x) => x.id === id)).map((id) => h.find(id)).filter((x): x is HrItem => !!x).map((x) => {
    const d = h.decided[x.id]
    const m = h.mdOf(x.id)
    const line = m === 'approved' || m === 'rejected' ? x.done.md?.[m] ?? x.done.approved : d.status === 'approved' ? x.done.approved : x.done.rejected ?? x.done.approved
    const status = m === 'rejected' || d.status === 'rejected' ? 'Not approved' : d.status === 'returned' ? 'Returned' : m === 'waiting' ? 'With the MD' : x.group === 'Leave' ? 'Recorded' : x.group === 'Training' ? 'Booked' : x.reply ? 'Closed' : 'Approved'
    const tone = status === 'Not approved' ? 'error' : status === 'Returned' ? 'warning' : status === 'With the MD' ? '' : 'success'
    return { id: x.id, group: x.group as string, who: x.who, initials: x.initials, line, date: d.at.slice(0, 5), status, tone }
  })
  return [...HR_DONE_BASE.map((x) => ({ ...x, id: '' })), ...mine]
}

function DoneList() {
  const nav = useNavigate()
  const all = useDoneRows()
  const order = ['For your information', ...HR_GROUPS]
  const groups = order.map((g) => [g, all.filter((x) => x.group === g)] as const).filter(([, l]) => l.length)
  return (
    <div className="stack glg">
      {groups.map(([g, l]) => (
        <section key={g} className="stack gsm">
          <h2 className="label num">{g} · {l.length}</h2>
          <div className="list card flush">
            {l.map((x, i) => {
              const inner = (
                <>
                  <Avatar initials={x.initials} size="sm" />
                  <span className="t"><span className="n">{x.who}</span><span className="s num">{x.line}</span></span>
                  <span className="end row gsm"><Badge tone={x.tone}>{x.status}</Badge><span className="small c2 num only-desktop">{x.date}</span></span>
                </>
              )
              return x.id
                ? <button key={i} type="button" className="lrow ap-row" onClick={() => nav(HR_APPROVALS.find((a) => a.id === x.id)?.opens ?? `/hr/approvals/${x.id}/done`)}>{inner}</button>
                : <div key={i} className="lrow ap-row">{inner}</div>
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

/* ---------------- Detail ---------------- */
function TrainingFields({ start, setStart, email, setEmail }: { start: string; setStart: (v: string) => void; email: string; setEmail: (v: string) => void }) {
  return (
    <>
      <section className="stack gsm">
        <h2 className="label">Book her place</h2>
        <div className="form-grid">
          <DateField label="Start date" required value={start} onChange={setStart} title="Start date" />
          <Field label="Joining link goes to" required value={email} onChange={setEmail} type="email" />
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="label">Already set</h2>
        <Checks items={[
          { ok: true, title: 'In the 2027 training plan', sub: 'CRM admin · ₦180,000.00 for 6 places' },
          { ok: true, title: 'Counts as Industrial Training Fund (ITF) evidence', sub: 'McTechy saves attendance and the certificate automatically' },
        ]} />
      </section>
    </>
  )
}

function useDecide(it: HrItem | undefined) {
  const h = useHr()
  const nav = useNavigate()
  const [dlg, setDlg] = useState<'approve' | 'reject' | 'reply' | null>(null)
  const [start, setStart] = useState('01/02/2027')
  const [email, setEmail] = useState('halima.bello@mcgeorgeconsulting.com')
  useEffect(() => { setDlg(null) }, [it?.id])
  if (!it) return { dialog: null, buttons: null, extra: null }
  const finish = (status: 'approved' | 'rejected' | 'returned', text?: string, data?: Record<string, unknown>) => {
    h.decide(it, status, text, data)
    h.toast(status === 'approved' ? it.approvedToast : it.rejectedToast ?? '')
    nav(`/hr/approvals/${it.id}/done`, { replace: true })
  }
  const offline = !h.s.online
  const training = it.id === 'trn-halima'
  const buttons = it.reply ? (
    <>
      <Btn v="secondary" disabled={offline} onClick={() => setDlg('approve')}>{it.approveLabel}</Btn>
      <Btn disabled={offline} onClick={() => setDlg('reply')}>Reply</Btn>
    </>
  ) : (
    <>
      {it.reject && <Btn v="secondary" disabled={offline} onClick={() => setDlg('reject')}>{it.rejectLabel}</Btn>}
      {!it.noApprove && <Btn disabled={offline || (training && (!start || !email.includes('@')))} onClick={() => (training ? finish('approved', undefined, { start, email }) : setDlg('approve'))}>{it.approveLabel}</Btn>}
    </>
  )
  const dialog = dlg === 'reply' && it.reply ? <DecideDialog d={it.reply} onClose={() => setDlg(null)} onDone={(t) => { h.reply(it.id, t); setDlg(null); h.toast(`Reply sent. ${it.who} has been notified.`) }} />
    : dlg === 'approve' ? <DecideDialog d={it.approve} onClose={() => setDlg(null)} onDone={(t) => finish('approved', t)} />
    : dlg === 'reject' && it.reject ? <DecideDialog d={it.reject} danger={it.rejectWord === 'rejected'} onClose={() => setDlg(null)} onDone={(t) => finish(it.rejectWord ?? 'rejected', t)} />
    : null
  const extra = training ? <TrainingFields start={start} setStart={setStart} email={email} setEmail={setEmail} /> : null
  return { dialog, buttons, extra }
}

/** Khadija's offer memo shows the terms the recruiter sent, such as the step. */
/** The checks on Halima's sample loans mention her other loan, which may have moved on. */
const liveChecks = (s: AppState, b: HrBlock): HrBlock => (b.t === 'checks' ? { ...b, items: b.items.map((x) => otherLoanCheck(s, x, 'hr')) } : b)
function withOffer(b: HrBlock, t?: OfferTerms): HrBlock {
  if (!t) return b
  if (b.t === 'section') return { ...b, rows: liveOfferRows(b.rows, t) }
  if (b.t === 'checks') return { ...b, items: b.items.map((x) => (x.sub === 'Matches what she requested' ? { ...x, sub: askedFor(t.grade) } : x)) }
  return b
}
function DetailBody({ it }: { it: HrItem }) {
  const { s } = useApp()
  const terms = it.id === 'offer-khadija' ? offerOf(s.flags, 'khadija')?.terms : undefined
  return (
    <>
      <PersonHead initials={it.initials} name={it.who} role={it.role} status={it.status} />
      {it.blocks.map((b, i) => <HrBlockView key={i} b={liveChecks(s, withOffer(b, terms))} />)}
    </>
  )
}

function DetailPane({ it }: { it: HrItem }) {
  const { dialog, buttons, extra } = useDecide(it)
  return (
    <div className="card pad-xl stack glg ap-detail">
      <DetailBody it={it} />
      {extra}
      <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{buttons}</div>
      {dialog}
    </div>
  )
}

/** A request on its own page: always on the phone; on the computer when opened from Home. */
export function HrApprovalPage() {
  const { id = '' } = useParams()
  const h = useHr()
  const mobile = useIsMobile()
  const loc = useLocation()
  const [q] = useSearchParams()
  const fromHome = (loc.state as { from?: string } | null)?.from === 'home'
  const it = h.find(id)
  const { dialog, buttons, extra } = useDecide(it)
  if (!it) return <Navigate to="/hr/approvals" replace />
  if (it.opens) return <Navigate to={it.opens} replace />
  if (!h.waiting.some((x) => x.id === it.id) && it.id !== 'memo-087') return <Navigate to={`/hr/approvals/${it.id}/done`} replace />
  if (it.id === 'memo-087') return h.waiting.some((x) => x.id === it.id) ? <HrMemoPage fromHome={fromHome} /> : <Navigate to="/hr/memos/087" replace />
  if (!mobile && !fromHome) return <HrApprovalsPage selected={it.id} fromEmail={q.get('from') === 'email'} />
  const back = fromHome ? '/hr' : '/hr/approvals'
  return (
    <Page title={it.topTitle} back={back} backLabel={fromHome ? 'Dashboard' : 'Approvals'} width="form" noHeading={mobile}
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      {!h.s.online && <Alert tone="info" icon={<WifiSlashIcon />}>You are offline. You can approve and reject again when you are back online.</Alert>}
      {q.get('from') === 'email' && <Alert tone="info">Opened from your email. Add a minute if you like, then approve.</Alert>}
      <DetailBody it={it} />
      {extra}
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{buttons}</div>}
      {dialog}
    </Page>
  )
}

/* ---------------- Result (H4 · 12, H15 · 03, H2 · 22 …) ---------------- */
export function HrApprovalDone() {
  const { id = '' } = useParams()
  const h = useHr()
  const it = h.find(id)
  const d = it && h.decided[it.id]
  if (!it || !d) return <Navigate to="/hr/approvals" replace />
  const r = d.status === 'approved' ? it.approved : it.rejected ?? it.approved
  const m = h.mdOf(it.id)
  let rows = r.rows
  if (it.id === 'trn-halima' && d.data?.start) rows = rows.map(([k, v]) => (k === 'Starts' ? [k, v.replace('01/02/2027', String(d.data!.start))] : [k, v]))
  if (it.rejected && d.status !== 'approved' && d.text) rows = rows.map(([k, v]) => (/reason|correct/i.test(k) ? [k, d.text!] : [k, v]))
  if (it.rejected && d.status !== 'approved' && !rows.some(([k]) => /reason|correct/i.test(k)) && d.text) rows = [['Corrections required', d.text], ...rows]
  // The memo can come round again, so its result shows when it was signed this time.
  if (it.id === 'memo-087') rows = rows.map(([k, v]) => (k === 'Signed' ? [k, d.at] : [k, v]))
  const tone = d.status === 'approved' ? 'success' : d.status === 'rejected' ? 'error' : 'warning'
  const icon = d.status === 'approved' ? <CheckCircleIcon weight="fill" /> : d.status === 'rejected' ? <XCircleIcon weight="fill" /> : <ArrowUUpLeftIcon />
  return (
    <Page title={d.status === 'approved' && it.group === 'Leave' && it.topTitle === 'Leave to record' ? 'Leave recorded' : it.topTitle} back="/hr/approvals" backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone={tone} icon={icon} title={r.title}><span className="num">{r.text}</span></ResultHead>
      {m === 'approved' && <Alert tone="success" title="The MD approved it">Adebayo Okafor gave the second approval.</Alert>}
      {m === 'rejected' && <Alert tone="error" title="The MD did not approve it">Adebayo Okafor declined the second approval. {it.who.split(' ')[0]} has been notified.</Alert>}
      {rows.length > 0 && <Details variant="stacked-boxed" rows={rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />}
      <div className="stack gsm">
        {it.id === 'tf-fatima' && m === 'approved' && <Btn block to="/hr/letters/transfer-fatima">Issue the transfer letter</Btn>}
        {m === 'approved' && h.s.requests.some((x) => x.id === it.id && x.type === 'acting') && <Btn block v="secondary" onClick={() => review('acting-letter', it.id)}>View the letter</Btn>}
        <Btn block v={it.id === 'tf-fatima' && m === 'approved' ? 'secondary' : 'primary'} to="/hr/approvals">Back to approvals</Btn>
        {r.more && (r.more.to ? <Btn block v="secondary" to={r.more.to}>{r.more.label}</Btn> : <Btn block v="tertiary" onClick={() => (r.more!.doc ? review(r.more!.doc) : h.toast(r.more!.toast ?? ''))}>{r.more.label}</Btn>)}
      </div>
    </Page>
  )
}

/* ---------------- Approvals page (H8 · 03/04, H8 · 09 – 15, H8 · 17) ---------------- */
export function HrApprovalsPage({ selected, fromEmail }: { selected?: string; fromEmail?: boolean }) {
  const h = useHr()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const [q] = useSearchParams()
  const [tab, setTab] = useState<'wait' | 'done'>(q.get('tab') === 'done' ? 'done' : 'wait')
  const [bulk, setBulk] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [confirm, setConfirm] = useState(false)
  const failed = q.get('failed') === '1'
  const list = h.waiting
  const sel = list.find((x) => x.id === selected)
  const bulkable = list.filter((x) => x.bulk)
  useEffect(() => { if (bulk) setPicked(bulkable.map((x) => x.id)) }, [bulk]) // eslint-disable-line react-hooks/exhaustive-deps
  const pickedItems = list.filter((x) => picked.includes(x.id))
  const tabs = (
    <Tabs value={tab} onChange={(v) => { setTab(v); setBulk(false) }} tabs={[
      { value: 'wait', label: <span className="row gsm">Awaiting your action{list.length > 0 && <span className="count-pill num">{list.length}</span>}</span> },
      { value: 'done', label: 'Done' },
    ]} />
  )
  const n = pickedItems.length
  const bulkBtns = (
    <>
      <Btn v="secondary" onClick={() => { setBulk(false); setPicked([]) }}>Cancel</Btn>
      <Btn disabled={!n} onClick={() => setConfirm(true)}>Record {n || ''}</Btn>
    </>
  )
  const bulkDialog = confirm && (
    <DecideDialog d={{ title: `Record ${n} leave request${n === 1 ? '' : 's'}`, text: `${pickedItems.map((x) => x.bulk).join(' and ')}. ${n > 1 ? 'They, their heads of department and payroll are notified.' : 'They, their head of department and payroll are notified.'}`, label: n > 1 ? 'Minute for both' : 'Minute', value: 'Recorded together.', button: `Record ${n}` }}
      onClose={() => setConfirm(false)}
      onDone={(t) => {
        pickedItems.forEach((x) => h.decide(x, 'approved', t))
        setConfirm(false); setBulk(false); setPicked([])
        h.toast(`${n} leave request${n === 1 ? '' : 's'} recorded. Payroll has been notified.`)
      }} />
  )

  let body: ReactNode
  if (loading) body = <Skeleton lines={6} />
  else if (failed) body = <div className="card"><Empty icon={<WarningCircleIcon />} title="Approvals could not be loaded" action={<Btn v="secondary" onClick={() => nav('/hr/approvals', { replace: true })}>Try again</Btn>}>Check your connection and try again. Your earlier approvals are saved.</Empty></div>
  else if (tab === 'done') body = <DoneList />
  else if (list.length === 0) body = <div className="card"><Empty icon={<TrayIcon />} title="No items awaiting your action">Requests that heads of department have approved show here, grouped by type. We will send you a message when something arrives.</Empty></div>
  else body = <ApList list={list} selected={sel?.id} bulk={bulk} picked={picked} onPick={(id, on) => setPicked(on ? [...picked, id] : picked.filter((x) => x !== id))} onBulk={() => { setBulk(!bulk); if (bulk) setPicked([]) }} />

  const offline = !h.s.online && (
    <div className="banner" role="status"><WifiSlashIcon /><span>You are offline. This is what was waiting at 08:40. You can approve and reject again when you are back online.</span></div>
  )

  if (mobile) {
    return (
      <Page title="Approvals" tab={!bulk} bar={bulk ? <div className="row gsm ap-bar">{bulkBtns}</div> : undefined}>
        {offline}
        {tabs}
        {body}
        {!bulk && !loading && !failed && <ActingCard />}
        {bulkDialog}
      </Page>
    )
  }
  return (
    <Page title="Approvals" sub={tab === 'done' ? 'Items completed in the last 30 days, and items recorded for your information.' : 'All items awaiting your action, grouped by type, oldest first. Open one to see it here.'}>
      {offline}
      <div className="ap-grid">
        <div className="stack glg">
          {tabs}
          {body}
          {!loading && !failed && <ActingCard />}
        </div>
        <div className="ap-side">
          {bulk ? (
            <div className="card pad-xl stack gmd">
              <span className="label num">{n ? `${n} selected: ${pickedItems.map((x) => x.bulk).join(' and ')}` : 'None selected'}</span>
              <p className="small c2">They, their heads of department and payroll are notified.</p>
              <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{bulkBtns}</div>
            </div>
          ) : sel ? (
            <>
              {fromEmail && <Alert tone="info">Opened from your email. Add a minute if you like, then approve.</Alert>}
              <DetailPane it={sel} />
            </>
          ) : !loading ? (
            <div className="card ap-empty"><p className="body c2">{tab === 'done' ? 'Select any completed item to see what you decided and what happened next.' : 'Select a request on the left to see it here.'}</p></div>
          ) : null}
        </div>
      </div>
      {bulkDialog}
    </Page>
  )
}

/* ---------------- Approve from an email (H8 · 16) ---------------- */
export function HrApprovalEmail() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-canvas)', display: 'flex', justifyContent: 'center', padding: 'var(--inset-xl) var(--grid-margin)' }}>
      <div className="stack gxl" style={{ width: '100%', maxWidth: 560 }}>
        <Logo width={190} version="auto" />
        <div className="card stack glg">
          <div className="stack g2xs small c2">
            <span>From: WorkMerate HR &lt;no-reply@workmerate.com&gt;</span>
            <span>Subject: Awaiting your action: Halima Bello’s staff loan (₦600,000.00)</span>
          </div>
          <hr className="divider" />
          <p className="body">Dear Funke,</p>
          <p className="body num">Halima Bello requested a ₦600,000.00 staff loan for rent, over 12 months (₦50,000 a month from January 2027). Bala Usman approved it on 04/12/2026. It passes the 30% and one-third checks.</p>
          <p className="body">Open it to approve or reject. You will be asked to sign in first if you are not already.</p>
          <Btn block to="/hr/approvals/ln-halima?from=email">Open the request</Btn>
          <p className="small c2">The button opens the request in WorkMerate HR, where you confirm. You will be asked to sign in if you are not already. To reject it or add a minute, use the same page.</p>
        </div>
        <TextLink to="/hr/approvals">← Back to Approvals (prototype)</TextLink>
      </div>
    </div>
  )
}

/* ---------------- Memo through HR (H16 · 01 – 05) ---------------- */
function HrMemoPage({ fromHome }: { fromHome: boolean }) {
  const h = useHr()
  const m = useMemo087()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [dlg, setDlg] = useState<'approve' | 'return' | 'forward' | 'minute' | 'more' | null>(null)
  const [read, setRead] = useState(false)
  const it = HR_APPROVALS.find((x) => x.id === 'memo-087')!
  const offline = !h.s.online
  const finish = (status: 'approved' | 'returned', text: string) => {
    m.act('funke', status, { text: text || undefined })
    h.decide({ ...it, at: m.timeFor('funke', status) }, status, text)
    h.toast(status === 'approved' ? it.approvedToast : it.rejectedToast!)
    nav('/hr/approvals/memo-087/done', { replace: true })
  }
  const btns = (
    <>
      {mobile
        ? <button className="icon-btn bordered" aria-label="More actions" aria-haspopup="menu" aria-expanded={dlg === 'more'} onClick={() => setDlg('more')}><DotsThreeIcon /></button>
        : <>
            <Btn v="secondary" icon={<PaperPlaneTiltIcon />} disabled={offline} onClick={() => setDlg('forward')}>Forward</Btn>
            <Btn v="secondary" icon={<ChatTextIcon />} disabled={offline} onClick={() => setDlg('minute')}>Add minute</Btn>
          </>}
      <Btn v="secondary" disabled={offline} onClick={() => setDlg('return')}>Return</Btn>
      <Btn disabled={offline} onClick={() => setDlg('approve')}>Approve</Btn>
    </>
  )
  return (
    <Page title="Internal Memo" dTitle={HR_MEMO_087.title} noHeading back={fromHome ? '/hr' : '/hr/approvals'} backLabel={fromHome ? 'Dashboard' : 'Approvals'} bare
      bar={mobile ? <div className="row gsm ap-bar">{btns}</div> : undefined}>
      {offline && <Alert tone="info" icon={<WifiSlashIcon />}>You are offline. You can act on this memo again when you are back online.</Alert>}
      <div className="memo-grid">
        <MemoDoc log={m.log} badge={<Badge tone="warning" dot={false} icon={<HourglassMediumIcon />}>Awaiting your action</Badge>} />
        <MemoSide log={m.log} />
      </div>
      {!mobile && (
        <div className="memo-bar">
          <div className="stack g2xs grow"><span className="label">Your decision is needed</span><span className="small c2">Approve and sign, or return it to Zainab to correct. It goes to the MD after you.</span></div>
          {btns}
        </div>
      )}
      {dlg === 'more' && (
        <Sheet title="More actions" onClose={() => setDlg(null)}>
          <div className="stack" role="menu">
            <button className="menu-item" role="menuitem" disabled={offline} onClick={() => setDlg('minute')}><ChatTextIcon />Add a minute</button>
            <button className="menu-item" role="menuitem" disabled={offline} onClick={() => setDlg('forward')}><PaperPlaneTiltIcon />Forward to someone</button>
          </div>
        </Sheet>
      )}
      {dlg === 'approve' && (
        <DecideDialog extraValid={read} d={it.approve} onClose={() => { setDlg(null); setRead(false) }} onDone={(t) => finish('approved', t)}>
          <p className="small c2 row gsm"><SignatureIcon />Your signature on file · {h.person.first} {h.person.last}</p>
          <Check checked={read} onChange={setRead}>I have read the memo and both attachments, and I approve it with my signature.</Check>
        </DecideDialog>
      )}
      {dlg === 'return' && it.reject && <DecideDialog d={it.reject} onClose={() => setDlg(null)} onDone={(t) => finish('returned', t)} />}
      {dlg === 'forward' && <ForwardDialog who="funke" onClose={() => setDlg(null)} />}
      {dlg === 'minute' && <MinuteDialog who="funke" onClose={() => setDlg(null)} />}
    </Page>
  )
}
