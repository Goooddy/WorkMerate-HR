// The Me tab (E8 · 01 / E8 · 18) and its money pages: beneficiaries (E8 · 19 – 23), bank account change (E8 · 02 – 03),
// pension and extra pension (E9 · 01, 05, 06), NHF stop or join (E2 · 09 – 12).
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CaretRightIcon,
  UserCircleIcon, UsersIcon, BankIcon, PercentIcon, BriefcaseIcon, FileTextIcon, CertificateIcon, FoldersIcon, LaptopIcon,
  PiggyBankIcon, CurrencyNgnIcon, ListChecksIcon, HouseLineIcon, ShieldCheckIcon, UserPlusIcon, UserMinusIcon, StarIcon,
  GraduationCapIcon, QuestionIcon, BellIcon, LockIcon, GearIcon, SignOutIcon, HourglassMediumIcon, CheckCircleIcon, PlusIcon, TrashIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Check, CodeInput, CodeTimers, Details, Field, Row, Select, TextLink, useLoading, Skeleton } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { dateOfBirth, detailsNow, homeAddress, maskPhone as maskNumber } from '../../data/details'
import { JOB } from './MyFile'
import type { Req } from '../../data/requests'
import { useApp } from '../../store/app'
import { outcomeFor } from '../../data/requests'
import { BANKS, currentBank } from '../../data/bank'
import { groupDigits, naira, parseNaira } from '../../data/dates'
import type { PersonaId } from '../../data/people'
import { contractOf } from '../../data/contracts'
import { months2026, taxSaved } from '../../data/myPay'
import { NHF_LAST, NHF_NUMBER, NO_NHF } from '../../data/nhf'
import { r2 } from '../../data/payroll'
import { ResultHead, Timeline } from '../common'
import { useCoop } from '../coop/Cooperative'
import { download } from '../../docs'

export const PENSION: Record<PersonaId, { pfa: string; pin: string; since: string; grade: string }> = {
  halima: { pfa: 'Stanbic IBTC', pin: 'PEN100834734471', since: '06/03/2023', grade: 'Grade 5 · Step 2' },
  kunle: { pfa: 'Stanbic IBTC', pin: 'PEN100512908813', since: '20/07/2022', grade: 'Grade 4 · Step 4' },
  tunde: { pfa: 'ARM Pension', pin: 'PEN100290013390', since: '05/12/2022', grade: 'Grade 4 · Step 3' },
  zainab: { pfa: 'Stanbic IBTC', pin: 'PEN100618853309', since: '11/09/2022', grade: 'Grade 5 · Step 1' },
  aisha: { pfa: 'Stanbic IBTC', pin: 'PEN100771234018', since: '04/05/2026', grade: 'Grade 4 · Step 2' },
  peace: { pfa: 'Stanbic IBTC', pin: 'PEN100771234552', since: '18/06/2026', grade: 'Grade 4 · Step 1' },
  ngozi: { pfa: 'Stanbic IBTC', pin: 'PEN100220184471', since: '11/04/2018', grade: 'Grade 9 · Step 1' },
  bala: { pfa: 'ARM Pension', pin: 'PEN100330917735', since: '15/08/2017', grade: 'Grade 9 · Step 3' },
  funke: { pfa: 'Stanbic IBTC Pension', pin: 'PEN100552018840', since: '01/06/2019', grade: 'Grade 9 · Step 1' },
  tolulope: { pfa: 'ARM Pension', pin: 'PEN100771932210', since: '02/05/2022', grade: 'Grade 6 · Step 1' },
  ibrahim: { pfa: 'Stanbic IBTC Pension', pin: 'PEN100552871904', since: '14/09/2021', grade: 'Grade 6 · Step 2' },
  chidi: { pfa: 'ARM Pension', pin: 'PEN100219038465', since: '03/02/2018', grade: 'Grade 9 · Step 2' },
  adebayo: { pfa: 'Leadway Pensure', pin: 'PEN100004417720', since: '02/01/2014', grade: 'Grade 12 · Step 1' },
  olumide: { pfa: 'Leadway Pensure', pin: 'PEN100004418831', since: '01/03/2014', grade: 'Executive' },
  yetunde: { pfa: 'Stanbic IBTC Pension', pin: 'PEN100661204418', since: '14/09/2020', grade: 'Grade 5 · Step 1' },
  chiamaka: { pfa: 'ARM Pension', pin: 'PEN100713390825', since: '07/07/2022', grade: 'Grade 5 · Step 2' },
  amaka: { pfa: 'Leadway Pensure', pin: 'PEN100640118203', since: '02/03/2020', grade: 'Grade 6 · Step 3' },
  oluwaseun: { pfa: '—', pin: '—', since: '—', grade: '—' },
  platform: { pfa: '—', pin: '—', since: '—', grade: '—' },
  emekan: { pfa: '—', pin: '—', since: '—', grade: '—' },
}
/** Whole naira where there are no kobo, as on the design. */
const short = (n: number) => naira(n, Number.isInteger(n) ? 0 : 2)
const maskPin = (p: string) => `PEN••••••${p.slice(-4)}`

