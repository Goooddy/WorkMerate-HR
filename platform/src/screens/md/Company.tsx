// MD company and admin pages (Figma M4, M5, M6, M22–M27). Small story flags keep what the MD did:
// md:wb, md:nhfReminded, md:tender, md:rule, md:support, md:auditorEnded.
import type { WbLine } from '../../data/live'
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ShieldCheckIcon, GaugeIcon, CertificateIcon, BankIcon, PercentIcon, DownloadSimpleIcon, LockIcon, UsersThreeIcon,
  ChatTextIcon, GlobeIcon, MoneyIcon, ChartBarIcon, FilesIcon, ReceiptIcon, WarningIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Field, FilterChip, Kpi, Row, Select, Sheet, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultPage, PayTable } from '../pay/parts'
import { flowState } from '../pay/state'
import { emekaMd } from '../../data/loans'
import {
  WB, MD_REMITTANCES, MD_CERTS, MD_RETURNS, MD_SECOND, MD_LIMITS, MD_RULE_TO, MD_ADMINS, MD_REPORTS, MD_COST, MD_AUDIT, MD_VISITS, supportUntil,
} from '../../data/md'
import { endedFlag, inviteOf, invitesOf, requester, sampleReplaced, SAMPLE_INVITE } from '../../data/invites'
import { invoices, type Invoice } from '../../data/invoices'
import { naira as n2 } from '../../data/dates'
import { visitRow } from '../../data/shares'
import { useApp } from '../../store/app'
import { companies } from '../../data/group'
import { ACTING_ROLES, actingRules } from '../../data/acting'
import { ActingRulesCard, ActingRulesEdit } from './ActingRules'
import { DecideSheet, KV, Trail } from './parts'
import { accountsWaiting, isWaiting, itemOf, pathOf, useMd, type MdDec } from './state'
import { download, review } from '../../docs'
import { TenderSheets } from './TenderPreview'
import { mdPack, mdPacks, packVisits, type MdPack } from './tender'

const MD_NAME = (olumide: boolean) => (olumide ? 'Olumide Bankole' : 'Adebayo Okafor')
const MD_ROLE = (olumide: boolean) => (olumide ? 'Executive Director' : 'Managing Director')

/* ================= People (no Figma list design: a stand-in) and reports of wrongdoing (M22) ================= */
interface Wb { reply?: string; replyAt?: string; closed?: string; closedAt?: string }
export function MdPeople() {
  const md = useMd()
  const wb = md.get<Wb>('wb') ?? {}
  const open = !!md.get('open:wb')
  return (
    <Page title="People">
      <div className="kpi-grid">
        <Kpi label="Staff" value={<span className="num">207</span>} meta="Lagos 118 · Kano 89" icon={<UsersThreeIcon />} />
        <Kpi label="December payroll cost" value={<span className="num">₦74,060,224.07</span>} meta="Up 8.2% on November" icon={<MoneyIcon />} to="/md/reports/cost" />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Reports of wrongdoing</h2>
        <div className="list card flush">
          <Row lead={<ChatTextIcon />} leadPlain title={`Report ${WB.code}`} sub={<span className="num">Fraud or theft · anonymous · sent 03/12/2026</span>}
            end={<Badge tone={wb.closed ? 'success' : open ? 'warning' : undefined}>{wb.closed ? 'Closed' : 'Under investigation'}</Badge>} to="/md/people/wb" />
        </div>
        <p className="small c2">Only you can open these. No one knows who sent them, and HR cannot open them.</p>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Everyone at McGeorge</h2>
        <div className="list card flush">
          {[['Sales · Lagos HQ', '62 staff · Ngozi Eze'], ['Sales · Kano', '31 staff · Ngozi Eze'], ['Operations · Kano', '57 staff · Bala Usman'], ['Operations · Lagos HQ', '30 staff · Bala Usman'], ['Other departments', '27 staff · HR, Finance, Administration and Management']].map(([a, b]) => (
            <Row key={a} lead={<UsersThreeIcon />} leadPlain title={a} sub={b} chevron={false} />
          ))}
        </div>
        <p className="small c2">Staff records are kept by Funke Adeyemi (HR manager). Medical details are for HR only.</p>
      </section>
    </Page>
  )
}

export function MdWb() {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [sheet, setSheet] = useState<'reply' | 'close' | null>(null)
  const wb = md.get<Wb>('wb') ?? {}
  const me = MD_NAME(md.olumide)
  // What someone really sent from their own login takes the place of the sample report.
  const report = md.s.flags.report as { about: string; what: string; sent: string } | undefined
  const thread = (md.s.flags.wbThread as WbLine[] | undefined) ?? []
  const base = report ? WB.replies.slice(0, 2) : WB.replies
  const live = thread.map((x) => (x.by === 'md' ? { who: x.who ?? me, role: MD_ROLE(x.who === MD_NAME(true)), badge: 'Minuted' as const, when: 'Just now', text: x.text } : { who: 'Anonymous', role: 'Sender', badge: 'Minuted' as const, when: 'Just now', text: x.text }))
  const replies = [...base, ...live, ...(wb.reply && !live.length ? [{ who: me, role: MD_ROLE(md.olumide), badge: 'Minuted' as const, when: wb.replyAt ?? WB.at, text: wb.reply }] : []), ...(wb.closed ? [{ who: me, role: MD_ROLE(md.olumide), badge: 'Minuted' as const, when: wb.closedAt ?? WB.at, text: `Closed: ${wb.closed}` }] : [])]
  const btns = !wb.closed && <><Btn block={mobile} onClick={() => setSheet('reply')} disabled={!md.s.online}>Reply</Btn><Btn block={mobile} v="secondary" onClick={() => setSheet('close')} disabled={!md.s.online}>Close the report</Btn></>
  return (
    <Page title={`Report ${WB.code}`} back="/md/people" backLabel="People" sub="Anonymous · only you can open this · sent 03/12/2026" bar={mobile && btns ? <div className="stack gsm">{btns}</div> : undefined}>
      <Alert tone="info" icon={<LockIcon />}>No one knows who sent this, and HR cannot open it. The sender checks replies with their code.</Alert>
      <section className="card"><Details variant="stacked" rows={[...(report ? [['About', report.about], ['Description of the incident', `“${report.what}”`]] as [string, string][] : WB.rows), ['Status', wb.closed ? 'Closed' : `Under investigation by ${md.olumide ? 'Adebayo Okafor' : 'you'}`]]} /></section>
      <Trail title="Replies" items={replies} />
      {!mobile && btns && <div className="row gsm">{btns}</div>}
      {sheet === 'reply' && <DecideSheet d={{ button: 'Reply', title: 'Reply to the sender', text: 'They see it when they check with their code. You cannot see who they are.', label: 'Your reply', required: true, value: WB.reply, head: '', result: '', rows: [] }}
        onClose={() => setSheet(null)} onDone={(t) => { md.put('wb', { ...wb, reply: t, replyAt: WB.at }); md.setFlag('wbThread', [...thread, { by: 'md', who: me, text: t }] satisfies WbLine[]); nav('/md/people/wb/replied', { replace: true }) }} />}
      {sheet === 'close' && <DecideSheet d={{ button: 'Close the report', title: 'Close this report', text: 'The sender sees the outcome. The report is kept for 6 years.', label: 'What was done (needed)', required: true, value: WB.close, head: '', result: '', rows: [] }}
        onClose={() => setSheet(null)} onDone={(t) => { md.put('wb', { ...wb, closed: t, closedAt: WB.at }); nav('/md/people/wb/closed', { replace: true }) }} />}
    </Page>
  )
}
export function MdWbReplied() {
  const md = useMd()
  const wb = md.get<Wb>('wb')
  if (!wb?.reply) return <Navigate to="/md/people/wb" replace />
  return <ResultPage title="Reply sent" head="Reply sent" text="The sender sees your reply when they check with their code." rows={[['Sent', wb.replyAt ?? WB.at], ['Status', wb.closed ? 'Closed' : 'Under investigation by you']]} back="/md/people" backLabel="People" button="Back to reports" />
}
export function MdWbClosed() {
  const md = useMd()
  const wb = md.get<Wb>('wb')
  if (!wb?.closed) return <Navigate to="/md/people/wb" replace />
  return <ResultPage title="Report closed" head="Report closed" text="The sender sees the outcome when they check with their code." rows={[['Outcome', wb.closed], ['Closed', wb.closedAt ?? WB.at]]} back="/md/people" backLabel="People" button="Back to reports" />
}

