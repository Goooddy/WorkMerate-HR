// Recruitment · Pipeline (R7 · 01 – 04, 13), a candidate (R7 · 05 – 07), rejected list (R7 · 08), add a candidate (R7 · 09 – 12).
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CertificateIcon, CheckCircleIcon, XCircleIcon, HourglassMediumIcon, DownloadSimpleIcon, FileTextIcon, LinkIcon, MagnifyingGlassIcon, PencilSimpleIcon, PlusIcon, UserListIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Check, Details, Empty, Field, FilterChip, Row, Select, Sheet, Skeleton, Tabs, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { countPill } from '../hr/parts'
import {
  CAREERS, KEEP_UNTIL, JOB_LINK_021, JOB_LINK_029, OPEN_JOBS, PROFILES, rejectMessage, REJECT_REASONS, SCORES, SOURCES, STAGES, STAGE_TONE, STAGE_WORD, type Cand, type Stage,
  MOVES,
} from '../../data/rec'
import { JOBS, RecLocked, ShareSheet, copyText } from './Jobs'
import { PoolStrip } from './Recommend'
import { AiCandidate, AiStrip, AiSummaryRow } from './Ai'
import { useRec } from './state'
import { download, review } from '../../docs'

const lowerSrc = (m: string) => m.replace(/^Careers page/, 'careers page')
type LiveCand = Cand & { live: Stage }
type Rej = { reason: string; date: string; by: string; pool?: boolean }
type Live = Exclude<Stage, 'rejected'>
const NEXT: Record<Live, Live | undefined> = { applied: 'screened', screened: 'interview', interview: 'offer', offer: 'hired', hired: undefined }
const SEEN_SHOWN: Record<string, number> = { applied: 4, screened: 3, interview: 3, offer: 3, hired: 3 }

/** The second line on a card: an interview time on the day, otherwise where they are now and where they came from. */
function useCardLine() {
  const r = useRec()
  return (c: LiveCand, short = false): string => {
    if (c.live === 'interview' && c.job === '021') {
      const t = r.time(c.id)
      if (r.day === '09/12' && t) return `${short ? 'Today' : 'Interview today'}, ${t}${(c.id === 'joy' || c.id === 'khadija') && t !== MOVES[c.id].booked ? ` · moved from ${MOVES[c.id].booked}` : ''}`
      return 'Interviewed 09/12/2026'
    }
    if (c.live === 'offer') return 'Offer in progress'
    if (c.live === 'hired') return 'Accepted the offer'
    if (c.live === 'screened' && c.stage === 'applied') return 'Screened 09/12'
    return short ? c.meta : `${c.now} · ${lowerSrc(c.meta)}`
  }
}

/* ---------------- Pipeline ---------------- */
export function PipelinePage() {
  const { job = '021' } = useParams()
  const r = useRec()
  if (r.locked) return <RecLocked title="Candidates" />
  if (!JOBS[job]) return <Navigate to="/rec/jobs" replace />
  if (job === '029' && !r.posted029) return <Navigate to="/rec/requisitions/029" replace />
  return <Pipeline job={job as '021' | '093' | '029'} />
}

