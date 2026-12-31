// HR manager · Letters (Figma "Role · HR manager · 4"): requests waiting (H3 · 01), review and issue (H3 · 02, 03),
// return with a reason (H3 · 09, 10), issued and withdrawn lists (H3 · 06 – 08), withdraw (H3 · 05) and
// Fatima Bako's transfer letter once the MD approves her transfer (H13 · 02).
import { useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MagnifyingGlassIcon,
  CertificateIcon, FileTextIcon, SignatureIcon, NotePencilIcon, ArrowUUpLeftIcon, DownloadSimpleIcon, ProhibitIcon, CheckCircleIcon, HourglassMediumIcon,
  ClockIcon, LightningIcon, QrCodeIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, Kpi, Select, Sheet, Skeleton, useLoading, Empty } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useMoreRows } from '../../components/useMoreRows'
import { ResultHead } from '../common'
import { Checks } from '../hod/parts'
import { HALIMA_LETTER, LETTERS_ISSUED, LETTERS_WITHDRAWN, LETTER_KPIS, LETTER_REQS, TRANSFER_LETTER } from '../../data/hrStaff'
import { InfoCard, ReasonSheet, RouteTabs, TableFoot, usePages, Who } from './parts'
import { mdState, useHr } from './state'
import { review } from '../../docs'
import { letterCode } from '../../docs/catalog/base'
import { newLetters } from '../../data/hrLetters'
import { NewLetterPage } from './IssueLetter'

interface LetterState { status: 'issued' | 'returned' | 'withdrawn'; text?: string; why?: string }
const useLetter = (id: string) => useHr().get<LetterState>(`ltr:${id}`)

/** The registry number each request's letter takes when it is issued. */
export const LETTER_REF: Record<string, string> = { halima: 'MCG/HR/2026/0145', kemi: 'MCG/HR/2026/0146', emeka: 'MCG/HR/2026/0147', musa: 'MCG/HR/2026/0148' }
/** The wording HR saved with Edit wording, if any. */
export const wordingKey = (id: string) => `ltrText:${id}`

/** Story letters for the three requests. Halima's is the one drawn; the other two follow the same template. */
export function letterFor(id: string) {
  const r = LETTER_REQS.find((x) => x.id === id)!
  if (id === 'halima') return { ...HALIMA_LETTER, req: r, reason: 'for a bank loan · includes her salary', short: 'Employment letter · for a bank loan' }
  const first = r.who.split(' ')[0]
  const kemi = id === 'kemi', musa = id === 'musa'
  return {
    ...HALIMA_LETTER,
    req: r,
    to: musa ? ['The Landlord', 'To whom it may concern'] : kemi ? ['The Visa Officer', 'To whom it may concern'] : ['The Admissions Office', 'Lagos Business School, Lekki'],
    subject: `${r.letter.replace(' letter', '')}: ${r.who}`,
    body: musa
      ? `This is to confirm that ${r.who} works for McGeorge Consulting Ltd as a Customer service officer in our Kano branch, on a permanent, full-time contract. His gross pay is ₦280,000 a month. This letter was requested by ${first} for a tenancy. Please contact us if you need anything else.`
      : kemi
      ? `This is to confirm that ${r.who} works for McGeorge Consulting Ltd as an Accountant at our Lagos head office, on a permanent, full-time contract. Her gross pay is ₦420,000 a month. This letter was requested by ${first} for a visa application. Please contact us if you need anything else.`
      : `${r.who} has worked for McGeorge Consulting Ltd as a Store assistant in our Kano branch. He is reliable, works well with customers and his team, and we recommend him for study at Lagos Business School. Please contact us if you need anything else.`,
    checks: [['Still employed', 'Active. Not on notice or suspension.'], ...(kemi ? [['Salary matches payroll', '₦420,000 gross on her November 2026 payslip.']] : musa ? [['Salary matches payroll', '₦280,000 gross on his November 2026 payslip.']] : []), ['Start date', 'From the staff file.']],
    when: HALIMA_LETTER.when.map(([k, v]) => [k, v.replace(/Halima Bello’s/, `${r.who}’s`), ] as [string, string]).map(([k, v]) => [k.replace('Halima', first), v]) as [string, string][],
    reason: r.sub.toLowerCase(),
    short: `${r.letter} · ${r.sub.toLowerCase()}`,
  }
}