/* ================= Payroll, view only (no Figma page: a stand-in) ================= */
export function MdPayroll() {
  const md = useMd()
  const run = flowState(md.f, 'run')
  const status: [string, string] = run === 'md' ? ['Waiting for your second approval', 'warning'] : run === 'approved' ? ['Approved · paid on 24/12/2026', 'success'] : run === 'chidi' ? ['With Chidi Nwosu for finance review', 'info'] : run === 'none' ? ['Being prepared by Ibrahim Musa', ''] : ['Returned to Ibrahim Musa', 'error']
  return (
    <Page title="Payroll">
      <p className="body c2">View only. Ibrahim Musa (payroll) runs pay and Chidi Nwosu (finance) reviews it. You give the second approval.</p>
      <div className="kpi-grid">
        <Kpi label="Net pay · December 2026" value={<span className="num">₦59,062,476.89</span>} meta="207 staff · pay day 24/12/2026" icon={<ReceiptIcon />} />
        <Kpi label="December payroll cost" value={<span className="num">₦74,060,224.07</span>} meta="Up 8.2% on November" icon={<MoneyIcon />} to="/md/reports/cost" />
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Pay runs</h2>
        <div className="list card flush">
          <Row lead={<MoneyIcon />} leadPlain title="December 2026" sub={<span className="num">₦59,062,476.89 · 207 staff</span>} end={<Badge tone={status[1] || undefined}>{status[0]}</Badge>} to={run === 'md' ? '/md/approvals/md-run' : undefined} chevron={run === 'md'} />
          <Row lead={<MoneyIcon />} leadPlain title="November 2026" sub={<span className="num">₦53,452,252.82 · 205 staff · paid 25/11/2026</span>} end={<Badge tone="success">Paid</Badge>} chevron={false} />
        </div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">Reports</h2>
        <div className="list card flush"><Row lead={<ChartBarIcon />} leadPlain title="Payroll cost by department and pay item" sub="Gross, employer costs, by cost centre" to="/md/reports/cost" /></div>
      </section>
    </Page>
  )
}

/* ================= Compliance (M5) ================= */
export function MdCompliance() {
  const md = useMd()
  const loading = useLoading()
  const over = md.day === '26/12'
  const reminded = md.get<{ text: string; at: string }>('nhfReminded')
  const nhfApproved = (md.f['pay:dec:nhf:chidi'] as { status?: string } | undefined)?.status === 'approved'
  const rem = MD_REMITTANCES.map((r) => r.due ? (over ? { ...r, sub: 'Due 25/12/2026 · no payment recorded · with Chidi Nwosu', status: 'Overdue', tone: 'error' } : nhfApproved ? { ...r, status: 'Approved', tone: 'success', sub: 'National Housing Fund · approved by Chidi Nwosu · paying by 24/12' } : r) : r)
  return (
    <Page title="Compliance" tab sub={`November 2026 payroll · checked ${over ? '26/12/2026, 08:00' : 'today, 22/12/2026, 08:00'}`}>
      {loading ? <Skeleton lines={6} kpis={2} /> : (
        <>
          {over && (
            <Alert tone="error" title="NHF for November is overdue" action={<Btn size="sm" to="/md/compliance/nhf">{reminded ? 'View the reminder' : 'Remind Chidi Nwosu'}</Btn>}>
              <span className="num">Due 25/12/2026 · no payment recorded. Chidi Nwosu and you were notified on 26/12/2026, 08:00.</span>
            </Alert>
          )}
          <div className="kpi-grid">
            <Kpi label="November remittances" value={<span className="num">{over || !nhfApproved ? '4 of 5 paid' : '5 of 5 paid'}</span>} meta={over ? 'NHF overdue since 25/12' : 'NHF due 25/12'} icon={<BankIcon />} />
            <Kpi label="Compliance risk score" value={<span className="num">82 of 100</span>} meta="Low risk" icon={<GaugeIcon />} to="/md/compliance/risk" />
          </div>
          <section className="stack gsm">
            <h2 className="label c2">November 2026 remittances</h2>
            <div className="list card flush">
              {rem.map((r) => <Row key={r.title} lead={<BankIcon />} leadPlain title={<span className="num">{r.title}</span>} sub={<span className="num">{r.sub}</span>} end={<Badge tone={r.tone}>{r.status}</Badge>} to={r.due && over ? '/md/compliance/nhf' : undefined} chevron={!!(r.due && over)} />)}
            </div>
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Certificates</h2>
            <div className="list card flush">
              {MD_CERTS.map((c) => <Row key={c.key} lead={<CertificateIcon />} leadPlain title={c.title} sub={<span className="num">{c.sub}</span>} end={<Badge tone={c.tone}>{c.status}</Badge>} to={c.key === 'nsitf' ? '/md/compliance/nsitf' : undefined} chevron={c.key === 'nsitf'} />)}
            </div>
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Annual returns</h2>
            <div className="list card flush">
              {MD_RETURNS.map((c) => <Row key={c.title} lead={<PercentIcon />} leadPlain title={c.title} sub={<span className="num">{c.sub}</span>} end={<Badge tone={c.tone}>{c.status}</Badge>} chevron={false} />)}
            </div>
          </section>
        </>
      )}
    </Page>
  )
}