function Pipeline({ job }: { job: '021' | '093' | '029' }) {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const line = useCardLine()
  const j = JOBS[job]
  const all = r.cands(job) as LiveCand[]
  const live = all.filter((c) => c.live !== 'rejected')
  const rejected = all.filter((c) => c.live === 'rejected')
  const [tab, setTab] = useState<Live>(job === '021' && r.invited ? 'interview' : 'applied')
  const [selecting, setSelecting] = useState(false)
  const [sel, setSel] = useState<string[]>([])
  const [selCol, setSelCol] = useState<Live | undefined>()
  const [moveOpen, setMoveOpen] = useState(false)
  const [rejOpen, setRejOpen] = useState(false)
  const [share, setShare] = useState(false)
  const [more, setMore] = useState<Record<string, boolean>>({})
  const [q, setQ] = useState('')
  const [loc, setLoc] = useState('all')
  const [score, setScore] = useState('all')
  const [src, setSrc] = useState('all')
  // Phone: the stage tabs scroll sideways, so bring the open one into view.
  useEffect(() => { if (mobile) document.querySelector('.tabs button.on')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [mobile, tab, loading])
  const count = (st: Live) => live.filter((c) => c.live === st).length
  const filtered = live.filter((c) => (!q.trim() || `${c.name} ${c.now}`.toLowerCase().includes(q.trim().toLowerCase()))
    && (loc === 'all' || (loc === 'kano' ? !/Jos|Abuja|Zaria|Kaduna/.test(c.now) : /Jos|Abuja|Zaria|Kaduna/.test(c.now)))
    && (score === 'all' || SCORES.some((x) => x.id === c.id))
    && (src === 'all' || c.source.toLowerCase().includes(src)))
  const sub = job === '021' ? '38 applicants · closed 30/11/2026 · 2 places' : job === '093' ? `${all.length} applicants · ${r.get('closed093') ? 'closed 09/12/2026' : 'closes 31/12/2026'} · 1 place` : `${all.length} ${all.length === 1 ? 'applicant' : 'applicants'} · closes ${r.get<string>('date029') ?? '23/12/2026'} · 1 place`
  const dSub = job === '021' ? `MCG/SAL/2026/021 · 2 places · closed to applications on 30/11/2026 · 38 applicants${r.invited && r.day === '09/12' ? ' · interviews today' : ''}` : `${j.ref} · ${sub}`
  const link = job === '029' ? JOB_LINK_029 : job === '021' ? JOB_LINK_021 : `${CAREERS}/store-keeper-kano`

  const moveTo = (ids: string[], to: Live) => {
    const prev = r.get<Record<string, Stage>>('moved') ?? {}
    const next = { ...prev }
    ids.forEach((id) => { next[id] = to })
    r.put('moved', next)
    setSel([]); setSelecting(false); setSelCol(undefined); setMoveOpen(false)
    r.toast({ text: mobile ? `${ids.length} moved to ${STAGE_WORD[to]}.` : `${ids.length} moved to ${STAGE_WORD[to]}. They are not notified until you invite or reject them.`, action: { label: 'Undo', onClick: () => r.put('moved', prev) } })
  }
  const rejectAll = (reason: string, pool: boolean) => {
    sel.forEach((id) => r.put('rej:' + id, { reason, date: '09/12/2026', by: 'Tolulope Ade', pool } satisfies Rej))
    const n = sel.length
    setSel([]); setSelecting(false); setSelCol(undefined); setRejOpen(false)
    r.toast(`${n} rejected. They have been notified by email and text.`)
  }
  const toggle = (id: string, col: Live) => {
    if (selCol && selCol !== col) { setSel([id]); setSelCol(col); return }
    setSelCol(col)
    setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])
  }
  const curCol: Live = mobile ? tab : selCol ?? 'applied'
  const moveSheet = moveOpen && <MoveSheet n={sel.length} from={curCol} counts={count} job={job} onClose={() => setMoveOpen(false)} onPick={(to) => moveTo(sel, to)} />
  const rejSheet = rejOpen && <RejectSheet who={sel.length === 1 ? all.find((c) => c.id === sel[0])!.name : `${sel.length} people`} many={sel.length > 1} onClose={() => setRejOpen(false)} onDone={rejectAll} />

  if (job === '029' && all.length === 0) {
    return (
      <Page title={j.title} dTitle={`${j.title} (${j.ref})`} back="/rec/jobs/029/about" backLabel="Sales officer · Kano" width="form" sub={<span className="num">MCG/SAL/2026/029 · 1 place · live since 09:30 today · closes {r.get<string>('date029') ?? '23/12/2026'}</span>}>
        <div className="card"><Empty icon={<UserListIcon />} title="No applicants yet" action={<div className="row gsm wrap-row"><Btn onClick={() => setShare(true)}>Share the link</Btn><Btn v="secondary" icon={<PlusIcon />} to="/rec/candidates/add">Add candidate</Btn></div>}>
          The job went live at 09:30. Share the link to reach more people, or add someone who walked in.
        </Empty></div>
        <PoolStrip job="029" />
        {share && <ShareSheet link={JOB_LINK_029} onClose={() => setShare(false)} />}
      </Page>
    )
  }

  if (mobile) {
    const inTab = live.filter((c) => c.live === tab)
    const showAll = more[tab] || selecting
    const shown = showAll ? inTab : inTab.slice(0, Math.max(SEEN_SHOWN[tab], 5))
    const bar = selecting ? (
      <div className="row gsm ap-bar">
        <Btn v="secondary" disabled={!sel.length} onClick={() => setRejOpen(true)}>Reject</Btn>
        <Btn disabled={!sel.length || !NEXT[tab]} onClick={() => setMoveOpen(true)}>{sel.length ? `Move ${sel.length}` : 'Move'}</Btn>
      </div>
    ) : undefined
    return (
      <Page title={selecting ? 'Select candidates' : j.title} back={selecting ? undefined : '/rec/jobs'} backLabel="Jobs" sub={<span className="num">{sub}</span>} bar={bar}>
        {selecting ? (
          <div className="row gsm"><span className="label grow num">{STAGE_WORD[tab]} · {inTab.length} · {sel.length} selected</span><Btn v="tertiary" size="sm" onClick={() => { setSelecting(false); setSel([]) }}>Cancel</Btn></div>
        ) : (
          <Tabs value={tab} onChange={(v) => { setTab(v); setSel([]) }} tabs={STAGES.map((st) => ({ value: st.value, label: <span className="row gsm">{st.label}{countPill(count(st.value))}</span> }))} />
        )}
        {!selecting && <AiStrip job={j.id} />}
        {!selecting && <PoolStrip job={j.id} />}
        {loading ? <Skeleton lines={5} kind="list" card={false} /> : (
          <>
            {!selecting && (
              <div className="row gsm"><span className="label c2 grow num">{inTab.length} in {STAGE_WORD[tab]}</span>{inTab.length > 0 && tab !== 'hired' && <Btn v="tertiary" size="sm" onClick={() => setSelecting(true)}>Select</Btn>}</div>
            )}
            {inTab.length === 0 ? (
              <div className="card"><p className="body c2">{tab === 'offer' ? 'No offers yet. After the interviews, Ngozi agrees who receives an offer.' : tab === 'hired' ? 'No one hired yet. Candidates who accept an offer land here and move to onboarding.' : `No one in ${STAGE_WORD[tab]}.`}</p></div>
            ) : (
              <div className="list">
                {shown.map((c) => selecting ? (
                  <label key={c.id} className="lrow"><Check checked={sel.includes(c.id)} onChange={() => toggle(c.id, tab)}><span className="t"><span className="n">{c.name}</span><span className="s num">{c.now} · {lowerSrc(c.meta)}</span></span></Check></label>
                ) : (
                  <button key={c.id} className="lrow" onClick={() => nav(`/rec/candidates/${c.id}`)}>
                    <Avatar initials={c.initials ?? ''} size="sm" />
                    <span className="t"><span className="n">{c.name}</span><span className="s num">{line(c)}</span></span>
                  </button>
                ))}
              </div>
            )}
            {!showAll && inTab.length > shown.length && <Btn v="tertiary" onClick={() => setMore({ ...more, [tab]: true })}>{`Show ${inTab.length - shown.length} more`}</Btn>}
            {!selecting && rejected.length > 0 && <Btn v="secondary" to={`/rec/jobs/${job}/rejected`}>{`Show rejected (${rejected.length})`}</Btn>}
            {!selecting && <Btn v="secondary" icon={<PlusIcon />} to="/rec/candidates/add">Add candidate</Btn>}
          </>
        )}
        {moveSheet}{rejSheet}
      </Page>
    )
  }

  // Computer: the board (R7 · 01 – 04)
  const actions = (
    <div className="row gsm">
      <Btn v="secondary" icon={<LinkIcon />} onClick={() => copyText(r, link, 'Job link')}>Copy job link</Btn>
      <Btn v="secondary" icon={<PencilSimpleIcon />} onClick={() => nav(`/rec/jobs/${job}/about`)}>Edit job</Btn>
    </div>
  )
  return (
    <Page title={j.title} back="/rec/jobs" backLabel="Jobs" width="full" actions={actions} dSub={<span className="num">{dSub}</span>}>
      <AiStrip job={j.id} />
      <PoolStrip job={j.id} />
      <div className="row gsm wrap-row">
        <div className="filter-bar grow">
          <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search candidates" aria-label="Search candidates" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <FilterChip label="Location" value={loc} onChange={setLoc} options={[{ value: 'all', label: 'All locations' }, { value: 'kano', label: 'Kano' }, { value: 'out', label: 'Outside Kano' }]} />
          <FilterChip label="Score" value={score} onChange={setScore} options={[{ value: 'all', label: 'All scores' }, { value: 'scored', label: 'Scored by the panel' }]} />
          <FilterChip label="Source" value={src} onChange={setSrc} options={[{ value: 'all', label: 'All sources' }, { value: 'careers', label: 'Careers page' }, { value: 'jobberman', label: 'Jobberman' }, { value: 'linkedin', label: 'LinkedIn' }, { value: 'whatsapp', label: 'WhatsApp link' }, { value: 'referred', label: 'Referred by staff' }, { value: 'walked', label: 'Walked in' }]} />
          {rejected.length > 0 && <Btn v="tertiary" size="sm" to={`/rec/jobs/${job}/rejected`}>{`Show rejected (${rejected.length})`}</Btn>}
        </div>
        <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('candidates', `${job}|${live.map((c) => c.id).join(',')}|${JSON.stringify(live.filter((c) => c.rows).map((c) => [c.name, c.now, STAGE_WORD[c.live], c.source, c.meta]))}`)}>Export</Btn>
        <Btn icon={<PlusIcon />} to="/rec/candidates/add">Add candidate</Btn>
      </div>
      {sel.length > 0 && selCol && (
        <div className="row gsm rec-selbar">
          <span className="label grow num">{sel.length} selected in {STAGE_WORD[selCol]}</span>
          <Btn v="secondary" size="sm" onClick={() => setRejOpen(true)}>Reject</Btn>
          {NEXT[selCol] && <Btn size="sm" disabled={NEXT[selCol] !== 'screened'} onClick={() => moveTo(sel, NEXT[selCol]!)}>Move to {STAGE_WORD[NEXT[selCol]!]}</Btn>}
          <Btn v="tertiary" size="sm" onClick={() => { setSel([]); setSelCol(undefined) }}>Clear</Btn>
        </div>
      )}
      {loading ? <Skeleton lines={6} /> : (
        <div className="rec-board">
          {STAGES.map((st) => {
            const col = filtered.filter((c) => c.live === st.value)
            const shown = more[st.value] ? col : col.slice(0, SEEN_SHOWN[st.value])
            return (
              <section key={st.value} className="rec-col" aria-label={st.label}>
                <div className="rec-col-head"><span>{st.label}</span>{countPill(count(st.value))}</div>
                {col.length === 0 && <p className="small c2">{st.value === 'offer' ? 'No offers yet. After the interviews, Ngozi agrees who receives an offer.' : st.value === 'hired' ? 'No one hired yet. Candidates who accept an offer land here and move to onboarding.' : 'No one here.'}</p>}
                {shown.map((c) => (
                  <div key={c.id} className="rec-card">
                    {st.value !== 'hired' && <input type="checkbox" className="rec-cb" aria-label={`Select ${c.name}`} checked={sel.includes(c.id)} onChange={() => toggle(c.id, st.value)} />}
                    <button className="rec-card-body" onClick={() => nav(`/rec/candidates/${c.id}`)}>
                      <span className="row gsm"><Avatar initials={c.initials ?? ''} size="sm" /><span className="label t">{c.name}</span></span>
                      <span className="small c2 t">{c.now}</span>
                      <span className="small c2 t num">{line(c, true)}</span>
                    </button>
                  </div>
                ))}
                {col.length > shown.length && <button className="link small" onClick={() => setMore({ ...more, [st.value]: true })}>Show <span className="num">{col.length - shown.length}</span> more</button>}
              </section>
            )
          })}
        </div>
      )}
      {moveSheet}{rejSheet}
    </Page>
  )
}

