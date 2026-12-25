// MD Home and Approvals (Figma M1 · 06–23, M3 · 02). The waiting list is live: payroll's pay run, settlement and
// grade change, HR's second approvals, the offer, leave sent by heads of department, and the base-story items.
import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { UsersThreeIcon, MoneyIcon, StampIcon, GaugeIcon, BankIcon, PercentIcon, ShieldCheckIcon, CheckCircleIcon, InfoIcon, ArrowClockwiseIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Empty, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { greeting } from '../home/Home'
import { RouteTabs } from '../hr/parts'
import { ItemOutcome, ItemPage, itemIcon } from './parts'
import { accountsWaiting, doneList, pathOf, useMd, type Wait } from './state'

/** Funke acting for the MD (Figma M1 · 06 alert). */
export function DelegAlert({ memos }: { memos?: boolean }) {
  const md = useMd()
  const d = md.deleg
  if (md.olumide || d.stopped || !d.who) return null
  const first = d.who.split(' ')[0]
  return (
    <Alert tone="info" icon={<InfoIcon />} action={memos ? undefined : <Btn v="tertiary" size="sm" to="/md/delegate">Manage delegation</Btn>}>
      <span className="num">{memos
        ? `${d.who} is acting for you from ${d.from} to ${d.to}. Memos, leave and letters go to her; second approvals still come to you.`
        : `${d.who} (${first === 'Funke' ? 'HR manager' : first === 'Olumide' ? 'Executive Director' : 'Finance manager'}) is acting for you on memos, leave and letters from ${d.from} to ${d.to}. Financial approvals remain with you.`}</span>
    </Alert>
  )
}

const badgeTone = (w: Wait) => w.key === 'run' ? 'warning' : w.tone || undefined
function WaitRows({ list, short }: { list: Wait[]; short?: boolean }) {
  return (
    <div className="list card flush">
      {list.map((w) => <Row key={w.key} lead={itemIcon(w.key)} leadPlain title={w.title} sub={<span className="num">{short ? w.line.split(' · ').slice(0, w.key === 'halima-tf' ? 9 : 3).join(' · ').replace(/ · reviewed by.*$/, '') : w.line}</span>} end={<Badge tone={badgeTone(w)}>{w.badge}</Badge>} to={w.to} />)}
    </div>
  )
}

/* ---------------- Home (M1 · 06, M1 · 23 Olumide, states M1 · 15–19) ---------------- */
export function MdHome() {
  const md = useMd()
  const loading = useLoading()
  const mobile = useIsMobile()
  const [failed, setFailed] = useState(false)
  const w = md.waiting
  const n = w.length
  const oldest = n ? 'Oldest since 02/12' : 'No pending items'
  const day = md.day === '26/12' ? 'Saturday 26/12/2026' : 'Tuesday 22/12/2026'
  const sub = md.olumide ? `${day} · ${n} item${n === 1 ? '' : 's'} wait${n === 1 ? 's' : ''} for a super admin` : `${day} · ${n ? `${n} item${n === 1 ? '' : 's'} need${n === 1 ? 's' : ''} your decision` : 'nothing needs your decision'}`
  const offline = !md.s.online
  const head = (
    <div className="stack g2xs">
      <h1 className="h1 only-desktop">{greeting()}, {md.person.first}</h1>
      {!offline && <p className="body c2 num">{sub}</p>}
    </div>
  )
  if (failed) {
    return (
      <Page title="Home" tab noHeading>
        <Empty icon={<ArrowClockwiseIcon />} title="Home could not be loaded" action={<Btn onClick={() => setFailed(false)}>Try again</Btn>}>A system error occurred. Your approvals are safe. Please try again shortly.</Empty>
      </Page>
    )
  }
  const waitLabel = md.olumide ? 'Waiting for a super admin' : 'Awaiting your action'
  const nhfDone = md.f['pay:dec:nhf:chidi'] && (md.f['pay:dec:nhf:chidi'] as { status: string }).status === 'approved'
  return (
    <Page title="Home" tab noHeading>
      {head}
      {loading ? <Skeleton lines={4} kpis={4} /> : offline ? (
        <section className="stack gsm">
          <h2 className="label c2">{waitLabel}</h2>
          <WaitRows list={w} short />
        </section>
      ) : (
        <>
          <DelegAlert />
          <div className="kpi-grid four md-kpis">
            <Kpi label="Staff" value={<span className="num">207</span>} meta="Lagos 148 · Kano 59" icon={<UsersThreeIcon />} to="/md/people" />
            <Kpi label="December payroll cost" value={<span className="num">₦74,060,224.07</span>} meta="Up 8.2% on November" icon={<MoneyIcon />} to="/md/reports/cost" />
            <Kpi label={waitLabel} value={<span className="num">{n}</span>} meta={<span className="num">{oldest}</span>} icon={<StampIcon />} to="/md/approvals" />
            <Kpi label="Compliance risk score" value={<span className="num">82 of 100</span>} meta="Low risk · Later" icon={<GaugeIcon />} to="/md/compliance/risk" />
          </div>
          {md.olumide && <Alert tone="info" icon={<InfoIcon />}>Adebayo Okafor usually decides these. Either of you can give a second approval; the other is notified immediately.</Alert>}
          <div className="pay-home-grid">
            <section className="stack gsm">
              <h2 className="label c2">{waitLabel}</h2>
              {n === 0 ? <div className="card"><p className="body c2">There are no pending items. New requests show here and on your phone.</p></div> : <WaitRows list={w.slice(0, 4)} />}
              {!md.olumide && <div><Btn v="secondary" block={mobile} to="/md/approvals">View all in Approvals</Btn></div>}
              {md.olumide && (
                <div className="list card flush"><Row lead={<InfoIcon />} leadPlain title="Your own requests go to Adebayo Okafor" sub="And Adebayo’s own requests come to you. No one approves their own." chevron={false} /></div>
              )}
            </section>
            {!md.olumide && (
              <div className="stack glg">
                <section className="stack gsm">
                  <h2 className="label c2">Remittances due this week</h2>
                  <div className="list card flush">
                    <Row lead={<BankIcon />} leadPlain title={<span className="num">NHF for November · ₦640,500.00</span>}
                      sub={<span className="num">National Housing Fund (NHF) · due 25/12, Christmas Day, so pay by 24/12 · {nhfDone ? 'approved by Chidi Nwosu' : 'with Chidi Nwosu for approval'}</span>}
                      end={<Badge tone={md.day === '26/12' ? 'error' : nhfDone ? 'success' : 'warning'}>{md.day === '26/12' ? 'Overdue' : nhfDone ? 'Approved' : 'This week'}</Badge>} to={md.day === '26/12' ? '/md/compliance/nhf' : '/md/compliance'} />
                  </div>
                </section>
                <section className="stack gsm">
                  <h2 className="label c2">Compliance alerts</h2>
                  <div className="list card flush">
                    <Row lead={<PercentIcon />} leadPlain title="Form H1 for Kano State (2026)" sub={<span className="num">Annual PAYE (income tax) return · corrections outstanding · due 31/01/2027 · Ibrahim Musa</span>} end={<Badge tone="warning">To correct</Badge>} to="/md/compliance" />
                    <Row lead={<ShieldCheckIcon />} leadPlain title="Everything else is up to date" sub="PAYE, pension, NSITF and ITF paid · certificates valid" end={<Badge tone="success">Up to date</Badge>} to="/md/compliance" />
                  </div>
                  <div><Btn v="secondary" block={mobile} to="/md/compliance">Open compliance</Btn></div>
                </section>
              </div>
            )}
          </div>
        </>
      )}
    </Page>
  )
}

/* ---------------- Approvals (M1 · 07, M1 · 09, M1 · 21) ---------------- */
export function MdApprovals() {
  const md = useMd()
  const [q] = useSearchParams()
  const tab = q.get('tab') === 'done' ? 'done' : 'waiting'
  const loading = useLoading()
  const w = md.waiting
  const money = w.filter((x) => x.group === 'Finance')
  const people = w.filter((x) => x.group === 'People')
  const acc = accountsWaiting(md.s)
  const done = doneList(md.s)
  return (
    <Page title="Approvals" tab>
      <RouteTabs value={tab} base="/md/approvals" tabs={[{ value: 'waiting', label: md.olumide ? 'Waiting for a super admin' : 'Awaiting your action', count: w.length || undefined }, { value: 'done', label: 'Done' }]} />
      {loading ? <Skeleton lines={5} /> : tab === 'waiting' ? (
        w.length === 0 && acc.length === 0 ? (
          <div className="card ap-empty"><Empty icon={<CheckCircleIcon />} title="No items awaiting your action">You have no pending decisions. New requests show here and on your phone.</Empty></div>
        ) : (
          <>
            <Alert tone="info" icon={<InfoIcon />}>Pay runs, payments, bank changes and pay changes need a second approval from {md.olumide ? 'you or Adebayo Okafor (MD)' : 'you or Olumide Bankole (Executive Director)'}. They cannot be handed to anyone else, and the person who started one can never approve it.</Alert>
            <DelegAlert />
            {money.length > 0 && <section className="stack gsm"><h2 className="label c2 num">Finance · {money.length}</h2><WaitRows list={money} /></section>}
            {people.length > 0 && <section className="stack gsm"><h2 className="label c2 num">People · {people.length}</h2><WaitRows list={people} /></section>}
            {acc.length > 0 && (
              <section className="stack gsm">
                <h2 className="label c2 num">Admin accounts · {acc.length}</h2>
                <div className="list card flush">{acc.map((it) => <Row key={it.key} lead={itemIcon(it.key)} leadPlain title={it.title.replace('Admin account · ', '')} sub={<span className="num">{it.line}</span>} end={<Badge tone="warning">Waiting</Badge>} to={pathOf(it)} />)}</div>
              </section>
            )}
          </>
        )
      ) : (
        <>
          <p className="body c2">Your decisions in the last 30 days. Select one to view the record and your minute.</p>
          <div className="list card flush">
            {done.map((d) => <Row key={d.key} lead={itemIcon(d.key)} leadPlain title={d.title} sub={<span className="num">{d.line}</span>} end={<Badge tone={d.tone || undefined}>{d.badge}</Badge>} to={d.to} chevron={!!d.to} />)}
          </div>
        </>
      )}
    </Page>
  )
}

/** M3 · 02 Admin accounts waiting for a super admin. */
export function MdAccountsWaiting() {
  const md = useMd()
  const acc = accountsWaiting(md.s)
  return (
    <Page title="Admin accounts" back="/md/admin-users" backLabel="Admin users" sub="People who will see more than their own records. Only a super admin can approve them.">
      {acc.length === 0 ? <div className="card ap-empty"><Empty icon={<CheckCircleIcon />} title="No accounts waiting">New admin accounts HR requests show here.</Empty></div> : (
        <div className="list card flush">{acc.map((it) => <Row key={it.key} title={it.title.replace('Admin account · ', '')} sub={<span className="num">{it.line}</span>} end={<Badge tone="warning">Waiting</Badge>} to={pathOf(it)} />)}</div>
      )}
    </Page>
  )
}

export function MdItemRoute() { const { key } = useParams(); return <ItemPage k={key ?? ''} /> }
export function MdOutcomeRoute() { const { key } = useParams(); return <ItemOutcome k={key ?? ''} /> }