/* ---------------- The letters list (H3 · 01, 06, 07) ---------------- */
type Tab = 'waiting' | 'issued' | 'withdrawn'
const KPI_IC = [<HourglassMediumIcon />, <CertificateIcon />, <LightningIcon />, <ClockIcon />]
export function LettersPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as Tab) || 'waiting'
  const halima = useLetter('halima')
  const states = Object.fromEntries(LETTER_REQS.map((r) => [r.id, h.get<LetterState>(`ltr:${r.id}`)]))
  const waiting = LETTER_REQS.filter((r) => !states[r.id])
  const issuedNow = LETTER_REQS.filter((r) => states[r.id]?.status === 'issued' || states[r.id]?.status === 'withdrawn')
  const withdrawnNow = halima?.status === 'withdrawn'
  const lists = useMoreRows(), [term, setTerm] = useState('')
  const issuedRows = [
    ...newLetters(h.s.flags).filter((l) => !l.withdrawn).map((l) => [l.initials, l.who, l.role, l.letter, l.date, l.ref, 'Not yet', l.id]),
    ...issuedNow.filter((r) => states[r.id]?.status === 'issued').map((r) => [r.initials, r.who, r.role.split(' · ')[0], r.letter, '20/11/2026', LETTER_REF[r.id], 'Not yet', r.id]),
    ...LETTERS_ISSUED.map((r) => [...r, '']), ...(tab === 'issued' ? lists?.issuedRest(1280) ?? [] : []).map((r) => [...r, '']),
  ].filter((r) => `${r[1]} ${r[3]} ${r[5]}`.toLowerCase().includes(term.trim().toLowerCase()))
  const pg = usePages(issuedRows, 12, term)
  const mine = newLetters(h.s.flags), mineOut = mine.filter((l) => l.withdrawn).length
  const tabs = <RouteTabs value={tab} base="/hr/letters" tabs={[{ value: 'waiting', label: 'Awaiting your action', count: waiting.length }, { value: 'issued', label: 'Issued', count: (1284 + issuedNow.length - (withdrawnNow ? 1 : 0) + mine.length - mineOut).toLocaleString('en-GB') }, { value: 'withdrawn', label: 'Withdrawn', count: 12 + (withdrawnNow ? 1 : 0) + mineOut }]} />
  const actions = (
    <div className="row gsm">
      <Btn v="secondary" icon={<FileTextIcon />} onClick={() => nav('/hr/settings/templates')}>Templates</Btn>
      <Btn icon={<CertificateIcon />} onClick={() => nav('/hr/letters/new')}>Issue a letter</Btn>
    </div>
  )
  let body: ReactNode
  if (loading) body = <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  else if (tab === 'waiting') {
    body = waiting.length === 0 ? <div className="card"><p className="body c2" style={{ padding: 'var(--inset-xl)' }}>No letter requests are awaiting your action.</p></div> : mobile ? (
      <div className="list">{waiting.map((r) => <button key={r.id} className="lrow" onClick={() => nav(`/hr/letters/${r.id}`)}><span className="t"><span className="n">{r.who} · {r.letter}</span><span className="s num">{r.sub} · {r.at} · waiting {r.wait}</span></span><Badge tone="warning">Review</Badge></button>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '30%' }} /><col style={{ width: '28%' }} /><col style={{ width: '18%' }} /><col style={{ width: '10%' }} /><col /></colgroup>
          <thead><tr><th>Staff</th><th>Letter</th><th>Requested</th><th>Waiting</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{waiting.map((r) => (
            <tr key={r.id} className="click" tabIndex={0} onClick={() => nav(`/hr/letters/${r.id}`)} onKeyDown={(e) => { if (e.key === 'Enter') nav(`/hr/letters/${r.id}`) }}>
              <td><Who initials={r.initials} name={r.who} sub={r.role} /></td>
              <td><div className="stack"><span>{r.letter}</span><span className="small c2">{r.sub}</span></div></td>
              <td className="num">{r.at}</td><td className="num">{r.wait}</td>
              <td><Btn size="sm" v="secondary" onClick={(e) => { e.stopPropagation(); nav(`/hr/letters/${r.id}`) }}>Review</Btn></td>
            </tr>
          ))}</tbody>
        </table>
        <TableFoot left={`${waiting.length} waiting`} />
      </div>
    )
  } else if (tab === 'issued') {
    const rows = pg.shown, foot = issuedRows.length > 12 && <TableFoot left={`Showing ${pg.range} of ${issuedRows.length.toLocaleString('en-GB')}`} {...pg.foot} />
    const search = <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search by name, letter or number" aria-label="Search issued letters" value={term} onChange={(e) => setTerm(e.target.value)} /></label>
    body = mobile ? (
      <div className="list">{rows.map((r) => <button key={r[5] + r[1]} className="lrow" onClick={() => r[7] && nav(`/hr/letters/${r[7]}`)}><span className="t"><span className="n">{r[1]} · {r[3]}</span><span className="s num">{r[5]} · {r[4]} · checked {r[6].toLowerCase()}</span></span></button>)}{foot}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '26%' }} /><col style={{ width: '24%' }} /><col style={{ width: '12%' }} /><col style={{ width: '22%' }} /><col /></colgroup>
          <thead><tr><th>Staff</th><th>Letter</th><th>Issued</th><th>Number</th><th>Checked</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r[5] + r[1]} className={r[7] ? 'click' : undefined} tabIndex={r[7] ? 0 : undefined} onClick={() => r[7] && nav(`/hr/letters/${r[7]}`)}>
              <td><Who initials={r[0]} name={r[1]} sub={r[2]} /></td><td>{r[3]}</td><td className="num">{r[4]}</td><td className="num">{r[5]}</td><td className="num">{r[6]}</td>
            </tr>
          ))}</tbody>
        </table>
        {foot}
      </div>
    )
    body = <>{search}{rows.length ? body : <div className="card"><Empty icon={<MagnifyingGlassIcon />} title="No letter matches">Try another name or letter number.</Empty></div>}</>
  } else {
    const rows = [...mine.filter((l) => l.withdrawn).map((l) => [l.initials, l.who, l.role, l.letter, l.withdrawn!.on, l.withdrawn!.why, '—']), ...(withdrawnNow ? [['HB', 'Halima Bello', 'Customer service officer', 'Employment letter', '20/11/2026', halima?.why ?? HALIMA_LETTER.withdrawWhy, 'A new letter, to be issued']] : []), ...LETTERS_WITHDRAWN, ...(lists?.withdrawnRest() ?? [])]
    body = mobile ? (
      <div className="list">{rows.map((r) => <div key={r[1] + r[4]} className="lrow"><span className="t"><span className="n">{r[1]} · {r[3]}</span><span className="s num">Withdrawn {r[4]} · {r[5]}</span><span className="s">Replaced by {r[6]}</span></span></div>)}</div>
    ) : (
      <div className="table-card">
        <table className="table">
          <colgroup><col style={{ width: '24%' }} /><col style={{ width: '18%' }} /><col style={{ width: '12%' }} /><col style={{ width: '26%' }} /><col /></colgroup>
          <thead><tr><th>Staff</th><th>Letter</th><th>Withdrawn</th><th>Reason</th><th>Replaced by</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r[1] + r[4]}><td><Who initials={r[0]} name={r[1]} sub={r[2]} /></td><td>{r[3]}</td><td className="num">{r[4]}</td><td>{r[5]}</td><td className="num">{r[6]}</td></tr>)}</tbody>
        </table>
      </div>
    )
  }
  const kpis = LETTER_KPIS.map(([l, v, m], i) => <Kpi key={l} label={l} value={<span className="num">{i === 0 ? String(waiting.length) : v}</span>} meta={m || undefined} icon={KPI_IC[i]} />)
  return (
    <Page title="Letters" sub="Approve requests, issue letters and withdraw old ones. Every letter is filed in the staff member’s file." actions={!mobile ? actions : undefined}>
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>{kpis}</div>
      {tabs}
      {body}
      {mobile && actions}
    </Page>
  )
}