/** 'stopped' is a choice made in the app, from January 2027. 'out' is someone who does not pay into NHF today. */
export function useNhf() {
  const { s, pflag } = useApp()
  return (pflag<string>('nhf') ?? (NO_NHF.has(s.persona) ? 'out' : 'in')) as 'in' | 'stopped' | 'out'
}
/** 2.5% of basic pay, for people whose pay is in the story. */
function useNhfAmount() {
  const { s } = useApp()
  const c = contractOf(s.flags, s.persona)
  return c?.pay ? r2(c.pay.basic * 0.025) : undefined
}
const nhfText = (nhf: string, amount?: number) => nhf === 'in' ? `Contributing · ${amount ? `${naira(amount)} a month` : '2.5% of your basic pay'}` : nhf === 'out' ? 'Not contributing · join at any time' : 'Stops from January 2027 · join again at any time'

/** The bank change in progress, beside My profile on the computer (E8 · 05). */
function BankProgressCard({ r }: { r: Req }) {
  const { updateRequest, toast } = useApp()
  const d = { to: 'Access Bank ••••7781', sentAt: '02/12/2026, 19:42', hrChecked: 'Funke Adeyemi · 03/12/2026, 10:15', ...(r.data ?? {}) }
  const hr = !!d.hrChecked
  return (
    <section className="card pad-lg stack gmd">
      <h2 className="h4">Change to {String(d.to).split(' ••••')[0]}</h2>
      <Timeline items={[
        { title: 'You sent it', sub: `${String(d.sentAt)} · confirmed by code`, state: 'done' },
        { title: hr ? 'HR checked it' : 'HR checks it', sub: hr ? String(d.hrChecked) : 'Funke Adeyemi', state: hr ? 'done' : 'now' },
        { title: 'Second approval', sub: 'Waiting for Adebayo Okafor (MD)', state: hr ? 'now' : 'todo' },
        { title: 'Used from your next pay', sub: 'December 2026 pay, if approved by 15/12/2026', state: 'todo' },
      ]} />
      <Btn block v="secondary" size="sm" onClick={() => { updateRequest(r.id, { status: 'cancelled', data: { ...r.data, autoDecide: undefined, decideAt: undefined } }); toast({ text: 'Bank change cancelled.', undo: () => updateRequest(r.id, { status: 'waiting', data: r.data }) }) }}>Cancel this request</Btn>
    </section>
  )
}

