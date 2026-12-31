// Shared pieces for the payroll and finance screens: the 8-step pay run stepper, two-column pages, issue rows,
// tables that become lists on the phone, decision forms and result pages.
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckIcon, CheckCircleIcon, XCircleIcon, ArrowUUpLeftIcon, WarningIcon, WarningCircleIcon, CaretRightIcon, HourglassMediumIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Badge, Btn, Details, Field, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { TableFoot, usePages } from '../../components/pages'
import { ResultHead } from '../common'
import type { AppState } from '../../store/app'
import { decOf, pget, runStage, sentOf, toFix, type RunStage } from './state'

/* ---------------- Stepper (Figma "Pay run stepper") ---------------- */
export interface Step { label: string; sub: string; state: 'done' | 'now' | 'todo' | 'bad' }
export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <ol className="pay-steps" aria-label="Pay run steps">
      {steps.map((st, i) => (
        <li key={st.label} className={cx('pay-step', st.state)} aria-current={st.state === 'now' ? 'step' : undefined}>
          <span className="pay-step-top">
            <span className="pay-dot">{st.state === 'done' ? <CheckIcon weight="bold" /> : <span className="num">{i + 1}</span>}</span>
            {i < steps.length - 1 && <span className="pay-line" />}
          </span>
          <span className="label">{st.label}</span>
          <span className="small c2 num">{st.sub}</span>
        </li>
      ))}
    </ol>
  )
}

const LABELS = ['Prepare', 'Checks', 'Submit', 'Finance review', 'Second approval', 'Journal', 'Bank file', 'Payslips']
/** The steps for the December run as it stands. `home` uses Home's wording ("Posted after approval", "Sent on pay day"). */
export function runSteps(f: AppState['flags'], stage: RunStage, home = false): Step[] {
  const left = toFix(f)
  const sub = (i: number) => {
    const def = ['Done 21/12', left ? `${left} to correct` : '0 to correct', 'Not yet', 'Chidi Nwosu', 'Adebayo Okafor', home ? 'Posted after approval' : 'After approval', 'Pay date 24/12', home ? 'Sent on pay day' : 'On pay day']
    return def[i]
  }
  const n = (i: number, state: Step['state'], s?: string): Step => ({ label: LABELS[i], sub: s ?? sub(i), state })
  if (stage === 'notstarted' || stage === 'none') return LABELS.map((_, i) => n(i, i === 0 ? 'now' : 'todo', i === 0 ? 'Not started' : i === 1 ? 'Not yet' : undefined))
  if (stage === 'checking' || stage === 'failed') return LABELS.map((_, i) => n(i, i === 0 ? 'done' : i === 1 ? (stage === 'failed' ? 'bad' : 'now') : 'todo', i === 1 ? (stage === 'failed' ? 'Not completed' : 'Checking') : undefined))
  if (stage === 'checks') return LABELS.map((_, i) => n(i, i === 0 ? 'done' : i === 1 ? (left ? 'now' : 'done') : i === 2 && !left ? 'now' : 'todo', i === 2 && !left ? 'Ready' : undefined))
  const subAt = (sentOf(f, 'run')?.at ?? '21/12').slice(0, 5)
  const base = [n(0, 'done'), n(1, 'done', '0 to correct'), n(2, 'done', `Ibrahim · ${subAt}`)]
  if (stage === 'review') return [...base, n(3, 'now'), n(4, 'todo'), n(5, 'todo'), n(6, 'todo'), n(7, 'todo')]
  if (stage === 'sentback') return [n(0, 'done'), n(1, 'done', '0 to correct'), n(2, 'bad', 'Returned · correct'), n(3, 'todo'), n(4, 'todo'), n(5, 'todo'), n(6, 'todo'), n(7, 'todo')]
  const c = decOf(f, 'run', 'chidi')
  const chidiDone = n(3, 'done', `Chidi · ${(c?.at ?? '21/12').slice(0, 5)}`)
  if (stage === 'second') return [...base, chidiDone, n(4, 'now'), n(5, 'todo'), n(6, 'todo'), n(7, 'todo')]
  if (stage === 'rejected') return [n(0, 'done'), n(1, 'done', '0 to correct'), n(2, 'bad', 'Not approved · correct'), n(3, 'todo'), n(4, 'todo'), n(5, 'todo'), n(6, 'todo'), n(7, 'todo')]
  const m = decOf(f, 'run', 'md')
  const mdDone = n(4, 'done', `Adebayo · ${(m?.at ?? '22/12').slice(0, 5)}`)
  if (stage === 'payout') return [...base, chidiDone, mdDone, n(5, 'done', 'JV-2026-0347'), n(6, 'now', 'To send'), n(7, 'todo')]
  return [...base, chidiDone, mdDone, n(5, 'done', 'JV-2026-0347'), n(6, 'done', 'Paid 23/12'), n(7, 'done', 'Sent 24/12')]
}
export const stageOf = (s: AppState, account?: Parameters<typeof runStage>[1]) => runStage(s.flags, account)