/* ---------------- The letter itself ---------------- */
function LetterDoc({ l, no, issued, withdrawn }: { l: ReturnType<typeof letterFor>; no: string; issued?: boolean; withdrawn?: boolean }) {
  return (
    <div className="doc letter">
      {withdrawn && <Alert tone="error" title="Withdrawn">Anyone who scans this letter sees that it was withdrawn.</Alert>}
      <div className="row gsm"><span className="letter-logo">M</span><div className="stack"><span className="label">McGeorge Consulting Ltd</span><span className="small c2">Head office, Lagos · Kano branch, Bompai Road</span></div></div>
      <div className="row gsm small c2 num"><span className="grow">Ref: {issued ? no : 'given when issued'}</span><span>{issued ? '20/11/2026' : 'Date: when issued'}</span></div>
      <p className="small">{l.to[0]}<br />{l.to[1]}</p>
      <h3 className="h3">{l.subject}</h3>
      <p className="body">Dear Sir or Madam,</p>
      <p className="body num">{l.body}</p>
      <div className="row gsm" style={{ alignItems: 'flex-end' }}>
        <div className="stack grow">{issued && <span className="sig">F. Adeyemi</span>}<span className="label">Funke Adeyemi</span><span className="small c2">HR manager</span></div>
        <div className="stack g2xs" style={{ alignItems: 'center' }}><QrCodeIcon className="qr" aria-hidden /><span className="small c2">{issued ? `Scan, or enter ${letterCode(no)} at verify.workmerate.com` : 'QR added when issued'}</span></div>
      </div>
    </div>
  )
}

