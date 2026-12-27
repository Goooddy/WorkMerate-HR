// HR manager · Performance and learning (Figma "Role · HR manager · 5"): probation (H10 · 01), the 2026 appraisal
// cycle with balancing and the outcomes memo to the MD (H11 · 01 – 06), Kunle's improvement plan final review
// (H11 · 07 – 09), skills matrix (H12 · 01), training plan and Add a course (H12 · 02, 04 – 06), survey results (H12 · 03).
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  CheckCircleIcon, StarIcon, HourglassMediumIcon, GraduationCapIcon, ListChecksIcon, ChatTextIcon, TrendUpIcon, BellIcon, ScalesIcon, DownloadSimpleIcon,
  PaperPlaneTiltIcon, PlusIcon, MagnifyingGlassIcon, CalendarCheckIcon, UsersThreeIcon, ArrowRightIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Field, Kpi, RadioCards, Select, Skeleton, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { naira } from '../../data/dates'
import { ResultHead } from '../common'
import { HR_MEMO_ITEM } from '../../data/hr'
import {
  APR_DEPTS, APR_KPIS, BALANCE_ROWS, KUNLE_CHECKINS, KUNLE_TARGETS, NEW_COURSE, OUTCOMES, PROBATION, RATING_WORDS, SKILLS, SKILLS_COLS, SPREAD, SURVEY,
} from '../../data/hrWork'
import { CHOSEN, DEPTS, KANO_ALL, LAGOS_ALL, ONE_DEPT, PLAN_BUDGET, PLAN_MONTHS, namesText, planOf, plannedTotal, trainees, type AddedCourse, type Audience } from '../../data/training'
import { InfoCard, ReasonSheet, Who } from './parts'
import { mdState, useHr } from './state'
import { download } from '../../docs'

const P = '/hr/performance'

/* ---------------- Hub ---------------- */
export function PerformanceHub() {
  const nav = useNavigate()
  const h = useHr()
  const memo = mdState(h.dec('apr-memo'))
  const plan = h.get<{ status: string }>('plan:kunle')
  const items = [
    { icon: <HourglassMediumIcon />, title: 'Probation', sub: '5 people · Peace Uche’s review due in 14 days', to: `${P}/probation` },
    { icon: <StarIcon />, title: '2026 annual appraisal', sub: memo === 'none' ? (h.dec('apr-memo') ? 'Outcomes memo with the MD' : 'In progress · 131 of 198 self-reviews sent') : memo === 'waiting' ? 'Outcomes memo with the MD' : memo === 'approved' ? 'The MD signed the outcomes' : 'The MD did not sign the outcomes', to: `${P}/appraisal` },
    { icon: <TrendUpIcon />, title: 'Improvement plans', sub: plan ? (plan.status === 'closed' ? 'Kunle Adebisi · closed' : 'Kunle Adebisi · extended to 30/04/2027') : 'Kunle Adebisi · final review due 31/03/2027', to: `${P}/plan/kunle` },
    { icon: <ListChecksIcon />, title: 'Skills matrix', sub: 'Operations, Kano · 5 gaps', to: `${P}/skills` },
    { icon: <GraduationCapIcon />, title: 'Training plan 2027', sub: `Approved by the MD · ${naira(plannedTotal(h.s.flags), 0)} of ${naira(PLAN_BUDGET, 0)} planned`, to: `${P}/training` },
    { icon: <ChatTextIcon />, title: 'Staff engagement survey · December 2026', sub: '138 of 205 answered · closes 11/12/2026', to: `${P}/survey` },
  ]
  return (
    <Page title="Performance and learning" sub="Probation, appraisals, improvement plans, skills, training and surveys." width="form">
      <div className="list card flush">
        {items.map((i) => <button key={i.to} className="lrow" onClick={() => nav(i.to)}><span className="lead-ic">{i.icon}</span><span className="t"><span className="n">{i.title}</span><span className="s num">{i.sub}</span></span><ArrowRightIcon className="chev" /></button>)}
      </div>
    </Page>
  )
}