export function MdCertificate() {
  const { toast } = useMd()
  const mobile = useIsMobile()
  const btns = <><Btn block={mobile} icon={<DownloadSimpleIcon />} onClick={() => review('nsitf-cert')}>Download</Btn><Btn block={mobile} v="secondary" onClick={() => toast('Reminder sent to Amaka Obi.')}>Remind Amaka</Btn></>
  return (
    <Page title="NSITF certificate" back="/md/compliance" backLabel="Compliance" sub="Renewed on 08/12/2026 after November’s contribution was paid." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <section className="card"><Details variant="stacked" rows={[
        ['Certificate', 'NSITF compliance (Nigeria Social Insurance Trust Fund)'], ['Renewed', <span className="num">08/12/2026</span>], ['Assigned to', 'Amaka Obi, Compliance officer'],
        ['Latest contribution', <span className="num">November · ₦684,500.00 · paid 01/12/2026</span>], ['Requested by', 'Tenders, bank loans, some clients'], ['File', 'NSITF_certificate_2026-12.pdf · in the compliance vault'],
      ]} /></section>
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

export function MdRisk() {
  return (
    <Page title="Compliance risk score" back="/md/compliance" backLabel="Compliance">
      <Kpi label="Score today" value={<span className="num">82 of 100</span>} meta="Low risk · up from 74 in November" icon={<GaugeIcon />} />
      <section className="stack gsm">
        <h2 className="label c2">Factors reducing the score</h2>
        <div className="list card flush">
          {[['Form H1 for Kano State not filed yet', 'Due 31/01/2027', '−8'], ['Pension certificate renewal not back yet', 'Expires 31/12/2026', '−6'], ['NHF for November due this week', 'With Chidi Nwosu', '−4']].map(([a, b, c]) => (
            <Row key={a} title={a} sub={<span className="num">{b}</span>} end={<span className="label num">{c}</span>} chevron={false} />
          ))}
        </div>
      </section>
      <p className="small c2">Built from the compliance status page and the vault: every remittance paid on time, every certificate valid and every return filed gives 100.</p>
    </Page>
  )
}

const REMIND_TEXT = 'Please pay NHF today and upload the receipt.'
export function MdNhfOverdue() {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const reminded = md.get<{ text: string; at: string }>('nhfReminded')
  if (md.day !== '26/12') return <Navigate to="/md/compliance" replace />
  const btns = <><Btn block={mobile} onClick={() => (reminded ? nav('/md/compliance/nhf/reminded') : setOpen(true))}>{reminded ? 'View the reminder' : 'Remind Chidi Nwosu'}</Btn><Btn block={mobile} v="secondary" onClick={() => review('nhf-file')}>View the register</Btn></>
  return (
    <Page title="NHF for November is overdue" back="/md/compliance" backLabel="Compliance" sub="Saturday 26/12/2026, 08:00" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <Alert tone="error" title="NHF for November is overdue"><span className="num">Due 25/12/2026 · no payment recorded. Chidi Nwosu and you were notified on 26/12/2026, 08:00.</span></Alert>
      <div className="list card flush"><Row lead={<BankIcon />} leadPlain title={<span className="num">NHF · ₦640,500.00</span>} sub="Federal Mortgage Bank of Nigeria · Ibrahim Musa has not recorded a payment" end={<Badge tone="error">Overdue</Badge>} chevron={false} /></div>
      {!mobile && <div className="row gsm">{btns}</div>}
      {open && <DecideSheet d={{ button: 'Send reminder', title: 'Remind Chidi Nwosu', text: 'Chidi Nwosu and Ibrahim Musa get your note by email and text.', label: 'Your note', required: true, value: REMIND_TEXT, head: '', result: '', rows: [] }}
        onClose={() => setOpen(false)} onDone={(t) => { md.put('nhfReminded', { text: t, at: '26/12/2026, 08:20' }); nav('/md/compliance/nhf/reminded', { replace: true }) }} />}
    </Page>
  )
}
export function MdNhfReminded() {
  const md = useMd()
  const r = md.get<{ text: string; at: string }>('nhfReminded')
  if (!r) return <Navigate to="/md/compliance/nhf" replace />
  return <ResultPage title="Reminder sent" head="Reminder sent" text="Chidi Nwosu and Ibrahim Musa have your note. The status page turns green when the receipt is uploaded." rows={[['Your note', r.text], ['Sent', r.at]]} back="/md/compliance" backLabel="Compliance" button="Back to compliance" />
}

/* ================= Tender packs (M6) ================= */
const PACKS = '/md/tender-packs'
export function MdTenders() {
  const md = useMd()
  const all = mdPacks(md.f), waiting = all.filter((p) => p.waiting), rest = all.filter((p) => !p.waiting)
  const row = (p: MdPack) => {
    const t = p.t, sent = t?.status === 'approved' && !t.withdrawn
    return <Row key={p.id} lead={<FilesIcon />} leadPlain title={p.title} sub={<span className="num">{t ? (t.status === 'approved' ? `Approved ${t.at.slice(0, 10)} · link works until ${p.until}${t.withdrawn ? ' · withdrawn' : ''}` : `Rejected ${t.at.slice(0, 10)} · with Amaka Obi to correct`) : `From Amaka Obi · ${p.from} · tender closes ${p.closes}`}</span>}
      end={<Badge tone={p.waiting ? 'warning' : sent ? 'success' : t ? 'error' : undefined}>{!t ? 'Waiting' : t.status === 'approved' ? (t.withdrawn ? 'Withdrawn' : 'Sent') : 'Rejected'}</Badge>}
      to={`${PACKS}/${p.id}${t?.status === 'approved' ? '/activity' : t ? '/done' : ''}`} />
  }
  return (
    <Page title="Tender packs" sub="Packs Amaka Obi builds from the compliance vault. You approve before a link goes out.">
      {waiting.length > 0 && <section className="stack gsm"><h2 className="label c2 num">Awaiting your action · {waiting.length}</h2><div className="list card flush">{waiting.map(row)}</div></section>}
      <section className="stack gsm">
        <h2 className="label c2">Earlier</h2>
        <div className="list card flush">
          {rest.map(row)}
          <Row lead={<FilesIcon />} leadPlain title="Lagos State Ministry of Health · staffing support" sub={<span className="num">Approved 14/10/2026 · link expired 31/10/2026</span>} end={<Badge>Expired</Badge>} chevron={false} />
        </div>
      </section>
    </Page>
  )
}
/** The pack in the address, or undefined when there is none. */
const usePack = () => { const { id } = useParams(); const md = useMd(); return { md, p: mdPack(md.f, id) } }
export function MdTender() {
  const { md, p } = usePack()
  const mobile = useIsMobile()
  const [open, setOpen] = useState<'approve' | 'reject' | null>(null)
  if (!p) return <Navigate to={PACKS} replace />
  if (p.t) return <Navigate to={`${PACKS}/${p.id}/done`} replace />
  const btns = <><Btn block={mobile} onClick={() => setOpen('approve')} disabled={!md.s.online}>Approve</Btn><Btn block={mobile} v="danger" onClick={() => setOpen('reject')} disabled={!md.s.online}>Reject</Btn></>
  return (
    <Page title={`Tender pack · ${p.buyer}`} back={PACKS} backLabel="Tender packs" sub={`From Amaka Obi · ${p.from} · tender closes ${p.closes}`} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <section className="card"><Details variant="stacked" rows={[['Tender', p.title], ['Goes to', p.to], ['Link works until', p.until], ['Documents', p.documents]].map(([a, b]) => [a, <span className="num">{b}</span>])} /></section>
      <section className="card stack gsm" aria-label="Checks">
        {p.checks.map((x) => (
          <div key={x.t} className="row gsm"><span className={`ring sm ${x.ok ? 'success' : 'warning'}`}>{x.ok ? <ShieldCheckIcon weight="fill" /> : <WarningIcon weight="fill" />}</span><span className="body num">{x.t}</span></div>
        ))}
      </section>
      <div><Btn v="secondary" block={mobile} to={`${PACKS}/${p.id}/preview`}>Preview the pack</Btn></div>
      {!mobile && <div className="row gsm">{btns}</div>}
      {open && <TenderSheets pack={p} open={open} files={[]} onClose={() => setOpen(null)} />}
    </Page>
  )
}
export function MdTenderDone() {
  const { p } = usePack()
  if (!p) return <Navigate to={PACKS} replace />
  const t = p.t
  if (!t) return <Navigate to={`${PACKS}/${p.id}`} replace />
  if (t.status === 'approved') return <ResultPage title="Tender pack approved" head="Tender pack approved" text={`The link has gone to ${p.to}. You will see every time it is opened.`} rows={[['Tender', p.title], ['Approved', t.at], ['Link works until', p.until]]} back={PACKS} backLabel="Tender packs" button="Back to tender packs" second="Who opened the link" secondTo={`${PACKS}/${p.id}/activity`} />
  return <ResultPage title="Tender pack rejected" tone="error" head="Tender pack rejected" text="Nothing was sent. Amaka Obi has been notified and can correct the pack." rows={[['Tender', p.title], ['Your reason', t.text ?? ''], ...(t.files?.length ? [[t.files.length === 1 ? 'File to correct' : 'Files to correct', t.files.map((f) => f.title).join(', ')] as [string, string]] : []), ['Decided', t.at]]} back={PACKS} backLabel="Tender packs" button="Back to tender packs" />
}
export function MdTenderActivity() {
  const { md, p } = usePack()
  const [open, setOpen] = useState(false)
  const t = p?.t
  if (!p || t?.status !== 'approved') return <Navigate to={PACKS} replace />
  const visits = packVisits(md.f, p.id), sample = p.id === 'fct'
  return (
    <Page title={`${p.buyer} pack`} back={PACKS} backLabel="Tender packs">
      <section className="card"><Details variant="stacked" rows={[['Sent to', p.to], ['Link works until', <span className="num">{t.withdrawn ? 'Withdrawn' : p.until}</span>]]} /></section>
      <section className="stack gsm">
        <h2 className="label c2">Activity</h2>
        {!sample && !visits.length ? <div className="card"><p className="body c2">No one has opened the link yet. Every visit is listed here.</p></div> : (
          <div className="list card flush">
            {visits.map((v) => { const r = visitRow(v); return <Row key={v.t} title={r.t} sub={<span className="num">{r.s}</span>} end={<Badge tone={r.badge[0]}>{r.badge[1]}</Badge>} chevron={false} /> })}
            {sample && <>
              <Row title="Someone else tried the forwarded link" sub={<span className="num">11/12/2026, 14:30 · stopped: not the named email</span>} end={<Badge tone="error">Blocked</Badge>} chevron={false} />
              <Row title="Downloaded all files (ZIP)" sub={<span className="num">10/12/2026, 10:07 · Abuja</span>} chevron={false} />
              <Row title={`Opened by ${p.to}`} sub={<span className="num">10/12/2026, 10:05 · Abuja</span>} end={<Badge tone="success">Allowed</Badge>} chevron={false} />
            </>}
          </div>
        )}
      </section>
      {!t.withdrawn && <div><Btn v="danger" onClick={() => setOpen(true)}>Withdraw link</Btn></div>}
      {open && <DecideSheet danger d={{ button: 'Withdraw link', title: 'Withdraw the link?', text: 'No one can open the pack after this, even the named email. Amaka Obi is notified.', head: '', result: '', rows: [] }}
        onClose={() => setOpen(false)} onDone={() => { md.setFlag(...p.withdraw()); setOpen(false); md.toast('Link withdrawn. No one can open the pack now.') }} />}
    </Page>
  )
}

/* ================= Company rules (M4) ================= */
interface Rule { oneOff: string; to: string; why: string; at: string; by: string }
export function MdRules() {
  const md = useMd()
  const mobile = useIsMobile()
  const r = md.get<Rule>('rule')
  const fresh = md.get<boolean>('ruleFresh')
  return (
    <Page title="Company rules" sub="Only a super admin (you or Olumide Bankole) can change these. Every change is signed like a memo and kept in the audit log."
      actions={!mobile ? <Btn to="/md/rules/change">Change a rule</Btn> : undefined} bar={mobile ? <Btn block to="/md/rules/change">Change a rule</Btn> : undefined}>
      {r && fresh && <Alert tone="success" title="Company rules signed and saved" onClose={() => md.put('ruleFresh', false)}><span className="num">They apply from now. {md.olumide ? 'Adebayo Okafor' : 'Olumide Bankole'}, Chidi Nwosu and Ibrahim Musa have been notified. Signed {r.at}.</span></Alert>}
      <section className="card stack gsm">
        <div className="stack g2xs"><h2 className="label">Second approval</h2><p className="small c2">The person who starts it can never give the second approval.</p></div>
        <Details variant="stacked" rows={MD_SECOND.map(([a, b]) => [a, b])} />
      </section>
      <section className="card stack gsm">
        <h2 className="label">Limits by amount</h2>
        <Details variant="stacked" rows={MD_LIMITS(r?.oneOff ?? '250,000', r?.to ?? 'Adebayo Okafor (MD)').map(([a, b]) => [<span className="num">{a}</span>, b])} />
      </section>
      <ActingRulesCard company="mcg" to="/md/rules/acting" />
    </Page>
  )
}
export const MdActingRules = () => <ActingRulesEdit company="mcg" name="McGeorge Consulting Ltd" roles={ACTING_ROLES} back="/md/rules" backLabel="Company rules" notified="Funke Adeyemi, Bala Usman, Ngozi Eze" />
export function MdRuleChange() {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const cur = md.get<Rule>('rule')
  const [amt, setAmt] = useState('500,000')
  const [to, setTo] = useState(cur?.to ?? 'Adebayo Okafor (MD)')
  const [why, setWhy] = useState('Arrears for December and January will be larger after the appraisal pay changes.')
  const [tried, setTried] = useState(false)
  const [sign, setSign] = useState(false)
  const n = Number(amt.replace(/[^\d]/g, ''))
  const err = tried && (!n ? 'Enter an amount.' : n < 50000 ? 'Enter at least ₦50,000.' : undefined)
  const old = cur?.oneOff ?? '250,000'
  const fmt = n ? n.toLocaleString('en-NG') : amt
  const btns = <><Btn block={mobile} onClick={() => { setTried(true); if (n >= 50000) setSign(true) }}>Save and sign</Btn><Btn block={mobile} v="secondary" onClick={() => nav('/md/rules')}>Cancel</Btn></>
  const others = ['Adebayo Okafor', 'Olumide Bankole'].filter((x) => x !== MD_NAME(md.olumide)).concat(['Chidi Nwosu', 'Ibrahim Musa'])
  return (
    <Page title="Change a limit" back="/md/rules" backLabel="Company rules" width="form" sub="One-off payments (arrears, bonuses, corrections) above this amount also come to the person you choose." bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="form-grid">
        <Field label="Above" prefix="₦" required inputMode="numeric" value={amt} onChange={setAmt} error={err || undefined} />
        <Select label="Also goes to" required value={to} onChange={setTo} options={MD_RULE_TO} />
      </div>
      <Field label="Reason for the change" multiline value={why} onChange={setWhy} maxLength={500} />
      {!mobile && <div className="row gsm">{btns}</div>}
      {sign && (
        <Sheet title="Sign this change" onClose={() => setSign(false)}>
          <Details variant="stacked-boxed" rows={[['Change', <span className="num">One-off payment limit ₦{old} → ₦{fmt}</span>], ['From', 'Now · payments already waiting keep the old limit'], ['Notified', others.join(', ')]]} />
          <p className="body c2">Your signature on file is added.</p>
          <div className="row gsm sheet-btns">
            <Btn onClick={() => { md.put('rule', { oneOff: fmt, to, why, at: '22/12/2026, 10:05', by: md.person.id } satisfies Rule); md.put('ruleFresh', true); nav('/md/rules', { replace: true }) }}>Sign and save</Btn>
            <Btn v="secondary" onClick={() => setSign(false)}>Cancel</Btn>
          </div>
        </Sheet>
      )}
    </Page>
  )
}

/* ================= Admin users (M23, M3, M21) ================= */
export function MdAdmins() {
  const md = useMd()
  const acc = accountsWaiting(md.s)
  const isEnded = (key: string) => !!md.get<boolean>(endedFlag(key))
  const invited = invitesOf(md.f).filter((i) => md.dec(i.key)?.status === 'approved').map((i) => ({ key: i.key, name: i.name, ...(i.role === 'staff' ? { title: i.what!, sub: `${i.org} · approved 03/12/2026`, badge: undefined, tone: undefined } : { title: `Auditor, ${i.org}`, sub: `Read only · until ${i.ends}`, badge: 'Time-limited', tone: 'warning' }) }))
  const rows = [...MD_ADMINS.filter((a) => !(a.key === 'oluwaseun' && sampleReplaced(md.f))), ...invited].filter((a) => { const it = itemOf(a.key, md.f); return !(it && isWaiting(md.s, it)) && !(it && md.dec(a.key)?.status === 'rejected') })
  return (
    <Page title="Admin users" sub={`${rows.length} people can see more than their own records. McGeorge must always have at least two super admins.`}>
      <div className="list card flush">
        {rows.map((a) => {
          const you = (a.key === 'adebayo' && !md.olumide) || (a.key === 'olumide' && md.olumide)
          const sub = a.key === 'adebayo' ? (md.olumide ? 'Client super admin' : a.sub) : a.key === 'olumide' ? (md.olumide ? 'Client super admin · you' : a.sub) : isEnded(a.key) ? 'Access ended' : a.sub
          const auditor = a.key === 'oluwaseun' || (a.key.startsWith('inv-') && inviteOf(md.f, a.key)?.role === 'auditor')
          return <Row key={a.key} title={`${a.name} · ${a.title}`} sub={<span className="num">{sub}{you && a.key === 'olumide' ? '' : ''}</span>} end={a.badge && !isEnded(a.key) ? <Badge tone={a.tone}>{a.badge}</Badge> : undefined}
            to={auditor ? '/md/admin-users/auditor' + (a.key === 'oluwaseun' ? '' : '?who=' + a.key) : undefined} chevron={auditor} />
        })}
      </div>
      <section className="stack gsm">
        <h2 className="label c2 num">Accounts waiting · {acc.length}</h2>
        {acc.length === 0 ? <div className="card"><p className="body c2">No admin accounts are waiting for a super admin.</p></div> : (
          <div className="list card flush">{acc.map((it) => <Row key={it.key} title={it.title.replace('Admin account · ', '')} sub={<span className="num">{it.line}</span>} end={<Badge tone="warning">Waiting</Badge>} to={pathOf(it)} />)}</div>
        )}
      </section>
    </Page>
  )
}
export function MdAuditor() {
  const md = useMd()
  const mobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [q] = useSearchParams()
  const inv = inviteOf(md.f, q.get('who'))
  const a = inv ? { ...inv, by: requester(inv), asked: '03/12/2026', first: inv.name } : { ...SAMPLE_INVITE, key: 'oluwaseun', by: 'Chidi Nwosu', asked: '30/11/2026', first: 'Oluwaseun' }
  const [log, setLog] = useState(false)
  const ended = md.get<boolean>(endedFlag(a.key))
  const d = md.dec(a.key) as MdDec | undefined
  const btns = <>{!ended && <Btn block={mobile} v="danger" onClick={() => setOpen(true)}>End access now</Btn>}<Btn block={mobile} v="secondary" onClick={() => setLog(true)}>View access activity</Btn></>
  return (
    <Page title={a.name} back="/md/admin-users" backLabel="Admin users" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      {ended && <Alert tone="warning">Access ended. {a.by} has been notified.</Alert>}
      <section className="card"><Details variant="stacked" rows={[
        ['Role', `Auditor (read only) · ${a.org}`], ['Requested by', <span className="num">{a.by} · {a.asked}</span>], ['Approved', <span className="num">{d ? `${d.at.slice(0, 10)} · by ${d.by === 'olumide' ? 'Olumide Bankole' : 'Adebayo Okafor'}` : '04/12/2026, 08:40 · by you'}</span>],
        ['Access ends', <span className="num">{ended ? 'Ended now' : `${a.ends}, then it closes automatically`}</span>], ['Access granted', 'Payroll, accounting and compliance · read only'], ['Cannot do', 'Approve, pay, change or download staff IDs'],
      ]} /></section>
      {!mobile && <div className="row gsm">{btns}</div>}
      {log && (
        <Sheet title="Access activity" onClose={() => setLog(false)} footer={<Btn v="secondary" onClick={() => setLog(false)}>Close</Btn>}>
          {inv ? <p className="body c2">{inv.name} has not opened any page yet. Each page will be listed here.</p>
            : <div className="list flush"><Row title="December payroll" sub="Opened this week · read only" chevron={false} /><Row title="Kano PAYE (income tax) schedule" sub="Opened this week · read only" chevron={false} /></div>}
        </Sheet>
      )}
      {open && <DecideSheet danger d={{ button: 'End access now', title: `End access for ${a.first}?`, text: 'They are signed out immediately and cannot sign in again. ' + `${a.by} is notified.`, head: '', result: '', rows: [] }}
        onClose={() => setOpen(false)} onDone={() => { md.put(endedFlag(a.key), true); setOpen(false); md.toast(`Access ended for ${a.name}.`) }} />}
    </Page>
  )
}

/* ================= Plan and billing (M24) ================= */
function ContactWorkMerate({ about = '', onClose }: { about?: string; onClose: () => void }) {
  const md = useMd()
  const [subject, setSubject] = useState(about)
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <Sheet title="Contact WorkMerate" onClose={onClose}>
      <Field label="Subject" required value={subject} onChange={setSubject} maxLength={80} error={tried && !subject.trim() ? 'Enter a subject.' : undefined} />
      <Field label="Message" required multiline value={text} onChange={setText} maxLength={500} count error={tried && !text.trim() ? 'Enter your message.' : undefined} />
      <div className="stack gsm">
        <Btn block disabled={!md.s.online} onClick={() => { setTried(true); if (subject.trim() && text.trim()) { onClose(); md.toast('Message sent. WorkMerate will call you within one working day.') } }}>Send message</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}
export function MdPlan() {
  const md = useMd()
  const mobile = useIsMobile()
  const group = !!md.account?.group
  const [ask, setAsk] = useState(false)
  const btns = <><Btn block={mobile} v="secondary" to="/md/plan/invoices">View invoices</Btn><Btn block={mobile} onClick={() => setAsk(true)}>Contact WorkMerate</Btn></>
  return (
    <Page title="Plan and billing" sub={group ? 'McGeorge Consulting Ltd and its subsidiaries' : 'McGeorge Consulting Ltd'} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <section className="card"><Details variant="stacked" rows={group ? [
        ['Plan', 'Enterprise and State'], ['Price', 'Agreed with WorkMerate for the whole group'], ['Companies', <span className="num">{companies(md.f).length}</span>],
        ['Next invoice', <span className="num">01/01/2027 · one invoice for every company, by bank transfer</span>], ['Includes', 'Everything in Compliance, plus multiple companies and custom workflows'],
      ] : [
        ['Plan', 'Compliance'], ['Price', <span className="num">₦4,500 per active employee a month</span>], ['Active employees in December', <span className="num">207</span>],
        ['This month', <span className="num">₦931,500.00</span>], ['Next invoice', <span className="num">01/01/2027 · by bank transfer</span>],
        ['Includes', 'Everything in Growth, plus compliance vault, tender packs and delegation'],
      ]} /></section>
      {group ? <section className="stack gsm">
        <h2 className="label c2">Included in your plan</h2>
        <div className="list card flush"><Row lead={<GlobeIcon />} leadPlain title="Group Companies" sub="Every company in your account" to="/group/companies" /></div>
      </section> : <section className="stack gsm">
        <h2 className="label c2">Not included</h2>
        <div className="list card flush"><Row lead={<LockIcon />} leadPlain title="More than one company" sub="Enterprise plan" to="/md/plan/companies" /></div>
      </section>}
      {!mobile && <div className="row gsm">{btns}</div>}
      {ask && <ContactWorkMerate onClose={() => setAsk(false)} />}
    </Page>
  )
}
/** WorkMerate's invoices for 2026 (no Figma frame; RESERVATIONS). */
export function MdInvoices() {
  const md = useMd()
  const mobile = useIsMobile()
  const group = !!md.account?.group
  const rows = invoices()
  const pay = (r: Invoice) => <Badge tone="success">{`Paid ${r.paid}`}</Badge>
  return (
    <Page title="Invoices" back="/md/plan" backLabel="Plan and billing" sub={group ? 'WorkMerate invoices for 2026 · McGeorge Consulting Ltd, before the group plan starts on 01/01/2027' : 'WorkMerate invoices for 2026 · ₦4,500 per active employee a month'}>
      {mobile ? (
        <div className="list card flush">{rows.map((r) => <Row key={r.no} title={<span className="num">{r.month} · {n2(r.amount)}</span>} sub={<span className="num">{r.no} · {r.staff} active employees · paid {r.paid}</span>} chevron={false} end={<Btn v="tertiary" size="sm" aria-label={`Download the ${r.month} invoice`} onClick={() => review('invoice', r.no)}>View</Btn>} />)}</div>
      ) : (
        <div className="table-card"><table className="table">
          <thead><tr><th>Month</th><th>Invoice</th><th className="r">Active employees</th><th className="r">Amount</th><th>Status</th><th /></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.no}><td>{r.month}</td><td className="num">{r.no}</td><td className="num r">{r.staff}</td><td className="num r">{n2(r.amount)}</td><td className="num">{pay(r)}</td><td className="r"><Btn v="tertiary" size="sm" aria-label={`View the ${r.month} invoice`} onClick={() => review('invoice', r.no)}>View</Btn></td></tr>)}</tbody>
        </table></div>
      )}
      <p className="small c2 num">12 invoices · {n2(rows.reduce((a, r) => a + r.amount, 0))} in 2026. The next invoice is on 01/01/2027.</p>
    </Page>
  )
}
export function MdLocked() {
  const md = useMd()
  const [ask, setAsk] = useState(false)
  if (md.account?.group) return <Navigate to="/group/companies" replace />
  return (
    <Page title="Companies" back="/md/plan" backLabel="Plan and billing" width="narrow">
      <div className="card"><Empty icon={<LockIcon />} title="Run more than one company" action={<Btn onClick={() => setAsk(true)}>Contact WorkMerate</Btn>}>
        Add a second company, such as a subsidiary, with its own payroll and rules. This is in the Enterprise plan, priced for you.
      </Empty></div>
      <p className="small c2">You are on the Compliance plan. Locked features show what they do and how to get them.</p>
      {ask && <ContactWorkMerate about="Adding more than one company" onClose={() => setAsk(false)} />}
    </Page>
  )
}

