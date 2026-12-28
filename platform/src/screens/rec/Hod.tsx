// Ngozi Eze as hiring manager (Figma page 4, R10 and R2 · 04 – 05): the shortlist, her scorecard for Khadija,
// the hire choice and the offer memo. They sit in her Approvals; what she decides is written to the shared
// recruitment flags, so Tolulope sees it on her own device.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, ArrowUUpLeftIcon, FileTextIcon, SignatureIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Check, Details, Field, RadioCards, Row, Select, Sheet } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { Scale } from '../hod/parts'
import { SCORE_CRITERIA } from '../../data/hod'
import { HIRE_CHANGES, NGOZI_BACK, NGOZI_MINUTE, SCORES, SHORTLIST_POOL, SWAP_IN, SWAP_WHY } from '../../data/rec'
import { OfferMemo, OFFER_NAME } from './Offers'
import { REC_DECIDE_AFTER, type HireDec, type ShortlistDec } from './story'
import { useRec } from './state'
import { review } from '../../docs'

const NAME: Record<string, string> = Object.fromEntries(SHORTLIST_POOL.map((x) => [x.id, x.name]))

/** In the hod.hiring@ demo a stand-in Tolulope takes the next step about 15 seconds after Ngozi acts. */
function useSoloNext() {
  const r = useRec()
  return () => { if (r.get('solo')) r.put('soloDue', Date.now() + 15000) }
}

/** Items waiting on Ngozi, for her Approvals list (R10 · 01). */
export function useRecHodItems() {
  const r = useRec()
  if (r.s.persona !== 'ngozi') return []
  const out: { id: string; title: string; sub: string; age: string; to: string; initials: string }[] = []
  const sl = r.shortlist
  if (sl && !r.shortlistDec) out.push({ id: 'rec-shortlist', title: 'Shortlist · Sales officer, Kano', sub: `${sl.names.length} people for 2 places · from Tolulope Ade (HR)`, age: '1 day', to: '/hod/approvals/rec-shortlist', initials: 'TA' })
  if (r.hire && !r.hireDec) out.push({ id: 'rec-hire', title: 'Hire choice · Sales officer, Kano', sub: 'Khadija Umar and Aminu Bello · from Tolulope Ade (HR)', age: 'Today', to: '/hod/approvals/rec-hire', initials: 'TA' })
  const o = r.offer('khadija')
  if (o?.stage === 'ngozi') out.push({ id: 'rec-offer', title: 'Offer memo · Khadija Umar', sub: 'Memo MCG/HRM/2026/446 · from Tolulope Ade (HR)', age: 'Today', to: '/hod/approvals/rec-offer', initials: 'TA' })
  if (r.invited && !r.get('ngoziScore') && (r.day === '09/12' || r.get<number>('scoresIn') !== undefined)) out.push({ id: 'rec-score', title: 'Scorecard · Khadija Umar', sub: 'Interviewed 09/12/2026, 09:00 · the panel waits for yours', age: 'Today', to: '/hod/scorecard/khadija', initials: 'KU' })
  return out
}

/** The "Hiring" group at the top of Ngozi's Approvals list. */
export function RecHodList() {
  const items = useRecHodItems()
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (!items.length) return null
  return (
    <section className="stack gsm">
      <h2 className="label grow num">Hiring · {items.length}</h2>
      <div className="list card flush ap-list">
        {items.map((it) => (
          <button key={it.id} type="button" className="lrow ap-row" onClick={() => nav(it.to)}>
            <Avatar initials={it.initials} size="sm" />
            <span className="t"><span className="n">{it.title}</span><span className="s num">{it.sub}</span></span>
            <span className="end small c2 num">{it.age}</span>
            {mobile && <CaretRightIcon className="chev" />}
          </button>
        ))}
      </div>
    </section>
  )
}

function HodPage({ title, dTitle, children, bar }: { title: string; dTitle?: string; children: ReactNode; bar?: ReactNode }) {
  const mobile = useIsMobile()
  return (
    <Page title={title} dTitle={dTitle} back="/hod/approvals" backLabel="Approvals" width="form" bar={mobile ? bar : undefined}>
      {children}
      {!mobile && bar && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{bar}</div>}
    </Page>
  )
}

