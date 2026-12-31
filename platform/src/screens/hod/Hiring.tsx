// Head of department · Hiring (D1 · 08), Request a new hire (D3 · 01/03, 05 – 10, 14), sent (D3 · 02/04),
// outcomes (D3 · 11 – 13) and the interview scorecard (R2 · 01 – 03).
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, HourglassMediumIcon, PlusIcon, FileTextIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Details, Field, RadioCards, Row, Select, DateField, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { POSITIONS, REASONS, SCORE_CRITERIA } from '../../data/hod'
import { ALL_POSITIONS, HOD_TEAM } from '../../data/hodOps'
import { supState } from '../../data/rec'
import { ResultHead } from '../common'
import { Scale } from './parts'
import { hrOn, useHod } from './state'
import { review } from '../../docs'

interface ReqData { position: string; reason: string; from: string; notes: string }
const REQ_029 = { role: 'Sales officer', where: 'Kano · Grade 4', places: '1', req: 'Sent 04/12/2026 · with HR', job: 'Not posted yet', stage: 'Waiting for approval', tone: 'warning',
  mobileSub: 'Kano · Grade 4 · sent 04/12/2026 · with Funke Adeyemi (HR) · replaces Tunde Bakare', titleM: 'Sales officer · 1 place', to: undefined as string | undefined }
const pos = (v?: string) => ALL_POSITIONS.find((p) => p.value === v)
const reason = (v?: string) => REASONS.find((r) => r.value === v)
const place = (p: (typeof POSITIONS)[number]) => p.branch === 'Kano' ? 'Kano' : 'Lagos HQ'

/** The requisition this login sent, as a row in the Hiring list. */
function useMyRequisition() {
  const h = useHod()
  const st = h.stateOf('requisition')
  const d = h.sent('requisition')?.data as ReqData | undefined
  if (st === 'none' || !d) return undefined
  const p = pos(d.position)!
  const stage = st === 'waiting' ? ['With HR', 'info'] : st === 'approved' ? ['Approved', 'success'] : st === 'rejected' ? ['Not approved', 'error'] : ['Returned to you', 'warning']
  return {
    role: p.label.split(' · ')[0], where: `${place(p)} · ${p.grade}`, places: '1',
    req: st === 'waiting' ? 'With Funke Adeyemi (HR) since 04/12/2026' : st === 'approved' ? 'Approved 08/12/2026' : st === 'rejected' ? 'Not approved 08/12/2026' : 'Returned 07/12/2026',
    job: st === 'approved' ? 'Being posted by HR' : 'Not posted yet', stage: stage[0], tone: stage[1],
    titleM: `${p.label.split(' · ')[0]} · 1 place`, mobileSub: `${place(p)} · ${p.grade} · ${HOD_TEAM[h.me].ref}`, to: st === 'waiting' ? undefined : '/hod/hiring/outcome',
  }
}