export function MoveSheet({ n, from, counts, job, onClose, onPick }: { n: number; from: Live; counts: (s: Live) => number; job: string; onClose: () => void; onPick: (to: Live) => void }) {
  const hm = JOBS[job].hm
  const order: Live[] = ['applied', 'screened', 'interview', 'offer', 'hired']
  const after = order.slice(order.indexOf(from) + 1)
  const sub: Record<Live, string> = {
    applied: '', screened: `${counts('screened')} people · you check CVs and answers here`,
    interview: `${counts('interview')} people · ${hm} agrees the shortlist first`, offer: `Only after ${hm} agrees the hire choice`, hired: 'Only after the candidate accepts',
  }
  return (
    <Sheet title={<span className="num">Move {n} {n === 1 ? 'person' : 'people'} to</span>} onClose={onClose}>
      <div role="listbox">
        {after.map((st) => (
          <button key={st} className="menu-item" disabled={st !== 'screened'} onClick={() => onPick(st)}>
            <span className="grow stack"><span>{STAGE_WORD[st]}</span><span className="small c2 num">{sub[st]}</span></span>
          </button>
        ))}
      </div>
      {from !== 'applied' && <p className="small c2">Interviews go through the shortlist, and offers through the hire choice, so {hm} agrees first.</p>}
    </Sheet>
  )
}

