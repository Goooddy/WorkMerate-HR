// AI recruitment (R14 · 01 – 11), behind its add-on switch (account.ai, login rec.ai@). AI never decides: it only sorts,
// reads and drafts. No AI path moves, rejects or messages a candidate (PRD AIR-05); people press every button that does.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { SparkleIcon, LockIcon, CheckCircleIcon, ExamIcon, HourglassMediumIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Field, Row, Select, Sheet } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { AI_CV, AI_ORDER, AI_WHY, KNOCKOUT_RULES, TESTS } from '../../data/rec'
import { RecLocked } from './Jobs'
import { useRec } from './state'
import { REC_DECIDE_AFTER } from './story'

const DOES: [string, string][] = [
  ['Reads CVs', 'Education, National Youth Service Corps (NYSC) status, certificates, experience, skills'],
  ['Suggests a score', 'Against the job’s must-haves and nice-to-haves, with a reason in plain words'],
  ['Knockout questions', 'Flags answers like “lives outside Kano” for you to check'],
  ['Tests', 'Sends an aptitude test and marks it'],
  ['Interview summaries', 'Drafts one from the panel’s notes for you to edit'],
]
const NEVER: [string, string][] = [
  ['Never rejects anyone or sends a decision', 'Only a person can move, reject or make an offer'],
  ['Leaves these out of scoring', 'Age, gender, state of origin, religion and photos'],
  ['Only scores people who agreed', 'Candidates tick a box on the form; anyone can ask for a person only'],
]

/* ---------------- R14 · 01 – 02 Locked, or its rules ---------------- */
export function AiPage() {
  const r = useRec()
  const mobile = useIsMobile()
  const [what, setWhat] = useState(false)
  if (r.locked) return <RecLocked title="Candidates" />
  if (!r.ai) {
    return (
      <Page title="AI recruitment" back="/rec/candidates" backLabel="Candidates" width="form">
        <div className={mobile ? 'stack glg' : 'card pad-xl stack glg'}>
          <Empty icon={<LockIcon />} title="AI recruitment is an add-on" action={<Btn v="secondary" onClick={() => setWhat(true)}>See what it does</Btn>}>
            It reads CVs into fields, suggests scores with plain reasons and drafts interview summaries. It never rejects anyone. Funke Adeyemi or your admin can turn it on.
          </Empty>
          <Alert tone="info">Before it’s turned on, a data protection impact assessment is done, as the Nigeria Data Protection Act 2023 (NDPA) asks.</Alert>
        </div>
        {what && (
          <Sheet title="What AI recruitment does" onClose={() => setWhat(false)}>
            <Details variant="stacked-boxed" rows={DOES} />
            <p className="small c2">It never rejects anyone or sends a decision. Only a person can move, reject or make an offer.</p>
            <Btn block v="secondary" onClick={() => setWhat(false)}>Close</Btn>
          </Sheet>
        )}
      </Page>
    )
  }
  return (
    <Page title="AI recruitment" back="/rec/candidates" backLabel="Candidates" width="form">
      <Alert tone="success" icon={<CheckCircleIcon />}><span className="num">Turned on by Funke Adeyemi on 10/12/2026. It works on jobs posted from now on.</span></Alert>
      <section className="stack gsm">
        <h2 className="body c2">What AI never does</h2>
        <div className="list card flush">{NEVER.map(([t, s]) => <Row key={t} lead={<SparkleIcon />} leadPlain title={t} sub={s} chevron={false} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="body c2">What it does</h2>
        <Details variant="stacked-boxed" rows={DOES} />
      </section>
    </Page>
  )
}

/** The line on a job's pipeline that leads to the suggested order and the set-up (R14 · 03, 05). */
export function AiStrip({ job }: { job: string }) {
  const r = useRec()
  const nav = useNavigate()
  if (!r.ai || job !== '029') return null
  return (
    <div className="card stack gsm">
      <div className="row gsm"><SparkleIcon className="cb" aria-hidden /><span className="label grow">AI suggests an order for this job</span></div>
      <div className="row gsm wrap-row">
        <Btn size="sm" onClick={() => nav('/rec/jobs/029/suggested')}>See the suggested order</Btn>
        <Btn size="sm" v="secondary" onClick={() => nav('/rec/jobs/029/ai')}>AI set-up</Btn>
      </div>
    </div>
  )
}

/* ---------------- R14 · 03 – 04 Set-up for a job ---------------- */
export function AiSetup() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const saved = r.get<{ live: string; start: string; pay: string }>('aiset')
  const [live, setLive] = useState(saved?.live ?? 'Flag if outside Kano State')
  const [start, setStart] = useState(saved?.start ?? 'Flag if “No”')
  const [pay, setPay] = useState(saved?.pay ?? 'Flag if over ₦230,000 a month')
  if (r.locked) return <RecLocked title="Jobs" />
  if (!r.ai) return <Navigate to="/rec/ai" replace />
  const save = () => { r.put('aiset', { live, start, pay }); r.toast('AI set-up saved for Sales officer · Kano.'); nav('/rec/jobs/029') }
  const btn = <Btn block onClick={save}>Save</Btn>
  return (
    <Page title="AI set-up" back="/rec/jobs/029" backLabel="Sales officer · Kano" width="form" sub={<span className="num">Sales officer · Kano · MCG/SAL/2026/029</span>} bar={mobile ? btn : undefined}>
      <section className="stack gsm">
        <h2 className="body c2">Must-haves</h2>
        <div className="list card flush">
          <Row title="2 years in field sales" sub="From the CV" chevron={false} />
          <Row title="Speaks Hausa and English" sub="From the CV and the interview" chevron={false} />
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="body c2">Nice to have</h2>
        <div className="list card flush">
          <Row title="Fast-moving consumer goods (FMCG) experience" chevron={false} />
          <Row title="Knows Kano markets" chevron={false} />
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="body c2">Knockout questions</h2>
        <div className="form-grid one">
          <Select label="Where do you live?" required value={live} onChange={setLive} options={KNOCKOUT_RULES} title="Where do you live?" />
          <Select label="Can you start by 01/02/2027?" required value={start} onChange={setStart} title="Can you start by 01/02/2027?"
            options={[{ value: 'Flag if “No”', label: 'Flag if “No”', sub: 'You check the answer' }, { value: 'Don’t ask', label: 'Don’t ask' }]} />
          <Select label="Pay you’re asking for" required value={pay} onChange={setPay} title="Pay you’re asking for"
            options={[{ value: 'Flag if over ₦230,000 a month', label: 'Flag if over ₦230,000 a month', sub: 'The top of Grade 4' }, { value: 'Don’t ask', label: 'Don’t ask' }]} />
        </div>
      </section>
      <Alert tone="info">A flag only puts the answer in front of you. Nobody is rejected because of it.</Alert>
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}><Btn onClick={save}>Save</Btn></div>}
    </Page>
  )
}

