// Letters (E6): My letters, request a letter, sent, ready, and sent back for a change.
import { issuedLetters } from '../../data/mine'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CertificateIcon, CheckCircleIcon, ArrowUUpLeftIcon, FileTextIcon, HourglassMediumIcon, DownloadSimpleIcon, ShareNetworkIcon, QrCodeIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, RadioCards, Row, Select, Skeleton, Toggle, useLoading } from '../../components/ui'
import { useApp } from '../../store/app'
import { useIsMobile } from '../../components/useIsMobile'
import type { Req } from '../../data/requests'
import { actingData, actingMonths, aMonth, appointments, letterDate, payMonth, period } from '../../data/acting'
import { letterCode } from '../../docs/catalog/base'
import { newLetters } from '../../data/hrLetters'
import { PEOPLE } from '../../data/people'
import { ResultHead } from '../common'
import { review } from '../../docs'

const WITHDRAWN = [{ id: '0061', title: 'Employment letter', ref: 'MCG/HR/2026/0061', note: 'replaced by 0098', status: 'Withdrawn' }]

const KINDS = [
  { value: 'employment', label: 'Employment letter', sub: 'Confirms you work here, your role and start date' },
  { value: 'reference', label: 'Reference letter', sub: 'For a new employer or school. HR writes it.' },
  { value: 'service', label: 'Certificate of service', sub: 'Available when you leave', disabled: true },
]
const PURPOSES = ['Bank loan', 'Visa application', 'Rent or tenancy', 'Further studies', 'Something else'].map((p) => ({ value: p, label: p }))
const kindName = (k: string) => KINDS.find((x) => x.value === k)?.label ?? 'Letter'