/* ================= Support access (M27) ================= */
interface Support { status: 'allowed' | 'declined'; text?: string; at: string; ended?: boolean; by?: string }
const supRows = (how: string): [string, string][] => [['Reason', 'Ibrahim Musa reported the Kano PAYE Excel file is missing two columns'], ['Ticket', 'WM-SUP-20418'], ['For', `${how} · read only · hidden pay and bank details stay hidden`]]
function PastVisits({ extra }: { extra?: [string, string] }) {
  return (
    <section className="stack gsm">
      <h2 className="label c2">Past visits</h2>
      <div className="list card flush">{[...(extra ? [extra] : []), ...MD_VISITS].map(([a, b]) => <Row key={a} title={<span className="num">{a}</span>} sub={<span className="num">{b}</span>} chevron={false} />)}</div>
    </section>
  )
}
export function MdSupport() {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [open, setOpen] = useState<'allow' | 'decline' | null>(null)
  const sp = md.get<Support>('support')
  const visit = md.f['platform:support'] as { how: string; opened?: boolean } | undefined
  const how = visit?.how ?? '4 hours', until = supportUntil(visit?.how)
  const asked = !!md.get('open:support') && !sp
  const done = (st: Support['status'], text?: string) => { md.put('support', { status: st, text, at: '22/12/2026, 09:25' }); nav('/md/support/done', { replace: true }) }
  const btns = <><Btn block={mobile} onClick={() => setOpen('allow')} disabled={!md.s.online}>Allow for {how}</Btn><Btn block={mobile} v="secondary" onClick={() => setOpen('decline')} disabled={!md.s.online}>Decline</Btn></>
  const inNow = sp?.status === 'allowed' && !sp.ended
  return (
    <Page title="Support access" sub={inNow ? undefined : 'WorkMerate support can only see your data when you say so, for a time you choose.'} bar={mobile && asked ? <div className="stack gsm">{btns}</div> : undefined}>
      {asked && (
        <section className="card stack gmd">
          <div className="stack g2xs"><h2 className="h4">Tolu Adewale from WorkMerate support is requesting access</h2><p className="small c2 num">Requested 22/12/2026, 09:10 · awaiting your action</p></div>
          <Details variant="stacked" rows={supRows(how).map(([a, b]) => [a, <span className="num">{b}</span>])} />
          {!mobile && <div className="row gsm">{btns}</div>}
        </section>
      )}
      {inNow && (
        <>
          <section className="card stack gmd">
            <div className="stack g2xs"><h2 className="h4">Tolu Adewale is in now</h2><p className="small c2 num">Read only · until {until} · ticket WM-SUP-20418</p></div>
            <h3 className="label c2">What he has opened</h3>
            {visit && !visit.opened ? <p className="body c2">Nothing yet.</p> : <div className="list flush">
              <Row title="Compliance › Statutory schedules › PAYE · Kano · November" end={<span className="small c2 num">09:28</span>} chevron={false} />
              <Row title="Compliance › Statutory schedules › Export to Excel" end={<span className="small c2 num">09:31</span>} chevron={false} />
            </div>}
            <div><Btn v="danger" onClick={() => { md.put('support', { ...sp, ended: true, by: 'md' }); md.toast('Access ended. Tolu Adewale cannot see McGeorge’s data now.') }}>End access now</Btn></div>
          </section>
        </>
      )}
      <PastVisits extra={sp?.status === 'allowed' && sp.ended ? ['22/12/2026, 09:25 – 09:40 · Tolu Adewale', 'Read only · Compliance › Statutory schedules (2 pages) · WM-SUP-20418'] : undefined} />
      {open === 'allow' && <DecideSheet d={{ button: `Allow for ${how}`, title: `Allow Tolu in for ${how}?`, text: `Read only. Every page Tolu opens is logged and you can see the log. Access ends at ${until} automatically.`, head: '', result: '', rows: [] }} onClose={() => setOpen(null)} onDone={() => done('allowed')} />}
      {open === 'decline' && <DecideSheet d={{ button: 'Decline', title: 'Decline support access', text: 'Tolu Adewale sees your reason. Nothing of McGeorge’s is opened.', label: 'Reason (optional)', value: 'Ibrahim will send the file by email instead.', head: '', result: '', rows: [] }} onClose={() => setOpen(null)} onDone={(t) => done('declined', t)} />}
    </Page>
  )
}
export function MdSupportDone() {
  const md = useMd()
  const sp = md.get<Support>('support')
  const until = supportUntil((md.f['platform:support'] as { how: string } | undefined)?.how)
  if (!sp) return <Navigate to="/md/support" replace />
  if (sp.status === 'allowed') return <ResultPage title="Access allowed" head="Access allowed" text={`Tolu Adewale can see McGeorge’s data, read only, until ${until}. You can end it sooner.`} rows={[['Allowed', `22/12/2026, 09:25 – ${until}`], ['Ticket', 'WM-SUP-20418']]} back="/md/support" backLabel="Support access" button="Back to support access" />
  return <ResultPage title="Access declined" tone="error" head="Access declined" text="Tolu Adewale has been notified. Nothing of McGeorge’s was opened." rows={[['Your reason', sp.text || 'No reason given'], ['Decided', sp.at]]} back="/md/support" backLabel="Support access" button="Back to support access" />
}