export function RejectSheet({ who, many, onClose, onDone }: { who: string; many?: boolean; onClose: () => void; onDone: (reason: string, pool: boolean) => void }) {
  const [reason, setReason] = useState('Does not meet a must-have')
  const [note, setNote] = useState('')
  const [pool, setPool] = useState(true)
  const he = many ? 'They receive' : 'The candidate receives'
  return (
    <Sheet title={`Reject ${who}?`} onClose={onClose}>
      <Select label="Reason" required value={reason} onChange={setReason} options={REJECT_REASONS} help="Only HR and Ngozi see the reason" />
      {reason === 'Something else' && <Field label="Note" required multiline value={note} onChange={setNote} maxLength={300} count />}
      <div className="stack gxs">
        <p className="small c2">{he} this by email and text:</p>
        <div className="card tight"><p className="body">{rejectMessage(pool)}</p></div>
      </div>
      <Check checked={pool} onChange={setPool} sub={many ? 'They agreed to this when they applied' : 'He agreed to this when he applied'}>{many ? 'Keep them in the talent pool' : 'Keep him in the talent pool'}</Check>
      <div className="stack gsm">
        <Btn block v="danger" disabled={reason === 'Something else' && !note.trim()} onClick={() => onDone(reason, pool)}>Reject</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/* ---------------- A candidate (R7 · 05 – 07) ---------------- */
export function CandidatePage() {
  const { id = '' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [rej, setRej] = useState(false)
  const [moving, setMoving] = useState(false)
  if (r.locked) return <RecLocked title="Candidates" />
  const c = (r.cands('021').concat(r.cands('093'), r.cands('029')) as LiveCand[]).find((x) => x.id === id)
  if (!c) return <Navigate to="/rec/candidates" replace />
  const j = JOBS[c.job]
  const p = PROFILES[c.id]
  const rejFlag = r.get<Rej>('rej:' + c.id)
  const rows: [ReactNode, ReactNode][] = c.rows ? c.rows.map(([k, v]) => [k, <span className="num">{v}</span>]) : p ? p.rows.map(([k, v]) => [k, <span className="num">{v}</span>]) : [
    ['Now', c.now.replace(' · ', ', ')],
    ['Source', c.source.charAt(0).toUpperCase() + c.source.slice(1)],
    ['Can you start within 4 weeks?', 'Yes'],
  ]
  const cv = p?.cv ?? [c.cv || `${c.name} CV.pdf`, 'PDF · 200 KB']
  const checks = r.checks(c.id)
  const t = r.time(c.id)
  const stageLine = c.live === 'interview' && c.job === '021' && t ? (r.day === '09/12' ? `Interview today at ${t}` : 'Interviewed 09/12/2026') : STAGE_WORD[c.live]
  const next = c.live !== 'rejected' ? NEXT[c.live as Live] : undefined
  const canMove = next === 'screened'
  const back = `/rec/jobs/${c.job}`
  const off = c.id === 'aminu' || c.id === 'khadija' ? r.offer(c.id) : undefined
  const declined = off?.stage === 'declined'
  if (off && declined && !r.kept(off.who)) return (
    <Page title={c.name} back={back} backLabel={`${j.title} pipeline`} width="form" sub={<span className="num">{j.title} · {j.ref} · Declined the offer</span>}>
      <Alert tone="info" title={`${c.name.split(' ')[0]}’s details are deleted`}>{off.who === 'khadija' ? 'She' : 'He'} declined the offer and did not ask us to keep them. Only the record of the offer stays.</Alert>
      <div className="list"><Row lead={<CertificateIcon />} title="Offer" sub={<span className="num">Declined {off.t.declined}</span>} to={`/rec/offers/${off.who}`} /></div>
    </Page>
  )
  const btns = declined ? <Btn block={mobile} v="secondary" to={`/rec/offers/${c.id}`}>View the offer</Btn> : c.live === 'rejected' ? (
    <Btn block={mobile} v="secondary" onClick={() => {
      if (rejFlag) r.put('rej:' + c.id, undefined)
      else r.put('moved', { ...(r.get<Record<string, Stage>>('moved') ?? {}), [c.id]: 'applied' })
      r.toast(`${c.name} is back in the pipeline.`)
    }}>Move back to the pipeline</Btn>
  ) : (
    <>
      <Btn block={mobile} v="secondary" onClick={() => setRej(true)} disabled={c.live === 'hired' || c.live === 'offer'}>Reject</Btn>
      {!canMove && c.live !== 'hired' && <Btn block={mobile} onClick={() => setMoving(true)}>Move to stage</Btn>}
      {canMove && <Btn block={mobile} onClick={() => { r.put('moved', { ...(r.get<Record<string, Stage>>('moved') ?? {}), [c.id]: 'screened' }); r.toast({ text: `${c.name} moved to Screened.`, action: { label: 'Open the pipeline', onClick: () => nav(back) } }) }}>Move to Screened</Btn>}
    </>
  )
  return (
    <Page title={c.name} back={back} backLabel={`${j.title} pipeline`} width="form" sub={<span className="num">{j.title} · {j.ref} · {declined ? 'Offer declined' : stageLine}</span>}
      bar={mobile ? <div className="row gsm ap-bar">{btns}</div> : undefined}>
      {c.live === 'rejected' && <Alert tone="error" title={declined ? 'Declined the offer' : 'Rejected'}><span className="num">{declined ? `${off?.t.declined} · details kept until ${KEEP_UNTIL}, as ${c.id === 'khadija' ? 'she' : 'he'} asked` : rejFlag ? `${rejFlag.reason} · ${rejFlag.date} · ${rejFlag.by}` : c.meta}</span></Alert>}
      {(c.live === 'offer' || c.live === 'hired') && <div><Badge tone={STAGE_TONE[c.live]}>{STAGE_WORD[c.live]}</Badge></div>}
      <AiCandidate id={c.id} live={c.live} />
      <AiSummaryRow id={c.id} />
      <Details variant="stacked-boxed" rows={rows} />
      {checks.length > 0 && <CheckList id={c.id} checks={checks} />}
      {p?.docs && <h2 className="label c2">Documents</h2>}
      <div className="list">
        <Row lead={<FileTextIcon />} title={<span className="ellipsis">{cv[0]}</span>} sub={cv[1]} onClick={() => review('cv', `${c.id}|${cv[0]}`)} />
        {p?.docs?.map(([n, s]) => <Row key={n} lead={<FileTextIcon />} title={<span className="ellipsis">{n}</span>} sub={s} onClick={() => review('candidate-file', `${c.id}|${n}`)} />)}
      </div>
      {!mobile && <><div className="rec-rule" /><div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btns}</div></>}
      {moving && c.live !== 'rejected' && <MoveSheet n={1} from={c.live} counts={(st) => r.cands(c.job).filter((x) => x.live === st).length} job={c.job} onClose={() => setMoving(false)} onPick={() => setMoving(false)} />}
      {rej && <RejectSheet who={c.name} onClose={() => setRej(false)} onDone={(reason, pool) => {
        r.put('rej:' + c.id, { reason, date: '09/12/2026', by: 'Tolulope Ade', pool } satisfies Rej)
        setRej(false)
        nav(`/rec/jobs/${c.job}/rejected`, { replace: true })
        r.toast(`${c.name} rejected. ${c.name.split(' ')[0] === 'Usman' ? 'He is' : 'They have'} been notified by email and text.`)
      }} />}
    </Page>
  )
}

/* ---------------- Credential checks (R8 · 02, 07, 09) ---------------- */
function CheckList({ id, checks }: { id: string; checks: { key: string; title: string; ok: 'yes' | 'no' | 'pending'; sub: string }[] }) {
  const nav = useNavigate()
  const done = checks.filter((x) => x.ok !== 'pending').length
  const no = checks.filter((x) => x.ok === 'no').length
  const icon = { yes: <CheckCircleIcon weight="fill" className="cs" />, no: <XCircleIcon weight="fill" className="ce" />, pending: <HourglassMediumIcon className="cw" /> }
  return (
    <section className="stack gsm">
      <h2 className="label c2 num">Credential checks · {done} of {checks.length} done{no ? ` · ${no} not confirmed` : ''}</h2>
      <div className="list">
        {checks.map((x) => <Row key={x.key} lead={icon[x.ok]} leadPlain title={x.title} sub={<span className="num">{x.sub}</span>} chevron={false}
          end={x.ok === 'pending' ? <Btn v="secondary" size="sm" onClick={() => nav(`/rec/candidates/${id}/check?c=${x.key}`)}>Record result</Btn> : undefined} />)}
      </div>
      {no > 0 && <Alert tone="warning">Ask {id === 'grace' ? 'Grace' : 'them'} about the {id === 'grace' ? 'diploma' : 'check'} at {id === 'grace' ? 'her' : 'the'} interview. You decide the next steps; nothing changes automatically.</Alert>}
    </section>
  )
}

/* ---------------- Rejected list (R7 · 08) ---------------- */
export function RejectedPage() {
  const { job = '021' } = useParams()
  const r = useRec()
  const nav = useNavigate()
  if (r.locked) return <RecLocked title="Candidates" />
  const j = JOBS[job]
  if (!j) return <Navigate to="/rec/jobs" replace />
  const list = (r.cands(j.id) as LiveCand[]).filter((c) => c.live === 'rejected').map((c) => {
    const f = r.get<Rej>('rej:' + c.id)
    return { c, sub: f ? `${f.reason} · ${f.date} · ${f.by}` : c.meta, today: !!f, order: f ? 1 : 0 }
  }).sort((a, b) => b.order - a.order)
  return (
    <Page title={j.title} dTitle={`${j.title} · rejected`} back={`/rec/jobs/${job}`} backLabel={`${j.title} pipeline`} width="form" sub={<span className="num">{j.title} · {j.ref}</span>}>
      <h2 className="label c2">Rejected · <span className="num">{list.length}</span></h2>
      {list.length === 0 ? <div className="card"><p className="body c2">No one has been rejected.</p></div> : (
        <div className="list">
          {list.map(({ c, sub, today }) => <Row key={c.id} title={c.name} sub={<span className="num">{sub}</span>} end={today ? <Badge>Today</Badge> : undefined} onClick={() => nav(`/rec/candidates/${c.id}`)} />)}
        </div>
      )}
      <p className="small c2">Each person received a message the day they were rejected. Rejected people can be moved back if the decision changes.</p>
    </Page>
  )
}

/* ---------------- Add a candidate (R7 · 09 – 12) ---------------- */
const STAFF_REF = ['Halima Bello', 'Yusuf Garba', 'Zainab Ibrahim', 'Aisha Lawal'].map((x) => ({ value: x, label: x }))
export function AddCandidate() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const jobs = useMemo(() => OPEN_JOBS.filter((o) => (o.value === '029' ? r.posted029 : !r.get('closed093'))).map((o) => o.value === '029' ? { ...o, sub: `Closes ${r.get<string>('date029') ?? '23/12/2026'}` } : o), [r])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [src, setSrc] = useState('')
  const [by, setBy] = useState('')
  const [job, setJob] = useState('')
  const [tried, setTried] = useState(false)
  if (r.locked) return <RecLocked title="Candidates" />
  const phoneOk = phone.replace(/\D/g, '').length >= 13
  const ok = name.trim() && phoneOk && src && job && (src !== 'Referred by a member of staff' || by)
  const add = () => {
    setTried(true)
    if (!ok) return
    r.put('walkin', { name: name.trim(), phone, email: email.trim(), source: src + (by ? ` · ${by}` : ''), job, at: '09/12/2026' })
    nav('/rec/candidates/add/sent', { replace: true })
  }
  const btns = <><Btn block={mobile} onClick={add} disabled={!jobs.length}>Add candidate</Btn><Btn block={mobile} v="secondary" onClick={() => nav(-1)}>Cancel</Btn></>
  return (
    <Page title="Add a candidate" back="/rec/candidates" backLabel="Candidates" width="form" sub="For someone who walked in or sent a CV by email. They get a link to finish applying and agree to how we keep their details."
      bar={mobile ? btns : undefined}>
      {!jobs.length && <Alert tone="warning">No job is open to applications at present. Post a job first.</Alert>}
      <div className="form-grid">
        <Field label="Full name" required value={name} onChange={setName} error={tried && !name.trim() ? 'Enter their name.' : undefined} />
        <Field label="Phone" required type="tel" inputMode="tel" value={phone} onChange={setPhone} error={tried && !phoneOk ? 'Enter a phone number starting with +234.' : undefined} />
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Select label="Source" required value={src} onChange={setSrc} options={SOURCES} error={tried && !src ? 'Select the source.' : undefined} />
        {src === 'Referred by a member of staff' && <Select label="Who referred them" required value={by} onChange={setBy} options={STAFF_REF} error={tried && !by ? 'Choose who referred them.' : undefined} />}
        <Select label="Job" required value={job} onChange={setJob} options={jobs} help="Only jobs open to applications" error={tried && !job ? 'Select the job.' : undefined} />
        <Field label="Stage" value="Applied" onChange={() => {}} readOnly />
      </div>
      <Alert>We will send them a link by text message, and by email if you enter one, to upload their CV and agree to how we keep their details. They are added once they agree.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function CandidateSent() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const w = r.get<{ name: string; phone: string; email: string; source: string; job: string }>('walkin')
  if (!w) return <Navigate to="/rec/candidates/add" replace />
  const masked = w.phone.replace(/(\+234 \d{3}) \d{3} (\d{4})/, '$1 ••• $2')
  const job = OPEN_JOBS.find((o) => o.value === w.job)?.label ?? ''
  const btns = <><Btn block={mobile} onClick={() => nav('/rec/candidates')}>Back to Candidates</Btn><Btn block={mobile} v="secondary" onClick={() => { r.put('walkin', undefined); nav('/rec/candidates/add') }}>Add another</Btn></>
  return (
    <Page title="Link sent" back="/rec/candidates" backLabel="Candidates" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`Link sent to ${w.name}`}>
        They are added to {job} as soon as they upload their CV and agree to how we keep their details.
      </ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Sent to', <span className="num">{masked}{w.email ? ` and ${w.email}` : ''}</span>],
        ['Source', w.source],
        ['Link works until', <span className="num">16/12/2026</span>],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

