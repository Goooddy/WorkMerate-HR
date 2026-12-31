// Head of department · Performance (D5 · 17), Halima's appraisal (D5 · 01, 04, 15, 16) and
// Request a transfer or secondment (D5 · 02, 05, 07 – 12). Shown for Bala Usman, Head of Operations.
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, XCircleIcon, UserSwitchIcon, ArrowUUpLeftIcon, HourglassMediumIcon, ArrowsLeftRightIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, Details, Field, RadioCards, Row, Select, Skeleton, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { APPRAISALS, HALIMA_GOALS, MOVE_TO, MOVE_TO_SALES, NEW_MANAGER, NEW_MANAGER_SALES, NGOZI_APPRAISALS, RATING_WORDS, TRANSFER_STAFF, TRANSFER_STAFF_SALES } from '../../data/hod'
import { ResultHead } from '../common'
import { ActingRows } from './Acting'
import { Checks, Scale } from './parts'
import { useHod } from './state'

export function PerformancePage() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const ap = h.stateOf('appraisal')
  const ngozi = h.me === 'ngozi'
  const prob = h.stateOf('probation')
  type ARow = { id: string; who: string; initials: string; role: string; self: string; yours: string; due: string; status: string; tone: string; to?: string; mobileStatus?: string; mobileSub?: string }
  const rows: ARow[] = ngozi ? NGOZI_APPRAISALS.map((a): ARow => (a.id === 'peace' && prob !== 'none' ? { ...a, to: '/hod/probation/outcome' } : a)) : APPRAISALS.map((a): ARow => a).map((a) => (a.id === 'halima' && ap !== 'none' ? { ...a, yours: 'Sent 04/12', due: 'Done', status: ap === 'waiting' ? 'With HR' : 'Final', tone: ap === 'waiting' ? 'info' : 'success', to: ap === 'waiting' ? a.to : '/hod/performance/outcome' } : a))
  const tr = h.stateOf('transfer')
  const trData = h.sent('transfer')?.data as { staff?: string; from?: string } | undefined
  const trWho = [...TRANSFER_STAFF, ...TRANSFER_STAFF_SALES].find((x) => x.value === trData?.staff)?.label ?? 'Fatima Bako'
  const action = <><Btn v="secondary" block={mobile} icon={<UserSwitchIcon />} onClick={() => nav('/hod/performance/acting')}>Appoint someone to act</Btn><Btn v="secondary" block={mobile} icon={<ArrowsLeftRightIcon />} onClick={() => nav('/hod/performance/transfer')}>Request a transfer or secondment</Btn></>
  return (
    <Page title="Performance" back={mobile ? '/hod/team' : undefined} backLabel="Team" sub={`2026 appraisals and moves for ${ngozi ? 'Sales, Lagos HQ and Kano' : 'Operations, Kano'}. HR balances ratings across departments before anything is final.`} actions={mobile ? undefined : action}>
      {mobile && <div className="stack gsm">{action}</div>}
      <ActingRows />
      {tr !== 'none' && (
        <div className="list">
          <Row lead={<ArrowsLeftRightIcon />} title={`Transfer · ${trWho}`} sub={tr === 'waiting' ? 'With Funke Adeyemi (HR)' : tr === 'rejected' ? 'Not approved by the MD' : `Approved · moves ${trData?.from ?? ''}`}
            end={<Badge tone={tr === 'waiting' ? 'info' : tr === 'rejected' ? 'error' : 'success'}>{tr === 'waiting' ? 'With HR' : tr === 'rejected' ? 'Not approved' : 'Approved'}</Badge>} to="/hod/performance/transfer/outcome" />
        </div>
      )}
      {mobile && <h2 className="label c2">2026 appraisals</h2>}
      {loading ? <Skeleton lines={4} kind={mobile ? 'list' : 'table'} /> : mobile ? (
        <div className="list">
          {rows.map((a) => {
            const sub = a.mobileSub ?? (a.self.startsWith('Sent') ? `${a.role} · self-review ${a.self.toLowerCase()} · ${a.yours.startsWith('Sent') ? 'you: ' + a.yours.toLowerCase() : 'due ' + a.due}` : `${a.role} · self-review not sent yet · due ${a.due}`)
            return <Row key={a.id} title={a.who} sub={<span className="num">{sub}</span>} end={<Badge tone={a.tone}>{'mobileStatus' in a && a.mobileStatus ? a.mobileStatus : a.status}</Badge>} onClick={a.to ? () => nav(a.to!) : undefined} />
          })}
        </div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '32%' }} /><col style={{ width: '16%' }} /><col style={{ width: '16%' }} /><col style={{ width: '12%' }} /><col /></colgroup>
            <thead><tr><th>Name</th><th>Self-review</th><th>Your review</th><th>Due</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className={a.to ? 'click' : undefined} tabIndex={a.to ? 0 : undefined} onClick={() => a.to && nav(a.to)} onKeyDown={(e) => { if (e.key === 'Enter' && a.to) nav(a.to) }}>
                  <td><div className="row gsm"><Avatar initials={a.initials} size="sm" /><div className="stack" style={{ minWidth: 0 }}><span className="label">{a.who}</span><span className="small c2">{a.role}</span></div></div></td>
                  <td className="num">{a.self}</td>
                  <td className="num">{a.yours}</td>
                  <td className="num">{a.due}</td>
                  <td><Badge tone={a.tone || undefined}>{a.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  )
}