/* ---------------- R14 · 05 Suggested order with reasons ---------------- */
export function AiOrder() {
  const r = useRec()
  const nav = useNavigate()
  if (r.locked) return <RecLocked title="Jobs" />
  if (!r.ai) return <Navigate to="/rec/ai" replace />
  return (
    <Page title="Sales officer · Kano" dTitle="Suggested order" back="/rec/jobs/029" backLabel="Sales officer · Kano" width="form"
      sub={<span className="num">Sales officer · Kano · MCG/SAL/2026/029 · 14 applicants by 14/12/2026</span>}>
      <Alert tone="info">AI suggests an order. It never rejects anyone. Open a person to see why, and decide yourself.</Alert>
      <div className="list card flush">
        {AI_ORDER.map((a) => (
          <Row key={a.id} lead={<SparkleIcon />} leadPlain title={<span className="num">{a.name} · suggested {a.score}</span>} sub={a.why}
            end={a.flag ? <Badge tone="warning">Flag</Badge> : undefined} onClick={() => nav(`/rec/candidates/${a.id}`)} />
        ))}
      </div>
      <p className="small c2">Scores leave out age, gender, state of origin, religion and photos.</p>
    </Page>
  )
}

/* ---------------- R14 · 06 – 09 Hadiza Bello: CV read into fields, the score, and a test ---------------- */
interface Test { test: string; due?: number; status?: 'sent' | 'done' }
export function AiCandidate({ id, live }: { id: string; live: string }) {
  const r = useRec()
  const nav = useNavigate()
  const [fix, setFix] = useState(false)
  const [send, setSend] = useState(false)
  if (!r.ai) return null
  const order = AI_ORDER.find((a) => a.id === id)
  if (!order) return null
  const test = r.get<Test>('test:' + id)
  if (id !== 'hadiza') {
    return <Alert tone={order.flag ? 'warning' : 'info'} icon={<SparkleIcon />} title={<span className="num">Suggested score · {order.score} of 5</span>}>{order.why}. This is a suggestion. You decide.</Alert>
  }
  if (live === 'applied') {
    return (
      <>
        <p className="small c2">Applied 10/12/2026 · careers page · agreed to AI reading her CV</p>
        <section className="stack gsm">
          <h2 className="body c2">What AI read from her CV</h2>
          <Details variant="stacked-boxed" rows={AI_CV} />
          <Btn v="tertiary" onClick={() => setFix(true)}>Fix something AI got wrong</Btn>
        </section>
        <section className="stack gsm">
          <h2 className="body c2 num">Suggested score · 4.5 of 5</h2>
          <div className="list">{AI_WHY.map(([t, s]) => <Row key={t} lead={<CheckCircleIcon weight="fill" className="cs" />} leadPlain title={t} sub={s} chevron={false} />)}</div>
        </section>
        <Alert tone="info">This is a suggestion. You decide whether to move her on.</Alert>
        {fix && <FixSheet onClose={() => setFix(false)} onSave={() => { setFix(false); r.toast('Saved. Her score is worked out again from your change.') }} />}
      </>
    )
  }
  return (
    <>
      <Details variant="stacked-boxed" rows={[['Suggested score', <span className="num">4.5 of 5</span>], ['Stage', live === 'screened' ? 'Screened' : live.charAt(0).toUpperCase() + live.slice(1)]]} />
      {!test && <Btn block v="secondary" icon={<ExamIcon />} onClick={() => setSend(true)}>Send a test</Btn>}
      {test?.status === 'sent' && <Row lead={<HourglassMediumIcon className="cw" />} leadPlain title={test.test.split(' · ')[0] + ' · sent'} sub="Waiting for Hadiza · it’s marked on its own" chevron={false} />}
      {test?.status === 'done' && <Row lead={<ExamIcon />} leadPlain title={<span className="num">{test.test.split(' · ')[0]} · 16 of 20 (80%)</span>} sub={<span className="num">Done 15/12/2026, 19:40</span>} onClick={() => nav(`/rec/candidates/${id}/test`)} />}
      {send && <TestSheet onClose={() => setSend(false)} onSend={(t) => { r.put('test:' + id, { test: t, status: 'sent', due: Date.now() + REC_DECIDE_AFTER } satisfies Test); setSend(false); r.toast('Test sent to Hadiza Bello by email and text.') }} />}
    </>
  )
}
function FixSheet({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [field, setField] = useState(AI_CV[0][0])
  const [val, setVal] = useState(AI_CV[0][1])
  return (
    <Sheet title="Fix something AI got wrong" onClose={onClose}>
      <Select label="Field" value={field} onChange={(v) => { setField(v); setVal(AI_CV.find((x) => x[0] === v)?.[1] ?? '') }} options={AI_CV.map(([k]) => ({ value: k, label: k }))} title="Field" />
      <Field label="What her CV says" multiline value={val} onChange={setVal} maxLength={300} count />
      <div className="stack gsm"><Btn block disabled={!val.trim()} onClick={onSave}>Save</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}
function TestSheet({ onClose, onSend }: { onClose: () => void; onSend: (t: string) => void }) {
  const [t, setT] = useState(TESTS[0].value)
  return (
    <Sheet title="Send Hadiza a test" onClose={onClose}>
      <p className="body c2">She gets a link by email and text. It’s marked on its own; you see the mark and her answers.</p>
      <Select label="Test" required value={t} onChange={setT} options={TESTS} title="Test" />
      <div className="stack gsm"><Btn block onClick={() => onSend(t)}>Send test</Btn><Btn block v="tertiary" onClick={onClose}>Cancel</Btn></div>
    </Sheet>
  )
}
export function TestResult() {
  const r = useRec()
  const [answers, setAnswers] = useState(false)
  const test = r.get<Test>('test:hadiza')
  if (r.locked) return <RecLocked title="Candidates" />
  if (!r.ai || test?.status !== 'done') return <Navigate to="/rec/candidates/hadiza" replace />
  const parts: [string, string][] = [['Numbers', '6 of 6'], ['Customer situations', '7 of 9'], ['Written English', '3 of 5']]
  return (
    <Page title="Hadiza Bello" dTitle="Test result · Hadiza Bello" back="/rec/candidates/hadiza" backLabel="Hadiza Bello" width="form" sub={<span className="num">Sales aptitude · done 15/12/2026, 19:40 · 22 minutes</span>}>
      <Details variant="stacked-boxed" rows={[['Mark', <span className="num">16 of 20 (80%)</span>], ...parts.map(([k, v]) => [k, <span className="num">{v}</span>] as [string, ReactNode])]} />
      <div className="list card flush"><Row lead={<ExamIcon />} leadPlain title="See her answers" sub="20 questions" onClick={() => setAnswers(true)} /></div>
      <Alert tone="info">The mark is one thing to weigh. It doesn’t move or reject her.</Alert>
      {answers && (
        <Sheet title="Her answers" onClose={() => setAnswers(false)}>
          <Details variant="stacked-boxed" rows={parts.map(([k, v]) => [k, <span className="num">{v} right</span>])} />
          <p className="small c2">Each question shows her answer and the right one in the full test report.</p>
          <Btn block v="secondary" onClick={() => setAnswers(false)}>Close</Btn>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- R14 · 10 – 11 Interview summary ---------------- */
const SUMMARY = 'Strong on Kano markets: knows the Sabon Gari and Kantin Kwari traders. Sells with ease in Hausa. 4 years of van sales with good results. Needs a motorbike allowance. All three panel members said Hire.'
export function AiSummary() {
  const r = useRec()
  const nav = useNavigate()
  const saved = r.get<{ text: string; at: string } | 'thrown'>('summary:khadija')
  const [text, setText] = useState(SUMMARY)
  if (r.locked) return <RecLocked title="Interviews" />
  if (!r.ai) return <Navigate to="/rec/candidates/khadija" replace />
  const head = <span className="num">Khadija Umar · interviewed 09/12/2026, 09:00 · from the 3 panel notes</span>
  if (saved && saved !== 'thrown') {
    return (
      <Page title="Interview summary" back="/rec/candidates/khadija" backLabel="Khadija Umar" width="form" sub={<span className="num">Khadija Umar · interviewed 09/12/2026, 09:00</span>}>
        <Details variant="stacked-boxed" rows={[['Interview summary', saved.text]]} />
        <p className="small c2 num">Saved by Tolulope Ade, {saved.at} · drafted by AI, checked by a person</p>
        <Btn block v="secondary" onClick={() => nav('/rec/candidates/khadija')}>Back to Khadija Umar</Btn>
      </Page>
    )
  }
  if (saved === 'thrown') {
    return (
      <Page title="Interview summary" back="/rec/candidates/khadija" backLabel="Khadija Umar" width="narrow" noHeading>
        <ResultHead tone="neutral" icon={<WarningCircleIcon />} title="Draft thrown away">Nothing was saved. The panel’s own notes are unchanged.</ResultHead>
        <Btn block onClick={() => r.put('summary:khadija', undefined)}>Draft it again</Btn>
        <Btn block v="secondary" onClick={() => nav('/rec/candidates/khadija')}>Back to Khadija Umar</Btn>
      </Page>
    )
  }
  return (
    <Page title="Interview summary" back="/rec/candidates/khadija" backLabel="Khadija Umar" width="form" sub={head}>
      <Alert tone="warning" title="Draft by AI · check it before you save">Only you and the panel see this. It’s saved only when you save it.</Alert>
      <Field label="Summary" multiline value={text} onChange={setText} maxLength={1000} count />
      <div className="stack gsm">
        <Btn block disabled={!text.trim()} onClick={() => { r.put('summary:khadija', { text: text.trim(), at: '10/12/2026, 09:20' }); r.toast('Interview summary saved.') }}>Save summary</Btn>
        <Btn block v="secondary" onClick={() => r.put('summary:khadija', 'thrown')}>Throw away the draft</Btn>
      </div>
    </Page>
  )
}
/** The way into the summary from Khadija's profile. */
export function AiSummaryRow({ id }: { id: string }) {
  const r = useRec()
  const nav = useNavigate()
  if (!r.ai || id !== 'khadija') return null
  const saved = r.get<{ text: string } | 'thrown'>('summary:khadija')
  const done = saved && saved !== 'thrown'
  return (
    <div className="list card flush">
      <Row lead={<SparkleIcon />} leadPlain title="Interview summary" sub={done ? 'Saved · drafted by AI, checked by a person' : 'AI drafts it from the 3 panel notes for you to check'} onClick={() => nav('/rec/interviews/summary/khadija')} />
    </div>
  )
}
