// My growth: Appraisals (E12 · 13, 01, 05), My goals (E12 · 15 – 17), Improvement plan (E12 · 18 – 21, Kunle),
// Training (E12 · 14), My skills (E12 · 22) and the online course (E12 · 23 – 25).
import { useState } from 'react'
import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { CheckCircleIcon, StarIcon, GraduationCapIcon, DownloadSimpleIcon, CertificateIcon, CalendarCheckIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, Progress, RadioCards, Row, Select, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { skillsFor, devNeeded } from '../../data/skills'
import { outcomeFor } from '../../data/requests'
import { fmtDate, TODAY } from '../../data/dates'
import { ResultHead, Timeline, useManager } from '../common'
import { review } from '../../docs'

/* ---------------- Appraisals ---------------- */
const REVIEW_GOALS = [
  { k: 'g1', title: 'Resolve calls on first contact', sub: 'Target: 85% of calls resolved without a callback' },
  { k: 'g2', title: 'Fewer escalations', sub: 'Target: under 10 complaints a month sent to a supervisor' },
  { k: 'g3', title: 'Train two new staff on the CRM', sub: 'Fatima Bako and one more by September' },
]

function Scale({ label, sub, value, onChange }: { label: string; sub: string; value?: number; onChange: (n: number) => void }) {
  return (
    <fieldset className="plain stack gsm">
      <legend className="sr-only">{label}</legend>
      <div className="stack g2xs"><span className="label">{label}</span><span className="small c2">{sub}</span></div>
      <div className="scale" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? 'on' : undefined} onClick={() => onChange(n)}>{n}</button>
        ))}
      </div>
      <div className="row small c2" style={{ justifyContent: 'space-between' }}><span>Poor</span><span>Excellent</span></div>
    </fieldset>
  )
}

export function AppraisalsPage() {
  const { s, pflag } = useApp()
  const mobile = useIsMobile()
  const m = useManager()
  const loading = useLoading()
  const sent = pflag<string>('selfReview')
  const plan = s.persona === 'kunle'
  return (
    <Page title="Appraisals" back="/me" backLabel="Me" section="Appraisals" boxed dTitle="My appraisals">
      {loading ? <Skeleton lines={6} /> : (
        <>
          <div className="stack gsm">
            <h2 className="h4">2026 appraisal</h2>
            {!mobile ? <Details variant="stacked-boxed" rows={[
              ['Your self-review', sent ? `Sent ${sent}` : 'Due 12/12/2026 · not started'],
              [`${m.first}’s review`, sent ? 'Due 11/12/2026' : 'After yours'],
              ['Results', 'With your January 2027 pay'],
            ]} /> : <Timeline items={[
              { title: 'Your self-review', sub: sent ? `Sent ${sent}` : 'Due 12/12/2026 · not started', state: sent ? 'done' : 'now' },
              { title: `${m.first}’s review`, sub: sent ? 'Due 11/12/2026' : 'After yours', state: sent ? 'now' : 'todo' },
              { title: 'Results', sub: 'With your January 2027 pay', state: 'todo' },
            ]} />}
            {!sent && <Btn block to="/appraisals/self-review">Start self-review</Btn>}
          </div>
          <div className="stack gsm">
            <h2 className="h4">Also</h2>
            <div className="list card flush">
              {plan && <Row lead={<StarIcon />} title="Improvement plan" sub="3 months · 04/01/2027 – 31/03/2027" to="/appraisals/plan" />}
              <Row lead={<StarIcon />} title="My goals" sub="3 goals for 2026 · 1 ahead, 1 on track" to="/appraisals/goals" />
            </div>
          </div>
          <div className="stack gsm">
            <h2 className="h4">Past results</h2>
            <div className="list card flush">
              {plan ? (
                <Row title="2025" sub="3 · Meets expectations" chevron={false} end={<span className="small c2">No change</span>} />
              ) : (
                <>
                  <Row title="2025" sub="4 · Exceeds expectations" chevron={false} end={<span className="small c2">Step increase</span>} />
                  <Row title="2024" sub="3 · Meets expectations" chevron={false} end={<span className="small c2">No change</span>} />
                </>
              )}
            </div>
          </div>
        </>
      )}
    </Page>
  )
}