export function HiringPage() {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const mine = useMyRequisition()
  // D1 · 08 (Figma 17/12): requisition 029 (sent 04/12, with HR) is in the list until this login sends its own.
  const h = useHod(), D = HOD_TEAM[h.me]
  const sup = supState(h.s.flags)
  const others = D.reqs.slice(1).map((q) => q.role !== 'Sales supervisor' || !sup.d ? q : {
    ...q, req: sup.line, job: sup.posted ? `Posted ${sup.posted.at.slice(0, 10)}` : 'Not posted yet', stage: sup.posted ? 'Open for applications' : sup.status === 'Returned to Ngozi' ? 'Returned to you' : sup.status, tone: sup.tone,
    mobileSub: `Lagos HQ · Grade 6 · ${sup.line.toLowerCase()} · ${sup.posted ? 'posted' : 'not posted yet'}`,
  })
  const rows = [D.reqs[0], ...(mine ? [mine] : h.me === 'ngozi' ? [REQ_029] : []), ...others] as (typeof D.reqs[number] & { to?: string })[]
  const raise = <Btn icon={<PlusIcon />} onClick={() => nav('/hod/hiring/new')}>Raise a requisition</Btn>
  const info = <Alert tone="info">{D.hiring}</Alert>
  return (
    <Page title="Hiring" back={mobile ? '/hod/team' : undefined} backLabel="Team" sub="Requisitions you have raised and where each job is. HR runs the pipeline; you join the interview panel." actions={mobile ? undefined : raise}>
      {mobile && raise}
      {loading ? <Skeleton lines={3} kind={mobile ? 'list' : 'table'} /> : mobile ? (
        <div className="list">
          {rows.map((r) => <Row key={r.titleM + r.mobileSub} title={r.titleM} sub={<span className="num">{r.mobileSub}</span>} end={<Badge tone={r.tone}>{r.stage}</Badge>} onClick={r.to ? () => nav(r.to!) : undefined} />)}
        </div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '22%' }} /><col style={{ width: '9%' }} /><col style={{ width: '25%' }} /><col style={{ width: '19%' }} /><col /></colgroup>
            <thead><tr><th>Role</th><th>Places</th><th>Requisition</th><th>Job</th><th>Stage</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.role + r.where + r.req} className={r.to ? 'click' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => r.to && nav(r.to)} onKeyDown={(e) => { if (e.key === 'Enter' && r.to) nav(r.to) }}>
                  <td><div className="stack"><span className="label">{r.role}</span><span className="small c2">{r.where}</span></div></td>
                  <td className="num">{r.places}</td>
                  <td className="num">{r.req}</td>
                  <td>{r.job}</td>
                  <td><Badge tone={r.tone}>{r.stage}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {info}
    </Page>
  )
}