/* ---------------- Probation (H10 · 01) ---------------- */
export function ProbationPage() {
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const peace = h.s.flags['hod:ngozi.eze@mcgeorgeconsulting.com:sent:probation'] // Ngozi sent her review (HOD screens, same demo room)
  const rows = PROBATION.map((r) => (r[0] === 'Peace Uche' && peace ? [...r.slice(0, 4), 'Ngozi Eze · review sent', 'Review with HR', 'info'] : r))
  return (
    <Page title="Probation" back={P} backLabel="Performance and learning" sub="Managers get a reminder 30 days before each probation ends. No one is confirmed or released without a decision.">
      {loading ? <Skeleton lines={5} kind={mobile ? 'list' : 'table'} /> : mobile ? (
        <div className="list">{rows.map((r) => <div key={r[0]} className="lrow"><span className="t"><span className="n">{r[0]}</span><span className="s num">{r[1]} · ends {r[3]} · {r[4]}</span></span><Badge tone={r[6]}>{r[5]}</Badge></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '22%' }} /><col /><col /><col style={{ width: '24%' }} /><col style={{ width: '20%' }} /></colgroup>
            <thead><tr><th>Staff</th><th>Started</th><th>Probation ends</th><th>Review</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]}><td><div className="stack"><span>{r[0]}</span><span className="small c2">{r[1]}</span></div></td><td className="num">{r[2]}</td><td className="num">{r[3]}</td><td className="num">{r[4]}</td><td><Badge tone={r[6]}>{r[5]}</Badge></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </Page>
  )
}

