// Recruitment · Candidates (R8 · 01), record a check (R8 · 03 – 08), referrals (R8 · 10), talent pool (R13).
import { SparkleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon, PlusIcon, UserListIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, Details, Empty, Field, Row, Select, Sheet, Skeleton, Upload, useLoading } from '../../components/ui'
import { useMoreRows } from '../../components/useMoreRows'
import { TableFoot, usePages } from '../../components/pages'
import { useIsMobile } from '../../components/useIsMobile'
import { CHECK_OPTS, NEW_THIS_WEEK, OPEN_JOBS, POOL, REFERRALS, RESULT_OPTS, STAGE_TONE, STAGE_WORD, type Cand, type Stage } from '../../data/rec'
import { RecLocked } from './Jobs'
import { MatchingJobs } from './Recommend'
import { JOB_IDS, inviteOf, poolPeople } from './pool'
import { POOL_FACTS } from '../../data/pool'
import { useRec } from './state'

const JOB_NAME: Record<string, string> = { '021': 'Sales officer · Kano', '093': 'Store keeper · Kano', '029': 'Sales officer · Kano' }

/* ---------------- Candidates (R8 · 01) ---------------- */
export function CandidatesPage() {
  const r = useRec()
  const nav = useNavigate()
  const loading = useLoading()
  const [q, setQ] = useState('')
  if (r.locked) return <RecLocked title="Candidates" />
  const everyone = [...r.cands('021'), ...r.cands('093'), ...r.cands('029')] as (Cand & { live: Stage })[]
  const term = q.trim().toLowerCase()
  const hits = term ? everyone.filter((c) => `${c.name} ${c.now} ${JOB_NAME[c.job]}`.toLowerCase().includes(term)) : []
  const interviews = r.interviewees.map((id) => everyone.find((c) => c.id === id)!).filter(Boolean).sort((a, b) => (r.time(a.id) ?? '').localeCompare(r.time(b.id) ?? ''))
  const today = r.invited && r.day === '09/12'
  const open = (id: string) => nav(`/rec/candidates/${id}`)
  return (
    <Page title="Candidates" tab top boxed dSub="Everyone who applied for an open job.">
      <label className="filter-search search-field"><MagnifyingGlassIcon size={20} /><input type="text" placeholder="Search candidates" aria-label="Search candidates" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="small c2 num">All jobs · {everyone.length > 47 ? everyone.length : 47} people · Referrals and Talent pool are under More recruitment</p>
      {loading ? <Skeleton lines={6} kind="list" card={false} /> : term ? (
        hits.length ? (
          <section className="stack gsm">
            <h2 className="label c2 num">{hits.length} {hits.length === 1 ? 'person matches' : 'people match'} “{q.trim()}”</h2>
            <div className="list">{hits.slice(0, 30).map((c) => <Row key={c.id} title={c.name} sub={<span className="num">{JOB_NAME[c.job]} · {c.source}</span>} end={<Badge tone={STAGE_TONE[c.live]}>{STAGE_WORD[c.live]}</Badge>} onClick={() => open(c.id)} />)}</div>
          </section>
        ) : <div className="card"><Empty icon={<UserListIcon />} title={`No results for “${q.trim()}”`}>Check the spelling, or search by the job or where they work now.</Empty></div>
      ) : (
        <>
          {interviews.length > 0 && (
            <section className="stack gsm">
              <h2 className="label c2 num">{today ? 'Interview today' : 'Interview'} · {interviews.length}</h2>
              <div className="list">
                {interviews.map((c) => <Row key={c.id} lead={<Avatar initials={c.initials ?? ''} size="sm" />} leadPlain title={c.name} sub={<span className="num">Sales officer · Kano · {r.time(c.id)} · {c.source}</span>} end={<Badge tone={STAGE_TONE[c.live]}>{STAGE_WORD[c.live]}</Badge>} onClick={() => open(c.id)} />)}
              </div>
            </section>
          )}
          <section className="stack gsm">
            <h2 className="label c2 num">New this week · {NEW_THIS_WEEK.length}</h2>
            <div className="list">
              {NEW_THIS_WEEK.map((c) => { const live = everyone.find((x) => x.id === c.id)?.live ?? c.stage; return <Row key={c.id} title={c.name} sub={c.sub} end={<Badge tone={STAGE_TONE[live]}>{STAGE_WORD[live]}</Badge>} onClick={() => open(c.id)} /> })}
            </div>
          </section>
        </>
      )}
      <div className="list card flush"><Row lead={<SparkleIcon />} leadPlain title="AI recruitment" sub={r.ai ? 'On · turned on by Funke Adeyemi on 10/12/2026' : 'An add-on · off'} to="/rec/ai" /></div>
      <Btn v="secondary" icon={<PlusIcon />} to="/rec/candidates/add">Add a candidate</Btn>
    </Page>
  )
}

