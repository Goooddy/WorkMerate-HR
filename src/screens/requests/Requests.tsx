// Requests list (E1 · 10), the New request sheet, and one detail page that opens the right flow for each request type.
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ClipboardTextIcon, CalendarBlankIcon, HandCoinsIcon, CertificateIcon, CurrencyNgnIcon, GraduationCapIcon, UserCircleIcon, HandPalmIcon,
  PiggyBankIcon, PlusIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, HourglassMediumIcon, BankIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Chips, Details, Empty, Row, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { outcomeFor, STATUS_LABEL, STATUS_TONE, DECIDE_AFTER, type Req } from '../../data/requests'
import { ResultHead, Timeline } from '../common'
import { LeaveStatus } from '../leave/Leave'
import { LetterStatus } from '../letters/Letters'
import { LoanStatus, PartnerStatus } from '../loans/Loans'
import { WithdrawalStatus } from '../coop/Cooperative'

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
    { label: 'Letter', sub: 'Employment letter, reference and more', icon: <CertificateIcon />, to: '/requests/new/letter' },
    { label: 'Expense claim', sub: 'Get back money you spent for work', icon: <CurrencyNgnIcon />, to: '/requests/new/expense' },
    { label: 'Training', sub: 'A course or certificate', icon: <GraduationCapIcon />, to: '/requests/new/training' },
    { label: 'Change my details', sub: 'Name, address, bank and more', icon: <UserCircleIcon />, to: '/requests/new/details' },
    { label: 'Raise a concern', sub: 'In confidence, to HR', icon: <HandPalmIcon />, to: '/requests/new/concern' },
    full && { label: 'Cooperative', sub: 'Save, borrow or withdraw', icon: <PiggyBankIcon />, to: '/cooperative' },
  ].filter(Boolean) as { label: string; sub: string; icon: React.ReactNode; to: string }[]
  return (
    <Sheet title="New request" onClose={onClose}>
      <div className="list">
        {items.map((it) => <Row key={it.label} lead={it.icon} title={it.label} sub={it.sub} onClick={() => { onClose(); nav(it.to) }} />)}
      </div>
    </Sheet>
  )
}

export function RequestsPage() {
  const { s } = useApp()
  const loading = useLoading()
  const [f, setF] = useState<'all' | 'open' | 'closed'>('all')
  const [sheet, setSheet] = useState(false)
  const mine = s.requests.filter((r) => r.persona === s.persona)
  const open = (r: Req) => ['waiting', 'returned', 'draft'].includes(r.status)
  const list = mine.filter((r) => f === 'all' || (f === 'open' ? open(r) : !open(r)))
  return (
    <Page title="Requests" tab actions={<Btn icon={<PlusIcon />} onClick={() => setSheet(true)} className="only-desktop">New request</Btn>}>
      <Btn block icon={<PlusIcon />} onClick={() => setSheet(true)} className="only-mobile">New request</Btn>
      <Chips value={f} onChange={setF} items={[{ value: 'all', label: `All · ${mine.length}` }, { value: 'open', label: `Open · ${mine.filter(open).length}` }, { value: 'closed', label: 'Closed' }]} />
      {loading ? <Skeleton lines={6} /> : list.length === 0 ? (
        <div className="card"><Empty icon={<ClipboardTextIcon />} title="No requests here">Requests you send show here, with who has them now.</Empty></div>
      ) : (
        <div className="list card flush">
          {list.map((r) => {
            const I = TYPE_ICON[r.type] ?? ClipboardTextIcon
            return (
              <Row key={r.id} to={r.to ?? `/requests/${r.id}`} lead={<I />} title={r.title} sub={<span className="num">{r.sub}</span>}
                end={<Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge>} />
            )
          })}
        </div>
      )}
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
  const { updateRequest, toast } = useApp()
  const nav = useNavigate()
  if (r.status === 'approved') {
    return (
      <Page title="Done" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Bank account changed">From the December pay run, your salary goes to Access Bank ••••7781.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['First pay to the new account', <span className="num">24/12/2026</span>]]} />
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  if (r.status === 'rejected') {
    return (
      <Page title="Request" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon />} title="Bank change not approved">Your salary keeps going to GTBank ••••4412.</ResultHead>
        <Details variant="stacked-boxed" rows={[
          ['Why', 'The account name at Access Bank is “HALIMA B. MUSA”. It doesn’t match your HR record, “Halima Bello”.'],
          ['What to do', 'Bring your ID to HR to update your name, or use an account in your record name.'],
        ]} />
        <div className="stack gsm"><Btn block to="/me/bank">Try another account</Btn><Btn block v="secondary" to="/me">Back to Me</Btn></div>
      </Page>
    )
  }
  if (r.status === 'cancelled') {
    return (
      <Page title="Bank account" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<BankIcon />} title="Bank change cancelled">Your salary keeps going to GTBank ••••4412.</ResultHead>
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  const cancel = () => {
    const d = { ...r.data }
    updateRequest(r.id, { status: 'cancelled', data: { ...d, autoDecide: undefined, decideAt: undefined } })
    toast({ text: 'Bank change cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: d }) })
    nav('/')
  }
  return (
    <Page title="Bank account" back="/" backLabel="Home" width="narrow" noHeading>
      <div className="stack gsm">
        <Badge tone="warning">In progress</Badge>
        <h1 className="h2">Change to Access Bank</h1>
        <p className="body c2 num">Sent 02/12/2026, 19:42</p>
      </div>
      <Timeline items={[
        { title: 'You sent it', sub: 'Confirmed with the code on your phone', state: 'done' },
        { title: 'HR checked it', sub: 'Funke Adeyemi · 03/12/2026, 10:15', state: 'done' },
        { title: 'Second approval', sub: 'Waiting for Adebayo Okafor (MD)', state: 'now' },
        { title: 'Used from your next pay', sub: 'January 2027 pay, if approved by 15/01/2027', state: 'todo' },
      ]} />
      <Details variant="stacked-boxed" rows={[['From', <span className="num">GTBank ••••4412</span>], ['To', <span className="num">Access Bank ••••7781</span>], ['Name on account', 'HALIMA BELLO']]} />
      <Btn block v="tertiary" onClick={cancel}>Cancel this request</Btn>
    </Page>
  )
}