/* ---------------- Appraisal cycle (H11 · 01) ---------------- */
const MEMO_ITEM = HR_MEMO_ITEM
export function AppraisalPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const memo = h.dec('apr-memo')
  const m = mdState(memo)
  const icons = [<UsersThreeIcon />, <CheckCircleIcon />, <StarIcon />, <HourglassMediumIcon />]
  const actions = (
    <div className="row gsm wrap-row">
      <Btn v="secondary" icon={<BellIcon />} onClick={() => h.toast('Reminders sent to 65 staff who have not started and to Ngozi Eze and Chidi Nwosu.')}>Send reminders</Btn>
      <Btn icon={<ScalesIcon />} onClick={() => nav(`${P}/appraisal/balance`)}>Balance ratings</Btn>
    </div>
  )
  return (
    <Page title="2026 annual appraisal" back={P} backLabel="Performance and learning" sub="Opened 01/12/2026 · self-reviews by 15/12 · manager reviews by 22/12 · results shared 12/01/2027" actions={!mobile ? actions : undefined}>
      <div><Badge tone={memo ? (m === 'approved' ? 'success' : m === 'rejected' ? 'error' : 'info') : 'warning'}>{memo ? (m === 'approved' ? 'Signed by the MD' : m === 'rejected' ? 'Not signed by the MD' : 'With the MD') : 'In progress'}</Badge></div>
      {m === 'approved' && <Alert tone="success" title="The MD signed the outcomes">Adebayo Okafor signed memo MCG/HRM/2026/431. Pay changes go to payroll for January and results are shared on 12/01/2027.</Alert>}
      {m === 'rejected' && <Alert tone="error" title="The MD did not sign the outcomes">Adebayo Okafor returned memo MCG/HRM/2026/431. Please consult him before you resubmit it.</Alert>}
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>{APR_KPIS.map(([l, v], i) => <Kpi key={l} label={l} value={<span className="num">{v}</span>} icon={icons[i]} />)}</div>
      {loading ? <Skeleton lines={5} kind="table" /> : mobile ? (
        <div className="list">{APR_DEPTS.map((d) => <div key={d[0]} className="lrow"><span className="t"><span className="n">{d[0]} · <span className="num">{d[1]}</span></span><span className="s num">Self {d[2]} · manager {d[3]} · {d[4]}</span></span><Badge tone={d[6]}>{d[5]}</Badge></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead><tr><th>Department</th><th>Staff</th><th>Self-reviews</th><th>Manager reviews</th><th>Head</th><th>Status</th></tr></thead>
            <tbody>{APR_DEPTS.map((d) => <tr key={d[0]}><td>{d[0]}</td><td className="num">{d[1]}</td><td className="num">{d[2]}</td><td className="num">{d[3]}</td><td>{d[4]}</td><td><Badge tone={d[6]}>{d[5]}</Badge></td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="small c2">7 staff are not in this cycle: they joined after 30/06/2026 and have a probation review instead.</p>
      {mobile && actions}
    </Page>
  )
}

/* ---------------- Balance ratings (H11 · 02, 04, 05) ---------------- */
interface Changed { to: number; reason: string }
export function BalancePage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [edit, setEdit] = useState<(typeof BALANCE_ROWS)[number] | null>(null)
  const [to, setTo] = useState('3')
  const changed = (id: string) => h.get<Changed>(`apr:${id}`)
  const sent = !!h.dec('apr-memo')
  return (
    <Page title="Balance ratings across departments" back={`${P}/appraisal`} backLabel="2026 annual appraisal" sub="Managers rate differently. Compare before results are final; every change needs a reason the manager sees."
      actions={!mobile ? <Btn onClick={() => nav(`${P}/appraisal/memo`)}>Prepare outcomes memo</Btn> : undefined}>
      {mobile ? (
        <div className="list">{SPREAD.map((r) => <div key={r[0]} className="lrow"><span className="t"><span className="n">{r[0]} · average <span className="num">{r[6]}</span></span><span className="s num">1: {r[1]} · 2: {r[2]} · 3: {r[3]} · 4: {r[4]} · 5: {r[5]}</span></span>{r[7] && <Badge tone={r[7].startsWith('Higher') ? 'warning' : 'success'}>{r[7]}</Badge>}</div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead><tr><th>Department</th>{[1, 2, 3, 4, 5].map((n) => <th key={n} className="num">{n}</th>)}<th>Average</th><th /></tr></thead>
            <tbody>{SPREAD.map((r) => <tr key={r[0]} className={r[0] === 'Company' ? 'total' : undefined}><td className={r[0] === 'Company' ? 'label' : undefined}>{r[0]}</td>{[1, 2, 3, 4, 5].map((i) => <td key={i} className="num">{r[i]}</td>)}<td className="num label">{r[6]}</td><td>{r[7] && <Badge tone={r[7].startsWith('Higher') ? 'warning' : 'success'}>{r[7]}</Badge>}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <Alert tone="warning" title="Operations · 26 rated 5 (29%, company is 20%)" action={<button className="link" onClick={() => h.toast('Message sent to Bala Usman: “May we discuss the Operations ratings before I send the outcomes to the MD?”')}>Discuss with Bala Usman</button>} />
      <section className="stack gsm">
        <h2 className="label c2">Operations · Kano</h2>
        <div className="list card flush">
          {BALANCE_ROWS.map((r) => {
            const c = changed(r.id)
            return (
              <div key={r.id} className="lrow bal-row">
                <span className="t"><span className="n">{r.who}</span><span className="s">{r.role}</span>{c && <span className="s">{c.reason}</span>}</span>
                <span className="small c2 num">Manager {r.mgr}</span>
                <span className="label num">{c ? `Now ${c.to}` : 'No change'}</span>
                {!sent && <button className="link small" onClick={() => { setEdit(r); setTo(String(r.suggest ?? r.mgr)) }}>{c ? 'Edit' : 'Change'}</button>}
              </div>
            )
          })}
        </div>
      </section>
      {mobile && <Btn block onClick={() => nav(`${P}/appraisal/memo`)}>Prepare outcomes memo</Btn>}
      {edit && (
        <ReasonSheet title={`Change ${edit.who}’s rating`} label="Reason (Bala sees it)" button="Change rating" value={edit.reason ?? ''}
          text={`From ${edit.mgr} · ${RATING_WORDS[edit.mgr]} to ${to} · ${RATING_WORDS[Number(to)]}. Bala Usman sees your reason. ${edit.who.split(' ')[0]} sees only the final rating.`}
          onClose={() => setEdit(null)} onDone={(reason) => { h.put(`apr:${edit.id}`, { to: Number(to), reason }); setEdit(null); nav(`${P}/appraisal/balance/${edit.id}`) }}>
          <Select label="New rating" required value={to} onChange={setTo} options={[1, 2, 3, 4, 5].filter((n) => n !== edit.mgr).map((n) => ({ value: String(n), label: `${n} · ${RATING_WORDS[n]}` }))} />
        </ReasonSheet>
      )}
    </Page>
  )
}

export function RatingChanged({ id }: { id: string }) {
  const h = useHr()
  const r = BALANCE_ROWS.find((x) => x.id === id)
  const c = h.get<Changed>(`apr:${id}`)
  if (!r || !c) return <Navigate to={`${P}/appraisal/balance`} replace />
  return (
    <Page title="Appraisal" back={`${P}/appraisal/balance`} backLabel="Balance ratings" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`${r.who}’s rating is now ${c.to}`}>Bala Usman sees your reason and can discuss it with you before the MD signs.{r.id !== 'halima' ? ' Halima Bello’s 4 stays as Bala gave it.' : ''}</ResultHead>
      <Details variant="stacked-boxed" rows={[['Was', `${r.mgr} · ${RATING_WORDS[r.mgr]}`], ['Now', `${c.to} · ${RATING_WORDS[c.to]}`], ['Your reason', c.reason]]} />
      <Btn block to={`${P}/appraisal/balance`}>Back to balancing</Btn>
    </Page>
  )
}

/* ---------------- Outcomes memo (H11 · 03, 06) ---------------- */
export function OutcomesMemo() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const sent = !!h.dec('apr-memo')
  const send = () => { h.decide(MEMO_ITEM, 'approved'); nav(`${P}/appraisal/memo/sent`, { replace: true }) }
  const buttons = <><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('outcomes')}>Download list (Excel)</Btn><Btn icon={<PaperPlaneTiltIcon />} disabled={sent || !h.s.online} onClick={send}>{sent ? 'Sent to the MD' : 'Send memo to Adebayo Okafor'}</Btn></>
  return (
    <Page title="Send outcomes to the MD" back={`${P}/appraisal/balance`} backLabel="2026 annual appraisal" sub="Draft · MCG/HRM/2026/431. One memo for the whole cycle. The MD’s signature is also the second approval for the pay changes in it."
      actions={!mobile ? <div className="row gsm">{buttons}</div> : undefined} bar={mobile ? <div className="stack gsm" style={{ width: '100%' }}>{buttons}</div> : undefined}>
      {mobile ? (
        <div className="list">{[...OUTCOMES, ['All', '196', '+₦975,000.00', 'After the MD signs']].map((o) => <div key={o[0]} className="lrow"><span className="t"><span className="n">{o[0]} · <span className="num">{o[1]}</span></span><span className="s num">{o[2]} a month · {o[3]}</span></span></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead><tr><th>Outcome</th><th>Staff</th><th>Extra cost a month</th><th>From</th></tr></thead>
            <tbody>
              {OUTCOMES.map((o) => <tr key={o[0]}><td>{o[0]}</td><td className="num">{o[1]}</td><td className="num">{o[2]}</td><td className="num">{o[3]}</td></tr>)}
              <tr className="total"><td className="label">All</td><td className="num label">196</td><td className="num label">+₦975,000.00</td><td>After the MD signs</td></tr>
            </tbody>
          </table>
        </div>
      )}
      <Alert tone="info">Each person receives their result and, if their pay changes, a letter with a QR code. Pay changes go to payroll for January, and the 6 improvement plans are set up with their managers.</Alert>
    </Page>
  )
}

export function OutcomesSent() {
  return (
    <Page title="Appraisal" back={`${P}/appraisal`} backLabel="2026 appraisal" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Sent to the MD">Adebayo Okafor (MD) signs it. His signature is also the second approval for the pay changes.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Memo', 'MCG/HRM/2026/431 · 2026 appraisal outcomes'], ['People', <span className="num">196 · extra ₦975,000.00 a month from January 2027</span>], ['Improvement plans', <span className="num">6 · start 04/01/2027</span>], ['Results shared', <span className="num">12/01/2027</span>]]} />
      <Btn block to={`${P}/appraisal`}>Back to the appraisal cycle</Btn>
    </Page>
  )
}

/* ---------------- Kunle's improvement plan (H11 · 07 – 09) ---------------- */
interface PlanDec { status: 'closed' | 'extended' | 'referred'; note: string; improve?: string; end?: string }
export function KunlePlan() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const d = h.get<PlanDec>('plan:kunle')
  const [choice, setChoice] = useState('close')
  const [note, setNote] = useState('Well done, Kunle. The plan is closed.')
  const [improve, setImprove] = useState('Keep CRM logging above 95% every week.')
  const [tried, setTried] = useState(false)
  if (d && d.status !== 'referred') return <Navigate to={`${P}/plan/kunle/done`} replace />
  const pick = (v: string) => { setChoice(v); setNote(v === 'close' ? 'Well done, Kunle. The plan is closed.' : v === 'extend' ? 'Good progress. One more month to show CRM logging stays high.' : '') }
  const label = choice === 'close' ? 'Close the plan' : choice === 'extend' ? 'Extend the plan' : 'Refer to employee relations'
  const go = () => {
    setTried(true)
    if (!note.trim() || (choice === 'extend' && !improve.trim())) return
    if (choice === 'refer') { h.put('plan:kunle', { status: 'referred', note }); h.toast('Kunle’s plan was referred to employee relations. A case is opened for you.'); nav('/hr/relations'); return }
    h.put('plan:kunle', { status: choice === 'close' ? 'closed' : 'extended', note: note.trim(), improve: improve.trim(), end: '30/04/2027' })
    nav(`${P}/plan/kunle/done`, { replace: true })
  }
  const btn = <Btn block={mobile} v={choice === 'refer' ? 'danger' : 'primary'} disabled={!h.s.online} onClick={go}>{label}</Btn>
  return (
    <Page title="Kunle Adebisi · improvement plan" back={P} backLabel="Improvement plans" width="form" sub="Sales officer · Lagos · 04/01/2027 – 31/03/2027 · from his 2026 appraisal (2 · Below expectations)"
      bar={mobile ? <div className="row gsm ap-bar">{btn}</div> : undefined}>
      <InfoCard title="Targets at the end">
        <ul className="check-list" role="list">{KUNLE_TARGETS.map(([t, s]) => <li key={t} className="check-result ok"><CheckCircleIcon weight="fill" aria-label="Met" /><span className="stack g2xs"><span className="label">{t}</span><span className="small c2 num">{s}</span></span></li>)}</ul>
      </InfoCard>
      <InfoCard title="Ngozi Eze’s check-ins (Kunle sees these)" rows={KUNLE_CHECKINS.map(([k, v]) => [k, v])} />
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Final review with Ngozi · 31/03/2027</h2>
        <RadioCards name="plan" value={choice} onChange={pick} options={[
          { value: 'close', label: 'Close the plan', sub: 'Targets met · nothing more goes on his record' },
          { value: 'extend', label: 'Extend by 1 month', sub: 'New end date 30/04/2027 · state what must improve' },
          { value: 'refer', label: 'Refer to employee relations', sub: 'Only if targets were clearly missed' },
        ]} />
        {choice === 'extend' && <Field label="What must improve" required value={improve} onChange={setImprove} error={tried && !improve.trim() ? 'State what must improve.' : undefined} />}
        <Field label="Your note (Kunle and Ngozi see it)" required multiline value={note} onChange={setNote} maxLength={500} count error={tried && !note.trim() ? 'Add a note.' : undefined} />
        {!mobile && <div className="row gsm">{btn}</div>}
      </section>
    </Page>
  )
}

export function KunlePlanDone() {
  const h = useHr()
  const d = h.get<PlanDec>('plan:kunle')
  if (!d || d.status === 'referred') return <Navigate to={`${P}/plan/kunle`} replace />
  const closed = d.status === 'closed'
  return (
    <Page title="Improvement plan" back={P} backLabel="Improvement plans" width="narrow" noHeading>
      <ResultHead tone="success" icon={closed ? <CheckCircleIcon weight="fill" /> : <CalendarCheckIcon />} title={closed ? 'Kunle’s improvement plan is closed' : 'Plan extended to 30/04/2027'}>
        {closed ? 'Kunle and Ngozi have been notified. Nothing more goes on his record.' : 'Kunle and Ngozi see what must improve. Ngozi writes one more check-in on 30/04/2027.'}
      </ResultHead>
      <Details variant="stacked-boxed" rows={closed
        ? [['Outcome', 'Targets met · plan closed'], ['Your note', d.note], ['Closed by', <span className="num">Funke Adeyemi (HR) with Ngozi Eze · 31/03/2027, 10:00</span>], ['Next', '2027 appraisal cycle']]
        : [['What must improve', d.improve ?? ''], ['New end date', <span className="num">30/04/2027</span>], ['Decided by', <span className="num">Funke Adeyemi (HR) with Ngozi Eze · 31/03/2027, 10:00</span>]]} />
      <Btn block to={P}>Back to improvement plans</Btn>
    </Page>
  )
}

/* ---------------- Skills matrix (H12 · 01) ---------------- */
export function SkillsPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const gap = (v: string) => v.includes('needs')
  const actions = <div className="row gsm wrap-row"><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('skills')}>Export</Btn><Btn icon={<GraduationCapIcon />} onClick={() => nav(`${P}/training`)}>Turn gaps into a training plan</Btn></div>
  return (
    <Page title="Skills · Operations, Kano" back={P} backLabel="Performance and learning" sub="0 Not yet developed · 1 Developing · 2 Proficient · 3 Expert. Gaps against what each role needs are shown in amber." actions={!mobile ? actions : undefined}>
      {mobile ? (
        <div className="list">{SKILLS.map(([n, r, v]) => <div key={n} className="lrow"><span className="t"><span className="n">{n}</span><span className="s">{r}</span><span className="s num">{v.map((x, i) => `${SKILLS_COLS[i]} ${x}`).join(' · ')}</span></span>{v.some(gap) && <Badge tone="warning">{`${v.filter(gap).length} gap${v.filter(gap).length > 1 ? 's' : ''}`}</Badge>}</div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '24%' }} /></colgroup>
            <thead><tr><th>Staff</th>{SKILLS_COLS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{SKILLS.map(([n, r, v]) => <tr key={n}><td><div className="stack"><span>{n}</span><span className="small c2">{r}</span></div></td>{v.map((x, i) => <td key={i} className="num">{gap(x) ? <Badge tone="warning">{x}</Badge> : x}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <Alert tone="warning">5 gaps. 2 people need first aid level 1; McGeorge’s rule is at least 2 trained first aiders on every Kano shift.</Alert>
      {mobile && actions}
    </Page>
  )
}

/* ---------------- Training plan (H12 · 02, 04 – 06) ---------------- */
export function TrainingPlan() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const rows = planOf(h.s.flags)
  const newest = rows.filter((r) => r.added).at(-1)?.id
  const add = <Btn icon={<PlusIcon />} onClick={() => nav(`${P}/training/add`)}>Add a course</Btn>
  return (
    <Page title="Training plan 2027" back={P} backLabel="Performance and learning" sub={`Approved by the MD on 03/12/2026 · budget ${naira(PLAN_BUDGET, 0)} · ${naira(plannedTotal(h.s.flags), 0)} planned so far`} actions={!mobile ? add : undefined}>
      {mobile ? (
        <div className="list">{rows.map((r) => <div key={r.id} className="lrow"><span className="t"><span className="n">{r.course}</span><span className="s num">{r.provider} · {r.who} · {r.when} · {naira(r.cost)}</span><span className="s">{r.evidence}</span></span></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '26%' }} /><col style={{ width: '20%' }} /><col style={{ width: '12%' }} /><col style={{ width: '14%' }} /><col /></colgroup>
            <thead><tr><th>Course</th><th>Participants</th><th>When</th><th>Cost</th><th>ITF evidence</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id} className={cx(r.id === newest && 'sel')}><td><div className="stack"><span>{r.course}</span><span className="small c2">{r.provider}</span></div></td><td>{r.who}</td><td className="num">{r.when}</td><td className="num">{naira(r.cost)}</td><td>{r.evidence}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <Alert tone="info" title="Industrial Training Fund (ITF) refund claim">McGeorge paid ₦7,890,000 to the ITF for 2026. Employers who train their staff can claim part of it back with evidence of the training. The claim pack collects attendance lists and certificates from this plan.</Alert>
      {mobile && add}
    </Page>
  )
}

export function AddCourse() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const plan = planOf(h.s.flags)
  // The form opens with the design's example. Once that course is in the plan, it opens empty.
  const [f, setF] = useState(() => (plan.some((c) => c.course === NEW_COURSE.course) ? { course: '', provider: '', who: '', when: '', cost: '', evidence: '' } : NEW_COURSE))
  const [dept, setDept] = useState('')
  const [people, setPeople] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [tried, setTried] = useState(false)
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const req = (v: string) => (tried && !v.trim() ? 'This field is required.' : undefined)
  const cost = Number(f.cost.replace(/[^\d.]/g, ''))
  // No cost is fine for an in-house course, but it has to be entered as 0.
  const noCost = !/\d/.test(f.cost) || Number.isNaN(cost)
  const same = plan.find((c) => c.course.toLowerCase() === f.course.trim().toLowerCase() && c.month === f.when)
  const found = f.who === CHOSEN ? trainees(h.s.flags).filter((x) => `${x.name} ${x.sub}`.toLowerCase().includes(q.trim().toLowerCase())) : []
  const save = () => {
    setTried(true)
    if (Object.values(f).some((v) => !v.trim()) || noCost || same || (f.who === ONE_DEPT && !dept) || (f.who === CHOSEN && !people.length)) return
    const aud: Audience = f.who === LAGOS_ALL ? { branch: 'Lagos' } : f.who === KANO_ALL ? { branch: 'Kano' } : f.who === ONE_DEPT ? { dept } : { people }
    const t = Date.now(), key = `course:c${t.toString(36)}`
    const c: AddedCourse = { ...f, course: f.course.trim(), provider: f.provider.trim(), who: f.who === ONE_DEPT ? `All ${dept} staff` : f.who === CHOSEN ? namesText(people) : f.who, cost: String(cost), aud, t }
    h.put(key, c)
    h.toast({ text: `${c.course} added. Planned so far: ${naira(plannedTotal(h.s.flags) + cost, 0)} of ${naira(PLAN_BUDGET, 0)}.`, undo: () => h.put(key, undefined) })
    nav(`${P}/training`, { replace: true })
  }
  const buttons = <><Btn v="secondary" onClick={() => nav(`${P}/training`)}>Cancel</Btn><Btn onClick={save}>Add to plan</Btn></>
  return (
    <Page title="Add a course" back={`${P}/training`} backLabel="Training plan 2027" width="form" sub="Courses in the plan collect attendance lists and certificates for the Industrial Training Fund (ITF) refund claim."
      actions={!mobile ? <div className="row gsm">{buttons}</div> : undefined} bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      <div className="form-grid">
        <Field label="Course" required value={f.course} onChange={set('course')} error={req(f.course) ?? (tried && same ? `${same.course} is already in the plan for ${f.when}.` : undefined)} />
        <Field label="Provider" required value={f.provider} onChange={set('provider')} error={req(f.provider)} />
        <Select className={f.who === CHOSEN ? 'full' : undefined} label="Participants" required value={f.who} onChange={set('who')} error={req(f.who)} help="They can request this course from their own account" options={[
          { value: LAGOS_ALL, label: 'All Lagos HQ staff', sub: '148 people' }, { value: KANO_ALL, label: 'All Kano branch staff', sub: '57 people' },
          { value: ONE_DEPT, label: 'One department', sub: 'Choose next' }, { value: CHOSEN, label: 'Choose people', sub: 'Search by name' },
        ]} />
        {f.who === ONE_DEPT && <Select label="Department" required value={dept} onChange={setDept} error={req(dept)} options={DEPTS.map((x) => ({ value: x, label: x }))} />}
        {f.who === CHOSEN && (
          <div className={cx('full field', tried && !people.length && 'error')} role="group" aria-label="People">
            <span className="field-label">People<span className="req" aria-hidden>*</span></span>
            <label className="filter-search" style={{ width: '100%' }}><MagnifyingGlassIcon size={16} /><input placeholder="Search by name or job title" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <div className="card pick-list">
              {found.map((x) => <Check key={x.name} checked={people.includes(x.name)} sub={x.sub} onChange={(v) => setPeople(v ? [...people, x.name] : people.filter((n) => n !== x.name))}>{x.name}</Check>)}
              {!found.length && <p className="body c2">No one matches “{q}”.</p>}
            </div>
            <span className="field-help num">{people.length ? `${people.length} selected: ${people.join(', ')}` : tried ? 'Select at least one person.' : 'No one selected'}</span>
          </div>
        )}
        <Select label="When" required value={f.when} onChange={set('when')} error={req(f.when)} options={PLAN_MONTHS.map((x) => ({ value: x, label: x }))} />
        <Field label="Cost" required prefix="₦" inputMode="decimal" value={f.cost} onChange={set('cost')} error={tried && noCost ? 'Enter the cost.' : undefined} />
        <Select label="ITF evidence" required value={f.evidence} onChange={set('evidence')} error={req(f.evidence)} options={['Attendance list after', 'Certificate after', 'Attendance from the app'].map((x) => ({ value: x, label: x }))} />
      </div>
    </Page>
  )
}

/* ---------------- Survey results (H12 · 03) ---------------- */
export function SurveyPage() {
  const h = useHr()
  const mobile = useIsMobile()
  const dl = <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('survey', undefined, 'Comments stay without names.')}>Download (Excel)</Btn>
  return (
    <Page title="Staff engagement survey · December 2026" back={P} backLabel="Performance and learning" sub="138 of 205 answered (67%) · closes 11/12/2026 · average out of 5" actions={!mobile ? dl : undefined}>
      <div><Badge tone="info">Open</Badge></div>
      {mobile ? (
        <div className="list">{SURVEY.map((r) => <div key={r[0]} className="lrow"><span className="t"><span className="n">{r[0]} · <span className="num">{r[1]}</span></span><span className="s num">{r[3] === '—' ? r[2] : `Workload ${r[2]} · tools ${r[3]} · would recommend ${r[4]}`}</span></span></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead><tr><th>Group</th><th>Answered</th><th>Workload</th><th>Tools</th><th>Would recommend</th></tr></thead>
            <tbody>{SURVEY.map((r) => <tr key={r[0]} className={r[0] === 'Everyone' ? 'total' : undefined}><td className={r[0] === 'Everyone' ? 'label' : undefined}>{r[0]}</td><td className="num">{r[1]}</td>
              {r[3] === '—' ? <td colSpan={3} className="small c2">{r[2]}</td> : <><td className={cx('num', Number(r[2]) < 3 && 'warn-txt')}>{r[2]}</td><td className="num">{r[3]}</td><td className="num">{r[4]}</td></>}</tr>)}</tbody>
          </table>
        </div>
      )}
      <InfoCard title="Written comments"><p className="body">The most common topic in comments was power cuts at the Kano branch (11 comments). Comments are shown without names and with details that could identify someone removed.</p></InfoCard>
      {mobile && dl}
    </Page>
  )
}