export function MePage() {
  const { s, person, full, signOut } = useApp()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const coop = useCoop()
  const nhf = useNhf(), nhfAmount = useNhfAmount()
  const bankReq = s.requests.find((r) => r.persona === s.persona && r.type === 'bank' && r.status === 'waiting')
  const bank = currentBank(s)
  const openExp = s.requests.filter((r) => r.persona === s.persona && r.type === 'expense' && r.status === 'waiting').length
  const P = PENSION[s.persona]
  const g = (title: string, rows: React.ReactNode) => <div className="stack gsm"><h2 className="h4">{title}</h2><div className="list card flush">{rows}</div></div>
  if (!mobile) {
    // E8 · 05 (desktop): one page of sections with the facts inline; a change in progress sits on the right.
    const i = detailsNow(s, s.persona), j = JOB[s.persona]
    const kv = (k: React.ReactNode, v: React.ReactNode, to?: string) => to
      ? <Link key={String(k)} to={to} className="kvrow link-row"><span className="k">{k}</span><span className="v">{v}</span><CaretRightIcon className="chev" /></Link>
      : <div key={String(k)} className="kvrow"><span className="k">{k}</span><span className="v">{v}</span></div>
    const sec = (title: string, rows: React.ReactNode, act?: React.ReactNode, foot?: React.ReactNode) => (
      <section className="card pad-lg stack gsm"><div className="row gmd"><h2 className="h4 grow">{title}</h2>{act}</div><div className="kvlist">{rows}</div>{foot && <p className="small c2">{foot}</p>}</section>
    )
    const leaving = s.persona === 'tunde' || s.requests.some((r) => r.persona === s.persona && r.data?.kind === 'resign' && r.status !== 'cancelled')
    return (
      <Page title="Me" tab section="My profile" noHeading>
        <div className="row gmd">
          <Avatar initials={person.initials} size="lg" />
          <div className="stack g2xs" style={{ minWidth: 0 }}>
            <h1 className="h2">{person.first} {person.last}</h1>
            <span className="small c2 num">{person.title} · {person.dept} · {i.state} · {person.staffId}</span>
          </div>
        </div>
        {loading ? <Skeleton lines={8} /> : (
          <div className="cols-main-side">
            <div className="stack glg">
              {sec('Personal details', <>
                {kv('Phone', <span className="num">{maskNumber(i.phone)}</span>)}
                {kv('Home address', homeAddress(i))}
                {kv('State you live in', `${i.state} · your PAYE (income tax) goes here`)}
                {kv('Next of kin', <span className="num">{i.kin} · {maskNumber(i.kinPhone)}</span>)}
                {kv('Date of birth', <span className="num">••/••/{dateOfBirth(s.persona).slice(6)}</span>, '/me/details')}
                {kv('Beneficiaries', 'Group life cover · who receives it', '/me/beneficiaries')}
              </>, <TextLink to="/me/details/change">Request a change</TextLink>)}
              {sec('Bank and pension', <>
                {kv('Salary paid into', <span className="num">{bank}</span>, bankReq ? `/requests/${bankReq.id}` : '/me/bank')}
                {kv('Pension', <span className="num">{P.pfa} · {maskPin(P.pin)}</span>, '/me/pension')}
                {kv('Tax ID', <span className="num">••••••8830 · Kano State Internal Revenue Service</span>, '/me/tax-id')}
              </>, bankReq ? <Badge tone="warning">Bank change in progress</Badge> : <TextLink to="/me/bank">Change bank account</TextLink>,
              bankReq ? `You can change your bank account again once the change to ${String(bankReq.data?.to ?? 'Access Bank ••••7781').split(' ••••')[0]} is finished or cancelled.` : undefined)}
              {sec('Job', <>
                {kv('Position', person.title)}
                {kv('State of work', j.state)}
                {kv('Line manager', person.manager)}
                {kv('Grade', j.grade)}
                {kv('Joined', <span className="num">{j.started}</span>, '/me/job')}
              </>, undefined, 'Only HR can change your job details. Ask them if anything is incorrect.')}
              {sec('Documents', <>
                {kv('Certificates', 'B.Sc. Business Administration · NYSC discharge', '/me/documents')}
                {kv('Guarantors', 'Musa Bello, Aisha Lawal · checked by HR', '/me/documents')}
                {kv('ID and medical', 'Staff ID card · medical certificate expires 03/2027', '/me/documents')}
              </>, <TextLink to="/me/documents">Upload a document</TextLink>)}
              {sec('More', <>
                {kv('Refer someone', 'For an open job · ₦50,000 if they pass probation', '/me/refer')}
                {kv('My assets', 'Laptop, ID card, headset, uniform', '/me/assets')}
                {kv('My insurance', 'Leadway group life · Hygeia HMO', '/me/insurance')}
                {kv('Privacy and consent', 'What you have agreed to', '/me/privacy')}
                {leaving ? kv('Leaving McGeorge', s.persona === 'tunde' ? 'Last working day 31/12/2026 · clearance 4 of 6' : 'Resignation sent', '/me/leaving') : kv('Resign', 'Submit your resignation', '/me/resign')}
                {kv('Tax reliefs', 'Rent, life insurance and home loan interest lower your tax', '/me/tax-reliefs')}
                {kv('National Housing Fund (NHF)', nhfText(nhf, nhfAmount), '/me/nhf')}
                {kv('Ask a question', 'Leave, pay and policies', '/me/ask')}
              </>)}
            </div>
            <div className="stack gmd">
              {bankReq && <BankProgressCard r={bankReq} />}
            </div>
          </div>
        )}
      </Page>
    )
  }
  return (
    <Page title="Me" tab section="My profile">
      <div className="row gmd">
        <Avatar initials={person.initials} size="lg" />
        <div className="stack g2xs" style={{ minWidth: 0 }}>
          <span className="h3">{person.first} {person.last}</span>
          <span className="small c2">{person.title} · {person.location.replace(' branch', '').replace('Head office, ', '')}</span>
          <span className="small c2 num">{person.staffId}</span>
        </div>
      </div>
      {bankReq && <Alert tone="warning" icon={<HourglassMediumIcon />} title="Bank change waiting for approval" action={<button className="link" onClick={() => nav(`/requests/${bankReq.id}`)}>View progress</button>}>Your salary will continue to be paid to {bank} until it is approved.</Alert>}
      {loading ? <Skeleton lines={8} /> : (
        <div className="me-grid">
          {g('My details', <>
            <Row lead={<UserCircleIcon />} title="Personal Details" sub="Phone, address, next of kin" to="/me/details" />
            <Row lead={<UsersIcon />} title="Beneficiaries" sub="2 people · group life cover" to="/me/beneficiaries" />
            <Row lead={<BankIcon />} title="Bank Account" sub={<span className="num">{bank} · {bankReq ? 'change waiting' : 'change it here'}</span>} to={bankReq ? `/requests/${bankReq.id}` : '/me/bank'} />
            <Row lead={<BankIcon />} title="Pension" sub={<span className="num">{P.pfa} · {maskPin(P.pin)}</span>} to="/me/pension" />
            <Row lead={<PercentIcon />} title="Tax ID and National Identification Number (NIN)" sub="Kano State Internal Revenue Service" to="/me/tax-id" />
            <Row lead={<BriefcaseIcon />} title="Job" sub={<span className="num">{P.grade} · since {P.since}</span>} to="/me/job" />
          </>)}
          {g('My file', <>
            <Row lead={<FileTextIcon />} title="Memos" sub="Circulars and memos sent to you" to="/memos" />
            <Row lead={<CertificateIcon />} title="Letters" sub="Letters McGeorge has issued to you" to="/letters" />
            <Row lead={<FoldersIcon />} title="Documents" sub="Certificates, guarantor forms, ID" to="/me/documents" />
            <Row lead={<LaptopIcon />} title="My Assets" sub="Laptop, ID card, headset, uniform" to="/me/assets" />
          </>)}
          {g('Pay and benefits', <>
            {full && <Row lead={<PiggyBankIcon />} title="Cooperative" sub={coop ? <span className="num">{naira(coop.balance, 0)} saved · {naira(coop.monthly, 0)} a month</span> : 'Not a member yet · join'} to="/cooperative" />}
            <Row lead={<CurrencyNgnIcon />} title="Expenses" sub={openExp ? `${openExp} open claim${openExp > 1 ? 's' : ''}` : 'No open claims'} to="/expenses" />
            <Row lead={<ListChecksIcon />} title="Contribution Passport" sub="Pension, National Housing Fund (NHF) and PAYE (income tax), month by month" to="/passport" />
            <Row lead={<PercentIcon />} title="Tax Reliefs" sub="Rent, life insurance, home loan interest" to="/me/tax-reliefs" />
            <Row lead={<HouseLineIcon />} title="NHF" sub={nhfText(nhf, nhfAmount)} to="/me/nhf" />
            <Row lead={<ShieldCheckIcon />} title="My Insurance" sub="Group life and HMO (health insurance)" to="/me/insurance" />
            <Row lead={<UserPlusIcon />} title="Refer Someone for a Job" sub="₦50,000 if they pass probation" to="/me/refer" />
            {s.persona === 'tunde' || s.requests.some((r) => r.persona === s.persona && r.data?.kind === 'resign' && r.status !== 'cancelled')
              ? <Row lead={<UserMinusIcon />} title="Leaving McGeorge" sub={s.persona === 'tunde' ? 'Last working day 31/12/2026 · clearance 4 of 6' : 'Resignation sent'} to="/me/leaving" />
              : <Row lead={<UserMinusIcon />} title="Resign" sub="Submit your resignation" to="/me/resign" />}
          </>)}
          {g('My growth', <>
            <Row lead={<StarIcon />} title="Appraisals" sub="2026 self-review due 12/12" to="/appraisals" />
            <Row lead={<GraduationCapIcon />} title="Training" sub="CRM admin booked for February" to="/training" />
          </>)}
          {g('Help', <Row lead={<QuestionIcon />} title="Ask a Question" to="/me/ask" />)}
          {g('Settings', <>
            <Row lead={<BellIcon />} title="Notifications" to="/me/notifications" />
            <Row lead={<LockIcon />} title="Sign-In and Security" to="/me/security" />
            <Row lead={<GearIcon />} title="Your Settings" to="/me/settings" />
            <Row lead={<LockIcon />} title="Privacy and Consent" to="/me/privacy" />
            <Row className="danger" lead={<SignOutIcon />} title="Sign Out" onClick={() => nav('/me/sign-out')} chevron={false} />
          </>)}
        </div>
      )}
      {false && <button onClick={signOut} />}
    </Page>
  )
}