export function LettersPage() {
  const { s } = useApp()
  const issued = issuedLetters(s), withdrawn = s.persona === 'halima' ? WITHDRAWN : []
  const mobile = useIsMobile()
  const nav = useNavigate()
  const loading = useLoading()
  const mine = s.requests.filter((r) => r.persona === s.persona && r.type === 'letter' && r.data?.kind)
  const acting = appointments(s.requests, s.persona).map((r) => ({ id: `acting-${r.id}`, title: 'Acting appointment', ref: actingData(r).letter, date: letterDate(actingData(r)), status: 'Valid' }))
  const sub = 'Every letter McGeorge has issued to you. Each has a QR code anyone can scan to check it.'
  if (!mobile) {
    const rows = [
      ...mine.map((r) => ({ key: r.id, title: kindName(String(r.data?.kind)), ref: r.status === 'done' ? 'MCG/HR/2026/0145' : '—', date: r.status === 'done' ? '20/11/2026' : String(r.data?.sentAt ?? '').slice(0, 10), status: r.status === 'done' ? 'Valid' : r.status === 'returned' ? 'Returned' : 'With HR', tone: r.status === 'done' ? 'success' : 'warning', to: `/requests/${r.id}` })),
      ...[...acting, ...issued].map((l) => ({ key: l.id, title: l.title, ref: l.ref, date: l.date, status: l.status, tone: 'success', to: `/letters/${l.id}` })),
      ...withdrawn.map((l) => ({ key: l.id, title: l.title, ref: l.ref, date: '14/01/2026', status: l.status, tone: '', to: '' })),
    ].sort((a, b) => (a.key === '0061' && b.key === '0311' ? -1 : 0))
    const order = ['0098', '0061', '0311', '0172']
    rows.sort((a, b) => (order.indexOf(a.key) === -1 ? -1 : order.indexOf(b.key) === -1 ? 1 : order.indexOf(a.key) - order.indexOf(b.key)))
    return (
      <Page title="My letters" top back="/me" backLabel="Me" sub={sub}>
        <div className="cols-main-side">
          {loading ? <Skeleton lines={5} /> : (
            <div className="table-card">
              <table className="table">
                <thead><tr><th>Letter</th><th>Reference</th><th>Issued</th><th>Status</th></tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.key} className={r.to ? 'click' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => r.to && nav(r.to)} onKeyDown={(e) => { if (e.key === 'Enter' && r.to) nav(r.to) }}>
                    <td>{r.title}</td><td className="num">{r.ref}</td><td className="num">{r.date}</td><td><Badge tone={r.tone}>{r.status}</Badge></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          <RequestLetterCard />
        </div>
      </Page>
    )
  }
  return (
    <Page title="My letters" back="/me" backLabel="Me" sub={sub}>
      <Btn block icon={<CertificateIcon />} to="/requests/new/letter">Request a letter</Btn>
      {loading ? <Skeleton lines={5} /> : (
        <>
          {mine.length > 0 && (
            <div className="stack gsm">
              <h2 className="h4">Requested</h2>
              <div className="list card flush">
                {mine.map((r) => <Row key={r.id} to={`/requests/${r.id}`} lead={<CertificateIcon />} title={kindName(String(r.data?.kind))} sub={<span className="num">{r.status === 'done' ? 'MCG/HR/2026/0145 · 20/11/2026' : r.sub}</span>}
                  end={r.status === 'done' ? <Badge tone="success">Valid</Badge> : r.status === 'returned' ? <Badge tone="warning">Returned</Badge> : <Badge tone="warning">With HR</Badge>} />)}
              </div>
            </div>
          )}
          <div className="stack gsm">
            <h2 className="h4">Issued</h2>
            <div className="list card flush">
              {[...acting, ...issued].map((l) => <Row key={l.id} to={`/letters/${l.id}`} lead={<CertificateIcon />} title={l.title} sub={<span className="num">{l.ref} · {l.date}</span>} end={<Badge tone="success">{l.status}</Badge>} />)}
            </div>
          </div>
          {withdrawn.length > 0 && <div className="stack gsm">
            <h2 className="h4">Withdrawn</h2>
            <div className="list card flush">
              {withdrawn.map((l) => <Row key={l.id} lead={<CertificateIcon />} title={l.title} sub={<span className="num">{l.ref} · {l.note}</span>} end={<Badge>{l.status}</Badge>} />)}
            </div>
          </div>}
        </>
      )}
    </Page>
  )
}

export function IssuedLetter() {
  const { id } = useParams()
  const { s } = useApp()
  const act = appointments(s.requests, s.persona).find((r) => `acting-${r.id}` === id)
  if (act) {
    const d = actingData(act)
    return <LetterView title="Acting appointment" file={`${d.letter.replace(/\//g, '-')}.pdf`} doc={['acting-letter', act.id]} rows={[['Position', `${d.title} · ${d.where}`], ['Period', <span className="num">{period(d)}</span>], ['Acting allowance', <span className="num">{aMonth(d)} on top of your normal pay, from {payMonth(actingMonths(d)[0].pay)} pay. It is taxed.</span>], ['After the period', 'You return to your own position and pay.'], ['Registry number', <span className="num">{d.letter}</span>], ['Issued', <span className="num">{letterDate(d)}</span>]]} />
  }
  const hrs = newLetters(s.flags).find((x) => x.id === id && x.staffId === PEOPLE[s.persona].staffId && !x.withdrawn)
  if (hrs) return <LetterView title={hrs.letter} file={`${hrs.ref.replace(/\//g, '-')}.pdf`} doc={['hr-letter', hrs.id]} rows={[['Registry number', <span className="num">{hrs.ref}</span>], ['Issued', <span className="num">{hrs.date}</span>], ['Addressed to', hrs.to.join(', ')]]} />
  const l = issuedLetters(s).find((x) => x.id === id)
  if (!l) return <Page title="Letter" back="/letters" backLabel="Letters"><Alert tone="error">We could not find this letter.</Alert></Page>
  return <LetterView title={l.title} file={`Letter ${l.id}.pdf`} rows={[['Registry number', <span className="num">{l.ref}</span>], ['Issued', <span className="num">{l.date}</span>]]} />
}

function LetterView({ title, file, rows, head, doc }: { doc?: ['acting-letter' | 'hr-letter', string]; title: string; file: string; rows: [React.ReactNode, React.ReactNode][]; head?: React.ReactNode }) {
  const { toast } = useApp()
  const open = () => (doc ? review(...doc) : review('letter', file.match(/\d{4}/)?.[0]))
  const code = doc ? letterCode(String(file.replace('.pdf', '').replace(/-/g, '/'))) : 'K7Q4PX'
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ title, text: `${title} · check it at verify.workmerate.com with code ${code}` }); return } } catch { return }
    await navigator.clipboard?.writeText(`${title} · check it at verify.workmerate.com with code ${code}`).catch(() => {})
    toast('Check link and code copied. Anyone with them can check the letter.')
  }
  return (
    <Page title={title} back="/letters" backLabel="Letters" width="narrow" noHeading>
      {head ?? <div className="stack gsm"><Badge tone="success">Valid</Badge><h1 className="h2">{title}</h1></div>}
      <div className="file-row"><FileTextIcon /><span className="grow stack g2xs" style={{ minWidth: 0 }}><span className="label ellipsis">{file}</span><span className="small c2">PDF · 1 page</span></span><button className="icon-btn" aria-label={`Download ${file}`} onClick={open}><DownloadSimpleIcon /></button></div>
      <Details variant="stacked-boxed" rows={rows} />
      <div className="qr-box"><QrCodeIcon aria-hidden /><p className="small c2">{doc ? 'Anyone' : 'The bank'} can scan the QR, or enter code {code} at verify.workmerate.com.</p></div>
      <div className="stack gsm">
        <Btn block icon={<DownloadSimpleIcon />} onClick={open}>Download PDF</Btn>
        <Btn block v="secondary" icon={<ShareNetworkIcon />} onClick={share}>Share</Btn>
        <Btn block v="tertiary" to="/letters">Back to My letters</Btn>
      </div>
    </Page>
  )
}

