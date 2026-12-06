// Requests list (E1 · 10), the New request sheet, and one detail page that opens the right flow for each request type.
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ClipboardTextIcon, CalendarBlankIcon, HandCoinsIcon, CertificateIcon, CurrencyNgnIcon, GraduationCapIcon, UserCircleIcon, HandPalmIcon,
  PiggyBankIcon, PlusIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, HourglassMediumIcon, BankIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Row, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { outcomeFor, STATUS_LABEL, STATUS_TONE, DECIDE_AFTER, type Req } from '../../data/requests'
import { ResultHead, Timeline } from '../common'
import { LeaveStatus } from '../leave/Leave'
import { LetterStatus } from '../letters/Letters'
import { LoanStatus, PartnerStatus } from '../loans/Loans'
import { CoopRequestStatus } from '../coop/CoopMore'
import { WithdrawalStatus } from '../coop/Cooperative'
import { RentStatus } from '../pay/Payslips'
import { TrainingStatus, ExpenseStatus, ConcernStatus } from './NewRequests'

const TYPE_ICON: Record<string, typeof ClipboardTextIcon> = {
  leave: CalendarBlankIcon, loan: HandCoinsIcon, advance: HandCoinsIcon, partner: HandCoinsIcon, letter: CertificateIcon, expense: CurrencyNgnIcon,
  training: GraduationCapIcon, details: UserCircleIcon, bank: BankIcon, concern: HandPalmIcon, cooperative: PiggyBankIcon, withdrawal: PiggyBankIcon,
}

export function NewRequestSheet({ onClose }: { onClose: () => void }) {
  const { full } = useApp()
  const nav = useNavigate()
  const items = [
    { label: 'Leave', sub: 'Annual, sick, casual and more', icon: <CalendarBlankIcon />, to: '/leave/new' },
    full && { label: 'Loan or salary advance', sub: 'Staff loan, salary advance or a partner lender', icon: <HandCoinsIcon />, to: '/loans' },
    full && { label: 'Cooperative', sub: 'Save, borrow or withdraw', icon: <PiggyBankIcon />, to: '/cooperative' },
    { label: 'Letter', sub: 'Employment letter, reference and more', icon: <CertificateIcon />, to: '/requests/new/letter' },
    { label: 'Expense claim', sub: 'Get back money you spent for work', icon: <CurrencyNgnIcon />, to: '/requests/new/expense' },
    { label: 'Training', sub: 'A course or certificate', icon: <GraduationCapIcon />, to: '/requests/new/training' },
    { label: 'Change my details', sub: 'Phone, address and next of kin', icon: <UserCircleIcon />, to: '/me/details' },
    { label: 'Raise a concern', sub: 'A grievance, or report wrongdoing', icon: <HandPalmIcon />, to: '/requests/new/concern' },
  ].filter(Boolean) as { label: string; sub: string; icon: React.ReactNode; to: string }[]
  return (
    <Sheet title="What do you need?" onClose={onClose}>
      <div className="list">
        {items.map((it) => <Row key={it.label} lead={it.icon} title={it.label} sub={it.sub} onClick={() => { onClose(); nav(it.to) }} />)}
      </div>
    </Sheet>
  )
}

const WHO: Partial<Record<string, string>> = { done: 'Issued' }
function badgeFor(r: Req) {
  if (r.status === 'waiting') return <Badge tone="warning">{r.waitingOn ?? 'Waiting'}</Badge>
  if (r.status === 'done') return <Badge tone="success">{r.type === 'letter' ? 'Issued' : 'Done'}</Badge>
  return <Badge tone={STATUS_TONE[r.status]}>{WHO[r.status] ?? STATUS_LABEL[r.status]}</Badge>
}

export function RequestsPage() {
  const { s } = useApp()
  const loading = useLoading()
  const [sheet, setSheet] = useState(false)
  const mine = s.requests.filter((r) => r.persona === s.persona && r.status !== 'draft')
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
  return (
    <Page title="Requests" tab actions={<Btn icon={<PlusIcon />} onClick={() => setSheet(true)} className="only-desktop">New request</Btn>}>
      <Btn block icon={<PlusIcon />} onClick={() => setSheet(true)} className="only-mobile">New request</Btn>
      {loading ? <Skeleton lines={6} /> : mine.length === 0 ? (
        <div className="card"><Empty icon={<ClipboardTextIcon />} title="No requests yet">Requests you send show here, with who has them now.</Empty></div>
      ) : (
        <>
          {open.length > 0 && <div className="stack gsm"><h2 className="h4">Open · {open.length}</h2>{list(open)}</div>}
          {done.length > 0 && <div className="stack gsm"><h2 className="h4">Done</h2>{list(done)}</div>}
        </>
      )}
      <Row className="card" lead={<HandPalmIcon />} title="Check a report" sub="See replies to a report you made anonymously" to="/requests/check-report" />
      {sheet && <NewRequestSheet onClose={() => setSheet(false)} />}
    </Page>
  )
}