/* ================= Reports (M25) ================= */
export function MdReports() {
  const md = useMd()
  return (
    <Page title="Reports" sub="Every report filters by branch, department and dates, and downloads as Excel or PDF.">
      <div className="list card flush">
        {MD_REPORTS.map(([a, b, to], i) => <Row key={a} lead={<ChartBarIcon />} leadPlain title={a} sub={b} to={to} onClick={to ? undefined : () => download('md-report', String(i))} />)}
      </div>
    </Page>
  )
}
const DEPTS = [{ value: 'all', label: 'All departments' }, { value: 'Sales', label: 'Sales' }, { value: 'Operations', label: 'Operations' }, { value: 'HR', label: 'HR' }, { value: 'Finance', label: 'Finance' }]
export function MdCostReport() {
  const md = useMd()
  const mobile = useIsMobile()
  const [dept, setDept] = useState('all')
  const rows = MD_COST.filter((r) => dept === 'all' || r[0].startsWith(dept) || ((dept === 'HR' || dept === 'Finance') && r[0] === 'Other departments'))
  const all = dept === 'all'
  const btns = <><Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('cost-pdf', `${dept},dec`)}>Download PDF</Btn><Btn block={mobile} v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('cost-xlsx', `${dept},dec`)}>Download Excel</Btn></>
  return (
    <Page title="Payroll cost · December 2026" back="/md/reports" backLabel="Reports" sub="By department · employer pension (10%) shown; NSITF and ITF are in the journal">
      <div className="row gsm wrap-row">
        <FilterChip label="Department" value={dept} onChange={setDept} options={DEPTS} />
        <FilterChip label="Month" value="dec" onChange={() => undefined} options={[{ value: 'dec', label: 'December 2026' }]} />
      </div>
      <PayTable cols={[{ label: 'Department', w: '40%' }, { label: 'Staff', right: true }, { label: 'Gross pay', right: true }, { label: 'Employer pension', right: true }]}
        rows={[...rows.map((r) => ({ key: r[0], cells: [r[0], <span className="num">{r[1]}</span>, <span className="num">{r[2]}</span>, <span className="num">{r[3]}</span>], title: r[0], sub: `${r[1]} staff · ${r[2]} · pension ${r[3]}` })),
          ...(all ? [{ key: 'total', cells: [<b>Total</b>, <b className="num">207</b>, <b className="num">₦74,060,224.07</b>, <b className="num">₦5,160,602.27</b>], title: <b>Total</b>, sub: '207 staff · ₦74,060,224.07 · pension ₦5,160,602.27' }] : [])]}
        empty={<p className="body c2">No staff in this department.</p>} />
      {(dept === 'HR' || dept === 'Finance') && <p className="small c2">{dept} is counted in “Other departments” in this report.</p>}
      <div className={mobile ? 'stack gsm' : 'row gsm'}>{btns}</div>
    </Page>
  )
}

