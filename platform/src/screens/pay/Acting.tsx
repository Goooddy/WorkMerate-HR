// Payroll · Acting allowances (PRD MOV-03): paid with monthly pay for the acting period, once the MD has approved the
// appointment. No Figma frame, so it follows One-off payments (RESERVATIONS).
import type { ReactNode } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { UserSwitchIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Empty, Skeleton, useLoading } from '../../components/ui'
import { aMonth, actingData, actingMonths, actingTotal, appointments, payMonth, period } from '../../data/acting'
import { naira } from '../../data/dates'
import { fullName } from '../../data/live'
import { review } from '../../docs'
import { PayTable, Section, Two } from './parts'
import { RunTabs } from './Runs'
import { usePay } from './state'

export function ActingAllowances() {
  const p = usePay()
  const loading = useLoading()
  const list = appointments(p.s.requests)
  return (
    <Page title="Acting allowances" tab sub="Paid with monthly pay to staff appointed to act in another position. HR and the Managing Director (MD) approve each one, and it stops after the end date.">
      <RunTabs value="acting" />
      {loading ? <Skeleton kind="table" lines={3} /> : !list.length ? (
        <div className="card"><Empty icon={<UserSwitchIcon />} title="No acting allowances">An approved acting appointment shows here automatically.</Empty></div>
      ) : (
        <PayTable cols={[{ label: 'Staff', w: '22%' }, { label: 'Acting as', w: '26%' }, { label: 'Period' }, { label: 'Allowance a month', right: true }, { label: 'Status', w: '16%' }]}
          rows={list.map((r) => {
            const d = actingData(r), badge = <Badge tone="success">In monthly pay</Badge>
            return { key: r.id, to: `/payroll/runs/acting/${r.id}`, title: d.name, sub: `${d.title} · ${period(d)} · ${aMonth(d)}`, end: badge, cells: [<Two a={d.name} b={d.staffId} />, <Two a={d.title} b={d.where} />, period(d), naira(d.allowance), badge] }
          })} />
      )}
    </Page>
  )
}

export function ActingAllowance() {
  const { id } = useParams()
  const p = usePay()
  const r = appointments(p.s.requests).find((x) => x.id === id)
  if (!r) return <Navigate to="/payroll/runs/acting" replace />
  const d = actingData(r)
  return (
    <Page title={`Acting allowance · ${d.name}`} back="/payroll/runs/acting" backLabel="Acting allowances" width="form">
      <Alert tone="success" title="No action is needed">The allowance is added to pay automatically each month and stops after {d.to}.</Alert>
      <Details variant="stacked-boxed" rows={[['Staff', <span className="num">{d.name} · {d.staffId}</span>], ['Acting as', `${d.title} · ${d.where}`], ['Period', <span className="num">{period(d)}</span>], ['Requested by', fullName(r.persona)], ['Approved by', 'Funke Adeyemi (HR) and Adebayo Okafor (MD)'], ['Memo', <span className="num">{d.memo}</span>]]} />
      <Section title="Before PAYE (income tax)">
        <Details variant="stacked-boxed" rows={[...actingMonths(d).map((m) => [m.label, <span className="num">{naira(m.amount)}{m.days < 30 ? ` · ${m.days} of 30 days` : ''}{m.pay !== m.id ? ` · paid with ${payMonth(m.pay)} pay` : ''}</span>] as [string, ReactNode]), [<b>Total for the period</b>, <b className="num">{naira(actingTotal(d))}</b>]]} />
      </Section>
      <div><Btn v="secondary" onClick={() => review('acting-letter', r.id)}>View the letter</Btn></div>
    </Page>
  )
}