/** E6 · 02 Request a letter. */
function useLetterForm() {
  const { s, addRequest, updateRequest, setFlag } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const editing = s.requests.find((r) => r.id === (loc.state as { edit?: string } | null)?.edit)
  const d = editing?.data ?? {}
  const [kind, setKind] = useState(String(d.kind ?? 'employment'))
  const [purpose, setPurpose] = useState(String(d.purpose ?? ''))
  const [other, setOther] = useState(String(d.other ?? ''))
  const [to, setTo] = useState(String(d.addressedTo ?? ''))
  const [salary, setSalary] = useState(d.salary !== undefined ? !!d.salary : true)
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!purpose || (purpose === 'Something else' && !other.trim())) return
    // HR sends a bank-loan letter back once if it has no address; letters without salary are ready almost at once.
    const returned = !editing && purpose === 'Bank loan' && !to.trim()
    const decideAt = Date.now() + (salary ? 20000 : 6000)
    const data = { kind, purpose, other, addressedTo: to, salary, sentAt: '20/11/2026, 09:14', autoDecide: returned ? 'returned' : 'done', decideAt }
    const sub = `${kindName(kind)}${salary ? ', with salary' : ''} · ${purpose === 'Something else' ? other : purpose.toLowerCase()}`
    // Sending it again puts it back in Funke's letter requests (HR Letters, H3 · 01).
    if (s.persona === 'halima' && (s.flags['hr:ltr:halima'] as { status?: string } | undefined)?.status === 'returned') setFlag('hr:ltr:halima', undefined)
    if (editing) {
      updateRequest(editing.id, { status: 'waiting', sub, data, waitingOn: 'With HR' })
      nav(`/requests/${editing.id}`, { replace: true })
      return
    }
    const id = 'LT-' + Date.now().toString().slice(-4)
    addRequest({
      id, persona: s.persona, type: 'letter', title: kindName(kind), sub, status: 'waiting', waitingOn: 'With HR', to: `/requests/${id}`, data,
      returnReason: 'Add the bank’s branch address so the letter is addressed properly.',
    })
    nav(`/requests/${id}`, { replace: true })
  }
  const fields = (
    <>
      <div className="stack gsm">
        <h2 className="label">Letter type</h2>
        <RadioCards name="kind" value={kind} onChange={setKind} options={KINDS} />
      </div>
      <div className="form-grid one">
        <Select label="Purpose of the letter" required value={purpose} onChange={setPurpose} options={PURPOSES} title="Purpose of the letter" error={tried && !purpose ? 'Select the purpose.' : undefined} />
        {purpose === 'Something else' && <Field label="Briefly state the purpose" required value={other} onChange={setOther} maxLength={80} error={tried && !other.trim() ? 'State the purpose of the letter.' : undefined} />}
        <Field label="Addressed to" value={to} onChange={setTo} placeholder="The Branch Manager, GTBank, Bompai Road, Kano" help="Leave blank for “To whom it may concern”" />
      </div>
      <Toggle checked={salary} onChange={setSalary} label="Include my salary" sub="Shows your monthly gross pay" />
    </>
  )
  return { fields, send, label: editing ? 'Resend' : 'Send request', salary }
}
export function RequestLetter() {
  const mobile = useIsMobile()
  const loc = useLocation()
  if (!mobile) return <Navigate to="/letters" replace state={loc.state} />
  return <RequestLetterPhone />
}
function RequestLetterPhone() {
  const f = useLetterForm()
  return (
    <Page title="Request a letter" back="/letters" backLabel="Letters" width="form" bar={<Btn block onClick={f.send}>{f.label}</Btn>}>
      {f.fields}
      <Alert tone="info">Letters with salary need HR to approve them, usually within the hour. Without salary, your letter is ready in about a minute.</Alert>
    </Page>
  )
}
function RequestLetterCard() {
  const f = useLetterForm()
  return (
    <section className="card pad-xl stack glg leave-form" aria-labelledby="rlt-h">
      <h2 className="h3" id="rlt-h">Request a letter</h2>
      {f.fields}
      <Btn block onClick={f.send}>{f.label}</Btn>
    </section>
  )
}

