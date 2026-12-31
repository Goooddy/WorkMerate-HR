// Head of department · Appoint someone to act (PRD MOV-01, MOV-03). No Figma frame beyond the "Acting appointment" option
// on Request a transfer or acting role (D5 · 02), so it follows that page's layout (RESERVATIONS).
import { useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, HourglassMediumIcon, UserSwitchIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, Row, Select } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { CANDIDATES, GONE_WHY, POSITIONS, aMonth, actingData, actingMonths, actingPath, actingRules, actingSentBy, actingTotal, clash, isActing, monthsText, payMonth, period, ruleFor, ruleText, type ActingData } from '../../data/acting'
import { addMonths, naira, parseDate, parseNaira, stampOn } from '../../data/dates'
import { DECIDE_AFTER, type Req } from '../../data/requests'
import { stageOf } from '../../data/live'
import { review } from '../../docs'
import { ResultHead } from '../common'
import { Checks } from './parts'
import { useHod } from './state'

const state = (r: Req): [string, string] => (r.status === 'waiting' ? [stageOf(r) === 'md' ? 'With the MD' : 'With HR', 'info'] : r.status === 'approved' ? ['Approved', 'success'] : ['Not approved', 'error'])

/** The appointments this head of department has sent, on Performance. */
export function ActingRows() {
  const h = useHod()
  const list = actingSentBy(h.s.requests, h.me)
  if (!list.length) return null
  return (
    <div className="list">
      {list.map((r) => {
        const d = actingData(r), [word, tone] = state(r)
        return <Row key={r.id} lead={<UserSwitchIcon />} title={`Acting appointment · ${d.name}`} sub={<span className="num">{d.title} · {period(d)}</span>} end={<Badge tone={tone}>{word}</Badge>} to={actingPath(r.id)} />
      })}
    </div>
  )
}