/* ---------------- Review, issue, return, withdraw (H3 · 02 – 10) ---------------- */
export function LetterPage() {
  const { id = '' } = useParams()
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const st = useLetter(id)
  const [dlg, setDlg] = useState<'return' | 'withdraw' | 'edit' | null>(null)
  const fresh = !!(useLocation().state as { issued?: boolean } | null)?.issued
  if (newLetters(h.s.flags).some((x) => x.id === id)) return <NewLetterPage key={id} id={id} fresh={fresh} />
  if (!LETTER_REQS.some((r) => r.id === id)) return <Navigate to="/hr/letters" replace />
  if (st?.status === 'returned') return <Navigate to={`/hr/letters/${id}/returned`} replace />
  const l = { ...letterFor(id), ...(h.get<string>(wordingKey(id)) ? { body: h.get<string>(wordingKey(id))! } : {}) }
  const no = LETTER_REF[id]
  const r = l.req
  const first = r.who.split(' ')[0]
  const issued = st?.status === 'issued' || st?.status === 'withdrawn'
  const withdrawn = st?.status === 'withdrawn'
  const offline = !h.s.online
  // Halima's own letter request (E6 · 03, 04, 10) follows Funke's decision word for word.
  const halimaReq = id === 'halima' ? h.s.requests.find((x) => x.persona === 'halima' && x.type === 'letter' && x.status === 'waiting') : undefined
  // Musa's request is also in Approvals, so it leaves that list too.
  const decided = (status: 'approved' | 'returned', text?: string) => { const it = id === 'musa' && h.find('lt-musa'); if (it) h.decide(it, status, text) }
  const issue = () => {
    h.put(`ltr:${id}`, { status: 'issued' })
    decided('approved')
    if (halimaReq) h.updateRequest(halimaReq.id, { status: 'done', decidedAt: '20/11/2026', data: { ...halimaReq.data, autoDecide: undefined, decideAt: undefined } })
    h.toast(`Letter issued as ${no} and sent to ${first}.`)
  }
  const buttons = issued ? (
    <>
      {!withdrawn && <Btn v="danger-outline" icon={<ProhibitIcon />} disabled={offline} onClick={() => setDlg('withdraw')}>Withdraw</Btn>}
      <Btn icon={<DownloadSimpleIcon />} onClick={() => review('hr-letter', id)}>Download PDF</Btn>
    </>
  ) : (
    <>
      <Btn v="secondary" icon={<ArrowUUpLeftIcon />} disabled={offline} onClick={() => setDlg('return')}>Return with a reason</Btn>
      <Btn v="secondary" icon={<NotePencilIcon />} onClick={() => setDlg('edit')}>Edit wording</Btn>
      <Btn icon={<SignatureIcon />} disabled={offline} onClick={issue}>Approve and issue</Btn>
    </>
  )
  const status = withdrawn ? <Badge tone="error">Withdrawn</Badge> : issued ? <Badge tone="success">Issued</Badge> : <Badge tone="warning">Awaiting your action</Badge>
  const sub = issued ? (id === 'halima' ? 'Issued 20/11/2026, 09:31 · 17 minutes after she requested' : 'Issued 20/11/2026') : `Requested ${r.at} ${l.reason}`
  return (
    <Page title={mobile ? r.letter : 'Letters'} back="/hr/letters" backLabel="Letters" noHeading noH1>
      <div className="row gmd profile-head">
        <div className="stack g2xs grow" style={{ minWidth: 0 }}>
          <div className="row gsm wrap-row"><h1 className="h2">{r.letter} for {r.who}</h1>{status}</div>
          <span className="body c2 num">{sub}</span>
        </div>
        {!mobile && <div className="row gsm wrap-row">{buttons}</div>}
      </div>
      {mobile && <div className="stack gsm letter-btns">{buttons}</div>}
      <div className="hr-profile-grid">
        <section className="stack gsm">
          <h2 className="label c2">{issued ? 'The issued letter' : 'Preview · filled from the staff record'}</h2>
          <LetterDoc l={l} no={no} issued={issued} withdrawn={withdrawn} />
        </section>
        <div className="stack glg">
          {issued ? (
            <>
              <InfoCard title="Issued" rows={l.issued.map(([k, v]) => [k, v.replace('Halima Bello', r.who).replace('MCG/HR/2026/0145', no).replace('MCG-HR-2026-0145', no.replace(/\//g, '-'))])} />
              <InfoCard title="Checked by others" end={<Badge>0</Badge>}><p className="small c2">Each time someone scans the QR or enters the code, it shows here with the date and time.</p></InfoCard>
            </>
          ) : (
            <>
              <InfoCard title="Checked against the staff record" end={<Badge tone="success">{`${l.checks.length} of ${l.checks.length}`}</Badge>}>
                <Checks items={l.checks.map(([t, s]) => ({ ok: true, title: t, sub: s }))} />
              </InfoCard>
              <InfoCard title="When you approve" rows={l.when.map(([k, v]) => [k, v.replace('MCG/HR/2026/0145', no)])} />
            </>
          )}
        </div>
      </div>
      {dlg === 'return' && (
        <ReasonSheet title={`Return ${first}’s letter request`} text={`${first} sees your reason and may submit a new request.`} button="Return request" value={id === 'halima' ? HALIMA_LETTER.returnReason : ''}
          onClose={() => setDlg(null)} onDone={(t) => { h.put(`ltr:${id}`, { status: 'returned', text: t }); decided('returned', t); if (halimaReq) h.updateRequest(halimaReq.id, { status: 'returned', returnReason: t, data: { ...halimaReq.data, autoDecide: undefined, decideAt: undefined } }); nav(`/hr/letters/${id}/returned`, { replace: true }) }} />
      )}
      {dlg === 'withdraw' && <WithdrawSheet no={no} first={first} onClose={() => setDlg(null)} onDone={(why, text) => {
        h.put(`ltr:${id}`, { status: 'withdrawn', why, text }); setDlg(null)
        h.toast('Letter withdrawn. Anyone who scans it now sees it is withdrawn.'); nav('/hr/letters?tab=withdrawn')
      }} />}
      {dlg === 'edit' && (
        <ReasonSheet title="Edit wording" text="Changes apply to this letter only. The template stays the same." label="Letter text" value={l.body} button="Save wording"
          onClose={() => setDlg(null)} onDone={(t) => { h.put(wordingKey(id), t); setDlg(null); h.toast('Wording saved for this letter.') }} />
      )}
    </Page>
  )
}

function WithdrawSheet({ no, first, onClose, onDone }: { no: string; first: string; onClose: () => void; onDone: (why: string, text: string) => void }) {
  const [why, setWhy] = useState(HALIMA_LETTER.withdrawWhy)
  const [text, setText] = useState(HALIMA_LETTER.withdrawNext)
  const [tried, setTried] = useState(false)
  return (
    <ReasonSheetShell title={`Withdraw ${no}?`} onClose={onClose}>
      <p className="body c2">From now on, anyone who scans this letter will see that it was withdrawn. {first} will be notified. You cannot undo this, but you can issue a new letter.</p>
      <Select label="Reason" required value={why} onChange={setWhy} options={['Sent to the wrong addressee', 'Details have changed', 'Issued by mistake'].map((x) => ({ value: x, label: x }))} />
      <Field label={`Explain the next steps to ${first}`} required multiline value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Explain the next steps.' : undefined} />
      <div className="stack gsm">
        <Btn block v="danger" onClick={() => { setTried(true); if (text.trim()) onDone(why, text.trim()) }}>Withdraw letter</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </ReasonSheetShell>
  )
}
const ReasonSheetShell = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => <Sheet title={title} onClose={onClose}>{children}</Sheet>

/** H3 · 10 */
export function LetterReturned() {
  const { id = '' } = useParams()
  const st = useLetter(id)
  if (!st || st.status !== 'returned') return <Navigate to="/hr/letters" replace />
  const l = letterFor(id)
  return (
    <Page title="Letter request" back="/hr/letters" backLabel="Letters" width="narrow" noHeading>
      <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title={`Returned to ${l.req.who.split(' ')[0]}`}>{l.req.who.split(' ')[0]} sees your reason. Nothing was issued.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Your reason', st.text ?? ''], ['Request', l.short]]} />
      <Btn block to="/hr/letters">Back to letter requests</Btn>
    </Page>
  )
}

/* ---------------- Fatima Bako's transfer letter (H13 · 02) ---------------- */
export function TransferLetter() {
  const h = useHr()
  const mobile = useIsMobile()
  const d = h.dec('tf-fatima')
  const m = mdState(d)
  const issued = !!h.get('ltr:transfer-fatima')
  if (m !== 'approved') {
    return (
      <Page title="Transfer letter" back="/hr/letters" backLabel="Letters" width="narrow">
        <Alert tone="info" title="Not ready yet">Fatima Bako’s transfer letter can be issued once you and the MD have approved her transfer.</Alert>
        <Btn to="/hr/approvals/tf-fatima">Open the transfer request</Btn>
      </Page>
    )
  }
  const issue = () => { h.put('ltr:transfer-fatima', true); h.toast('Transfer letter MCG/HR/2026/0176 issued and sent to Fatima. Bala Usman and Kemi Adebayo have a copy.') }
  const btn = issued ? <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('transfer-fatima')}>Download PDF</Btn> : <Btn icon={<SignatureIcon />} disabled={!h.s.online} onClick={issue}>Issue letter</Btn>
  return (
    <Page title="Transfer letter" back="/hr/approvals?tab=done" backLabel="Fatima Bako · Kano → Lagos HQ" width="form" noHeading={mobile}
      bar={<div className={mobile ? 'row gsm ap-bar' : 'row gsm'}>{btn}</div>}>
      <Alert tone="success" title={issued ? 'Issued' : 'Approved'}>The MD approved on 10/12/2026. The letter is issued now; the record changes on 01/02/2027.</Alert>
      <div className="doc letter">
        <div className="row gsm"><span className="letter-logo">M</span><div className="stack"><span className="label">McGeorge Consulting Ltd</span><span className="small c2">Victoria Island, Lagos · RC 1184207</span></div></div>
        <div className="row gsm small c2 num"><span className="grow">MCG/HR/2026/0176</span><span>10/12/2026</span></div>
        <p className="small num">Ms Fatima Bako (MCG-0203)</p>
        <h3 className="h3">TRANSFER TO LAGOS HQ</h3>
        <p className="body num">{TRANSFER_LETTER.body}</p>
        <div className="stack"><span className="small c2">Signed on WorkMerate HR</span><span className="label">Funke Adeyemi</span><span className="small c2">HR manager</span></div>
      </div>
      <InfoCard title="Scheduled for 01/02/2027">
        <ul className="check-list" role="list">{TRANSFER_LETTER.scheduled.map((t) => <li key={t} className="check-result ok"><CheckCircleIcon weight="fill" aria-hidden /><span className="body">{t}</span></li>)}</ul>
      </InfoCard>
    </Page>
  )
}