/** E6 · 03 sent, E6 · 04 ready, E6 · 10 sent back. */
export function LetterStatus({ r }: { r: Req }) {
  const nav = useNavigate()
  const d = r.data ?? {}
  const name = d.kind ? kindName(String(d.kind)) : r.title
  if (r.status === 'done') {
    return <LetterView title={name} file="Letter 0145.pdf"
      head={<div className="stack gxs"><Badge tone="success">Valid</Badge><h2 className="h3">Your letter is ready</h2><p className="small c2">Approved by Funke Adeyemi 17 minutes after you asked.</p></div>}
      rows={[['Registry number', <span className="num">MCG/HR/2026/0145</span>], ['Issued', <span className="num">20/11/2026, 09:31</span>], ['Addressed to', String(d.addressedTo || 'To whom it may concern')]]} />
  }
  if (r.status === 'returned') {
    return (
      <Page title="Request" back="/letters" backLabel="Letters" width="narrow" noHeading>
        <ResultHead tone="warning" icon={<ArrowUUpLeftIcon />} title="Returned for amendment">Funke Adeyemi (HR) needs one correction before she can issue your letter.</ResultHead>
        <Details variant="stacked-boxed" rows={[['Corrections required', r.returnReason], ['Letter', `${name} · for a ${String(d.purpose).toLowerCase()}`]]} />
        <div className="stack gsm">
          <Btn block onClick={() => nav('/requests/new/letter', { state: { edit: r.id } })}>Edit and resubmit</Btn>
          <Btn block v="secondary" to="/letters">Back to My letters</Btn>
        </div>
      </Page>
    )
  }
  return (
    <Page title="Request a letter" back="/letters" backLabel="Letters" width="narrow" noHeading>
      <ResultHead tone="info" icon={<HourglassMediumIcon />} title="Request sent">Funke Adeyemi (HR) will check it. You will be notified as soon as it is ready to download.</ResultHead>
      <Details variant="stacked-boxed" rows={[['Letter', `${name}${d.salary ? ', with salary' : ''}`], ['Addressed to', String(d.addressedTo || 'To whom it may concern')], ['Sent', <span className="num">{String(d.sentAt)}</span>]]} />
      <Btn block v="secondary" to="/letters">Back to My letters</Btn>
    </Page>
  )
}
