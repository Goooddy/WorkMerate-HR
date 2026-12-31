// Requests list (E1 · 10), the New request sheet, and one detail page that opens the right flow for each request type.
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ClipboardTextIcon, CalendarBlankIcon, HandCoinsIcon, CertificateIcon, CurrencyNgnIcon, GraduationCapIcon, UserCircleIcon, HandPalmIcon, PencilSimpleIcon,
  PercentIcon, PiggyBankIcon, PlusIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, HourglassMediumIcon, BankIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Row, Sheet, Skeleton, Tabs, TextLink, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { usePresence, usePresenceKnown } from '../../store/sync'
import { concernReplied, holderOf } from '../../data/live'
import { outcomeFor, STATUS_LABEL, STATUS_TONE, DECIDE_AFTER, onPlan, type Req } from '../../data/requests'
import { ResultHead, Timeline, useManager } from '../common'
import { LeaveStatus } from '../leave/Leave'
import { LetterStatus } from '../letters/Letters'
import { LoanStatus, PartnerStatus } from '../loans/Loans'
import { CoopRequestStatus } from '../coop/CoopMore'
import { WithdrawalStatus } from '../coop/Cooperative'
import { RentStatus } from '../pay/Payslips'
import { ReliefStatus } from '../pay/Reliefs'
import { TrainingStatus, ExpenseStatus, ConcernStatus } from './NewRequests'

const TYPE_ICON: Record<string, typeof ClipboardTextIcon> = {
  leave: CalendarBlankIcon, loan: HandCoinsIcon, advance: HandCoinsIcon, partner: HandCoinsIcon, letter: CertificateIcon, expense: CurrencyNgnIcon,
  training: GraduationCapIcon, details: UserCircleIcon, bank: BankIcon, concern: HandPalmIcon, cooperative: PiggyBankIcon, withdrawal: PiggyBankIcon, rent: PercentIcon, relief: PercentIcon,
}

export function NewRequestSheet({ onClose }: { onClose: () => void }) {
  const { full } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  useEffect(() => {
    if (mobile) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const h = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.new-req, .new-req-btn')) onClose() }
    document.addEventListener('keydown', k); document.addEventListener('mousedown', h)
    return () => { document.removeEventListener('keydown', k); document.removeEventListener('mousedown', h) }
  }, [mobile, onClose])
  const items = [
    { label: 'Leave', sub: 'Annual, sick, casual and more', icon: <CalendarBlankIcon />, to: '/leave/new' },
    full && { label: 'Loan or salary advance', sub: 'Staff loan, salary advance or a partner lender', icon: <HandCoinsIcon />, to: '/loans' },
    full && { label: 'Cooperative', sub: 'Save, borrow or withdraw', icon: <PiggyBankIcon />, to: '/cooperative' },
    { label: 'Letter', sub: 'Employment letter, reference and more', icon: <CertificateIcon />, to: '/requests/new/letter' },
    { label: 'Expense claim', sub: 'Claim back expenses you paid for work', icon: <CurrencyNgnIcon />, to: '/requests/new/expense' },
    { label: 'Training', sub: 'A course or certificate', icon: <GraduationCapIcon />, to: '/requests/new/training' },
    { label: 'Change my details', sub: 'Phone, address and next of kin', icon: <PencilSimpleIcon />, to: '/me/details' },
    { label: 'Raise a concern', sub: 'A grievance, or report wrongdoing', icon: <HandPalmIcon />, to: '/requests/new/concern' },
  ].filter(Boolean) as { label: string; sub: string; icon: React.ReactNode; to: string }[]
  if (!mobile) {
    return (
      <div className="popover new-req" role="menu" aria-label="Select a request type">
        <p className="h4 new-req-title">Select a request type</p>
        {items.map((it) => <button key={it.label} role="menuitem" className="menu-item" onClick={() => { onClose(); nav(it.to) }}>{it.icon}<span>{it.label}</span></button>)}
      </div>
    )
  }
  return (
    <Sheet title="Select a request type" onClose={onClose}>
      <div className="list">
        {items.map((it) => <Row key={it.label} lead={it.icon} title={it.label} sub={it.sub} onClick={() => { onClose(); nav(it.to) }} />)}
      </div>
    </Sheet>
  )
}

const WHO: Partial<Record<string, string>> = { done: 'Issued' }
function badgeFor(r: Req) {
  if (r.type === 'concern' && r.status === 'waiting' && concernReplied(r)) return <Badge tone="info">New reply</Badge>
  if (r.type === 'concern' && r.status === 'done') return <Badge>Closed</Badge>
  if (r.status === 'waiting') return <Badge tone="warning">{r.waitingOn ?? 'Waiting'}</Badge>
  if (r.status === 'done') return <Badge tone="success">{r.type === 'letter' ? 'Issued' : 'Done'}</Badge>
  return <Badge tone={STATUS_TONE[r.status]}>{WHO[r.status] ?? STATUS_LABEL[r.status]}</Badge>
}

