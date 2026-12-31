// HR manager · Exit (Figma "Role · HR manager · 6"): everyone leaving (H14 · 01, 04), Tunde's exit case (H7 · 01),
// his pension notice (H7 · 03, 04) and certificate of service (H7 · 02), starting an exit (H14 · 03) and Sani's retirement (H14 · 02).
import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarCheckIcon, CheckCircleIcon, CircleIcon, DownloadSimpleIcon, HourglassMediumIcon, LockIcon, NotePencilIcon, SignatureIcon, UserMinusIcon, BankIcon, CertificateIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, DateField, Details, Field, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { HR_SETTLE_SANI, HR_SETTLE_TUNDE } from '../../data/hr'
import { ACCESS_ENDS, CERT_TEXT, CLEARANCE, EXITS, RETIRE_CHECKLIST } from '../../data/hrCases'
import { InfoCard, ReasonSheet, TickList } from './parts'
import { mdState, useHr, type HrDecision } from './state'
import { useDirectory } from './useDirectory'
import { review } from '../../docs'

const P = '/hr/exit'
/** An exit HR started from the empty form (flag exit:own). */
interface OwnExit { id: string; who: string; role: string; how: string; last: string; notes: string }
interface TundeState { interview?: boolean; accessEnded?: boolean; pension?: boolean; cert?: boolean }
const useTunde = () => useHr().get<TundeState>('exit:tunde') ?? {}

const settleStatus = (d: HrDecision | undefined) => {
  const m = mdState(d)
  return m === 'waiting' ? { status: 'Waiting for the MD', tone: 'warning' } : m === 'approved' ? { status: 'Settlement approved', tone: 'success' } : m === 'rejected' ? { status: 'MD did not approve', tone: 'error' } : null
}