/* ---------------- Layout ---------------- */
/** Computer: main column and a narrower side column; phone: one column, side first only if asked. */
export function TwoCol({ main, aside, asideFirst }: { main: ReactNode; aside: ReactNode; asideFirst?: boolean }) {
  const mobile = useIsMobile()
  if (mobile) return <>{asideFirst ? <>{aside}{main}</> : <>{main}{aside}</>}</>
  return <div className="pay-two"><div className="stack glg pay-main">{main}</div><div className="stack gmd pay-aside">{aside}</div></div>
}

export function Section({ title, children, end }: { title: ReactNode; children: ReactNode; end?: ReactNode }) {
  return <section className="stack gsm"><div className="row gsm"><h2 className="label c2 grow num">{title}</h2>{end}</div>{children}</section>
}

/** A check result: red (must fix), amber (look at) or green (passed), with a staff count pill. */
export function Issue({ tone, title, sub, count, to, onClick }: { tone: 'error' | 'warning' | 'success'; title: ReactNode; sub: ReactNode; count: string; to?: string; onClick?: () => void }) {
  const nav = useNavigate()
  const I = tone === 'error' ? WarningCircleIcon : tone === 'warning' ? WarningIcon : CheckCircleIcon
  const body = (
    <>
      <span className={cx('ring sm', tone)}><I weight={tone === 'success' ? 'fill' : 'regular'} /></span>
      <span className="t"><span className="n">{title}</span><span className="s num">{sub}</span></span>
      <span className="end"><Badge tone={tone}>{count}</Badge></span>
      {(to || onClick) && <CaretRightIcon className="chev" />}
    </>
  )
  if (to || onClick) return <button type="button" className="lrow pay-issue" onClick={() => (onClick ? onClick() : nav(to!))}>{body}</button>
  return <div className="lrow pay-issue">{body}</div>
}

/** Totals card ("Totals for this run", "Employer costs"). */
export function Totals({ title, rows, total }: { title: ReactNode; rows: [ReactNode, ReactNode][]; total?: [ReactNode, ReactNode] }) {
  return (
    <div className="card stack gsm pay-totals">
      <h2 className="label">{title}</h2>
      <Details rows={[...rows.map(([k, v]) => [k, <span className="num">{v}</span>] as [ReactNode, ReactNode]), ...(total ? [[<b>{total[0]}</b>, <b className="num">{total[1]}</b>, 'total'] as [ReactNode, ReactNode, 'total']] : [])]} />
    </div>
  )
}