export function RequestsPage() {
  const { s } = useApp()
  const loading = useLoading()
  const [sheet, setSheet] = useState(false)
  const [tab, setTab] = useState<'open' | 'done'>('open')
  const mobile = useIsMobile()
  const nav = useNavigate()
  const m = useManager()
  const mine = s.requests.filter((r) => r.persona === s.persona && r.type !== 'acting' && r.status !== 'draft' && onPlan(r, s.plan))
  const isOpen = (r: Req) => ['waiting', 'returned'].includes(r.status)
  const open = mine.filter(isOpen)
  const done = mine.filter((r) => !isOpen(r))
  const list = (rs: Req[]) => (
    <div className="list card flush">
      {rs.map((r) => {
        const I = TYPE_ICON[r.type] ?? ClipboardTextIcon
        return <Row key={r.id} to={r.to ?? `/requests/${r.id}`} lead={<I />} title={r.title} sub={<span className="num">{r.sub}</span>} end={badgeFor(r)} />
      })}
    </div>
  )
  if (!mobile) {
    const rows = tab === 'open' ? open : done
    const sentOf = (r: Req) => {
      const at = String(r.data?.sentAt ?? '')
      if (/^\d\d\/\d\d\/\d{4}/.test(at)) return at.slice(0, 10)
      const m = /(?:sent|paid|Issued|approved)?\s?(\d\d\/\d\d)(?:\/(\d{4}))?/.exec(r.sub ?? '')
      return m ? `${m[1]}/${m[2] ?? '2026'}` : '—'
    }
    const isMgr = (w?: string) => w === 'Manager' || w === m.name
    const whoHas = (r: Req) => {
      if (r.status !== 'waiting') return r.waitingOn && r.waitingOn !== 'With HR' && !isMgr(r.waitingOn) ? r.waitingOn : isMgr(r.waitingOn) ? m.name : 'Funke Adeyemi (HR)'
      if (isMgr(r.waitingOn)) return m.name
      if (r.waitingOn === 'With HR') return r.type === 'bank' ? 'Funke Adeyemi (HR), then the MD' : 'Funke Adeyemi (HR)'
      return r.waitingOn ?? '—'
    }
    const withWhom = (r: Req) => (isMgr(r.waitingOn) ? 'With your manager' : r.waitingOn === 'With HR' ? 'With HR' : `With ${r.waitingOn}`)
    const subOf = (r: Req) => (r.sub ?? '').replace(/\s·\s(sent|paid)\s\d\d\/\d\d.*$/, '')
    return (
      <Page title="Requests" tab sub="All your requests and their current status. You receive an SMS and an app message at each step." actions={<div className="new-req-btn" style={{ position: 'relative' }}><Btn icon={<PlusIcon />} aria-expanded={sheet} aria-haspopup="menu" onClick={() => setSheet(!sheet)}>New request</Btn>{sheet && <NewRequestSheet onClose={() => setSheet(false)} />}</div>}>
        <Tabs value={tab} onChange={setTab} tabs={[
          { value: 'open', label: <span className="row gsm">Open{open.length > 0 && <span className="count-pill num">{open.length}</span>}</span> },
          { value: 'done', label: 'Done' },
        ]} />
        {loading ? <Skeleton lines={6} kind="table" /> : rows.length === 0 ? (
          <div className="card"><Empty icon={<ClipboardTextIcon />} title={tab === 'open' ? 'Nothing open' : 'No completed requests yet'}>{tab === 'open' ? 'Requests you send show here, with who has them now.' : 'Requests that are decided show here.'}</Empty></div>
        ) : (
          <div className="table-card">
            <table className="table">
              <colgroup><col style={{ width: '33%' }} /><col style={{ width: '14%' }} /><col style={{ width: '27%' }} /><col /></colgroup>
              <thead><tr><th>Request</th><th>Sent</th><th>{tab === 'open' ? 'Waiting on' : 'Decided by'}</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const to = r.to ?? `/requests/${r.id}`
                  return (
                    <tr key={r.id} className="click" tabIndex={0} onClick={() => nav(to)} onKeyDown={(e) => { if (e.key === 'Enter') nav(to) }}>
                      <td><div className="stack"><span className="body">{r.title}</span><span className="small c2 num">{subOf(r)}</span></div></td>
                      <td className="num">{sentOf(r)}</td>
                      <td>{whoHas(r)}</td>
                      <td>{r.status === 'waiting' && !(r.type === 'concern' && concernReplied(r)) ? <Badge tone="warning">{withWhom(r)}</Badge> : badgeFor(r)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <div><TextLink to="/requests/check-report" caret>Check replies to a report you made anonymously</TextLink></div>
      </Page>
    )
  }
  return (
    <Page title="Requests" tab>
      <Btn block icon={<PlusIcon />} onClick={() => setSheet(true)}>New request</Btn>
      {loading ? <Skeleton lines={6} /> : mine.length === 0 ? (
        <div className="card"><Empty icon={<ClipboardTextIcon />} title="No requests yet">Requests you send show here, with who has them now.</Empty></div>
      ) : (
        <>
          {open.length > 0 && <div className="stack gsm"><h2 className="h4">Open · {open.length}</h2>{list(open)}</div>}
          {done.length > 0 && <div className="stack gsm"><h2 className="h4">Done</h2>{list(done)}</div>}
        </>
      )}
      <Row className="card" lead={<HandPalmIcon />} title="Check a report" sub="View replies to a report you made anonymously" to="/requests/check-report" />
      {sheet && <NewRequestSheet onClose={() => setSheet(false)} />}
    </Page>
  )
}

/** Seeded requests resolve about 20 seconds after she first opens them, so their outcomes can be seen. */
function useDecideOnView(r?: Req) {
  const { updateRequest, s } = useApp()
  const present = usePresence()
  const known = usePresenceKnown()
  // When whoever has it now is signed in, leave it to them.
  const approverHere = !!r && holderOf(r).some((x) => present.some((p) => p.persona === x))
  useEffect(() => {
    // A concern nobody has answered yet gets the stand-in's first reply the same way.
    const fresh = r?.type === 'concern' && !(r.data?.thread as unknown[] | undefined)?.length
    if (!r || r.status !== 'waiting' || !(r.data?.decideOnView || fresh)) return
    if (!r.data?.autoDecide && !approverHere && known) {
      updateRequest(r.id, { data: { ...r.data, autoDecide: outcomeFor(s.persona), decideAt: Date.now() + DECIDE_AFTER } })
    }
  }, [r, updateRequest, s.persona, approverHere, known])
}

export function RequestDetail() {
  const { id } = useParams()
  const { s } = useApp()
  const r = s.requests.find((x) => x.id === id && x.persona === s.persona)
  useDecideOnView(r)
  if (!r) return <Page title="Request" back="/requests" backLabel="Requests"><Alert tone="error">We could not find this request.</Alert><Btn to="/requests">Back to Requests</Btn></Page>
  if (r.to && r.to !== `/requests/${r.id}`) return <Navigate to={r.to} replace />
  switch (r.type) {
    case 'leave': return r.data?.from ? <LeaveStatus r={r} /> : <GenericStatus r={r} />
    case 'bank': return <BankStatus r={r} />
    case 'letter': return r.data?.kind || r.status === 'done' ? <LetterStatus r={r} /> : <GenericStatus r={r} />
    case 'loan': case 'advance': return <LoanStatus r={r} />
    case 'partner': return <PartnerStatus r={r} />
    case 'withdrawal': return <WithdrawalStatus r={r} />
    case 'rent': return <RentStatus r={r} />
    case 'relief': return <ReliefStatus r={r} />
    case 'training': return <TrainingStatus r={r} />
    case 'expense': return <ExpenseStatus r={r} />
    case 'concern': return <ConcernStatus r={r} />
    case 'cooperative': return <CoopRequestStatus r={r} />
    case 'details': return <Navigate to="/me/details" replace />
    default: return <GenericStatus r={r} />
  }
}

function GenericStatus({ r }: { r: Req }) {
  const tone = r.status === 'approved' || r.status === 'done' ? 'success' : r.status === 'rejected' ? 'error' : r.status === 'waiting' || r.status === 'returned' ? 'warning' : 'neutral'
  const icon = r.status === 'approved' || r.status === 'done' ? <CheckCircleIcon /> : r.status === 'rejected' ? <XCircleIcon /> : r.status === 'returned' ? <ArrowUUpLeftIcon /> : <HourglassMediumIcon />
  return (
    <Page title="Request" back="/requests" backLabel="Requests" width="narrow" noHeading>
      <ResultHead tone={tone} icon={icon} title={r.title}>
        <Badge tone={STATUS_TONE[r.status]}>{r.status === 'waiting' && r.waitingOn ? `Waiting · ${r.waitingOn}` : STATUS_LABEL[r.status]}</Badge>
      </ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Request', <span className="num">{r.id}</span>], ['Details', <span className="num">{r.sub}</span>], ['Sent', <span className="num">{r.created}</span>],
        r.status === 'rejected' && ['Reason', r.rejectReason], r.status === 'returned' && ['Corrections required', r.returnReason], !!r.data?.reply && ['Funke Adeyemi (HR) replied', String(r.data.reply)],
      ]} />
      <Btn block v="secondary" to="/requests">Back to Requests</Btn>
    </Page>
  )
}

/** E8 · 04 bank change in progress, E8 · 08 changed, E8 · 07 not approved. */
function BankStatus({ r }: { r: Req }) {
  const { updateRequest, toast, person } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  // older saved demo data has no bank details on the seeded request
  const d = { from: 'GTBank ••••4412', to: 'Access Bank ••••7781', name: 'HALIMA BELLO', sentAt: '02/12/2026, 19:42', hrChecked: 'Funke Adeyemi · 03/12/2026, 10:15', wrongName: 'HALIMA B. MUSA', ...(r.data ?? {}) } as Record<string, string>
  const from = String(d.from), to = String(d.to), toBank = to.split(' ••••')[0]
  if (r.status === 'approved') {
    return (
      <Page title="Bank account change" back="/me" backLabel="My profile" dTitle="My profile" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Bank account changed">From the December pay run, your salary will be paid to {to}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['First pay to the new account', <span className="num">24/12/2026</span>]]} />
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  // HR turned it down (bank name check failed) rather than the MD.
  const byHr = (r.data?.hr as { status?: string } | undefined)?.status === 'rejected' || /does not match/.test(r.rejectReason ?? '')
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/me" backLabel="My profile" dTitle="My profile" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Bank change not approved">Your salary will continue to be paid to {from}.</ResultHead>
        {/* E8 · 07 (Figma 17/12): the MD turns it down. When HR turns it down because the bank's name check failed (H2 · 21),
            the earlier name-mismatch screen stays (no Figma frame for that case any more: RESERVATIONS #231). */}
        {byHr ? (
          <Details variant="stacked-boxed" rows={[
            ['Reason', d.decidedBy === 'hr' && r.rejectReason ? r.rejectReason : `The account name at ${toBank} is “${String(d.wrongName)}”. It does not match your HR record, “${person.first} ${person.last}”.`],
            ['Next steps', 'Bring your ID to HR to update your name, or use an account in your record name.'],
          ]} />
        ) : (
          <Details variant="stacked-boxed" rows={[
            ['The MD’s reason', r.rejectReason && !/does not match/.test(r.rejectReason) && !/did not give the second approval/.test(r.rejectReason) ? r.rejectReason : `Please call ${person.first} on the number in ${person.first === 'Kunle' || person.first === 'Tunde' ? 'his' : 'her'} record to confirm this change, then resubmit it.`],
            ['Next steps', <span className="num">Funke Adeyemi (HR) will call you on {person.phoneMasked}. Once you confirm, HR sends the change again. Decided by Adebayo Okafor (MD) on {r.decidedAt && /\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}/.test(r.decidedAt) ? r.decidedAt : '04/12/2026, 08:30'}.</span>],
          ]} />
        )}
        {byHr ? <div className="stack gsm"><Btn block to="/me/bank">Try another account</Btn><Btn block v="secondary" to="/me">Back to Me</Btn></div> : <Btn block to="/me">Back to Me</Btn>}
      </Page>
    )
  }
  if (r.status === 'cancelled') {
    return (
      <Page title="Bank account" back="/me" backLabel="My profile" dTitle="My profile" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<BankIcon />} title="Bank change cancelled">Your salary will continue to be paid to {from}.</ResultHead>
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Bank change cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/me')
  }
  const hr = !!d.hrChecked || d.stage === 'md'
  return (
    <Page title="Bank account" back="/me" backLabel="My profile" width="narrow">
      <div className="stack g2xs">
        <div className="row gsm wrap-row"><h2 className="h3">Change to {toBank}</h2><Badge tone="warning">In progress</Badge></div>
        <p className="small c2 num">Sent {String(d.sentAt)}</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: 'Confirmed with the code on your phone', state: 'done' },
        { title: hr ? 'HR checked it' : 'HR checks it', sub: hr ? String(d.hrChecked ?? 'Funke Adeyemi') : 'Funke Adeyemi', state: hr ? 'done' : 'now' },
        { title: 'Second approval', sub: hr ? 'Waiting for Adebayo Okafor (MD)' : 'Adebayo Okafor (MD)', state: hr ? 'now' : 'todo' },
        { title: 'Used from your next pay', sub: 'December 2026 pay, if approved by 15/12/2026', state: 'todo' },
      ]} />
      <Details variant={mobile ? 'stacked-boxed' : 'boxed'} rows={[['From', <span className="num">{from}</span>], ['To', <span className="num">{to}</span>], ['Name on account', String(d.name)]]} />
      <Btn block v="secondary" onClick={cancel}>Cancel this request</Btn>
    </Page>
  )
}