/* ---------------- The shortlist (R10 · 02 – 05) ---------------- */
export function HodShortlist() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const next = useSoloNext()
  const [swap, setSwap] = useState(false)
  const [put, setPut] = useState('ibrahim')
  const [why, setWhy] = useState(SWAP_WHY)
  const sl = r.shortlist
  if (r.shortlistDec) return <Navigate to="/hod/approvals/rec-shortlist/done" replace />
  if (!sl) return <Navigate to="/hod/approvals" replace />
  const decide = (d: ShortlistDec) => { r.put('shortlistDec', d); r.put('day', '03/12'); next(); nav('/hod/approvals/rec-shortlist/done', { replace: true }) }
  const out = sl.names.includes('musa-lawan') ? 'musa-lawan' : sl.names[sl.names.length - 1]
  const bar = <><Btn block={mobile} v="secondary" onClick={() => setSwap(true)}>Replace a candidate</Btn><Btn block={mobile} onClick={() => decide({ status: 'agreed', at: '03/12/2026, 09:15' })}>Agree</Btn></>
  return (
    <HodPage title="Shortlist" dTitle="Shortlist · Sales officer, Kano" bar={<div className="row gsm ap-bar">{bar}</div>}>
      <p className="small c2 num">Sales officer · Kano · MCG/SAL/2026/021 · 2 places · from Tolulope Ade, {sl.at}</p>
      <Alert>Tolulope’s note: {sl.note}</Alert>
      <div className="list">
        {sl.names.map((id) => { const c = SHORTLIST_POOL.find((x) => x.id === id)!; return <Row key={id} title={c.name} sub={<span className="num">{c.ngozi}</span>} chevron={false} /> })}
      </div>
      <p className="small c2">Not on the shortlist: 3 more in Screened, including Ibrahim Yakubu (field sales, Dangote).</p>
      {swap && (
        <Sheet title={`Swap ${NAME[out]} for…`} onClose={() => setSwap(false)}>
          <Select label="Replacement" required value={put} onChange={setPut} options={SWAP_IN.filter((x) => !sl.names.includes(x.value))} />
          <Field label="Reason (visible to Tolulope)" required multiline value={why} onChange={setWhy} maxLength={300} count />
          <div className="stack gsm">
            <Btn block disabled={!why.trim()} onClick={() => decide({ status: 'swapped', out, in: put, why: why.trim(), at: '03/12/2026, 09:15' })}>Agree with this change</Btn>
            <Btn block v="tertiary" onClick={() => setSwap(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </HodPage>
  )
}

export function HodShortlistDone() {
  const r = useRec()
  const d = r.shortlistDec
  const sl = r.shortlist
  if (!d || !sl) return <Navigate to="/hod/approvals" replace />
  const names = sl.names.map((x) => (d.status === 'swapped' && x === d.out ? d.in! : x)).map((x) => NAME[x] ?? SWAP_IN.find((y) => y.value === x)?.label)
  return (
    <Page title="Shortlist agreed" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={d.status === 'swapped' ? 'Shortlist agreed, with one change' : 'Shortlist agreed'}>Tolulope can now invite these {names.length} people.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Agreed', <span className="num">{d.at}</span>], ['Shortlist', names.join(', ')],
        d.status === 'swapped' ? ['Your change', `${NAME[d.out!]} out, ${NAME[d.in!] ?? SWAP_IN.find((y) => y.value === d.in)?.label} in: ${d.why}`] : null,
      ]} />
      <Btn to="/hod/approvals">Back to Approvals</Btn>
    </Page>
  )
}

/* ---------------- Ngozi's scorecard for Khadija (R2 · 04 – 05) ---------------- */
const RECS = [{ value: 'hire', label: 'Hire' }, { value: 'maybe', label: 'Maybe' }, { value: 'no', label: 'Do not hire' }]
export function KhadijaScorecard() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const draft = r.get<{ scores: Record<string, number>; rec: string; notes: string }>('ngoziDraft')
  // Figma 17/12: Ngozi's ratings are 5, 5, 5, 4 (4.8 overall) and she recommends Hire.
  const [scores, setScores] = useState<Record<string, number>>(draft?.scores ?? { comm: 5, field: 5, kano: 5, hausa: 4 })
  const [rec, setRec] = useState(draft?.rec ?? 'hire')
  const [notes, setNotes] = useState(draft?.notes ?? 'Knows the Sabon Gari and Kantin Kwari traders and sells with ease in Hausa. Would need a motorbike allowance.')
  const [tried, setTried] = useState(false)
  if (r.get('ngoziScore')) return <Navigate to="/hod/scorecard/khadija/sent" replace />
  const missing = SCORE_CRITERIA.some((c) => !scores[c.key]) || !rec
  const submit = () => { setTried(true); if (missing) return; r.put('ngoziScore', { scores, rec, notes: notes.trim() }); r.put('ngoziDraft', undefined); nav('/hod/scorecard/khadija/sent', { replace: true }) }
  const later = () => { r.put('ngoziDraft', { scores, rec, notes }); r.toast('Saved. Finish your scorecard before the panel meets.'); nav('/hod') }
  const cv = () => review('cv', 'khadija')
  const body = (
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
  if (mobile) {
    return (
      <Page title="Scorecard" back="/hod" backLabel="Home" bar={<div className="stack gsm" style={{ width: '100%' }}><Btn block onClick={submit}>Submit scorecard</Btn><Btn block v="secondary" onClick={later}>Save and finish later</Btn></div>}>
        <div className="row gmd person-head"><Avatar initials="KU" /><div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">Khadija Umar</span><span className="small c2 num">Sales officer · Kano · interviewed 09/12/2026, 09:00</span></div></div>
        <Alert>Other panel members cannot see your scores until you submit.</Alert>
        {body}{recBox}{notesF}
        <Btn block v="tertiary" icon={<FileTextIcon />} onClick={cv}>Open her CV</Btn>
      </Page>
    )
  }
  return (
    <Page title="Scorecard for Khadija Umar" back="/hod" backLabel="Home" bare sub="Interviewed 09/12/2026, 09:00 · your scores stay hidden from the panel until you submit">
      <div className="cols-main-side">
        <div className="card pad-xl stack glg">{body}{notesF}</div>
        <div className="stack glg">
          <div className="card pad-xl stack gmd">
            <div className="row gmd"><Avatar initials="KU" /><div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">Khadija Umar</span><span className="small c2">Van sales rep at Nigerian Bottling Company</span></div></div>
            <Btn v="secondary" icon={<FileTextIcon />} onClick={cv}>Open her CV</Btn>
          </div>
          <div className="card pad-xl stack gmd">{recBox}<Btn block onClick={submit}>Submit scorecard</Btn><Btn block v="tertiary" onClick={later}>Save and finish later</Btn></div>
        </div>
      </div>
    </Page>
  )
}

export function KhadijaScorecardSent() {
  const r = useRec()
  const [all, setAll] = useState(false)
  const s = r.get<{ scores: Record<string, number>; rec: string }>('ngoziScore')
  if (!s) return <Navigate to="/hod/scorecard/khadija" replace />
  const vals = Object.values(s.scores)
  const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
  const word = RECS.find((x) => x.value === s.rec)?.label ?? ''
  const inNow = (r.get<number>('scoresIn') ?? 0) >= 15
  return (
    <Page title="Interview scorecard" back="/hod" backLabel="Home" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Scorecard sent">You can now see the other panel members’ scores for Khadija Umar.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Your overall', <span className="num">{avg} · {word}</span>], ['Panel so far', <span className="num">{inNow ? '3 of 3 sent' : '1 of 3 sent'}</span>]]} />
      <div className="stack gsm"><Btn block onClick={() => setAll(true)}>View all scores</Btn><Btn block v="secondary" to="/hod/hiring">Back to pipeline</Btn></div>
      {all && (
        <Sheet title="Panel scores · Khadija Umar" onClose={() => setAll(false)}>
          <div className="list">
            <Row title="Ngozi Eze (you)" sub="Head of Sales" end={<span className="label num">{avg} · {word}</span>} chevron={false} />
            <Row title="Musa Bello" sub="Senior sales officer, Kano" end={inNow ? <span className="label num">4.5 · Hire</span> : <Badge>Not sent yet</Badge>} chevron={false} />
            <Row title="Tolulope Ade" sub="HR officer" end={inNow ? <span className="label num">4.5 · Hire</span> : <Badge>Not sent yet</Badge>} chevron={false} />
          </div>
          <Btn block v="secondary" onClick={() => setAll(false)}>Close</Btn>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- The hire choice (R10 · 06 – 09) ---------------- */
export function HodHire() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const next = useSoloNext()
  const [ask, setAsk] = useState(false)
  const [text, setText] = useState(HIRE_CHANGES)
  const h = r.hire
  if (r.hireDec) return <Navigate to="/hod/approvals/rec-hire/done" replace />
  if (!h) return <Navigate to="/hod/approvals" replace />
  const decide = (d: HireDec) => { r.put('hireDec', d); next(); nav('/hod/approvals/rec-hire/done', { replace: true }) }
  const pick: Record<string, string> = { offer1: 'Offer for place 1', offer2: 'Offer for place 2', pool: 'Keep in the talent pool', no: 'Not taken forward' }
  const bar = <><Btn block={mobile} v="secondary" onClick={() => setAsk(true)}>Request changes</Btn><Btn block={mobile} onClick={() => decide({ status: 'agreed', at: h.round > 1 ? '11/12/2026, 16:30' : '09/12/2026, 17:40' })}>Agree</Btn></>
  return (
    <HodPage title="Hire choice" dTitle="Hire choice · Sales officer, Kano" bar={<div className="row gsm ap-bar">{bar}</div>}>
      <p className="small c2 num">Sales officer · Kano · MCG/SAL/2026/021 · 2 places · from Tolulope Ade, {h.at}</p>
      <h2 className="label c2">Tolulope suggests</h2>
      <div className="list">
        {Object.entries(h.picks).map(([id, p]) => {
          const sc = SCORES.find((x) => x.id === id)!
          return <Row key={id} title={<span className="num">{sc.name} · {sc.avg}</span>} sub={p.startsWith('offer') ? `${pick[p]} · ${sc.votes} · checks 3 of 3` : pick[p]} chevron={false} />
        })}
      </div>
      <Alert>Tolulope’s note: {h.why}</Alert>
      {ask && (
        <Sheet title="Request changes from Tolulope" onClose={() => setAsk(false)}>
          <Field label="Changes required" required multiline value={text} onChange={setText} maxLength={300} count />
          <div className="stack gsm">
            <Btn block disabled={!text.trim()} onClick={() => decide({ status: 'changes', text: text.trim(), at: '09/12/2026, 17:40' })}>Return</Btn>
            <Btn block v="tertiary" onClick={() => setAsk(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </HodPage>
  )
}

export function HodHireDone() {
  const r = useRec()
  const d = r.hireDec
  if (!d) return <Navigate to="/hod/approvals" replace />
  if (d.status === 'changes') {
    return (
      <Page title="Returned" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
        <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="Returned to Tolulope">No offers are prepared until you agree.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Returned', <span className="num">{d.at}</span>], ['Changes required', d.text]]} />
        <Btn to="/hod/approvals">Back to Approvals</Btn>
      </Page>
    )
  }
  return (
    <Page title="Hire choice agreed" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Hire choice agreed">Tolulope can now prepare the offers. Each offer comes back to you as a memo before Funke and the MD.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Agreed', <span className="num">{d.at}</span>], ['Offers for', 'Khadija Umar and Aminu Bello'], ['Talent pool', 'Ibrahim Yakubu']]} />
      <Btn to="/hod/approvals">Back to Approvals</Btn>
    </Page>
  )
}

/* ---------------- The offer memo (R10 · 10 – 14) ---------------- */
export function HodOffer() {
  const r = useRec()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const next = useSoloNext()
  const [approve, setApprove] = useState(false)
  const [back, setBack] = useState(false)
  const [minute, setMinute] = useState(NGOZI_MINUTE)
  const [read, setRead] = useState(false)
  const [text, setText] = useState(NGOZI_BACK)
  const o = r.offer('khadija')
  if (!o) return <Navigate to="/hod/approvals" replace />
  if (o.stage !== 'ngozi') return <Navigate to="/hod/approvals/rec-offer/done" replace />
  const name = OFFER_NAME.khadija
  const bar = <><Btn block={mobile} v="secondary" onClick={() => setBack(true)}>Return</Btn><Btn block={mobile} onClick={() => setApprove(true)}>Approve</Btn></>
  return (
    <HodPage title="Internal Memo" dTitle={`Offer of employment: ${name}`} bar={<div className="row gsm ap-bar">{bar}</div>}>
      <OfferMemo o={o} />
      {approve && (
        <Sheet title="Approve and sign" onClose={() => setApprove(false)}>
          <Details variant="stacked-boxed" rows={[['Your signature', <span className="row gsm"><SignatureIcon />On file · Ngozi Eze</span>]]} />
          <Field label="Minute (optional)" multiline value={minute} onChange={setMinute} maxLength={300} count />
          <Check checked={read} onChange={setRead}>I have read the memo and the offer letter, and I approve this offer to {name} going to Funke Adeyemi (HR) and the MD.</Check>
          <div className="stack gsm">
            <Btn block disabled={!read} onClick={() => {
              r.putOffer({ ...o, stage: 'funke', due: Date.now() + REC_DECIDE_AFTER, minute: minute.trim() || undefined, t: { ...o.t, ngozi: o.round > 1 ? '10/12/2026, 10:50' : '10/12/2026, 10:15' } })
              nav('/hod/approvals/rec-offer/done', { replace: true })
            }}>Approve and sign</Btn>
            <Btn block v="tertiary" onClick={() => setApprove(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
      {back && (
        <Sheet title="Return to Tolulope" onClose={() => setBack(false)}>
          <Field label="Changes required" required multiline value={text} onChange={setText} maxLength={300} count />
          <div className="stack gsm">
            <Btn block disabled={!text.trim()} onClick={() => { r.putOffer({ ...o, stage: 'back-ngozi', due: undefined, backText: text.trim(), t: { ...o.t, back: '10/12/2026, 10:15' } }); next(); nav('/hod/approvals/rec-offer/done', { replace: true }) }}>Return</Btn>
            <Btn block v="tertiary" onClick={() => setBack(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </HodPage>
  )
}

export function HodOfferDone() {
  const r = useRec()
  const o = r.offer('khadija')
  if (!o) return <Navigate to="/hod/approvals" replace />
  if (o.stage === 'back-ngozi') {
    return (
      <Page title="Returned" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
        <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="Returned to Tolulope">The offer does not go to Funke or the MD until Tolulope amends and resubmits it.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Memo', <span className="num">MCG/HRM/2026/446</span>], ['Returned', <span className="num">{o.t.back}</span>], ['Changes required', o.backText]]} />
        <Btn to="/hod/approvals">Back to Approvals</Btn>
      </Page>
    )
  }
  const where = o.stage === 'funke' ? 'It goes on to Funke Adeyemi (HR), then Adebayo Okafor (MD).' : o.stage === 'md' ? 'Funke Adeyemi (HR) approved it. It is with Adebayo Okafor (MD) now.' : o.stage === 'sent' || o.stage === 'accepted' ? 'The MD approved it and Khadija has her letter.' : 'Tolulope is following it up.'
  return (
    <Page title="Approved" back="/hod/approvals" backLabel="Approvals" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Offer approved">{where}</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Memo', <span className="num">MCG/HRM/2026/446</span>], ['You signed', <span className="num">{o.t.ngozi}</span>],
        o.minute ? ['Your minute', o.minute] : null, ['Next', 'Funke Adeyemi (HR), then Adebayo Okafor (MD)'],
      ]} />
      <Btn to="/hod/approvals">Back to Approvals</Btn>
    </Page>
  )
}