/* ================= Audit log (M26) ================= */
export function MdAudit() {
  const md = useMd()
  const [who, setWho] = useState(md.olumide ? 'olumide' : 'adebayo')
  const [when, setWhen] = useState('30')
  const rule = md.get<Rule>('rule')
  const sp = md.get<Support>('support')
  const runMd = md.f['pay:dec:run:md'] as { status: string; at: string } | undefined
  const mine = who === (md.olumide ? 'olumide' : 'adebayo')
  const you = (s: string) => (mine ? s : s.replace(/^You /, `${who === 'olumide' ? 'Olumide Bankole' : 'Adebayo Okafor'} `))
  const live = Object.keys(md.f).filter((k) => k.startsWith('md:dec:')).map((k) => [k.slice(7), md.f[k] as MdDec] as const).filter(([, d]) => d.by === who).sort((a, b) => b[1].t - a[1].t)
    .map(([k, d]) => { const it = itemOf(k, md.f); const soft = it?.reject.tone === 'warning'; return { title: you(`You ${d.status === 'approved' ? (it?.section === 'Memos' ? 'signed' : 'approved') : d.status === 'returned' || soft ? 'returned' : 'did not approve'} ${(it?.title ?? String(md.f['md:lvname:' + k] ?? 'a leave request')).replace(' · ', ': ')}`), sub: d.at } })
  const decided = (a: { title: string }) => (/Emeka/.test(a.title) && (md.dec('emeka') || emekaMd(md.f) !== 'approved')) || (/appeal/.test(a.title) && md.dec('appeal')) || (/Hauwa/.test(a.title) && md.dec('hauwa'))
  const base = MD_AUDIT.filter((a) => !decided(a)).filter((a) => (a.key === 'rule' ? rule?.by === who : a.key === 'support' ? sp?.status === 'allowed' && who === 'adebayo' : a.key === 'run' ? runMd?.status === 'approved' && who === 'adebayo' : who === 'adebayo'))
    .map((a) => ({ title: a.key === 'rule' && rule ? you(`You changed the one-off payment limit to ₦${rule.oneOff}`) : you(a.title), sub: a.key === 'run' && runMd ? `${runMd.at} · MCG/FIN/2026/471` : a.key === 'rule' && rule ? `${rule.at} · signed` : a.sub }))
  const act = actingRules(md.f)
  const acting = act.at && act.by === (who === 'olumide' ? 'Olumide Bankole' : 'Adebayo Okafor') ? [{ title: you('You changed the rules for acting appointments'), sub: `${act.at} · signed` }] : []
  const list = who === 'support' ? MD_VISITS.map(([a, b]) => ({ title: a, sub: b })) : [...acting, ...live, ...base]
  return (
    <Page title="Audit log" sub="Everything a super admin signed, newest first. Nothing here can be changed or deleted.">
      <div className="row gsm wrap-row">
        <FilterChip label="Name" value={who} onChange={setWho} options={[{ value: 'adebayo', label: 'Adebayo Okafor' }, { value: 'olumide', label: 'Olumide Bankole' }, { value: 'support', label: 'WorkMerate support visits' }]} />
        <FilterChip label="When" value={when} onChange={setWhen} options={[{ value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }, { value: 'year', label: 'This year' }]} />
      </div>
      {list.length === 0 ? <div className="card"><p className="body c2">Nothing signed in this time.</p></div> : (
        <div className="list card flush">{list.map((a, i) => <Row key={i} title={a.title} sub={<span className="num">{a.sub}</span>} chevron={false} />)}</div>
      )}
      <div><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('audit-csv', JSON.stringify({ who: who === 'support' ? 'WorkMerate support' : who === 'olumide' ? 'Olumide Bankole' : 'Adebayo Okafor', rows: list.map((a) => [a.title, a.sub]) }))}>Download as CSV</Btn></div>
    </Page>
  )
}