/* ---------------- Beneficiaries ---------------- */
interface Ben { name: string; rel: string; phone: string; share: string }
const BENS: Record<PersonaId, Ben[]> = {
  halima: [{ name: 'Abdullahi Bello', rel: 'Spouse', phone: '+234 806 221 1190', share: '60' }, { name: 'Hauwa Bello', rel: 'Mother', phone: '+234 803 445 7712', share: '40' }],
  kunle: [{ name: 'Bisi Adebisi', rel: 'Spouse', phone: '+234 802 114 7731', share: '70' }, { name: 'Tolu Adebisi', rel: 'Son', phone: '', share: '30' }],
  tunde: [{ name: 'Kemi Bakare', rel: 'Sister', phone: '+234 805 330 2290', share: '100' }],
  zainab: [{ name: 'Ibrahim Sani', rel: 'Brother', phone: '+234 809 772 5521', share: '100' }],
  aisha: [{ name: 'Musa Lawal', rel: 'Father', phone: '+234 803 440 6612', share: '100' }],
  peace: [{ name: 'Grace Uche', rel: 'Mother', phone: '+234 803 551 2290', share: '100' }],
  ngozi: [{ name: 'Chinedu Eze', rel: 'Spouse', phone: '+234 803 118 9054', share: '100' }],
  bala: [{ name: 'Amina Usman', rel: 'Spouse', phone: '+234 806 551 4410', share: '100' }],
  funke: [{ name: 'Tayo Adeyemi', rel: 'Spouse', phone: '+234 803 118 2290', share: '100' }],
  tolulope: [{ name: 'Bisi Ade', rel: 'Mother', phone: '+234 802 650 4471', share: '100' }],
  ibrahim: [{ name: 'Amina Musa', rel: 'Spouse', phone: '+234 803 441 2290', share: '100' }],
  chidi: [{ name: 'Ngozi Nwosu', rel: 'Spouse', phone: '+234 809 310 6612', share: '100' }],
  adebayo: [{ name: 'Folake Okafor', rel: 'Spouse', phone: '+234 802 555 1180', share: '100' }],
  olumide: [{ name: 'Titi Bankole', rel: 'Spouse', phone: '+234 802 555 3307', share: '100' }],
  yetunde: [{ name: 'Segun Bakare', rel: 'Spouse', phone: '+234 803 118 7140', share: '100' }],
  chiamaka: [{ name: 'Obinna Okeke', rel: 'Brother', phone: '+234 806 240 3315', share: '100' }],
  amaka: [{ name: 'Uche Obi', rel: 'Spouse', phone: '+234 805 772 8821', share: '100' }],
  oluwaseun: [],
  platform: [],
  emekan: [],
}
const RELS = ['Spouse', 'Mother', 'Father', 'Daughter', 'Son', 'Sister', 'Brother', 'Other'].map((x) => ({ value: x, label: x }))
const maskPhone = (p: string) => (p ? p.replace(/(\+234 \d{3}) \d{3} (\d{4})/, '$1 ••• $2') : '')
const CHILD = ['Daughter', 'Son']