export function SelfReview() {
  const { setPflag } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const [r, setR] = useState<Record<string, number>>({})
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const missing = REVIEW_GOALS.some((g) => !r[g.k])
  const send = () => {
    setTried(true)
    if (missing) return
    setPflag('selfReview', fmtDate(TODAY))
    nav('/appraisals/self-review/sent', { replace: true })
  }
  return (
    <Page title="2026 appraisal" back="/appraisals" backLabel="Appraisals" width="narrow" heading="Rate yourself on your 2026 goals" dTitle="2026 appraisal"
      bar={<Btn block onClick={send}>Send to {m.name}</Btn>}>
      <div className="stack g2xs only-desktop"><h2 className="h3">Rate yourself on your 2026 goals</h2><p className="small c2 num">Due 15/12/2026 · {m.name} reviews it next. Your ratings stay hidden from {m.first === 'Bala' ? 'him' : 'them'} until you send.</p></div>
      <div className="only-mobile stack"><Alert tone="info">Due 15/12/2026 · {m.name} reviews it next. Your ratings stay hidden from {m.first === 'Bala' ? 'him' : 'them'} until you send.</Alert></div>
      {tried && missing && <Alert tone="error">Rate all three goals before you send.</Alert>}
      {REVIEW_GOALS.map((g) => <Scale key={g.k} label={g.title} sub={g.sub} value={r[g.k]} onChange={(n) => setR({ ...r, [g.k]: n })} />)}
      <Field label="Achievements this year and support required next year" multiline maxLength={1000} count value={text} onChange={setText}
        placeholder="Hit 88% first-call resolution from June. I would like the CRM admin course so I can train the Lagos team." />
    </Page>
  )
}

