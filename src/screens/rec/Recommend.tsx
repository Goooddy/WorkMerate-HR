// Talent pool recommendations for an open job, and inviting people to apply. No Figma frame yet (RESERVATIONS #440):
// it follows the recruitment patterns (AI suggested order, R14 · 05; talent pool, R13; shortlist and invitations, R9).
import { useRef, useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BookmarkSimpleIcon, CheckCircleIcon, HourglassMediumIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Field, Row, Skeleton, TextLink, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { STAGE_TONE, STAGE_WORD } from '../../data/rec'
import { inviteText, POOL_JOBS, type Fit, type PoolJob } from '../../data/pool'
import { close029, JOBS, RecLocked } from './Jobs'
import { inviteKey, invitesFor, LEVEL_TONE, recommend, type PoolInvite, type Reason, type Rec } from './pool'
import { useRec } from './state'

type R = ReturnType<typeof useRec>
const isJob = (x: string): x is PoolJob => x === '029' || x === '093'
const openJob = (r: R, job: PoolJob) => (job === '029' ? r.posted029 : !r.get('closed093'))
const closesOn = (r: R, job: PoolJob) => (job === '029' ? close029(r) : POOL_JOBS[job].closes)
const recsFor = (r: R, job: PoolJob) => recommend(r.s.flags, job, `${r.day}/2026`)
const free = (l: Rec[]) => l.filter((x) => !x.busy && !x.invite)
const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`
const FIT: Record<Fit, [ReactNode, string]> = {
  met: [<CheckCircleIcon weight="fill" className="cs" />, 'Met'], check: [<HourglassMediumIcon className="cw" />, 'To confirm'], no: [<XCircleIcon weight="fill" className="ce" />, 'Not met'],
}

/** Where an invitation is now. Once they apply, it follows the pipeline. */
function useStatus(job: PoolJob) {
  const r = useRec()
  const cands = r.cands(job)
  return (id: string, inv?: PoolInvite): ReactNode => {
    if (!inv) return undefined
    if (inv.status === 'declined') return <Badge>Declined</Badge>
    if (inv.status === 'sent') return <Badge tone="info">Invited</Badge>
    const live = cands.find((c) => c.id === `${id}-${job}`)?.live ?? 'applied'
    return <Badge tone={STAGE_TONE[live] || 'success'}>{STAGE_WORD[live]}</Badge>
  }
}

/* ---------------- On a job: the way in ---------------- */
export function PoolStrip({ job }: { job: string }) {
  const r = useRec()
  const nav = useNavigate()
  if (!isJob(job) || !openJob(r, job)) return null
  const n = free(recsFor(r, job)).length
  const sent = invitesFor(r.s.flags, job)
  if (!n && !sent.length) return null
  const applied = sent.filter((x) => x.inv.status === 'applied').length
  return (
    <div className="card stack gsm">
      <div className="row gsm"><BookmarkSimpleIcon className="cb" aria-hidden /><span className="label grow num">{n ? `Talent pool · ${n} recommended` : 'Talent pool'}</span></div>
      {sent.length > 0 && <p className="small c2 num">{sent.length} invited · {applied} applied</p>}
      <div className="row gsm wrap-row">
        <Btn size="sm" v="secondary" onClick={() => nav(`/rec/jobs/${job}/recommended`)}>View recommendations</Btn>
        {sent.length > 0 && <Btn size="sm" v="secondary" onClick={() => nav(`/rec/jobs/${job}/invited`)}>View invitations</Btn>}
      </div>
    </div>
  )
}

/** Right after a job is posted: the best three, with the way to the full list. */
export function PoolPreview({ job }: { job: PoolJob }) {
  const r = useRec()
  const list = free(recsFor(r, job))
  if (!list.length) return null
  return (
    <section className="stack gsm sec-gap">
      <h2 className="label c2 num">Recommended from your talent pool · {list.length}</h2>
      <div className="list">
        {list.slice(0, 3).map((x) => <Row key={x.p.id} title={x.p.name} sub={<span className="num">{x.must[0]} of {x.must[1]} must-haves met</span>} end={<Badge tone={LEVEL_TONE[x.level]}>{x.level}</Badge>} to={`/rec/jobs/${job}/recommended/${x.p.id}`} />)}
      </div>
      <Btn block v="secondary" to={`/rec/jobs/${job}/recommended`}>View recommendations</Btn>
    </section>
  )
}

/** On a person in the talent pool: open jobs they match. */
export function MatchingJobs({ id }: { id: string }) {
  const r = useRec()
  const rows = (['029', '093'] as PoolJob[]).filter((j) => openJob(r, j)).flatMap((j) => { const x = recsFor(r, j).find((y) => y.p.id === id); return x ? [[j, x] as const] : [] })
  if (!rows.length) return null
  return (
    <section className="stack gsm">
      <h2 className="label c2">Matching open jobs</h2>
      <div className="list">{rows.map(([j, x]) => <Row key={j} title={JOBS[j].title} sub={<span className="num">{x.must[0]} of {x.must[1]} must-haves met</span>} end={<Badge tone={LEVEL_TONE[x.level]}>{x.level}</Badge>} to={`/rec/jobs/${j}/recommended/${id}`} />)}</div>
    </section>
  )
}

/* ---------------- The ranked list ---------------- */
const ReasonLine = ({ x }: { x: Reason }) => (
  <li>{FIT[x.fit][0]}<span className="small num"><span className="sr-only">{FIT[x.fit][1]}: </span>{x.need.label} · <span className="c2">{x.fit === 'check' ? `To confirm: ${x.why}` : x.why}</span></span></li>
)

export function Recommended() {
  const { job = '' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const status = useStatus(isJob(job) ? job : '029')
  const [sel, setSel] = useState<string[]>([])
  if (r.locked) return <RecLocked title="Jobs" />
  if (!isJob(job)) return <Navigate to="/rec/jobs" replace />
  if (!openJob(r, job)) return <Navigate to={job === '029' ? '/rec/requisitions/029' : '/rec/jobs/093/about'} replace />
  const j = JOBS[job]
  const all = recsFor(r, job)
  const can = free(all)
  const rest = all.filter((x) => x.busy || x.invite)
  // Someone may leave the pool on another device while they are selected here.
  const picked = sel.filter((id) => can.some((x) => x.p.id === id))
  const toggle = (id: string) => setSel(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  const btn = can.length ? <Btn block={mobile} disabled={!picked.length} onClick={() => nav(`/rec/jobs/${job}/invite?to=${picked.join(',')}`)}>{picked.length ? `Invite ${people(picked.length)} to apply` : 'Invite to apply'}</Btn> : undefined
  return (
    <Page title="Talent pool matches" dTitle="Recommended from your talent pool" back={`/rec/jobs/${job}/about`} backLabel={j.title} width="form" sub={<span className="num">{j.title} · {j.ref}</span>} bar={mobile ? btn : undefined}>
      <Alert>Details from each person’s earlier application are compared with this job’s requirements. No one is contacted until you invite them.</Alert>
      {loading ? <Skeleton lines={6} /> : all.length === 0 ? (
        <div className="card"><Empty icon={<BookmarkSimpleIcon />} title="No one in the talent pool matches" action={<Btn v="secondary" to="/rec/talent-pool">Open the talent pool</Btn>}>New people are compared as they join the talent pool.</Empty></div>
      ) : (
        <>
          {can.length > 0 && (
            <section className="stack gsm">
              <h2 className="label c2 num">Available to invite · {can.length}</h2>
              <ol className="pool-recs">
                {can.map((x) => (
                  <li key={x.p.id} className="card pool-rec">
                    <label className="check">
                      <input type="checkbox" checked={picked.includes(x.p.id)} onChange={() => toggle(x.p.id)} aria-label={`Select ${x.p.name}`} />
                      <span className="t"><span className="pool-rec-head"><span className="label">{x.p.name}</span><Badge tone={LEVEL_TONE[x.level]}>{x.level}</Badge></span><span className="small c2 num">{x.facts.now}</span></span>
                    </label>
                    <ul className="pool-why">{x.reasons.filter((y) => y.need.must || y.fit === 'met').map((y) => <ReasonLine key={y.need.key} x={y} />)}</ul>
                    <p className="small c2 num">{x.facts.last} · consent until {x.p.untilDate}</p>
                    <TextLink to={`/rec/jobs/${job}/recommended/${x.p.id}`}>View {x.facts.first}’s details</TextLink>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {rest.length > 0 && (
            <section className="stack gsm">
              <h2 className="label c2 num">Invited or not available · {rest.length}</h2>
              <div className="list">{rest.map((x) => <Row key={x.p.id} title={x.p.name} sub={x.invite ? <span className="num">Invited {x.invite.at}</span> : x.busy} end={x.invite ? status(x.p.id, x.invite) : <Badge>Not available</Badge>} to={`/rec/jobs/${job}/recommended/${x.p.id}`} />)}</div>
            </section>
          )}
        </>
      )}
      <p className="small c2">Ranked by must-haves met, then nice-to-haves, then how far each person reached last time. Age, gender, state of origin, religion and photos are not used. Only people whose consent is current are included.</p>
      {!mobile && btn && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
    </Page>
  )
}

/* ---------------- One person against the job ---------------- */
export function RecommendedPerson() {
  const { job = '', id = '' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const status = useStatus(isJob(job) ? job : '029')
  if (r.locked) return <RecLocked title="Jobs" />
  if (!isJob(job)) return <Navigate to="/rec/jobs" replace />
  const x: Rec | undefined = openJob(r, job) ? recsFor(r, job).find((y) => y.p.id === id) : undefined
  if (!x) return <Navigate to={`/rec/jobs/${job}/recommended`} replace />
  const applied = x.invite?.status === 'applied'
  const btn = applied ? <Btn block={mobile} to={`/rec/candidates/${id}-${job}`}>Open the application</Btn>
    : x.busy || x.invite ? undefined : <Btn block={mobile} onClick={() => nav(`/rec/jobs/${job}/invite?to=${id}`)}>Invite to apply</Btn>
  const group = (must: boolean) => (
    <section className="stack gsm">
      <h2 className="label c2 num">{must ? 'Must-haves' : 'Nice to have'} · {(must ? x.must : x.nice).join(' of ')} met</h2>
      <div className="list">{x.reasons.filter((y) => y.need.must === must).map((y) => <Row key={y.need.key} lead={FIT[y.fit][0]} leadPlain title={y.need.label} sub={<span className="num">{y.why}</span>} end={y.fit === 'met' ? undefined : <span className="small c2">{FIT[y.fit][1]}</span>} chevron={false} />)}</div>
    </section>
  )
  return (
    <Page title={x.p.name} back={`/rec/jobs/${job}/recommended`} backLabel="Talent pool matches" width="form" sub={<span className="num">Compared with {JOBS[job].title} · {JOBS[job].ref}</span>} bar={mobile ? btn : undefined}>
      <div className="row gsm wrap-row"><Badge tone={LEVEL_TONE[x.level]}>{x.level}</Badge>{status(id, x.invite)}</div>
      {x.busy && !x.invite && <Alert tone="warning">{x.busy}. {/^Still/.test(x.busy) ? `${x.facts.first} can be invited once that decision is made.` : `${x.facts.first} cannot be invited to this job at present.`}</Alert>}
      {x.invite?.status === 'sent' && <Alert><span className="num">Invited on {x.invite.at}. {x.facts.first} has not replied yet.</span></Alert>}
      {x.invite?.status === 'declined' && <Alert><span className="num">{x.facts.first} declined this invitation on {x.invite.on} and stays in the talent pool for other jobs.</span></Alert>}
      {group(true)}
      {group(false)}
      <Details variant="stacked-boxed" rows={[
        ['Current job', x.facts.now], ['Lives in', x.facts.lives], ['Earlier application', <span className="num">{x.facts.last}</span>], ['Consent to be contacted', <span className="num">Until {x.p.untilDate}</span>],
      ]} />
      <p className="small c2">This is a recommendation. You decide who to invite, and the person decides whether to apply.</p>
      {!mobile && btn && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
    </Page>
  )
}

/* ---------------- The invitation: check the message, then send ---------------- */
export function InvitePool() {
  const { job = '' } = useParams()
  const [sp] = useSearchParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [text, setText] = useState(isJob(job) ? inviteText(job) : '')
  // Once sent, nobody is left to invite: wait for the next page rather than going back to the list.
  const gone = useRef(false)
  const [tried, setTried] = useState(false)
  if (r.locked) return <RecLocked title="Jobs" />
  if (!isJob(job)) return <Navigate to="/rec/jobs" replace />
  const ids = (sp.get('to') ?? '').split(',')
  const to = openJob(r, job) ? recsFor(r, job).filter((x) => ids.includes(x.p.id) && !x.busy && !x.invite) : []
  const back = `/rec/jobs/${job}/recommended`
  if (!to.length && gone.current) return null
  if (!to.length) return <Navigate to={back} replace />
  const j = POOL_JOBS[job], closes = closesOn(r, job)
  const send = () => {
    setTried(true)
    if (!text.trim()) return
    gone.current = true
    const at = `${r.day}/2026, 10:05`
    // One write for everyone, so each person's record reaches other devices together.
    r.set((p) => ({ flags: { ...p.flags, ...Object.fromEntries(to.map((x) => ['rec:' + inviteKey(job, x.p.id), { at, text: text.trim(), status: 'sent' } satisfies PoolInvite])) } }))
    nav(`/rec/jobs/${job}/invited`, { replace: true, state: { sent: to.length } })
  }
  const btns = <><Btn block={mobile} onClick={send}>{to.length === 1 ? 'Send invitation' : `Send ${to.length} invitations`}</Btn><Btn block={mobile} v="secondary" to={back}>Cancel</Btn></>
  return (
    <Page title="Invite to apply" back={back} backLabel="Talent pool matches" width="form" sub={<span className="num">{j.title} · Kano · {j.ref}</span>} bar={mobile ? btns : undefined}>
      <section className="stack gsm">
        <h2 className="label c2 num">Recipients · {to.length}</h2>
        <div className="list">{to.map((x) => <Row key={x.p.id} title={x.p.name} sub={<span className="num">+234 {x.facts.phone.replace(/ \d{3} /, ' ••• ')} · {x.facts.email}</span>} chevron={false} />)}</div>
      </section>
      <Field label="Message" required multiline value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter a message.' : undefined} />
      <section className="stack gsm">
        <h2 className="label c2">Preview</h2>
        <div className="card stack gsm">
          <p className="body">Dear {to[0].facts.first},</p>
          <p className="body pool-text">{text.trim() || 'Your message appears here.'}</p>
          <p className="body num">You are receiving this message because you agreed that we may contact you about other jobs. View the job and apply through your personal link by {closes}. You may also decline, or ask us to delete your details.</p>
          <p className="body">Tolulope Ade<br />McGeorge Consulting Ltd</p>
        </div>
      </section>
      <Alert>{to.length === 1 ? `${to[0].facts.first} receives` : 'Each person receives'} this by email and text message, with a personal link. A person joins the pipeline only when they apply.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Sent, and where each invitation is ---------------- */
export function InvitedPool() {
  const { job = '' } = useParams()
  const r = useRec()
  const mobile = useIsMobile()
  const status = useStatus(isJob(job) ? job : '029')
  const sent = (useLocation().state as { sent?: number } | null)?.sent
  if (r.locked) return <RecLocked title="Jobs" />
  if (!isJob(job)) return <Navigate to="/rec/jobs" replace />
  const list = invitesFor(r.s.flags, job)
  if (!list.length) return <Navigate to={`/rec/jobs/${job}/recommended`} replace />
  const waiting = list.filter((x) => x.inv.status === 'sent')
  const btns = <><Btn block={mobile} v={sent ? 'primary' : 'secondary'} to={`/rec/jobs/${job}`}>Open the pipeline</Btn><Btn block={mobile} v="secondary" to={`/rec/jobs/${job}/recommended`}>Back to recommendations</Btn></>
  return (
    <Page title={sent ? 'Invitations sent' : 'Invitations'} back={`/rec/jobs/${job}/recommended`} backLabel="Talent pool matches" width={sent ? 'narrow' : 'form'} noHeading={!!sent} sub={<span className="num">{JOBS[job].title} · {JOBS[job].ref}</span>} bar={mobile ? btns : undefined}>
      {sent && <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={sent === 1 ? 'Invitation sent' : `${sent} invitations sent`}><span className="num">You will be notified when they apply or decline. Applications close on {closesOn(r, job)}.</span></ResultHead>}
      <section className="stack gsm">
        <h2 className="label c2 num">People invited · {list.length}</h2>
        <div className="list">
          {list.map(({ id, name, inv }) => <Row key={id} title={name} sub={<span className="num">{inv.status === 'sent' ? `Sent ${inv.at} · awaiting a reply` : inv.status === 'applied' ? `Applied ${inv.on}` : `Declined ${inv.on}`}</span>} end={status(id, inv)}
            to={inv.status === 'applied' ? `/rec/candidates/${id}-${job}` : undefined} />)}
        </div>
      </section>
      {waiting.length > 0 && (
        <section className="stack gsm">
          <h2 className="label c2">What each person receives (prototype)</h2>
          <div className="list">{waiting.map(({ id, name }) => <Row key={id} title={`Open ${name}’s invitation`} sub="Apply or decline as the candidate" to={`/careers/invite/${job}/${id}`} />)}</div>
        </section>
      )}
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