/* ---------------- Request a new hire ---------------- */
export function Requisition() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [st] = useState(h.stateOf('requisition'))
  const prev = (h.sent('requisition')?.data ?? h.get('reqDraft')) as ReqData | undefined
  const [position, setPosition] = useState(prev?.position ?? '')
  const [why, setWhy] = useState(prev?.reason ?? '')
  const [from, setFrom] = useState(prev?.from ?? '')
  const [notes, setNotes] = useState(prev?.notes ?? (st === 'returned' || h.me === 'bala' ? '' : 'Must speak Hausa and have field sales experience in Kano markets.'))
  const [tried, setTried] = useState(false)
  if (st === 'waiting' || st === 'approved') return <Navigate to="/hod/hiring" replace />
  const p = pos(position)
  const missing = !position || !why || !from
  const send = () => {
    setTried(true)
    if (missing) return
    h.send('requisition', { position, reason: why, from, notes: notes.trim() })
    // Sending it again after HR sent it back puts it back in Funke's Approvals.
    if (h.me === 'ngozi' && hrOn(h.s, 'req-029')) h.setFlag('hr:dec:req-029', undefined)
    h.put('reqDraft', undefined)
    // D3 · 04: on the computer she goes back to Hiring with a toast; the phone shows the sent screen.
    if (!mobile) { h.toast({ text: `Requisition sent to Funke Adeyemi (HR) as ${HOD_TEAM[h.me].ref}.`, tone: 'success' }); nav('/hod/hiring', { replace: true }) }
    else nav('/hod/hiring/outcome', { replace: true })
  }
  const draft = () => { h.put('reqDraft', { position, reason: why, from, notes }); h.toast('Draft saved. You can continue from Hiring at any time.'); nav('/hod/hiring') }
  const side = p && (
    <div className="stack glg">
      <div className="card pad-xl stack gmd">
        <h2 className="h3">{p.role} · {HOD_TEAM[h.me].dept} · {place(p)}</h2>
        <div className="stat3">
          <div><span className="h2 num">{p.approved}</span><span className="small c2">Approved</span></div>
          <div><span className="h2 num">{p.filled}</span><span className="small c2">Filled</span></div>
          <div><span className={p.vacant ? 'h2 num cs' : 'h2 num'}>{p.vacant}</span><span className="small c2">Vacant</span></div>
        </div>
        <p className="small c2 num">Budget: up to {p.budget} a year for this role. {p.left} is left in the 2027 {HOD_TEAM[h.me].dept} salary budget.</p>
      </div>
      <div className="card pad-xl stack gsm"><h2 className="h3">Approval route</h2><p className="body">You → Funke Adeyemi (HR) → Adebayo Okafor (MD)</p></div>
    </div>
  )
  const form = (
    <>
      {st === 'returned' && <Alert tone="warning" title="Funke Adeyemi (HR) returned this">{(h.me === 'ngozi' ? hrOn(h.s, 'req-029')?.text : undefined) ?? 'Add the main duties so I can write the job advert.'}</Alert>}
      <div className="form-grid">
        <Select label="Position" required value={position} onChange={setPosition} options={HOD_TEAM[h.me].positions.map((x) => ({ value: x.value, label: x.label, sub: x.sub }))} placeholder="Select a position" help="From your department’s approved roles" error={tried && !position ? 'Select a position.' : undefined} title="Position" />
        <Select label="Reason" required value={why} onChange={setWhy} options={HOD_TEAM[h.me].reasons} placeholder="Select a reason" error={tried && !why ? 'Select a reason.' : undefined} title="Reason" />
        <DateField label="Needed from" required value={from} onChange={setFrom} min={new Date(2026, 11, 7)} error={tried && !from ? 'Enter a date.' : undefined} title="Needed from" />
        <Field label="Pay range" value={p ? p.pay : ''} onChange={() => {}} readOnly placeholder="Set by the grade" help={p ? `Set by ${p.grade}. HR can adjust within the band.` : 'Select a position first.'} />
        <Field className="full" label="Additional information for HR" multiline optional value={notes} onChange={setNotes} maxLength={500} count placeholder={st === 'returned' ? 'Add the main duties' : undefined} />
      </div>
      {p?.over && <Alert tone="warning"><span className="num">No vacant place, and {p.over} a year over budget. You can still send it. The MD decides whether to add the place and the budget.</span></Alert>}
    </>
  )
  if (mobile) {
    return (
      <Page title="Request a new hire" back="/hod/hiring" backLabel="Hiring" sub="This goes to HR and the MD as a memo. The job cannot be posted until it is approved."
        bar={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={send}>Send for approval</Btn><Btn block v="secondary" onClick={draft}>Save draft</Btn></div>}>
        {form}
        {side}
      </Page>
    )
  }
  return (
    <Page title="Request a new hire" back="/hod/hiring" backLabel="Hiring" bare sub="This goes to HR and the MD as a memo. The job cannot be posted until it is approved.">
      <div className="cols-main-side">
        <div className="card pad-xl stack glg">
          {form}
          <div className="row gsm end"><Btn v="secondary" onClick={draft}>Save draft</Btn><Btn onClick={send}>Send for approval</Btn></div>
        </div>
        {side ?? <div className="card pad-xl stack gsm"><h2 className="h3">Approval route</h2><p className="body">You → Funke Adeyemi (HR) → Adebayo Okafor (MD)</p></div>}
      </div>
    </Page>
  )
}