/** Seeded requests resolve about 20 seconds after she first opens them, so their outcomes can be seen. */
function useDecideOnView(r?: Req) {
  const { updateRequest, s } = useApp()
  useEffect(() => {
    if (r && r.status === 'waiting' && r.data?.decideOnView && !r.data?.autoDecide) {
      updateRequest(r.id, { data: { ...r.data, autoDecide: outcomeFor(s.persona), decideAt: Date.now() + DECIDE_AFTER } })
    }
  }, [r, updateRequest, s.persona])
}

export function RequestDetail() {
  const { id } = useParams()
  const { s } = useApp()
  const r = s.requests.find((x) => x.id === id && x.persona === s.persona)
  useDecideOnView(r)
  if (!r) return <Page title="Request" back="/requests" backLabel="Requests"><Alert tone="error">We couldn’t find this request.</Alert><Btn to="/requests">Back to Requests</Btn></Page>
  if (r.to && r.to !== `/requests/${r.id}`) return <Navigate to={r.to} replace />
  switch (r.type) {
    case 'leave': return r.data?.from ? <LeaveStatus r={r} /> : <GenericStatus r={r} />
    case 'bank': return <BankStatus r={r} />
    case 'letter': return r.data?.kind ? <LetterStatus r={r} /> : <GenericStatus r={r} />
    case 'loan': case 'advance': return <LoanStatus r={r} />
    case 'partner': return <PartnerStatus r={r} />
    case 'withdrawal': return <WithdrawalStatus r={r} />
    case 'rent': return <RentStatus r={r} />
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
        r.status === 'rejected' && ['Reason', r.rejectReason], r.status === 'returned' && ['What to fix', r.returnReason],
      ]} />
      <Btn block v="secondary" to="/requests">Back to Requests</Btn>
    </Page>
  )
}

/** E8 · 04 bank change in progress, E8 · 08 changed, E8 · 07 not approved. */
function BankStatus({ r }: { r: Req }) {
  const { updateRequest, toast, person } = useApp()
  const nav = useNavigate()
  // older saved demo data has no bank details on the seeded request
  const d = { from: 'GTBank ••••4412', to: 'Access Bank ••••7781', name: 'HALIMA BELLO', sentAt: '02/12/2026, 19:42', hrChecked: 'Funke Adeyemi · 03/12/2026, 10:15', wrongName: 'HALIMA B. MUSA', ...(r.data ?? {}) }
  const from = String(d.from), to = String(d.to), toBank = to.split(' ••••')[0]
  if (r.status === 'approved') {
    return (
      <Page title="Done" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Bank account changed">From the December pay run, your salary goes to {to}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['First pay to the new account', <span className="num">24/12/2026</span>]]} />
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Bank change not approved">Your salary keeps going to {from}.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Why', `The account name at ${toBank} is “${String(d.wrongName)}”. It doesn’t match your HR record, “${person.first} ${person.last}”.`],
          ['What to do', 'Bring your ID to HR to update your name, or use an account in your record name.'],
        ]} />
        <div className="stack gsm"><Btn block to="/me/bank">Try another account</Btn><Btn block v="secondary" to="/me">Back to Me</Btn></div>
      </Page>
    )
  }
  if (r.status === 'cancelled') {
    return (
      <Page title="Bank account" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<BankIcon />} title="Bank change cancelled">Your salary keeps going to {from}.</ResultHead>
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  const cancel = () => {
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Bank change cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/me')
  }
  const hr = !!d.hrChecked
  return (
    <Page title="Bank account" back="/me" backLabel="Me" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="warning">In progress</Badge>
        <h1 className="h2">Change to {toBank}</h1>
        <p className="body c2 num">Sent {String(d.sentAt)}</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: 'Confirmed with the code on your phone', state: 'done' },
        { title: hr ? 'HR checked it' : 'HR checks it', sub: hr ? String(d.hrChecked) : 'Funke Adeyemi', state: hr ? 'done' : 'now' },
        { title: 'Second approval', sub: hr ? 'Waiting for Adebayo Okafor (MD)' : 'Adebayo Okafor (MD)', state: hr ? 'now' : 'todo' },
        { title: 'Used from your next pay', sub: 'January 2027 pay, if approved by 15/01/2027', state: 'todo' },
      ]} />
      <Details variant="stacked-boxed" rows={[['From', <span className="num">{from}</span>], ['To', <span className="num">{to}</span>], ['Name on account', String(d.name)]]} />
      <Btn block v="tertiary" onClick={cancel}>Cancel this request</Btn>
    </Page>
  )
}