/* ---------------- Record a check (R8 · 03 – 08) ---------------- */
const DEFAULTS: Record<string, Record<string, { result: string; who: string; date: string; said: string; file?: string }>> = {
  khadija: { ref: { result: 'Confirmed', who: 'Sadiq Bello, area manager', date: '08/12/2026', said: 'Reliable and honest. Top van-sales rep in Kano Central for 2025. Would employ her again.', file: 'NBC reference form.pdf' } },
  grace: { diploma: { result: 'Not confirmed', who: 'University of Jos registry', date: '07/12/2026', said: 'No record of certificate number UJ/DM/2016/0441.' } },
}
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const lowFirst = (x: string) => (/^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x)
export function RecordCheck() {
  const { id = '' } = useParams()
  const [sp] = useSearchParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const opts = CHECK_OPTS[id]
  const first = sp.get('c') ?? r.checks(id).find((c) => c.ok === 'pending')?.key ?? opts?.[0]?.value
  const d = DEFAULTS[id]?.[first ?? ''] ?? { result: 'Confirmed', who: '', date: '09/12/2026', said: '' }
  const [check, setCheck] = useState(first ?? '')
  const [result, setResult] = useState(d.result)
  // Kept together as "name, job title" wherever the result shows.
  const [who, setWho] = useState(d.who.split(', ')[0])
  const [job, setJob] = useState(cap(d.who.split(', ')[1] ?? ''))
  const [date, setDate] = useState(d.date)
  const [said, setSaid] = useState(d.said)
  const [file, setFile] = useState<string | undefined>(d.file)
  const [tried, setTried] = useState(false)
  if (!opts) return <Navigate to={`/rec/candidates/${id}`} replace />
  const name = id === 'khadija' ? 'Khadija Umar' : 'Grace Okon'
  const first2 = name.split(' ')[0]
  const failed = result === 'Not confirmed'
  const save = () => {
    setTried(true)
    if (!who.trim() || !date) return
    r.put(`chk:${id}:${check}`, { result, who: [who.trim(), lowFirst(job.trim())].filter(Boolean).join(', '), date, said: said.trim(), at: '09/12/2026', file })
    nav(`/rec/candidates/${id}`, { replace: true })
    const all = r.checks(id).filter((c) => c.key !== check && c.ok === 'pending').length === 0
    r.toast(failed ? 'Result saved. Ngozi can see it.' : check === 'ref' ? `Reference recorded.${all ? ` All ${opts.length} checks are done.` : ''}` : 'Result saved.')
  }
  const btns = <><Btn block={mobile} onClick={save}>Save result</Btn><Btn block={mobile} v="secondary" onClick={() => nav(-1)}>Cancel</Btn></>
  return (
    <Page title="Record a check" dTitle={`Record a check · ${name}`} back={`/rec/candidates/${id}`} backLabel={name} width="form" bar={mobile ? btns : undefined}>
      <div className="form-grid">
        <Select label="Check" required value={check} onChange={setCheck} options={opts} />
        <Select label="Result" required value={result} onChange={setResult} options={RESULT_OPTS} />
        <Field label={failed ? 'Who we requested' : 'Who confirmed it'} required value={who} onChange={setWho} error={tried && !who.trim() ? 'Enter who you spoke to.' : undefined} />
        <Field label="Their job title" optional value={job} onChange={setJob} />
        <DateField label="Date" required value={date} onChange={setDate} max={new Date(2026, 11, 9)} />
        <div className="full"><Field label="Reference comments" multiline value={said} onChange={setSaid} maxLength={500} count /></div>
        {!failed && <div className="full"><Upload label="Reference form or letter" hint="PDF or photo, up to 5 MB" file={file} onFile={setFile} /></div>}
      </div>
      <Alert tone={failed ? 'warning' : 'info'}>{failed
        ? `A failed check does not reject anyone. ${first2} can explain before her interview at ${r.time(id) ?? '12:00'}. Ngozi sees the result.`
        : 'Ngozi and the panel see the result, not the reference form. The form stays in her file if she is hired.'}</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Referrals (R8 · 10) ---------------- */
export function ReferralsPage() {
  const r = useRec()
  const nav = useNavigate()
  const kStage = r.stage(r.cands('021').find((c) => c.id === 'khadija')!)
  return (
    <Page title="Referrals" back="/rec/jobs" backLabel="Jobs" width="form">
      <Alert>Staff who refer someone see only the stage, never notes or reasons. The ₦50,000 reward is paid with the referrer’s pay once the new hire passes probation.</Alert>
      <div className="list">
        {REFERRALS.map((x) => {
          const status = x.id === 'khadija' ? STAGE_WORD[kStage] : x.status!
          const tone = x.id === 'khadija' ? STAGE_TONE[kStage] : x.tone
          return <Row key={x.title} title={x.title} sub={<span className="num">{x.sub}</span>} end={<Badge tone={tone}>{status}</Badge>} onClick={x.id ? () => nav(`/rec/candidates/${x.id}`) : undefined} chevron={!!x.id} />
        })}
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Aisha Lawal’s reward</h2>
        <Details variant="stacked-boxed" rows={[['Reward', <span className="num">₦50,000 to Halima Bello with December 2026 pay · sent to payroll 04/11/2026</span>]]} />
      </section>
    </Page>
  )
}

/* ---------------- Talent pool (R13 · 01 – 05) ---------------- */
export function TalentPool() {
  const r = useRec()
  const nav = useNavigate()
  const loading = useLoading()
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const lists = useMoreRows()
  if (r.locked) return <RecLocked title="Talent pool" />
  const people: { id: string; name: string; sub: string; until: string; ending: boolean; match?: string }[] = [...poolPeople(r.s.flags), ...(lists?.poolRest() ?? []).filter((x) => r.get(`pool:${x.id}`) !== 'removed').map((x) => ({ id: x.id, name: x.name, sub: `${x.job} · reached ${x.stage === 'Interview' ? 'interview' : 'screening'}`, until: `Kept until ${x.to}`, ending: false }))]
  const term = q.trim().toLowerCase()
  const words = term.split(/\s+/).filter(Boolean)
  const hits = term ? people.filter((p) => words.every((w) => p.sub.toLowerCase().includes(w) || p.name.toLowerCase().includes(w))) : people
  const pg = usePages(hits, 12, term)
  const added = r.get<{ job: string }>('pool:ibrahim')
  const invited = (id: string) => { const st = JOB_IDS.map((j) => inviteOf(r.s.flags, j, id)?.status); return st.includes('applied') ? 'Applied for a job' : st.includes('sent') ? 'Invited to apply' : undefined }
  const tap = (id: string) => (id === 'ibrahim' ? (added ? r.toast(`Ibrahim Yakubu is already in ${added.job === '029' ? 'Sales officer · Kano (029)' : 'Store keeper · Kano (093)'}.`) : invited(id) ? nav(`/rec/jobs/${JOB_IDS.find((j) => inviteOf(r.s.flags, j, id))}/invited`) : setAdding(true)) : nav(`/rec/talent-pool/${id}`))
  return (
    <Page title="Talent pool" back="/rec/jobs" backLabel="Jobs" top boxed width="form">
      <label className="filter-search search-field"><MagnifyingGlassIcon size={20} /><input type="text" placeholder="Search the talent pool" aria-label="Search the talent pool" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {loading ? <Skeleton lines={5} kind="list" card={false} /> : (
        <>
          <p className="small c2 num">{term ? `${hits.length} ${hits.length === 1 ? 'person matches' : 'people match'} “${q.trim()}”` : `${people.length} people who agreed to be kept for future jobs. Each person’s consent has an end date.`}</p>
          {hits.length === 0 ? <div className="card"><Empty icon={<UserListIcon />} title="No one matches">Try a job title or a place, for example “Kano sales”.</Empty></div> : (
            <div className="list">
              {pg.shown.map((p) => (
                <Row key={p.id} title={p.name} sub={<span className="num">{term && p.match ? p.match : p.sub} · <span className={p.ending ? 'cw' : undefined}>{p.until}</span></span>} onClick={() => tap(p.id)}
                  end={p.id === 'ibrahim' && added ? <Badge tone="success">Added to a job</Badge> : invited(p.id) ? <Badge tone="info">{invited(p.id)}</Badge> : r.get(`pool:${p.id}`) === 'asked' ? <Badge tone="info">Consent requested again</Badge> : undefined} />
              ))}
              {hits.length > 12 && <TableFoot left={`Showing ${pg.range} of ${hits.length}`} {...pg.foot} />}
            </div>
          )}
        </>
      )}
      {adding && <AddToJob onClose={() => setAdding(false)} onDone={(job) => { r.put('pool:ibrahim', { job }); setAdding(false); r.toast(`Ibrahim Yakubu added to ${job === '029' ? 'Sales officer · Kano (029)' : 'Store keeper · Kano (093)'}. He has been notified by text message.`) }} />}
    </Page>
  )
}

function AddToJob({ onClose, onDone }: { onClose: () => void; onDone: (job: string) => void }) {
  const r = useRec()
  const jobs = OPEN_JOBS.filter((o) => (o.value === '029' ? r.posted029 : !r.get('closed093')))
  const [job, setJob] = useState(jobs[0]?.value ?? '')
  return (
    <Sheet title="Add Ibrahim Yakubu to a job" onClose={onClose}>
      {jobs.length ? <Select label="Job" required value={job} onChange={setJob} options={jobs} /> : <Alert tone="warning">No job is open to applications at present. Post the Kano sales officer job first.</Alert>}
      <p className="body c2">He goes into Applied. We will text him to invite him to apply, and he confirms with one tap.</p>
      <div className="stack gsm">
        <Btn block disabled={!job} onClick={() => onDone(job)}>Add to job</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/* ---------------- Someone in the pool: consent ending (R13 · 06 – 08) ---------------- */
const POOL_INFO: Record<string, { line: string; phone: string; given: string; ends: string; months: string; again: string; she: string }> = {
  'zainab-y': { line: 'Sales officer, Kano · applied 12/08/2026 · reached interview', phone: '+234 806 ••• 2241', given: '12/08/2026, on the application form', ends: '12/02/2027', months: '6 months', again: '12/08/2027', she: 'her' },
  femi: { line: 'Sales officer, Kano · applied 12/08/2026 · reached screening', phone: '+234 803 ••• 7710', given: '12/08/2026, on the application form', ends: '12/02/2027', months: '6 months', again: '12/08/2027', she: 'his' },
  obinna: { line: 'Accountant, Lagos HQ · applied 20/10/2026 · offer declined', phone: '+234 802 ••• 5531', given: '20/10/2026, on the application form', ends: '20/04/2027', months: '6 months', again: '20/10/2027', she: 'his' },
  aminu: { line: 'Sales officer, Kano · offer declined 12/12/2026', phone: '+234 803 ••• 4418', given: '12/12/2026, when he declined the offer', ends: '12/06/2027', months: '6 months', again: '12/12/2027', she: 'his' },
  khadija: { line: 'Sales officer, Kano · offer declined 12/12/2026', phone: '+234 803 ••• 5527', given: '12/12/2026, when she declined the offer', ends: '12/06/2027', months: '6 months', again: '12/12/2027', she: 'her' },
  hafsat: { line: 'Merchandiser, Kano · applied 22/09/2026 · reached screening', phone: '+234 809 ••• 3057', given: '22/09/2026, on the application form', ends: '22/03/2027', months: '6 months', again: '22/09/2027', she: 'her' },
  rakiya: { line: 'Store assistant, Kano · applied 14/07/2026 · reached interview', phone: '+234 807 ••• 6640', given: '14/07/2026, on the application form', ends: '14/01/2027', months: '6 months', again: '14/07/2027', she: 'her' },
  suleiman: { line: 'Store assistant, Kano · applied 14/07/2026 · reached screening', phone: '+234 802 ••• 1183', given: '14/07/2026, on the application form', ends: '14/01/2027', months: '6 months', again: '14/07/2027', she: 'his' },
  amina: { line: 'HR officer, Kano · applied 01/12/2026 · reached interview', phone: '+234 807 ••• 9012', given: '01/12/2026, on the application form', ends: '01/06/2027', months: '6 months', again: '01/12/2027', she: 'her' },
}
/** Someone rejected with "keep in the talent pool": the same page, from what they gave in that application. */
const rejectedInfo = (id: string) => POOL_FACTS[id] && ({ line: 'Sales officer, Kano · not selected', phone: `+234 ${POOL_FACTS[id].phone.replace(/ \d{3} /, ' ••• ')}`, given: 'On the application form for Sales officer · Kano', ends: '09/06/2027', months: '6 months', again: '09/12/2027', she: /^(grace|joy|khadija)$/.test(id) ? 'her' : 'his' })
export function PoolPerson() {
  const { id = '' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [removing, setRemoving] = useState(false)
  const lists = useMoreRows(), x = lists?.poolRest().find((y) => y.id === id)
  const p = x ? { id, name: x.name, ending: false, from: undefined, untilDate: x.to } : poolPeople(r.s.flags).find((y) => y.id === id)
  const base = x ? { line: `${x.job} · applied ${x.from} · reached ${x.stage === 'Interview' ? 'interview' : 'screening'}`, phone: x.phone, given: `${x.from}, on the application form`, ends: x.to, months: '6 months', again: `${x.from.slice(0, 6)}2027`, she: x.she } : p?.from ? rejectedInfo(id) : POOL_INFO[id]
  // Their consent may have been renewed by applying again.
  const info = base && p && { ...base, ends: p.untilDate }
  if (!lists && id.startsWith('pool-')) return <Page title="" back="/rec/talent-pool" backLabel="Talent pool"><Skeleton lines={3} /></Page>
  if (!p || !info || r.get(`pool:${id}`) === 'removed') return <Navigate to="/rec/talent-pool" replace />
  const first = p.name.split(' ')[0]
  const asked = r.get(`pool:${id}`) === 'asked'
  const she = info.she === 'her' ? 'she' : 'he'
  const btns = asked ? undefined : <><Btn block={mobile} onClick={() => { r.put(`pool:${id}`, 'asked'); r.toast(`${first} has been texted.`) }}>Ask {info.she === 'her' ? 'her' : 'him'} to agree again</Btn><Btn block={mobile} v="danger-outline" onClick={() => setRemoving(true)}>Remove from the talent pool</Btn></>
  return (
    <Page title={p.name} back="/rec/talent-pool" backLabel="Talent pool" width="form" sub={<span className="num">{info.line}</span>} bar={mobile && btns ? btns : undefined}>
      {asked
        ? <Alert tone="success"><span className="num">{first} has been texted. If {she} agrees, {she}’s kept until {info.again}.</span></Alert>
        : <Alert tone={p.ending ? 'warning' : 'info'}><span className="num">{first} agreed to be kept for {info.months}. That ends on {info.ends}, and {info.she} details are then deleted unless {she} agrees again.</span></Alert>}
      <Details variant="stacked-boxed" rows={[['Phone', <span className="num">{info.phone}</span>], ['Consent given', <span className="num">{info.given}</span>], ['Ends', <span className="num">{info.ends}</span>]]} />
      <MatchingJobs id={id} />
      {!mobile && btns && <div className="row gsm">{btns}</div>}
      {removing && (
        <Sheet title={`Remove ${p.name}?`} onClose={() => setRemoving(false)}>
          <p className="body c2">{info.she === 'her' ? 'Her' : 'His'} details and CV are deleted now. This cannot be undone. {she === 'she' ? 'She' : 'He'} is not notified.</p>
          <div className="stack gsm">
            <Btn block v="danger" onClick={() => { r.put(`pool:${id}`, 'removed'); nav('/rec/talent-pool', { replace: true }); r.toast(`${p.name} removed from the talent pool.`) }}>Remove</Btn>
            <Btn block v="tertiary" onClick={() => setRemoving(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