/* ---------------- Tables that become lists on the phone ---------------- */
export interface Col { label: string; w?: string; right?: boolean }
export interface TRow { key: string; cells: ReactNode[]; title: ReactNode; sub?: ReactNode; end?: ReactNode; to?: string; onClick?: () => void }
/** `total`: the length of the whole list when its other rows are still loading. Lists longer than a page get page buttons; `reset` returns to page 1. */
const PAGE = 12
export function PayTable({ cols, rows: all, empty, total = all.length, reset }: { cols: Col[]; rows: TRow[]; empty?: ReactNode; total?: number; reset?: string }) {
  const pg = usePages(all, PAGE, reset)
  const rows = pg.shown
  const foot = total > PAGE && all.length === total ? <TableFoot left={`Showing ${pg.range} of ${total}`} {...pg.foot} /> : null
  const mobile = useIsMobile()
  const nav = useNavigate()
  if (!rows.length && empty) return <div className="card">{empty}</div>
  if (mobile) {
    return (
      <div className="list card flush">
        {rows.map((r) => {
          const inner = <><span className="t"><span className="n">{r.title}</span>{r.sub && <span className="s num">{r.sub}</span>}</span>{r.end && <span className="end">{r.end}</span>}{(r.to || r.onClick) && <CaretRightIcon className="chev" />}</>
          return r.to || r.onClick
            ? <button key={r.key} type="button" className="lrow" onClick={() => (r.onClick ? r.onClick() : nav(r.to!))}>{inner}</button>
            : <div key={r.key} className="lrow">{inner}</div>
        })}
        {foot}
      </div>
    )
  }
  return (
    <div className="table-card">
      <table className="table pay-table">
        <colgroup>{cols.map((c, i) => <col key={i} style={c.w ? { width: c.w } : undefined} />)}</colgroup>
        <thead><tr>{cols.map((c) => <th key={c.label} className={c.right ? 'r' : undefined}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className={r.to || r.onClick ? 'click' : undefined} onClick={r.to || r.onClick ? () => (r.onClick ? r.onClick() : nav(r.to!)) : undefined}
              tabIndex={r.to || r.onClick ? 0 : undefined} onKeyDown={(e) => { if ((r.to || r.onClick) && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (r.onClick) r.onClick(); else nav(r.to!) } }}>
              {r.cells.map((c, i) => <td key={i} className={cols[i]?.right ? 'r' : undefined}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {foot}
    </div>
  )
}
/** Two-line table cell: name and a grey line under it. */
export const Two = ({ a, b }: { a: ReactNode; b?: ReactNode }) => <span className="stack g2xs pay-two-line"><span className="label">{a}</span>{b && <span className="small c2 num">{b}</span>}</span>

/* ---------------- Decision form (approve with a minute, send back, reject) ---------------- */
export function DecisionPage({ title, back, backLabel, text, label, value, required, button, danger, onDone, children, section = 'Approvals' }: {
  title: string; back: string; backLabel: string; text: ReactNode; label: string; value: string; required?: boolean; button: string; danger?: boolean; onDone: (text: string) => void; children?: ReactNode; section?: string
}) {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [t, setT] = useState(value)
  const [tried, setTried] = useState(false)
  const missing = !!required && !t.trim()
  const go = () => { setTried(true); if (missing) return; onDone(t.trim()) }
  const btns = <><Btn v="secondary" block={mobile} onClick={() => nav(back)}>Cancel</Btn><Btn v={danger ? 'danger' : 'primary'} block={mobile} onClick={go}>{button}</Btn></>
  return (
    <Page title={title} section={section} back={back} backLabel={backLabel} width="form" bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <p className="body">{text}</p>
      {children}
      <Field label={label} multiline required={required} optional={!required} value={t} onChange={setT} maxLength={500}
        error={tried && missing ? 'Enter a reason.' : undefined} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/* ---------------- Result page ---------------- */
export function ResultPage({ title, tone = 'success', head, text, rows, back, backLabel, button, buttonTo, second, secondTo, overline }: {
  title: string; tone?: 'success' | 'error' | 'warning' | 'info' | 'neutral'; head: ReactNode; text: ReactNode; rows: [ReactNode, ReactNode][]; back: string; backLabel: string; button?: string; buttonTo?: string; second?: string; secondTo?: string; overline?: ReactNode
}) {
  const mobile = useIsMobile()
  const icon = tone === 'success' ? <CheckCircleIcon weight="fill" /> : tone === 'error' ? <XCircleIcon weight="fill" /> : tone === 'warning' ? <ArrowUUpLeftIcon /> : <HourglassMediumIcon />
  const btns = <>{button && <Btn block={mobile} to={buttonTo ?? back}>{button}</Btn>}{second && <Btn block={mobile} v="secondary" to={secondTo ?? back}>{second}</Btn>}</>
  return (
    <Page title={title} back={back} backLabel={backLabel} width="narrow" noHeading bar={mobile && (button || second) ? <div className="stack gsm">{btns}</div> : undefined}>
      <ResultHead tone={tone} icon={icon} title={head} overline={overline}><span className="num">{text}</span></ResultHead>
      <Details variant="stacked-boxed" rows={rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
      {!mobile && (button || second) && <div className="row gsm">{btns}</div>}
    </Page>
  )
}

/** A decision banner on the sender's side ("Chidi Nwosu sent the run back" + quote). */
export function Quote({ who, text, at }: { who: string; text?: string; at: string }) {
  return <p className="body c2 num">{text ? `“${text}” · ` : ''}{at}<span className="sr-only"> · {who}</span></p>
}

/** What Ibrahim's side shows for the latest round: waiting, decided yes, decided no. */
export function sentStatus(f: AppState['flags'], key: string) {
  const s = sentOf(f, key)
  return { sent: s, chidi: decOf(f, key, 'chidi'), md: decOf(f, key, 'md'), paid: pget(f, key + ':paid') }
}