export function AppointActing() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loc = useLocation()
  const again = h.s.requests.find((r) => r.id === (loc.state as { again?: string } | null)?.again && r.persona === h.me)
  const prev = again && actingData(again)
  const [pos, setPos] = useState(prev?.position ?? '')
  const [why, setWhy] = useState(prev?.why ?? '')
  const [staff, setStaff] = useState(prev?.staff ?? '')
  const [from, setFrom] = useState(prev?.from ?? '')
  const [to, setTo] = useState(prev?.to ?? '')
  // Follows the company's rule for the position until the manager enters another amount.
  const [typed, setTyped] = useState(prev && naira(prev.allowance).slice(1))
  const [reason, setReason] = useState(prev?.reason ?? '')
  const [tried, setTried] = useState(false)

  const positions = POSITIONS.filter((p) => p.owner === h.me)
  const position = positions.find((p) => p.id === pos)
  const people = CANDIDATES[h.me].filter((c) => c.label !== position?.holder)
  const person = people.find((c) => c.value === staff)
  const limits = ruleFor(actingRules(h.s.flags), position?.title), max = monthsText(limits.months)
  const allowance = typed ?? (position ? naira(limits.allowance).slice(1) : '')
  const whyNow = position?.gone?.why ?? why
  const a = parseDate(from), b = parseDate(to)
  const amount = parseNaira(allowance)
  const latest = a ? addMonths(from, limits.months) : ''
  const both = a && b && position && person ? clash(h.s.requests, pos, staff, from, to) : undefined
  const taken = both && actingData(both)
  const toErr = !to ? 'Enter the end date.' : a && b && b < a ? 'The end date must be after the start date.' : a && b && b > parseDate(latest)! ? `An acting appointment can last up to ${max}${position ? ` for ${position.title}` : ''}. The latest end date is ${latest}.` : undefined
  const bad = !position || !whyNow || !person || !from || !!toErr || !!both || !amount || !reason.trim()
  const months = !toErr && a && b && amount ? actingMonths({ from, to, allowance: amount }) : []
  const onLeave = position?.leave && a && b && a <= parseDate(position.leave[1])! && b >= parseDate(position.leave[0])!
  const away = person && a && b && h.s.requests.find((r) => r.persona === person.value && r.type === 'leave' && ['waiting', 'approved'].includes(r.status) && r.data?.from && parseDate(String(r.data.from))! <= b && parseDate(String(r.data.to))! >= a)

  const send = () => {
    setTried(true)
    if (bad) return
    const n = Date.now(), id = `ACT-${String(n).slice(-5)}`, no = h.s.requests.filter(isActing).length
    const data: ActingData = {
      position: pos, title: position!.title, where: position!.where, holder: position!.holder, why: whyNow, since: position!.gone?.since ?? '', staff, name: person!.label, staffId: person!.staffId, job: person!.title,
      from, to, allowance: amount, reason: reason.trim(), rule: ruleText(limits), sentAt: stampOn('07/12/2026'), memo: `MCG/HRM/2026/${450 + no}`, letter: `MCG/HR/2026/${String(200 + no).padStart(4, '0')}`,
    }
    h.addRequest({
      id, persona: h.me, type: 'acting', title: 'Acting appointment', sub: `${data.name} · ${data.title} · with HR`, status: 'waiting', waitingOn: 'With HR', to: actingPath(id),
      rejectReason: 'Please recruit for this position instead. The team can share the work until the new holder starts.',
      data: { ...data, autoDecide: h.outcome === 'rejected' ? 'rejected' : 'approved', decideAt: n + DECIDE_AFTER },
    })
    h.toast('Acting appointment sent to Funke Adeyemi (HR).')
    nav(actingPath(id), { replace: true })
  }

  const form = (
    <div className="form-grid">
      <Select className="full" label="Position to fill" required value={pos} onChange={(v) => { setPos(v); setWhy(''); if (positions.find((p) => p.id === v)?.holder === person?.label) setStaff('') }} title="Position to fill" placeholder="Select a position" error={tried && !pos ? 'Select a position.' : undefined}
        options={positions.map((p) => ({ value: p.id, label: `${p.title} · ${p.where}`, sub: p.gone ? `Vacant since ${p.gone.since} · ${p.holder} was ${p.gone.why.toLowerCase()}` : `Held by ${p.holder}` }))} />
      {position && !position.gone && <Select className="full" label={`Reason ${position.holder} is not in the position`} required value={why} onChange={setWhy} title="Reason" placeholder="Select a reason" options={GONE_WHY.map((x) => ({ value: x, label: x }))} help="For approved leave, use “Who covers your work?” on the leave form instead." error={tried && !why ? 'Select a reason.' : undefined} />}
      <Select className="full" label="Person to act" required value={staff} onChange={setStaff} title="Person to act" placeholder="Select a team member" error={tried && !staff ? 'Select a team member.' : undefined}
        options={people.map((c) => ({ value: c.value, label: c.label, sub: `${c.staffId} · ${c.title} · ${c.branch}${c.no ? ` · ${c.no}` : ''}`, disabled: !!c.no }))} />
      <DateField label="Start date" required value={from} onChange={setFrom} min={new Date(2026, 11, 7)} title="Start date" error={tried && !from ? 'Enter the start date.' : undefined} />
      <DateField label="End date" required value={to} onChange={setTo} min={a ?? new Date(2026, 11, 7)} max={a ? parseDate(latest) : undefined} title="End date" help={a ? `Up to ${latest} (${max})` : `Up to ${max}`} error={(tried || to) && toErr ? toErr : undefined} />
      <Field className="full" label="Acting allowance a month" required prefix="₦" inputMode="decimal" value={allowance} onChange={setTyped} help={<span className="num">{position ? `Company rule for ${position.title}: ${naira(limits.allowance)}. ` : 'Select a position to see the company rule. '}Paid on top of normal pay, and taxed. A part month is paid by the day.</span>} error={tried && !amount ? 'Enter the monthly allowance.' : undefined} />
      <Field className="full" label="Reason for the appointment" multiline required value={reason} onChange={setReason} maxLength={500} count error={tried && !reason.trim() ? 'Enter a reason.' : undefined} />
    </div>
  )
  const checks = (
    <div className="card pad-xl stack gmd">
      <h2 className="h3">Checks</h2>
      {position && person ? (
        <Checks items={[
          position.gone ? { ok: true, title: 'The position is vacant', sub: `Since ${position.gone.since}` } : { ok: !!why && !onLeave, title: onLeave ? `${position.holder} has approved leave ${position.leave![0]} – ${position.leave![1]}` : why ? `${position.holder}: ${why.toLowerCase()}` : `Select why ${position.holder} is not in the position`, sub: onLeave ? 'The leave request already names who covers those days' : undefined },
          ...(taken ? [{ ok: false, title: `${taken.name} is already appointed to act as ${taken.title}`, sub: `${period(taken)} · select other dates, or another position or person` }] : a && b && !toErr ? [{ ok: true, title: 'No other acting appointment on these dates' }] : []),
          ...(away ? [{ ok: false, title: `${person.label.split(' ')[0]} has leave on ${away.data!.from} – ${away.data!.to}`, sub: 'The appointment can still go ahead' }] : []),
        ]} />
      ) : <p className="body c2">Select the position and the person, and the checks show here.</p>}
      {months.length > 0 && <Details variant="stacked-boxed" rows={[...months.map((m) => [m.label, <span className="num">{naira(m.amount)}{m.days < 30 ? ` · ${m.days} of 30 days` : ''}</span>] as [string, ReactNode]), ['Total for the period', <b className="num">{naira(actingTotal({ from, to, allowance: amount }))}</b>]]} />}
      <Alert tone="info">Route: you → Funke Adeyemi (HR) → Adebayo Okafor (MD).</Alert>
    </div>
  )
  const sub = 'For a position with no one in it and no approved leave to cover. It goes to HR and the MD as a memo.'
  const problem = tried && both ? <Alert tone="error">{taken!.name} is already appointed to act as {taken!.title} on these dates.</Alert> : null
  if (mobile) {
    return (
      <Page title="Appoint someone to act" back="/hod/performance" backLabel="Performance" sub={sub} bar={<Btn block onClick={send}>Send for approval</Btn>}>
        {form}
        {checks}
        {problem}
      </Page>
    )
  }
  return (
    <Page title="Appoint someone to act" back="/hod/performance" backLabel="Performance" bare sub={sub}>
      <div className="cols-main-side">
        <div className="card pad-xl stack glg">
          {form}
          {problem}
          <div className="row end"><Btn onClick={send}>Send for approval</Btn></div>
        </div>
        {checks}
      </div>
    </Page>
  )
}