/* ---------------- Leaving (H14 · 01, 04) ---------------- */
export function ExitPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading()
  const tunde = settleStatus(h.dec(HR_SETTLE_TUNDE.id))
  const sani = settleStatus(h.dec(HR_SETTLE_SANI.id))
  const peter = h.get<boolean | { last: string; how: string }>('exit:peter')
  const own = (h.get<OwnExit[]>('exit:own') ?? []).map((x) => ({ ...x, settle: 'Not started', status: 'Exit started', tone: 'warning' as const, to: `/hr/staff/${x.id}` }))
  const rows = [...own, ...EXITS.map((r) => r.id === 'tunde' && tunde ? { ...r, ...tunde } : r.id === 'sani' && sani ? { ...r, ...sani } : r.id === 'peter' && peter ? { ...r, ...(typeof peter === 'object' ? peter : { last: '15/12/2026' }), status: typeof peter === 'object' && peter.how !== 'Dismissal' ? 'Exit started' : 'Exit started · panel 15/12', tone: 'warning' as const, to: '/hr/staff/MCG-0172' } : r)]
  const open = (to: string) => to ? nav(to) : nav('/hr/staff/chika')
  const action = <Btn icon={<UserMinusIcon />} onClick={() => nav(`${P}/start`)}>Start an exit</Btn>
  return (
    <Page title="Leaving" sub="All types of exit, each with its own checklist, letters and settlement." actions={!mobile ? action : undefined}>
      {loading ? <Skeleton lines={4} kind={mobile ? 'list' : 'table'} /> : mobile ? (
        <div className="list">{rows.map((r) => <button key={r.id} className="lrow" onClick={() => open(r.to)}><span className="t"><span className="n">{r.who} · {r.how}</span><span className="s">{r.role}</span><span className="s num">Last day {r.last} · {r.settle}</span></span><Badge tone={r.tone}>{r.status}</Badge></button>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '24%' }} /><col style={{ width: '18%' }} /><col style={{ width: '14%' }} /><col style={{ width: '20%' }} /><col /></colgroup>
            <thead><tr><th>Staff</th><th>Type of exit</th><th>Last day</th><th>Settlement</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="click" tabIndex={0} onClick={() => open(r.to)} onKeyDown={(e) => { if (e.key === 'Enter') open(r.to) }}>
                <td><div className="stack"><span>{r.who}</span><span className="small c2">{r.role}</span></div></td>
                <td>{r.how}</td><td className="num">{r.last}</td><td className="num">{r.settle}</td><td><Badge tone={r.tone}>{r.status}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Alert tone="info">For a death in service, HR starts the case for the family: next of kin, group life claim, pension, final pay and a letter of condolence. It is handled with care and never shows in team views.</Alert>
      {mobile && action}
    </Page>
  )
}

/* ---------------- Tunde's exit case (H7 · 01) ---------------- */
export function TundeExit() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const t = useTunde()
  const [confirmEnd, setConfirmEnd] = useState(false)
  const d = h.dec(HR_SETTLE_TUNDE.id)
  const m = mdState(d)
  const set = (x: Partial<TundeState>) => h.put('exit:tunde', { ...t, ...x })
  const clearance = CLEARANCE.map((r) => r[0] === 'Exit interview' && t.interview ? [r[0], r[1], 'Booked 30/12, 11:00', 'success'] : r)
  const done = clearance.filter((r) => r[3] === 'success').length
  const send = () => { h.decide(HR_SETTLE_TUNDE, 'approved'); h.toast('Tunde Bakare’s settlement of ₦212,290.91 sent to Adebayo Okafor (MD) for second approval.'); nav(P) }
  const settleSt = m === 'waiting' ? 'Waiting for Adebayo Okafor (MD)' : m === 'approved' ? 'Approved by the MD · Ibrahim Musa pays it' : m === 'rejected' ? 'The MD did not approve · contact Ibrahim Musa' : 'Draft · Ibrahim Musa'
  const actions = (
    <div className={mobile ? 'stack gsm' : 'row gsm wrap-row'}>
      <Btn v="secondary" block={mobile} icon={<CalendarCheckIcon />} disabled={t.interview} onClick={() => { set({ interview: true }); h.toast('Exit interview booked for 30/12/2026, 11:00. Tunde may decline, as it is optional.') }}>{t.interview ? 'Exit interview booked' : 'Book exit interview'}</Btn>
      {m === 'none' ? <Btn block={mobile} disabled={!h.s.online} onClick={send}>Send settlement for second approval</Btn> : <Btn block={mobile} v="secondary" disabled icon={<HourglassMediumIcon />}>{m === 'waiting' ? 'Waiting for the MD' : 'Second approval given'}</Btn>}
    </div>
  )
  return (
    <Page title="Tunde Bakare is leaving" back={P} backLabel="Leaving" sub="Sales officer · Kano · resigned 01/12/2026 · last working day 31/12/2026" actions={!mobile ? actions : undefined}>
      <div className="row gsm"><Badge tone="warning">{`Clearance ${done} of 6`}</Badge>{m === 'rejected' && <Badge tone="error">Settlement not approved</Badge>}</div>
      {mobile && actions}
      <div className="hr-profile-grid">
        <section className="stack gsm">
          <h2 className="label c2">Clearance</h2>
          {mobile ? (
            <div className="list">{clearance.map(([i, w, s, tone]) => <div key={i} className="lrow"><span className="t"><span className="n">{i}</span><span className="s">{w}</span></span><Badge tone={tone}>{s}</Badge></div>)}</div>
          ) : (
            <div className="table-card">
              <table className="table">
                <colgroup><col style={{ width: '36%' }} /><col style={{ width: '34%' }} /><col /></colgroup>
                <thead><tr><th>Item</th><th>Who clears it</th><th>Status</th></tr></thead>
                <tbody>{clearance.map(([i, w, s, tone]) => <tr key={i}><td>{i}</td><td>{w}</td><td><Badge tone={tone}>{s}</Badge></td></tr>)}</tbody>
              </table>
            </div>
          )}
          <h2 className="label c2" style={{ marginTop: 'var(--gap-md)' }}>Letters and notices</h2>
          <div className="list">
            <button className="lrow" onClick={() => nav(`${P}/tunde/pension`)}><BankIcon aria-hidden /><span className="t"><span className="n">Pension notice</span><span className="s">{t.pension ? 'Sent 31/12/2026, 15:00' : 'To Tunde and ARM Pension Managers'}</span></span>{t.pension ? <Badge tone="success">Sent</Badge> : <CaretRightIcon aria-hidden />}</button>
            <button className="lrow" onClick={() => nav(`${P}/tunde/certificate`)}><CertificateIcon aria-hidden /><span className="t"><span className="n">Certificate of service</span><span className="s">{t.cert ? 'MCG/HR/2026/0164 · issued 31/12/2026' : 'Issued after clearance is complete'}</span></span>{t.cert ? <Badge tone="success">Issued</Badge> : <CaretRightIcon aria-hidden />}</button>
          </div>
        </section>
        <div className="stack glg">
          <InfoCard title={t.accessEnded ? 'Access ended' : 'Access ends automatically'} note={t.accessEnded ? 'You ended it early, today.' : 'At 18:00 on 31/12/2026:'}>
            <ul className="check-list" role="list">{ACCESS_ENDS.map((x) => <li key={x} className="check-result ok">{t.accessEnded ? <CheckCircleIcon weight="fill" aria-label="Done" /> : <CircleIcon aria-hidden />}<span className="body">{x}</span></li>)}</ul>
            {!t.accessEnded && <Btn v="danger-outline" icon={<LockIcon />} disabled={!h.s.online} onClick={() => setConfirmEnd(true)}>End access now instead</Btn>}
          </InfoCard>
          <InfoCard title="Final settlement" rows={[['Net to pay', '₦212,290.91'], ['Status', settleSt], ['Paid by', '15/01/2027 · needs second approval']]} />
        </div>
      </div>
      {confirmEnd && (
        <Sheet title="End Tunde’s access now?" onClose={() => setConfirmEnd(false)}>
          <p className="body c2">He is signed out on every device immediately, instead of at 18:00 on 31/12/2026. He can still contact HR for his payslips and letters by email.</p>
          <div className="stack gsm">
            <Btn block v="danger" onClick={() => { set({ accessEnded: true }); setConfirmEnd(false); h.toast('Tunde’s access has ended on every device.') }}>End access now</Btn>
            <Btn block v="tertiary" onClick={() => setConfirmEnd(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

/* ---------------- Pension notice (H7 · 03, 04) ---------------- */
export function PensionNotice() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const t = useTunde()
  if (t.pension) return <Navigate to={`${P}/tunde/pension/sent`} replace />
  const send = () => { h.put('exit:tunde', { ...t, pension: true }); nav(`${P}/tunde/pension/sent`, { replace: true }) }
  const btn = <Btn block={mobile} disabled={!h.s.online} onClick={send}>Send to Tunde and ARM</Btn>
  return (
    <Page title="Pension notice" back={`${P}/tunde`} backLabel="Tunde Bakare is leaving" width="form">
      <InfoCard title="What the notice says" rows={[['Pension fund administrator', 'ARM Pension Managers'], ['RSA PIN (Retirement Savings Account number)', 'PEN••••••3390'], ['Last day at McGeorge', '31/12/2026'], ['Last contribution', 'From his December 2026 pay · sent by 10/01/2027']]} />
      <InfoCard title="Tunde receives it with" rows={[['Starting a new job', 'Give your RSA PIN to your new employer. Your RSA moves with you, so do not open a new one.'], ['If you are out of work', 'After 4 months without a job, PenCom (the National Pension Commission) rules let you ask your PFA for up to 25% of your balance.']]} />
      {mobile ? btn : <div className="row gsm">{btn}</div>}
    </Page>
  )
}

export function PensionSent() {
  const t = useTunde()
  if (!t.pension) return <Navigate to={`${P}/tunde/pension`} replace />
  return (
    <Page title="Pension notice" back={`${P}/tunde`} backLabel="Tunde Bakare is leaving" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Pension notice sent">Tunde has it in the app and by email. ARM Pension Managers has been notified he has left.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Sent', <span className="num">31/12/2026, 15:00</span>], ['Filed in', 'Tunde Bakare’s file › Leaving'], ['Next', 'Certificate of service']]} />
      <div className="stack gsm">
        <Btn block to={`${P}/tunde/certificate`}>Certificate of service</Btn>
        <Btn block v="tertiary" to={`${P}/tunde`}>Back to Tunde’s exit</Btn>
      </div>
    </Page>
  )
}

/* ---------------- Certificate of service (H7 · 02) ---------------- */
export function Certificate() {
  const h = useHr()
  const mobile = useIsMobile()
  const t = useTunde()
  const [edit, setEdit] = useState(false)
  const [text, setText] = useState(CERT_TEXT)
  const issue = () => { h.put('exit:tunde', { ...t, cert: true }); h.toast('Certificate of service MCG/HR/2026/0164 issued, filed and emailed to Tunde.') }
  const btns = t.cert
    ? <Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => review('service-cert', text)}>Download PDF</Btn>
    : (
      <div className={mobile ? 'stack gsm' : 'row gsm'}>
        <Btn block={mobile} v="secondary" icon={<NotePencilIcon />} onClick={() => setEdit(true)}>Edit wording</Btn>
        <Btn block={mobile} icon={<SignatureIcon />} disabled={!h.s.online} onClick={issue}>Sign and issue</Btn>
      </div>
    )
  const [body, wish] = text.split(' We wish')
  return (
    <Page title="Certificate of service" back={`${P}/tunde`} backLabel="Tunde Bakare is leaving" sub="Issued after clearance is complete. It is filed in his staff file and he receives it by email.">
      {t.cert && <Alert tone="success" title="Issued">Filed in Tunde Bakare’s file › Leaving and emailed to him on 31/12/2026.</Alert>}
      <div className="hr-profile-grid">
        <div className="doc letter">
          <div className="row gsm"><span className="letter-logo">M</span><div className="stack"><span className="label">McGeorge Consulting Ltd</span><span className="small c2">Victoria Island, Lagos · RC 1184207</span></div></div>
          <div className="row gsm small c2 num"><span className="grow">MCG/HR/2026/0164</span><span>31/12/2026</span></div>
          <h3 className="h3">CERTIFICATE OF SERVICE</h3>
          <p className="body num">{body}</p>
          {wish && <p className="body">We wish{wish}</p>}
          <div className="stack">{t.cert && <span className="sig">F. Adeyemi</span>}<span className="small c2">Signed on WorkMerate HR</span><span className="label">Funke Adeyemi</span><span className="small c2">HR manager</span></div>
        </div>
        <InfoCard title="Checked against his record">
          <TickList items={[[true, <>Dates match his record · 05/12/2022 – 31/12/2026</>], [true, <>Clearance complete · 6 of 6 on 31/12</>], [true, 'No pay figures in this letter']]} />
        </InfoCard>
      </div>
      {mobile ? btns : <div className="row gsm">{btns}</div>}
      {edit && <ReasonSheet title="Edit wording" text="Changes apply to this certificate only. The template stays the same." label="Certificate text" value={text} button="Save wording" onClose={() => setEdit(false)} onDone={(v) => { setText(v); setEdit(false); h.toast('Wording saved for this certificate.') }} />}
    </Page>
  )
}

/* ---------------- Start an exit (H14 · 03) ---------------- */
/** Opened from Peter Okon's row, the form is about him. From the button, it starts empty. */
const HOW = ['Resignation', 'Dismissal', 'Retirement', 'Contract ended', 'Redundancy', 'Death in service']
export function StartExit() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [sp] = useSearchParams()
  const dir = useDirectory()
  const [who, setWho] = useState(sp.get('who') ?? '')
  const [how, setHow] = useState('')
  const [last, setLast] = useState('')
  const [notes, setNotes] = useState('')
  const [tried, setTried] = useState(false)
  const own = h.get<OwnExit[]>('exit:own') ?? []
  const leaving = [...EXITS.filter((x) => x.id !== 'peter' || h.get('exit:peter')).map((x) => x.who), ...own.map((x) => x.who)]
  const people = (dir?.directory(h.s.flags) ?? []).filter((x) => !leaving.includes(x.name) && !['Left', 'Starting soon'].includes(x.status) && x.id !== 'funke')
  const person = people.find((x) => x.staffId === who)
  const peter = person?.name === 'Peter Okon'
  const start = () => {
    setTried(true)
    if (!person || !how || !last) return
    if (peter) h.put('exit:peter', { last, how })
    else h.put('exit:own', [{ id: person.id, who: person.name, role: `${person.title} · ${person.branch.replace(' HQ', '')}`, how, last, notes: notes.trim() } satisfies OwnExit, ...own])
    h.toast(`Exit started for ${person.name}. The clearance checklist is ready.`); nav(P)
  }
  const btns = (
    <div className={mobile ? 'stack gsm' : 'row gsm'}>
      <Btn block={mobile} v="secondary" onClick={() => nav(P)}>Cancel</Btn>
      <Btn block={mobile} icon={<UserMinusIcon />} disabled={!h.s.online} onClick={start}>Start exit</Btn>
    </div>
  )
  return (
    <Page title="Start an exit" back={P} backLabel="Leaving" width="form" sub="Select the type of exit. The checklist, letters and settlement change to match.">
      <section className="card pad-xl stack gmd">
        <Select label="Staff member" required search value={who} onChange={setWho} options={people.map((x) => ({ value: x.staffId, label: x.name, sub: `${x.title} · ${x.branch} · ${x.staffId}` }))} error={tried && !person ? 'Select the staff member.' : undefined} />
        <div className="form-grid">
          <Select label="Type of exit" required value={how} onChange={setHow} options={HOW.map((x) => ({ value: x, label: x }))} error={tried && !how ? 'Select the type of exit.' : undefined} />
          <DateField label="Last working day" required value={last} onChange={setLast} error={tried && !last ? 'Select the last working day.' : undefined} />
        </div>
        {how === 'Dismissal' && peter && <Select label="Based on" required value="panel" onChange={() => undefined} options={[{ value: 'panel', label: 'Disciplinary panel outcome, 15/12/2026' }]} />}
        <Field label="Notes for the file (HR only)" multiline value={notes} onChange={setNotes} maxLength={1000} count />
        {how === 'Dismissal' && <Alert tone="info">For a dismissal, the outcome letter comes from the panel. Pay ends on the last day, plus anything owed.</Alert>}
      </section>
      {btns}
    </Page>
  )
}

/* ---------------- Retirement (H14 · 02) ---------------- */
export function SaniRetirement() {
  const h = useHr()
  const mobile = useIsMobile()
  const nav = useNavigate()
  const [booked, setBooked] = useState(false)
  const m = mdState(h.dec(HR_SETTLE_SANI.id))
  const send = () => { h.decide(HR_SETTLE_SANI, 'approved'); h.toast('Sani Abdullahi’s retirement settlement sent to Adebayo Okafor (MD) for second approval.'); nav(P) }
  const actions = (
    <div className={mobile ? 'stack gsm' : 'row gsm wrap-row'}>
      <Btn block={mobile} v="secondary" icon={<CalendarCheckIcon />} disabled={booked} onClick={() => { setBooked(true); h.toast('Exit interview booked for 25/02/2027, 11:00.') }}>{booked ? 'Exit interview booked' : 'Book exit interview'}</Btn>
      {m === 'none' ? <Btn block={mobile} disabled={!h.s.online} onClick={send}>Send for second approval</Btn> : <Btn block={mobile} v="secondary" disabled icon={<HourglassMediumIcon />}>{m === 'waiting' ? 'Waiting for the MD' : m === 'approved' ? 'Second approval given' : 'MD did not approve'}</Btn>}
    </div>
  )
  return (
    <Page title="Sani Abdullahi is retiring" back={P} backLabel="Leaving" sub="Driver · Kano · joined 03/03/2004 · turns 60 on 28/02/2027 · 23 years’ service" actions={!mobile ? actions : undefined}>
      <div className="row gsm"><Badge tone="info">2 of 6 done</Badge></div>
      {mobile && actions}
      <div className="hr-profile-grid">
        <InfoCard title="Checklist">
          <TickList items={RETIRE_CHECKLIST.map(([ok, t, s]) => [ok, <span className="stack g2xs"><span className="label">{t}</span><span className="small c2 num">{s}</span></span>])} />
        </InfoCard>
        <InfoCard title="His pension" rows={[['PFA', 'Leadway Pensure'], ['RSA PIN', 'PEN••••••2208'], ['Contributions', 'Paid up to November 2026']]}>
          <p className="small c2">His PFA pays his retirement benefit from his RSA. McGeorge confirms his exit date and last contribution.</p>
        </InfoCard>
      </div>
      <Alert tone="info">Access ends automatically at 18:00 on 28/02/2027, like every exit.</Alert>
    </Page>
  )
}