function useBens() {
  const { s } = useApp()
  const req = s.requests.find((r) => r.persona === s.persona && r.type === 'details' && r.data?.kind === 'beneficiaries' && r.status !== 'cancelled')
  const approved = req?.status === 'approved' ? (req.data?.list as Ben[]) : undefined
  return { list: approved ?? BENS[s.persona], req }
}

export function Beneficiaries() {
  const { s } = useApp()
  const { list, req } = useBens()
  const salaryX3 = s.persona === 'halima' ? '₦11,160,000' : '3 × your annual pay'
  return (
    <Page title="Beneficiaries" back="/me" backLabel="Me" width="narrow">
      <div className="stack gsm">
        <h2 className="h4">Group life cover</h2>
        <Details variant="stacked-boxed" rows={[['Cover', <span className="num">{salaryX3}{s.persona === 'halima' ? ' · 3 × your annual pay' : ''}</span>], ['Insurer', 'Leadway Assurance · policy MCG-GL-2026']]} />
      </div>
      <div className="stack gsm">
        <h2 className="h4">Who receives it</h2>
        <div className="list card flush">
          {list.map((b) => <Row key={b.name} title={b.name} sub={<span className="num">{b.rel}{CHILD.includes(b.rel) && !b.phone ? ' · paid through their trustee' : b.phone ? ' · ' + maskPhone(b.phone) : ''}</span>} end={<span className="label num">{b.share}%</span>} />)}
        </div>
      </div>
      {req?.status === 'waiting' && <Alert tone="info" icon={<HourglassMediumIcon />}>Your change ({(req.data?.list as Ben[]).length} people: {(req.data?.list as Ben[]).map((b) => b.share + '%').join(', ')}) is waiting for HR. This list stays as it is until they approve it.</Alert>}
      {req?.status === 'approved' && <Alert tone="success">HR approved your change on 08/12/2026 and sent the new list to Leadway Assurance.</Alert>}
      {req?.status === 'rejected' && <Alert tone="error">HR did not approve the change: “{req.rejectReason}” Your list has not changed.</Alert>}
      {!req || req.status !== 'waiting' ? (
        <>
          {!req && <Alert tone="info">If you die in service, the insurer pays these people. Keep the list up to date.</Alert>}
          <Btn block v={req?.status === 'waiting' ? 'secondary' : 'primary'} to="/me/beneficiaries/change">{req?.status === 'rejected' ? 'Amend and resubmit' : 'Request a change'}</Btn>
        </>
      ) : null}
    </Page>
  )
}