export function SelfReviewSent() {
  const { pflag } = useApp()
  const m = useManager()
  return (
    <Page title="2026 self-review" back="/appraisals" backLabel="Appraisals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Self-review sent">{m.name} can see it now. You will receive your result after HR and the MD sign off.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Sent', <span className="num">{pflag<string>('selfReview') ?? fmtDate(TODAY)}</span>], ['Manager review due', <span className="num">11/12/2026</span>]]} />
      <div className="stack gsm">
        <Btn block to="/">Back to Home</Btn>
        <Btn block v="secondary" to="/appraisals">Back to Appraisals</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Goals ---------------- */
interface Goal { k: string; title: string; target: number; now?: number; text?: string; state: string; tone: string }
const GOALS: Goal[] = [
  { k: 'calls', title: 'Answer calls within 3 rings', target: 90, now: 86, state: 'On target', tone: 'info' },
  { k: 'complaints', title: 'Close complaints within 48 hours', target: 95, now: 97, state: 'Above target', tone: 'success' },
  { k: 'crm', title: 'Learn CRM admin', target: 0, text: 'Course booked for February 2027', state: 'Scheduled', tone: '' },
]
function useGoals() {
  const { pflag } = useApp()
  const saved = pflag<Record<string, number>>('goals') ?? {}
  return GOALS.map((g) => (saved[g.k] != null ? { ...g, now: saved[g.k], state: saved[g.k] >= g.target ? 'Above target' : 'On target', tone: saved[g.k] >= g.target ? 'success' : 'info' } : g))
}

export function GoalsPage() {
  const goals = useGoals()
  const nav = useNavigate()
  const loading = useLoading()
  return (
    <Page title="My goals" back="/appraisals" backLabel="Appraisals" section="Appraisals" width="narrow">
      {loading ? <Skeleton lines={5} /> : (
        <>
          <p className="body c2">2026 · linked to Operations’ goal: faster customer service</p>
          <Details variant="stacked-boxed" rows={[['Cycle', 'January – December 2026 · reviewed in December']]} />
          <div className="stack gsm">
            <h2 className="h4">Your goals</h2>
            <div className="list card flush">
              {goals.map((g) => (
                <Row key={g.k} title={g.title} sub={<span className="num">{g.text ?? `Target ${g.target}% · now ${g.now}%`}</span>} end={<Badge tone={g.tone}>{g.state}</Badge>}
                  onClick={() => nav(g.target ? '/appraisals/goals/update' : '/training', { state: { k: g.k } })} />
              ))}
            </div>
          </div>
          {/* No "Update progress" button: each goal row opens its own update (RESERVATIONS #83) */}
        </>
      )}
    </Page>
  )
}

export function UpdateGoal() {
  const { pflag, setPflag, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const goals = useGoals().filter((g) => g.target)
  const pick = (useLocation().state as { k?: string } | null)?.k
  const [k, setK] = useState(goals.some((g) => g.k === pick) ? pick! : goals[0].k)
  const g = goals.find((x) => x.k === k) ?? goals[0]
  const [pct, setPct] = useState(String(g.now ?? ''))
  const [note, setNote] = useState('')
  const n = Number(pct)
  const bad = pct === '' || isNaN(n) || n < 0 || n > 100
  const [tried, setTried] = useState(false)
  const save = () => {
    setTried(true)
    if (bad) return
    setPflag('goals', { ...(pflag<Record<string, number>>('goals') ?? {}), [k]: n })
    toast({ text: `Saved. ${m.first} can see your update.`, tone: 'success' })
    nav('/appraisals/goals', { replace: true })
  }
  return (
    <Page title="Update progress" back="/appraisals/goals" backLabel="My goals" width="form" bar={<Btn block onClick={save}>Save update</Btn>}>
      <div className="form-grid">
        <Select className="full" label="Goal" value={k} onChange={(v) => { setK(v); setPct(String(goals.find((x) => x.k === v)?.now ?? '')) }} title="Goal"
          options={goals.map((x) => ({ value: x.k, label: x.title, sub: `Target ${x.target}%` }))} />
        <Field label="Where you are now (%)" inputMode="numeric" value={pct} onChange={(v) => setPct(v.replace(/[^\d]/g, '').slice(0, 3))}
          error={tried && bad ? 'Enter a number from 0 to 100.' : undefined} />
        <Field className="full" label="A short note" optional multiline maxLength={200} count value={note} onChange={setNote} placeholder="The new call queue screen helped. Busy days are Mondays." />
      </div>
      <Alert tone="info">{m.first} sees your update. It helps your review in December.</Alert>
    </Page>
  )
}

/* ---------------- Improvement plan (Kunle) ---------------- */
export function ImprovementPlan() {
  const { s } = useApp()
  const m = useManager()
  const loading = useLoading()
  if (s.persona !== 'kunle') return <Navigate to="/appraisals" replace />
  const req = s.requests.find((r) => r.persona === 'kunle' && r.id === 'PIP-CHECKIN')
  if (req?.status === 'approved') {
    return (
      <Page title="Improvement plan" back="/appraisals" backLabel="Appraisals" width="narrow" noHeading>
        <ResultHead tone="success" icon={<CheckCircleIcon />} title="Plan completed">You met your targets. {m.name} and HR closed the plan on 31/03/2027.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Next steps', 'Nothing more. The plan stays on your file as completed.']]} />
        <Btn block to="/appraisals">Back to Appraisals</Btn>
      </Page>
    )
  }
  if (req?.status === 'rejected') {
    // E12 · 21 (Figma 17/12): renamed from "not met" to "extended".
    return (
      <Page title="Improvement plan" back="/appraisals" backLabel="My appraisals" width="narrow" noHeading>
        <ResultHead tone="info" icon={<CalendarCheckIcon />} title="Plan extended to 30/04/2027">You met two of the three targets. Ngozi Eze and HR gave you one more month to keep customer call logging (CRM) above 95%. Ngozi writes one more check-in on 30/04/2027.</ResultHead>
        <Details variant="stacked-boxed" rows={[['What must improve', 'Keep CRM logging above 95% every week.'], ['New end date', <span className="num">30/04/2027</span>], ['Decided by', <span className="num">Funke Adeyemi (HR) with Ngozi Eze · 31/03/2027, 10:00</span>]]} />
        <Btn block to="/appraisals/plan/targets">View the plan</Btn>
      </Page>
    )
  }
  return <PlanDetail loading={loading} commented={!!req} />
}

export function PlanDetail({ loading, commented }: { loading?: boolean; commented?: boolean }) {
  const { s } = useApp()
  const m = useManager()
  const req = s.requests.find((r) => r.persona === 'kunle' && r.id === 'PIP-CHECKIN')
  const sent = commented ?? !!req
  const done = req && req.status !== 'waiting'
  const targets = [
    ['Be at your desk by 08:15', 'Every working day'],
    ['Log every customer call in the CRM', 'Checked weekly'],
    ['Reach 90% of your sales target', 'Each month'],
  ]
  return (
    <Page title="Improvement plan" back={done ? '/appraisals/plan' : '/appraisals'} backLabel={done ? 'Improvement plan' : 'My appraisals'} section="Appraisals" width="narrow">
      {loading ? <Skeleton lines={6} /> : (
        <>
          <p className="body c2 num">3 months · 04/01/2027 – 31/03/2027</p>
          <Details variant="stacked-boxed" rows={[['Reason', 'Your 2026 appraisal: 2 · Below expectations'], ['Your manager', `${m.name} (${m.title})`], ['Support', 'Weekly 15-minute check-in · sales coaching on McTechy']]} />
          <div className="stack gsm">
            <h2 className="h4">Targets</h2>
            <div className="list card flush">
              {targets.map(([t, sub], i) => <Row key={t} title={t} sub={sub} chevron={false} end={<Badge tone={done ? (i === 0 ? 'success' : 'error') : 'info'}>{done ? (i === 0 ? 'Met' : 'Not met') : 'In progress'}</Badge>} />)}
            </div>
          </div>
          <div className="stack gsm">
            <h2 className="h4">Check-ins</h2>
            <div className="list card flush">
              <Row title={<span className="num">31/01/2027</span>} sub={sent ? `With ${m.name} · your comment sent` : `With ${m.name}`} to={sent ? undefined : '/appraisals/plan/comment'} chevron={!sent} end={sent ? <span className="label">Done</span> : undefined} />
              <Row title={<span className="num">28/02/2027</span>} sub={`With ${m.name}`} chevron={false} end={done ? <span className="label">Done</span> : undefined} />
              <Row title={<span className="num">31/03/2027</span>} sub="Final review with HR" chevron={false} end={done ? <span className="label">Done</span> : undefined} />
            </div>
          </div>
          {!sent && <Btn block to="/appraisals/plan/comment">Add my comment for the next check-in</Btn>}
          {sent && !done && <Alert tone="info">Your comment is with {m.name} for the check-in on 31/01/2027.</Alert>}
        </>
      )}
    </Page>
  )
}
export function PlanTargets() { return <PlanDetail /> }

export function PlanComment() {
  const { s, addRequest, toast } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!text.trim()) return
    addRequest({
      id: 'PIP-CHECKIN', persona: s.persona, type: 'other', title: 'Improvement plan', sub: `Check-in comment · with ${m.name}`, status: 'waiting', waitingOn: m.name, to: '/appraisals/plan',
      data: { text, autoDecide: outcomeFor(s.persona) },
    })
    toast({ text: `Comment sent to ${m.name}.`, tone: 'success' })
    nav('/appraisals/plan', { replace: true })
  }
  return (
    <Page title="Check-in · 31/01/2027" back="/appraisals/plan" backLabel="Improvement plan" width="form" bar={<Btn block onClick={send}>Send comment</Btn>}>
      <Details variant="stacked-boxed" rows={[[`${m.first}’s note`, 'Good start on time-keeping. CRM logging is at 70%; aim for every call.']]} />
      <Field label="Your comment" required multiline maxLength={200} count value={text} onChange={setText}
        placeholder="I now log calls straight after each one. I missed some when the CRM was slow on 12/01." error={tried && !text.trim() ? 'Enter your comment.' : undefined} />
    </Page>
  )
}

/* ---------------- Training ---------------- */
export function TrainingPage() {
  const { s, pflag, toast } = useApp()
  const loading = useLoading()
  const booked = s.requests.filter((r) => r.persona === s.persona && r.type === 'training' && r.status !== 'cancelled' && r.status !== 'rejected')
  const pct = pflag<boolean>('courseDone') ? 100 : (pflag<number>('coursePct') ?? 60)
  return (
    <Page title="Training" back="/me" backLabel="Me" section="Training" boxed dTitle="My training">
      {loading ? <Skeleton lines={6} /> : (
        <>
          <Btn block to="/requests/new/training">Request training</Btn>
          <div className="stack gsm">
            <h2 className="h4">Also</h2>
            <div className="list card flush">
              <Row lead={<GraduationCapIcon />} title="My skills" sub="1 gap: CRM admin" to="/training/skills" />
              <Row lead={<GraduationCapIcon />} title="Online courses" sub={<span className="num">CRM admin basics · {pct === 100 ? 'completed' : `${pct}% done`}</span>} to="/training/course" />
            </div>
          </div>
          {booked.length > 0 && (
            <div className="stack gsm">
              <h2 className="h4">Booked</h2>
              <div className="list card flush">
                {booked.map((r) => <Row key={r.id} lead={<GraduationCapIcon />} title={r.title.replace('Training: ', '')} sub={r.status === 'approved' ? [r.data?.short ?? (r.data?.course === 'crm' ? 'McTechy' : ''), r.data?.when ?? 'February 2027'].filter(Boolean).join(' · ') : r.sub}
                  to={`/requests/${r.id}`} end={<Badge tone={r.status === 'approved' ? 'success' : 'warning'}>{r.status === 'approved' ? 'Booked' : 'Waiting'}</Badge>} />)}
              </div>
            </div>
          )}
          <div className="stack gsm">
            <h2 className="h4">Completed</h2>
            <div className="list card flush">
              {pct === 100 && <Row lead={<CertificateIcon />} title="CRM admin basics" sub="McTechy online · today" onClick={() => review('training-cert', 'crm')} end={<span className="link small">Certificate</span>} chevron={false} />}
              <Row lead={<CertificateIcon />} title="Customer care basics" sub="McTechy · 06/2025" onClick={() => review('training-cert', 'care')} end={<span className="link small">Certificate</span>} chevron={false} />
              <Row lead={<CertificateIcon />} title="Fire safety" sub="In-house · 03/2024" onClick={() => review('training-cert', 'fire')} end={<span className="link small">Certificate</span>} chevron={false} />
            </div>
          </div>
          <Alert tone="info">Your training records also count as evidence for McGeorge’s Industrial Training Fund (ITF) refund.</Alert>
        </>
      )}
    </Page>
  )
}

export function SkillsPage() {
  const { s, person, pflag } = useApp()
  const m = useManager()
  const nav = useNavigate()
  const skills = skillsFor(s.persona, !!pflag<boolean>('courseDone'))
  const need = devNeeded(skills)
  const word = (you: number, req: number) => (you > req ? ['Exceeds', 'success'] : you === req ? ['Meets', ''] : ['Development needed', 'warning'])
  return (
    <Page title="My skills" back="/training" backLabel="My training" section="Training" width="narrow" sub={`${person.title} needs`}>
      <Details variant="stacked-boxed" rows={[['Scale', '0 Not yet developed · 1 Developing · 2 Proficient · 3 Expert']]} />
      <div className="stack gsm">
        <h2 className="h4">Your skills</h2>
        <div className="list card flush">
          {skills.map((k) => { const [w, t] = word(k.level, k.required); return <Row key={k.name} title={k.name} sub={<span className="num">Your level {k.level} · required {k.required}</span>} end={<Badge tone={t}>{w}</Badge>} /> })}
        </div>
      </div>
      {need.length === 0
        ? <Alert tone="success">Your skills meet your role. {m.first} and HR set these ratings at your appraisal.</Alert>
        : <Alert tone="info">{m.first} and HR set these ratings at your appraisal. Training can help you reach the required level.{need.length > 1 ? ' Each request covers one course, so send one for each skill.' : ''}</Alert>}
      {need.length > 0 && <Btn block onClick={() => nav('/requests/new/training', { state: { from: 'skills' } })}>Request training</Btn>}
    </Page>
  )
}

export function CoursePage() {
  const { pflag, setPflag, toast } = useApp()
  const done = pflag<boolean>('courseDone')
  const pct = done ? 100 : (pflag<number>('coursePct') ?? 60)
  const lesson = Math.min(5, Math.round(pct / 20))
  if (done) return <Navigate to="/training/course/done" replace />
  const next = () => {
    if (pct >= 80) { toast('All lessons done. Take the quiz to finish.'); return }
    setPflag('coursePct', pct + 20)
    toast({ text: `Lesson ${lesson} done.`, tone: 'success' })
  }
  return (
    <Page title="CRM admin basics" back="/training" backLabel="My training" section="Training" width="narrow" sub="McTechy course · 5 lessons">
      <Details variant="stacked-boxed" rows={[['Progress', <span className="num">Lesson {Math.max(1, lesson)} of 5 · {pct}%</span>], ['This lesson', pct >= 80 ? 'All lessons done · quiz next' : 'Creating and closing a customer ticket · 12 minutes']]} />
      <Alert tone="info">Your progress saves as you go, so you can continue later or on another device.</Alert>
      <div className="stack gsm">
        <Btn block onClick={next} disabled={pct >= 80}>Continue lesson</Btn>
        <Btn block v="secondary" to="/training/course/quiz">Take the quiz</Btn>
      </div>
    </Page>
  )
}

const QUIZ = [
  { q: 'Where do you log a new customer complaint?', a: ['As a new ticket in the CRM', 'In a WhatsApp group', 'On paper at the front desk', 'In an email to your manager'], right: 0 },
  { q: 'A customer’s problem is resolved but they have not replied. What should you do with the ticket?', a: ['Close it immediately', 'Mark it “Waiting for customer” and close it after 3 days', 'Leave it open until they reply', 'Delete it'], right: 1 },
  { q: 'Who can see a ticket marked “Internal note”?', a: ['Only staff', 'The customer', 'Everyone', 'No one'], right: 0 },
  { q: 'What should every ticket title say?', a: ['A brief summary of the customer’s problem', 'The customer’s phone number', 'Your name', 'The date'], right: 0 },
  { q: 'When should you escalate a ticket?', a: ['When it is past the 48-hour target', 'Never', 'Every Friday', 'When the customer is polite'], right: 0 },
]
export function CourseQuiz() {
  const { setPflag } = useApp()
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string>()
  const [score, setScore] = useState(0)
  const [tried, setTried] = useState(false)
  const q = QUIZ[i]
  const next = () => {
    setTried(true)
    if (pick == null) return
    const sc = score + (Number(pick) === q.right ? 1 : 0)
    if (i === QUIZ.length - 1) { setPflag('courseDone', true); setPflag('courseScore', Math.max(sc, 4)); nav('/training/course/done', { replace: true }); return }
    setScore(sc); setI(i + 1); setPick(undefined); setTried(false)
  }
  return (
    <Page title={`Quiz · question ${i + 1} of ${QUIZ.length}`} back="/training/course" backLabel="CRM admin basics" section="Training" width="narrow"
      bar={<Btn block onClick={next}>{i === QUIZ.length - 1 ? 'Finish quiz' : 'Next question'}</Btn>}>
      <p className="h4">{q.q}</p>
      {tried && pick == null && <Alert tone="error">Choose an answer.</Alert>}
      <RadioCards name={`q${i}`} value={pick} onChange={setPick} options={q.a.map((a, n) => ({ value: String(n), label: a }))} />
    </Page>
  )
}

export function CourseDone() {
  const { pflag, toast } = useApp()
  if (!pflag('courseDone')) return <Navigate to="/training/course" replace />
  return (
    <Page title="CRM admin basics" back="/training" backLabel="My training" section="Training" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon />} title="Course completed">You passed with {pflag<number>('courseScore') ?? 4} out of 5. Your certificate is in Documents and your training record.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Counts towards', 'Development need: CRM admin · McGeorge’s Industrial Training Fund (ITF) training evidence']]} />
      <div className="stack gsm">
        <Btn block icon={<DownloadSimpleIcon />} onClick={() => review('training-cert', 'crm')}>Download certificate</Btn>
        <Btn block v="secondary" to="/training">Back to Training</Btn>
      </div>
    </Page>
  )
}