export function ActingStatus() {
  const { id } = useParams()
  const h = useHod()
  const nav = useNavigate()
  const r = h.s.requests.find((x) => x.id === id && isActing(x) && x.persona === h.me)
  if (!r) return <Navigate to="/hod/performance" replace />
  const d = actingData(r), first = d.name.split(' ')[0]
  const facts: [string, ReactNode][] = [['Person to act', <>{d.name}</>], ['Position', <>{d.title} · {d.where}</>], ['Period', <span className="num">{period(d)}</span>], ['Acting allowance', <span className="num">{aMonth(d)} · {naira(actingTotal(d))} in total</span>]]
  if (r.status === 'waiting') {
    const md = stageOf(r) === 'md'
    return (
      <Page title="Acting appointment" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="info" icon={<HourglassMediumIcon />} title={md ? 'With the MD' : 'With HR'}>{md ? 'Funke Adeyemi (HR) approved it. Adebayo Okafor (MD) decides next.' : 'Funke Adeyemi (HR) checks it, then it goes to Adebayo Okafor (MD).'}</ResultHead>
        <Details variant="stacked-boxed" rows={[...facts, ['Memo', <span className="num">{d.memo}</span>]]} />
        <Btn block to="/hod/performance">Back to Performance</Btn>
      </Page>
    )
  }
  if (r.status !== 'approved') {
    const by = r.data?.decidedBy === 'hr' ? 'Funke Adeyemi (HR)' : 'Adebayo Okafor (MD)'
    return (
      <Page title="Acting appointment" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon weight="fill" />} title="Acting appointment not approved">{by} did not approve the appointment of {d.name}. Nothing changes for {first}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Reason for the decision', r.rejectReason], ...facts]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/hod/performance/acting', { state: { again: r.id } })}>Submit a new request</Btn>
          <Btn block v="secondary" to="/hod/performance">Back to Performance</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Acting appointment" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Acting appointment approved"><span className="num">{d.name} acts as {d.title} from {d.from} to {d.to}. The letter has been issued.</span></ResultHead>
      <Details variant="stacked-boxed" rows={[...facts, ['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['Letter', <span className="num">{d.letter} · with a QR code</span>], ['Pay', <span className="num">Payroll adds the allowance from {payMonth(actingMonths(d)[0].pay)} pay. It stops after {d.to}.</span>], ['Approvals', `Your approvals do not move to ${first}. To hand them over while you are away, use Delegate Approvals.`]]} />
      <div className="stack gsm">
        <Btn block onClick={() => review('acting-letter', r.id)}>View the letter</Btn>
        <Btn block v="secondary" to="/hod/performance">Back to Performance</Btn>
      </div>
    </Page>
  )
}