export function ChangeBeneficiaries() {
  const { s, addRequest, updateRequest, toast } = useApp()
  const nav = useNavigate()
  const { list, req } = useBens()
  const [rows, setRows] = useState<Ben[]>(list.map((b) => ({ ...b })))
  const [tried, setTried] = useState(false)
  const total = rows.reduce((n, b) => n + (Number(b.share) || 0), 0)
  const up = (i: number, k: keyof Ben, v: string) => setRows(rows.map((b, j) => (j === i ? { ...b, [k]: v } : b)))
  const send = () => {
    setTried(true)
    if (total !== 100 || rows.some((b) => !b.name.trim() || !b.rel || !Number(b.share))) return
    const data = { kind: 'beneficiaries', list: rows, autoDecide: outcomeFor(s.persona) }
    if (req) updateRequest(req.id, { status: 'cancelled' })
    addRequest({
      id: 'BEN-' + Date.now().toString().slice(-4), persona: s.persona, type: 'details', title: 'Beneficiary change', sub: `${rows.length} people · with HR`, status: 'waiting', waitingOn: 'With HR', to: '/me/beneficiaries',
      rejectReason: rows.some((b) => CHILD.includes(b.rel)) ? `${rows.find((b) => CHILD.includes(b.rel))!.name.split(' ')[0]} is under 18. Name an adult trustee to receive their share.` : 'Please add a phone number for each adult beneficiary.',
      data,
    })
    toast('Sent to HR. You will be notified when it is approved.')
    nav('/me/beneficiaries', { replace: true })
  }
  return (
    <Page title="Change beneficiaries" back="/me/beneficiaries" backLabel="Beneficiaries" width="narrow" bar={<Btn block onClick={send} disabled={total !== 100}>Send to HR</Btn>}>
      {rows.map((b, i) => (
        <div key={i} className="stack gsm">
          <div className="row gsm"><h2 className="body c2 grow">Person {i + 1}</h2>{rows.length > 1 && <button className="icon-btn" aria-label={`Remove person ${i + 1}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}><TrashIcon /></button>}</div>
          <div className="form-grid">
            <Field label="Full name" required value={b.name} onChange={(v) => up(i, 'name', v)} error={tried && !b.name.trim() ? 'Enter their full name.' : undefined} />
            <Select label="Relationship" required value={b.rel} onChange={(v) => up(i, 'rel', v)} options={RELS} title="Relationship" />
            <Field label="Phone" optional inputMode="tel" value={b.phone} onChange={(v) => up(i, 'phone', v)} placeholder="—" />
            <Field label="Share (%)" required inputMode="numeric" suffix="%" value={b.share} onChange={(v) => up(i, 'share', v.replace(/\D/g, '').slice(0, 3))} />
          </div>
        </div>
      ))}
      {rows.length < 5 && <div className="row center"><button type="button" className="link" onClick={() => setRows([...rows, { name: '', rel: '', phone: '', share: '' }])}><PlusIcon />Add another person</button></div>}
      <Details variant="stacked-boxed" rows={[['Total', <span className={total === 100 ? 'num' : 'num ce'}>{total}% {total === 100 ? '✓' : '· must be 100%'}</span>]]} />
      <Alert tone="info">Shares must add up to 100%. HR checks the change, then notifies the insurer.</Alert>
    </Page>
  )
}

/* ---------------- Bank account change ---------------- */
export function ChangeBank() {
  const { s, person, addRequest } = useApp()
  const nav = useNavigate()
  const now = currentBank(s)
  const [bank, setBank] = useState('')
  const [acct, setAcct] = useState('')
  const [step, setStep] = useState<'form' | 'code'>('form')
  const [code, setCode] = useState('')
  const [tried, setTried] = useState(false)
  const full = `${person.first} ${person.last}`.toUpperCase()
  const ok10 = /^\d{10}$/.test(acct)
  const pending = s.requests.find((r) => r.persona === s.persona && r.type === 'bank' && r.status === 'waiting')
  if (pending) return <Page title="Bank account" back="/me" backLabel="Me"><Alert tone="info">A bank change is already in progress.</Alert><Btn to={`/requests/${pending.id}`}>View progress</Btn></Page>
  if (step === 'code') {
    const send = () => {
      if (code.length < 6) { setTried(true); return }
      const id = 'BNK-' + Date.now().toString().slice(-4)
      addRequest({
        id, persona: s.persona, type: 'bank', title: 'Bank account change', sub: `To ${bank} ••••${acct.slice(-4)} · sent 05/12`, status: 'waiting', waitingOn: 'With HR', to: `/requests/${id}`,
        data: { from: now, to: `${bank} ••••${acct.slice(-4)}`, name: full, sentAt: '05/12/2026, 19:42', wrongName: `${person.first.toUpperCase()} B. ${s.persona === 'kunle' ? 'ADEBAYO' : 'MUSA'}`, autoDecide: outcomeFor(s.persona) },
      })
      nav(`/requests/${id}`, { replace: true })
    }
    return (
      <Page title="Bank account" back="/me/bank" backLabel="Bank account" width="narrow" bar={<Btn block onClick={send}>Send request</Btn>}>
        <h1 className="h2">Verify your identity</h1>
        <p className="body c2 num">We sent a 6-digit code to {person.phoneMasked}, the phone on your record.</p>
        <CodeInput value={code} onChange={setCode} error={tried && code.length < 6} />
        {tried && code.length < 6 && <span className="small ce">Enter all 6 digits.</span>}
        <p className="small c2"><CodeTimers sentTo={person.phoneMasked} /></p>
      </Page>
    )
  }
  return (
    <Page title="Bank account" back="/me" backLabel="Me" width="form" bar={<Btn block onClick={() => { setTried(true); if (bank && ok10) setStep('code') }}>Continue</Btn>}>
      <p className="body c2">Your salary, loans and refunds will be paid into the new account. The account must be in your own name.</p>
      <Details variant="stacked-boxed" rows={[['Paid into now', <span className="num">{now}</span>]]} />
      <div className="form-grid">
        <Select label="New bank" required value={bank} onChange={setBank} title="New bank"
          options={BANKS.map((b) => ({ value: b, label: b, sub: now.startsWith(b) ? 'Your current bank' : undefined, disabled: now.startsWith(b) }))} error={tried && !bank ? 'Choose the bank.' : undefined} />
        <Field label="Account number" required inputMode="numeric" maxLength={10} value={acct} onChange={(v) => setAcct(v.replace(/\D/g, ''))} help="10 digits (NUBAN)"
          error={tried && !ok10 ? 'Enter the 10-digit account number.' : undefined} />
      </div>
      {bank && ok10 && <Alert tone="success" title={full}>The bank’s name for this account matches your record</Alert>}
      <Alert tone="info">HR checks it and a second approver signs it off. Until then your salary is paid to {now.split(' ••••')[0]}. We will text {person.phoneMasked} at each step — if you did not request this change, inform HR immediately.</Alert>
    </Page>
  )
}

/* ---------------- Pension ---------------- */
export function PensionPage() {
  const { s, toast, pflag } = useApp()
  const P = PENSION[s.persona]
  const [show, setShow] = useState(false)
  const extra = pflag<number>('pensionExtra')
  const last = months2026(s)[0]
  return (
    <Page title="Pension" back="/me" backLabel="Me" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Pension fund administrator', `${P.pfa} Pension Managers`.replace('Pension Pension', 'Pension')],
        ['RSA PIN (Retirement Savings Account number)', <span className="row gsm"><span className="num">{show ? P.pin : maskPin(P.pin)}</span><button className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>],
        ['Each month', `You 8% · McGeorge 10%${extra ? ` · extra ${naira(extra, 0)} from January 2027` : ''}`],
      ]} />
      {s.persona !== 'aisha' && <div className="stack gsm">
        <h2 className="h4">Last remittance</h2>
        <div className="card stack gxs">
          <div className="row gsm flexwrap"><span className="label grow">November 2026</span><Badge tone="info">Paid, waiting for pension fund administrator (PFA)</Badge></div>
          <span className="small c2 num">{last ? naira(last.pension + last.employer) : 'Your contributions were'} sent to {P.pfa} on 02/12/2026 (you {last ? short(last.pension) : '8%'} + McGeorge {last ? short(last.employer) : '10%'}).</span>
        </div>
      </div>}
      <Alert tone="info">To change your PFA, contact HR. PenCom allows a transfer once a year, and your new PFA starts the move.</Alert>
      <div className="stack gsm">
        {last && <Btn block v="secondary" onClick={() => download('pension-statement')}>Download pension statement</Btn>}
        <Btn block to="/me/pension/extra">{extra ? 'Change additional contribution' : 'Make additional pension contributions'}</Btn>
      </div>
    </Page>
  )
}

export function ExtraPension() {
  const { s, pflag, setPflag } = useApp()
  const nhf = useNhf()
  const nav = useNavigate()
  const P = PENSION[s.persona]
  const [amount, setAmount] = useState(pflag<number>('pensionExtra') ? groupDigits(String(pflag<number>('pensionExtra'))) : '')
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const a = parseNaira(amount)
  const c = contractOf(s.flags, s.persona), pay = c?.pay
  const tax = pay ? taxSaved(c!, a, nhf === 'in') : a * 0.18
  const bht = pay ? pay.basic + pay.housing + pay.transport : 0
  if (done) {
    return (
      <Page title="Make additional pension contributions" back="/me/pension" backLabel="Pension" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Additional pension from January 2027">{naira(a, 0)} a month goes to {P.pfa} on top of your 8%.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Recorded', <span className="num">05/12/2026, 19:20</span>], ['Change or stop', 'At any time in Me › Pension']]} />
        <Btn block to="/me/pension">Back to Pension</Btn>
      </Page>
    )
  }
  const start = () => {
    if (!a) { setErr('Enter the additional monthly amount.'); return }
    if (a > 100000) { setErr('Up to ₦100,000 a month.'); return }
    setPflag('pensionExtra', a); setDone(true)
  }
  return (
    <Page title="Make additional pension contributions" back="/me/pension" backLabel="Pension" width="narrow" bar={<Btn block onClick={start}>Start additional contribution</Btn>}>
      <h1 className="h2 only-mobile">Make additional pension contributions</h1>
      <Field label="Additional monthly amount" required prefix="₦" inputMode="numeric" value={amount} onChange={(v) => { setAmount(groupDigits(v)); setErr('') }} placeholder="10,000" help="On top of your 8%. It is deducted before tax." error={err} />
      {a > 0 && (
        <Details variant="stacked-boxed" rows={[
          ['To your Retirement Savings Account (RSA) each month', <span className="num">{pay ? `${naira(bht * 0.18 + a, 0)} · you ${naira(bht * 0.08 + a, 0)} + McGeorge ${naira(bht * 0.1, 0)}` : `${naira(a, 0)} on top of your 8% and McGeorge’s 10%`}</span>],
          ['Your tax', <span className="num">{naira(tax, 0)} less a month</span>],
          ['Take-home pay', <span className="num">{naira(a - tax, 0)} less a month</span>],
          ['Starts', 'Your January 2027 pay'],
        ]} />
      )}
      <Alert tone="info">You can stop at any time. If you withdraw the additional contributions within 5 years, the tax you saved is charged then.</Alert>
      {pflag<number>('pensionExtra') ? <Btn block v="tertiary" onClick={() => { setPflag('pensionExtra', undefined); nav('/me/pension') }}>Stop additional contribution</Btn> : null}
    </Page>
  )
}

/* ---------------- NHF ---------------- */
export function NhfPage() {
  const { s, person, pflag, setPflag, toast } = useApp()
  const nhf = useNhf(), nhfAmount = useNhfAmount()
  const nav = useNavigate()
  const [step, setStep] = useState<'view' | 'stop' | 'stopped'>('view')
  const [agree, setAgree] = useState(false)
  const [sign, setSign] = useState('')
  const [tried, setTried] = useState(false)
  const full = `${person.first} ${person.last}`
  const c = contractOf(s.flags, s.persona)
  const joined = pflag<string>('nhf') === 'in' && NO_NHF.has(s.persona)
  const taxMore = nhfAmount ? taxSaved(c!, nhfAmount, false) : 0
  const gain = nhfAmount ? `About ${naira(nhfAmount - taxMore)} more per month` : 'A little more each month'
  if (step === 'stopped') {
    return (
      <Page title="National Housing Fund (NHF)" back="/me" backLabel="Me" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="NHF stops from January 2027">Your choice is saved in your file. Your December pay still includes NHF.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Recorded', <span className="num">05/12/2026, 18:55</span>], ['Take-home from January', <span className="num">{gain}</span>]]} />
        <Btn block to="/me">Back to Me</Btn>
      </Page>
    )
  }
  if (step === 'stop') {
    return (
      <Page title="Stop paying into NHF" back="/me/nhf" backLabel="National Housing Fund (NHF)" width="narrow">
        <h2 className="h4">If you stop</h2>
        <Details variant="stacked-boxed" rows={[
          ['From', 'Your January 2027 pay'],
          ['Take-home pay', <span className="num">{gain}{nhfAmount ? `: ${short(nhfAmount)} less NHF, but ${short(taxMore)} more tax` : ''}</span>],
          ['What you have paid', 'Stays in your NHF account. Contact the Federal Mortgage Bank about getting it back.'],
        ]} />
        <div className="card subtle stack gsm">
          <h2 className="h4">Your choice</h2>
          <p className="body">I want McGeorge to stop deducting NHF from my pay from January 2027. I can join again later.</p>
          <Check checked={agree} onChange={setAgree}>I understand that stopping NHF ends my monthly contribution from January 2027</Check>
        </div>
        <div className="stack gsm">
          <Btn block v="danger" disabled={!agree} onClick={() => { setPflag('nhf', 'stopped'); setStep('stopped') }}>Stop NHF</Btn>
          <Btn block v="secondary" onClick={() => setStep('view')}>Keep paying</Btn>
        </div>
      </Page>
    )
  }
  if (nhf !== 'in') {
    const join = () => {
      setTried(true)
      if (!agree || sign.trim().toLowerCase() !== full.toLowerCase()) return
      setPflag('nhf', 'in'); toast({ text: nhf === 'stopped' || NHF_LAST[s.persona] ? 'You are back in NHF from your next pay.' : 'You join NHF from your next pay.', tone: 'success' }); setAgree(false); setSign(''); nav('/me/nhf')
    }
    return (
      <Page title="Join National Housing Fund (NHF)" back="/me" backLabel="Me" width="narrow" bar={<Btn block onClick={join} disabled={!agree}>Join NHF</Btn>}>
        <Details variant="stacked-boxed" rows={[['You are not in NHF', nhf === 'stopped' ? 'Since your January 2027 pay' : NHF_LAST[s.persona] ? 'Since your September 2026 pay' : 'You have not joined']]} />
        <div className="card subtle stack gsm">
          <h2 className="h4">Join NHF</h2>
          <p className="body">I agree that McGeorge Consulting Ltd can deduct 2.5% of my basic pay{nhfAmount ? ` (${short(nhfAmount)} a month)` : ''} and pay it into my NHF account at the Federal Mortgage Bank of Nigeria.</p>
          <Check checked={agree} onChange={setAgree}>I agree to this deduction and to McGeorge paying it to my NHF account</Check>
        </div>
        <Field label="Enter your full name to sign" required value={sign} onChange={setSign} placeholder={full}
          error={tried && sign.trim().toLowerCase() !== full.toLowerCase() ? `Enter your name as it is on your record: ${full}.` : undefined} />
        <p className="small c2">Starts with your next pay. A copy goes to your staff file.</p>
      </Page>
    )
  }
  return (
    <Page title="National Housing Fund (NHF)" back="/me" backLabel="Me" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['Contributing', <span className="num">{joined ? 'From your January 2027 pay' : `Since ${PENSION[s.persona].since}`} · you signed your consent</span>],
        ['Each month', <span className="num">{nhfAmount ? `${naira(nhfAmount)} · ` : ''}2.5% of your basic pay</span>], ['Paid to', 'Federal Mortgage Bank of Nigeria'],
        ...(NHF_NUMBER[s.persona] ? [['NHF number', <span className="num">••••{NHF_NUMBER[s.persona]}</span>] as [string, React.ReactNode]] : []),
      ]} />
      <Alert tone="info">NHF is your choice. It is a savings fund that can help you receive a home loan later, and it lowers your tax a little.</Alert>
      <Btn block v="secondary" onClick={() => { setAgree(false); setStep('stop') }}>Stop paying into NHF</Btn>
    </Page>
  )
}