/* ---------------- Halima's appraisal ---------------- */
const RECOMMEND = [
  { value: 'step', label: 'Step increase', sub: 'Grade 5, Step 2 → Step 3' },
  { value: 'promo', label: 'Promotion', sub: 'Next grade · needs a vacant role' },
  { value: 'none', label: 'No change' },
  { value: 'plan', label: 'Improvement plan', sub: '3 months, with goals you set' },
]
function MiniScale({ label, value, onChange }: { label: string; value?: number; onChange: (n: number) => void }) {
  return (
    <div className="scale sm" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={value === n} className={cx(value === n && 'on')} onClick={() => onChange(n)}>{n}</button>)}
    </div>
  )
}
export function Appraisal() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [mine, setMine] = useState<number[]>(HALIMA_GOALS.map((g) => g.self))
  const [text, setText] = useState('Reliable and calm with difficult customers. Ready for more responsibility.')
  const [rec, setRec] = useState('step')
  const [tried, setTried] = useState(false)
  const [st] = useState(h.stateOf('appraisal'))
  if (st !== 'none') return <Navigate to="/hod/performance/outcome" replace />
  const overall = Math.round(mine.reduce((a, b) => a + b, 0) / mine.length)
  const send = () => {
    setTried(true)
    if (!text.trim() || !rec) return
    h.send('appraisal', { mine, overall, rec, text: text.trim() })
    h.toast('Sent to HR. Nothing is final until HR balances ratings and the MD signs.')
    nav('/hod/performance', { replace: true })
  }
  const set = (i: number, n: number) => setMine(mine.map((x, j) => (j === i ? n : x)))
  return (
    <Page title="Halima Bello · 2026 appraisal" back="/hod/performance" backLabel="Performance" width="narrow" noHeading bar={<Btn block={mobile} onClick={send}>Send to HR</Btn>}>
      <div className="stack gsm">
        <div className="row gsm wrap-row"><h1 className="h2">Halima Bello · 2026 appraisal</h1><Badge tone="warning">Your review · due 18/12</Badge></div>
        <p className="body c2 num">Customer service officer · Grade 5, Step 2 · self-review sent 04/12/2026</p>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Goals</h2>
        {mobile ? (
          <div className="stack gmd">
            {HALIMA_GOALS.map((g, i) => (
              <div key={g.goal} className="card stack gmd">
                <div className="stack g2xs"><span className="label">{g.goal}</span><span className="small c2 num">{g.result} · Halima: {g.self}</span></div>
                <Scale label="Your score" sub={`Halima gave herself ${g.self}`} value={mine[i]} onChange={(n) => set(i, n)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="table-card">
            <table className="table">
              <colgroup><col style={{ width: '26%' }} /><col style={{ width: '36%' }} /><col style={{ width: '10%' }} /><col /></colgroup>
              <thead><tr><th>Goal</th><th>Result</th><th>Halima</th><th>You</th></tr></thead>
              <tbody>
                {HALIMA_GOALS.map((g, i) => (
                  <tr key={g.goal}>
                    <td className="label">{g.goal}</td>
                    <td className="num">{g.result}</td>
                    <td className="num">{g.self}</td>
                    <td><MiniScale label={`Your score for ${g.goal}`} value={mine[i]} onChange={(n) => set(i, n)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="row gsm wrap-row"><span className="label">Overall rating</span><Badge tone="success">{`${overall} · ${RATING_WORDS[overall]}`}</Badge></div>
      <Field label="Your comments (Halima sees these)" multiline required value={text} onChange={setText} maxLength={1000} count error={tried && !text.trim() ? 'Enter your comments.' : undefined} />
      <fieldset className="plain stack gsm">
        <legend className="label">Recommendation</legend>
        <RadioCards name="rec" value={rec} onChange={setRec} options={RECOMMEND} />
      </fieldset>
      <Alert tone="info">HR balances ratings across departments before anything is final. Halima sees the result only after the MD approves.</Alert>
    </Page>
  )
}
export function AppraisalOutcome() {
  const h = useHod()
  const st = h.stateOf('appraisal')
  const d = h.sent('appraisal')?.data as { overall: number; rec: string } | undefined
  if (st === 'none' || !d) return <Navigate to="/hod/performance/halima" replace />
  const recWords = d.rec === 'step' ? 'step increase to Grade 5, Step 3' : d.rec === 'promo' ? 'promotion to Grade 6' : d.rec === 'plan' ? 'improvement plan' : 'no change'
  if (st === 'waiting') {
    return (
      <Page title="Appraisal sent" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="info" icon={<HourglassMediumIcon />} title="With HR">Funke Adeyemi (HR) balances ratings across departments, then Adebayo Okafor (MD) signs the outcomes.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Halima Bello', <span className="num">{d.overall} · {RATING_WORDS[d.overall]} · {recWords}</span>]]} />
        <Btn block to="/hod/performance">Back to Performance</Btn>
      </Page>
    )
  }
  if (st === 'rejected') {
    return (
      <Page title="HR changed one rating" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="HR changed one rating">Funke Adeyemi changed a rating while balancing Operations against the other departments.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Musa Danjuma', <span className="num">Overall 4 → 3 · Meets expectations</span>], ['Funke’s reason', 'Operations rated well above other departments. Musa’s escalations were over target from July to September.'], ['If you disagree', 'Speak with Funke before the MD signs. Musa sees only the final rating.']]} />
        <div className="stack gsm">
          <Btn block v="secondary" to="/hod/performance">View Musa’s appraisal</Btn>
          <Btn block v="tertiary" to="/hod">Back to Home</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Appraisals are final" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Appraisals are final">Adebayo Okafor (MD) signed the 2026 outcomes. Your team can now see their results.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Halima Bello', <span className="num">{d.overall} · {RATING_WORDS[d.overall]} · {recWords}</span>], ['Pay changes', <span className="num">Start with January 2027 pay</span>], ['Your team', 'Each person sees their result in the app. Anyone whose pay changes receives a letter.']]} />
      <Btn block to="/hod">Back to Home</Btn>
    </Page>
  )
}

/* ---------------- Request a transfer or secondment ---------------- */
interface TrData { kind: string; staff: string; to: string; manager: string; from: string; allowance: string; why: string }
export function Transfer() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const prev = h.get<TrData>('trDraft')
  const [kind, setKind] = useState(prev?.kind === 'secondment' ? 'secondment' : 'transfer')
  const [staff, setStaff] = useState(prev?.staff ?? '')
  const [to, setTo] = useState(prev?.to ?? '')
  const [manager, setManager] = useState(prev?.manager ?? '')
  const [from, setFrom] = useState(prev?.from ?? '')
  const [allowance, setAllowance] = useState(prev?.allowance ?? '150,000.00')
  const sales = h.me === 'ngozi'
  const STAFF = sales ? TRANSFER_STAFF_SALES : TRANSFER_STAFF
  const MOVES = sales ? MOVE_TO_SALES : MOVE_TO
  const MANAGERS = sales ? NEW_MANAGER_SALES : NEW_MANAGER
  const [why, setWhy] = useState(prev?.why ?? (sales ? '' : 'Lagos customer desk is two people short; Fatima asked to move to be nearer family.'))
  const [tried, setTried] = useState(false)
  const [trSt] = useState(h.stateOf('transfer'))
  if (trSt === 'waiting') return <Navigate to="/hod/performance/transfer/outcome" replace />
  const missing = !staff || !to || !manager || !from || !why.trim()
  const send = () => {
    setTried(true)
    if (missing) return
    h.put('sent:transfer', undefined)
    h.send('transfer', { kind, staff, to, manager, from, allowance, why: why.trim() } satisfies TrData)
    h.toast('Transfer request sent to Funke Adeyemi (HR).')
    nav('/hod/performance', { replace: true })
  }
  const person = STAFF.find((s) => s.value === staff)
  const dest = MOVES.find((m) => m.value === to)
  const fatimaLeave = staff === 'fatima' && !h.decided['lv-fatima']
  const checks = (
    <div className="card pad-xl stack gmd">
      <h2 className="h3">Checks</h2>
      {staff && to ? (
        <Checks items={[
          sales
            ? { ok: true, title: `${dest?.label ?? ''} has an approved vacant place`, sub: dest?.sub ?? '' }
            : { ok: true, title: 'Lagos Operations has an approved vacant place', sub: '30 of 32 filled' },
          { ok: true, title: 'Same grade and pay', sub: staff === 'halima' ? 'Grade 5 · Step 2' : 'Grade 5 · Step 1' },
          ...(fatimaLeave ? [{ ok: false, title: 'Her leave on 14/12 – 18/12 is still waiting', sub: 'You can approve it separately' }] : []),
        ]} />
      ) : <p className="body c2">Select the person and where they move to, and the checks show here.</p>}
      <Alert tone="info">Route: you → Funke Adeyemi (HR) → Adebayo Okafor (MD).</Alert>
    </div>
  )
  const form = (
    <>
      <fieldset className="plain stack gsm">
        <legend className="label">Request type</legend>
        <RadioCards name="kind" value={kind} onChange={setKind} options={[{ value: 'transfer', label: 'Transfer' }, { value: 'secondment', label: 'Secondment' }]} />
      </fieldset>
      <div className="form-grid">
        <Select className="full" label="Staff" required value={staff} onChange={setStaff} options={STAFF} placeholder="Select a person" title="Staff" error={tried && !staff ? 'Select a person.' : undefined}
          display={person ? `${person.label} · ${person.sub.replace(' · Customer service officer · ', ' · Customer service officer, ')}` : undefined} />
        <Select label="Move to" required value={to} onChange={setTo} options={MOVES} placeholder="Select a team" title="Move to" error={tried && !to ? 'Select where they move to.' : undefined} />
        <Select label="New line manager" required value={manager} onChange={setManager} options={MANAGERS} placeholder="Select a manager" title="New line manager" error={tried && !manager ? 'Select a manager.' : undefined} />
        <DateField label="From" required value={from} onChange={setFrom} min={new Date(2026, 11, 7)} title="From" error={tried && !from ? 'Enter a date.' : undefined} />
        <Field label="Relocation allowance (one-off)" optional prefix="₦" inputMode="decimal" value={allowance} onChange={setAllowance} help="Paid with January pay" />
        <Field className="full" label="Reason" multiline required value={why} onChange={setWhy} maxLength={500} count error={tried && !why.trim() ? 'Enter a reason.' : undefined} />
      </div>
    </>
  )
  const sub = 'It goes to HR and the MD as a memo. Nothing changes for the person until the date you set.'
  if (mobile) {
    return (
      <Page title="Request a transfer or secondment" back="/hod/performance" backLabel="Performance" sub={sub} bar={<Btn block onClick={send}>Send for approval</Btn>}>
        {form}
        {checks}
      </Page>
    )
  }
  return (
    <Page title="Request a transfer or secondment" back="/hod/performance" backLabel="Performance" bare sub={sub}>
      <div className="cols-main-side">
        <div className="card pad-xl stack glg">
          {form}
          <div className="row end"><Btn onClick={send}>Send for approval</Btn></div>
        </div>
        {checks}
      </div>
    </Page>
  )
}
export function TransferOutcome() {
  const h = useHod()
  const nav = useNavigate()
  const st = h.stateOf('transfer')
  const d = h.sent('transfer')?.data as TrData | undefined
  if (st === 'none' || !d) return <Navigate to="/hod/performance/transfer" replace />
  const who = [...TRANSFER_STAFF, ...TRANSFER_STAFF_SALES].find((s) => s.value === d.staff)?.label ?? 'Fatima Bako'
  const first = who.split(' ')[0]
  const dest = [...MOVE_TO, ...MOVE_TO_SALES].find((m) => m.value === d.to)?.label ?? 'Operations · Lagos HQ'
  const sales = h.me === 'ngozi'
  const her = ['Fatima', 'Chiamaka', 'Aisha', 'Halima', 'Aminat'].includes(first) ? 'her' : 'him'
  const she = her === 'her' ? 'She' : 'He'
  const home = [...TRANSFER_STAFF, ...TRANSFER_STAFF_SALES].find((s) => s.value === d.staff)?.sub.split(' · ').pop() ?? 'Kano'
  if (st === 'waiting') {
    return (
      <Page title="Transfer request" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="info" icon={<HourglassMediumIcon />} title="With HR">Funke Adeyemi (HR) checks it, then it goes to Adebayo Okafor (MD).</ResultHead>
        <Details variant="stacked-boxed" rows={[['Staff', who], ['Move to', dest], ['From', <span className="num">{d.from}</span>]]} />
        <Btn block to="/hod/performance">Back to Performance</Btn>
      </Page>
    )
  }
  if (st === 'rejected') {
    return (
      <Page title="Transfer not approved" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon weight="fill" />} title="Transfer not approved">Adebayo Okafor (MD) did not approve {who}’s move to {dest.split(' · ')[1]}. Nothing changes for {her}.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Adebayo’s reason', sales ? `${home === 'Lagos HQ' ? 'Lagos' : 'Kano'} needs ${her} through the January peak. Please submit a new transfer request from 01/04/2027.` : 'Kano needs her through the January peak. Please submit a new transfer request from 01/04/2027.'], ['What stays the same', `${first} stays in your team in ${home}, on the same grade and pay.`]]} />
        <div className="stack gsm">
          <Btn block onClick={() => { h.put('trDraft', { ...d, from: '01/04/2027' }); h.put('sent:transfer', undefined); nav('/hod/performance/transfer') }}>Submit a new request</Btn>
          <Btn block v="secondary" to="/hod/team">Back to Team</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Transfer approved" back="/hod/performance" backLabel="Performance" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Transfer approved">{who} moves to {dest} on {d.from}. {her === 'her' ? 'Her' : 'His'} transfer letter has been issued.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Approved by', <span className="num">Funke Adeyemi (HR) on 09/12/2026 and Adebayo Okafor (MD) on 10/12/2026</span>],
        ['Transfer letter', <span className="num">MCG/HR/2026/0176 · with a QR code</span>],
        [`On ${d.from}`, d.manager === h.person.first + ' ' + h.person.last ? `${she} stays in your team and you approve ${her} leave.` : `${she} leaves your team. ${d.manager} becomes ${her} manager and approves ${her} leave.`],
      ]} />
      <Btn block to="/hod/team">Back to Team</Btn>
    </Page>
  )
}