export function RequisitionOutcome() {
  const h = useHod()
  const nav = useNavigate()
  const st = h.stateOf('requisition')
  const d = h.sent('requisition')?.data as ReqData | undefined
  if (st === 'none' || !d) return <Navigate to="/hod/hiring" replace />
  const p = pos(d.position)!
  const role = `${p.label.split(' · ')[0].toLowerCase()} for ${place(p)}`
  if (st === 'waiting') {
    return (
      <Page title="Requisition sent" back="/hod/hiring" backLabel="Hiring" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Requisition sent">You will be notified when it is approved and when the job goes live.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Memo', <span className="num">{HOD_TEAM[h.me].ref}</span>], ['Approval route', 'You → Funke Adeyemi (HR) → Adebayo Okafor (MD)'], ['Sent', <span className="num">04/12/2026, 11:20</span>]]} />
        <div className="stack gsm">
          <Btn block to="/hod/memos">View memo</Btn>
          <Btn block v="secondary" to="/hod/hiring">Back to Hiring</Btn>
        </div>
      </Page>
    )
  }
  if (st === 'approved') {
    return (
      <Page title="Requisition approved" back="/hod/hiring" backLabel="Hiring" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Job requisition approved">Adebayo Okafor (MD) approved your {role}. HR can now post the job.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Approved by', <span className="num">Funke Adeyemi (HR) on 07/12/2026 and Adebayo Okafor (MD) on 08/12/2026</span>], ['Memo number', <span className="num">{HOD_TEAM[h.me].ref}</span>], ['Next steps', 'Funke posts the job. You will be asked to join the interview panel.']]} />
        <Btn block to="/hod">Back to Home</Btn>
      </Page>
    )
  }
  if (st === 'rejected') {
    return (
      <Page title="Requisition not approved" back="/hod/hiring" backLabel="Hiring" width="narrow" noHeading>
        <ResultHead tone="error" icon={<XCircleIcon weight="fill" />} title="Requisition not approved">Adebayo Okafor (MD) did not approve the {role}. Nothing has been posted.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Adebayo’s reason', HOD_TEAM[h.me].no], ['What stays the same', 'The vacant place stays in your 2026 plan.'], ['When to reapply', <span className="num">{HOD_TEAM[h.me].again}</span>]]} />
        <div className="stack gsm">
          <Btn block onClick={() => { h.put('sent:requisition', undefined); h.put('reqDraft', d); nav('/hod/hiring/new') }}>Resubmit the requisition</Btn>
          <Btn block v="secondary" to="/hod">Back to Home</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Returned for amendment" back="/hod/hiring" backLabel="Hiring" width="narrow" noHeading>
      <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="Returned for amendment">Funke Adeyemi (HR) requires one amendment before it goes to the MD.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Corrections required', (h.me === 'ngozi' ? hrOn(h.s, 'req-029')?.text : undefined) ?? 'Add the main duties so I can write the job advert.'], ['Requisition', <span className="num">{p.label} · {place(p)} · from {d.from}</span>]]} />
      <div className="stack gsm">
        <Btn block onClick={() => nav('/hod/hiring/new')}>Edit and resubmit</Btn>
        <Btn block v="secondary" to="/hod">Back to Home</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Interview scorecard (R2 · 01 – 03) ---------------- */
const RECS = [{ value: 'hire', label: 'Hire' }, { value: 'maybe', label: 'Maybe' }, { value: 'no', label: 'Do not hire' }]
export function Scorecard() {
  const h = useHod()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const saved = h.get<{ scores: Record<string, number>; rec: string; notes: string }>('scoreDraft')
  const [scores, setScores] = useState<Record<string, number>>(saved?.scores ?? {})
  const [rec, setRec] = useState(saved?.rec ?? '')
  const [notes, setNotes] = useState(saved?.notes ?? 'Strong on retail visits; already knows the Sabon Gari and Kantin Kwari traders. Would need a motorbike allowance.')
  const [tried, setTried] = useState(false)
  // Figma 17/12: Home › Kano interviews opens Ngozi's scorecard for Khadija Umar (R2 · 04).
  if (h.s.flags['rec:invites'] || h.s.persona === 'ngozi') return <Navigate to="/hod/scorecard/khadija" replace />
  if (h.get('scorecard')) return <Navigate to="/hod/scorecard/sent" replace />
  const missing = SCORE_CRITERIA.some((c) => !scores[c.key]) || !rec
  const submit = () => {
    setTried(true)
    if (missing) return
    h.put('scorecard', { scores, rec, notes: notes.trim() })
    h.put('scoreDraft', undefined)
    nav('/hod/scorecard/sent', { replace: true })
  }
  const later = () => { h.put('scoreDraft', { scores, rec, notes }); h.toast('Saved. Finish your scorecard before the panel meets.'); nav('/hod') }
  const scales = (
    <>
      {SCORE_CRITERIA.map((c) => <Scale key={c.key} label={c.title} sub={c.sub} value={scores[c.key]} onChange={(n) => setScores({ ...scores, [c.key]: n })} />)}
      {tried && SCORE_CRITERIA.some((c) => !scores[c.key]) && <span className="small ce">Give a score for each one.</span>}
    </>
  )
  const recBox = (
    <fieldset className="plain stack gsm">
      <legend className="label">Your recommendation <span className="ce">*</span></legend>
      <RadioCards name="rec" value={rec} onChange={setRec} options={RECS} />
      {tried && !rec && <span className="small ce">Select a recommendation.</span>}
    </fieldset>
  )
  const notesF = <Field label="Notes for the panel" multiline optional value={notes} onChange={setNotes} maxLength={1000} count />
  const cv = () => review('cv', 'aisha')
  if (mobile) {
    return (
      <Page title="Interview scorecard" back="/hod" backLabel="Home" bar={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={submit}>Submit scorecard</Btn><Btn block v="secondary" onClick={later}>Save and finish later</Btn></div>}>
        <div className="row gmd person-head"><Avatar initials="AL" /><div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">Aisha Lawal</span><span className="small c2 num">Sales officer · interviewed 16/04/2026, 10:00</span></div></div>
        <Alert tone="info">Other panel members cannot see your scores until you submit.</Alert>
        {scales}
        {recBox}
        {notesF}
        <Btn block v="tertiary" icon={<FileTextIcon />} onClick={cv}>Open her CV</Btn>
      </Page>
    )
  }
  return (
    <Page title="Scorecard for Aisha Lawal" back="/hod" backLabel="Home" bare sub="Interviewed 16/04/2026, 10:00 · your scores stay hidden from the panel until you submit">
      <div className="cols-main-side">
        <div className="card pad-xl stack glg">
          {scales}
          {notesF}
        </div>
        <div className="stack glg">
          <div className="card pad-xl stack gmd">
            <div className="row gmd"><Avatar initials="AL" /><div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">Aisha Lawal</span><span className="small c2">Sales rep at Dangote Group</span></div></div>
            <Btn v="secondary" icon={<FileTextIcon />} onClick={cv}>Open her CV</Btn>
          </div>
          <div className="card pad-xl stack gmd">
            {recBox}
            <Btn block onClick={submit}>Submit scorecard</Btn>
            <Btn block v="tertiary" onClick={later}>Save and finish later</Btn>
          </div>
        </div>
      </div>
    </Page>
  )
}
export function ScorecardSent() {
  const h = useHod()
  const [all, setAll] = useState(false)
  const s = h.get<{ scores: Record<string, number>; rec: string }>('scorecard')
  if (!s) return <Navigate to="/hod/scorecard" replace />
  const vals = Object.values(s.scores)
  const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
  const recWord = RECS.find((r) => r.value === s.rec)?.label ?? ''
  return (
    <Page title="Scorecard sent" back="/hod/hiring" backLabel="Hiring" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Scorecard sent">You can now see the other panel members’ scores for Aisha Lawal.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Your overall', <span className="num">{avg} · {recWord}</span>], ['Panel so far', <span className="num">2 of 3 sent</span>]]} />
      <div className="stack gsm">
        <Btn block onClick={() => setAll(true)}>View all scores</Btn>
        <Btn block v="secondary" to="/hod/hiring">Back to pipeline</Btn>
      </div>
      {all && (
        <Sheet title="Panel scores · Aisha Lawal" onClose={() => setAll(false)}>
          <div className="list">
            <Row title="Ngozi Eze (you)" sub="Head of Sales" end={<span className="label num">{avg} · {recWord}</span>} />
            <Row title="Bisi Alade" sub="Sales supervisor" end={<span className="label num">4.0 · Hire</span>} />
            <Row title="Funke Adeyemi" sub="HR manager" end={<Badge>Not sent yet</Badge>} />
          </div>
          <Btn block v="secondary" onClick={() => setAll(false)}>Close</Btn>
        </Sheet>
      )}
    </Page>
  )
}
