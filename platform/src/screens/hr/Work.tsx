// HR manager · Leave (H4 · 01 – 06) and Attendance (H5 · 01 – 10), from Figma "Role · HR manager · 5".
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarBlankIcon, DownloadSimpleIcon, CaretLeftIcon, CaretRightIcon, CheckCircleIcon, FingerprintIcon, ClockIcon, WarningIcon,
  CalendarCheckIcon, CopyIcon, PaperPlaneTiltIcon, LockIcon, MagnifyingGlassIcon, XCircleIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, DateField, Field, Kpi, RadioCards, Select, Sheet, Skeleton, Toggle, Upload, cx, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import {
  ATT_KPIS, ATT_LOOK, BALANCES, CAL_TEAM, DEC_HOLIDAYS, IMPORTS, IMPORT_ROWS, LEAVE_REQS, ROSTER, ROSTER_DAYS, SALES_BALANCES, SALES_SICK_BALANCES, SHIFTS, SICK_BALANCES, TIMESHEET,
} from '../../data/hrWork'
import { InfoCard, RouteTabs, TableFoot, Who, usePages } from './parts'
import { useDirectory } from './useDirectory'
import { useHr } from './state'
import { download, review } from '../../docs'

/* =============================== Leave =============================== */
type LeaveTab = 'calendar' | 'requests' | 'balances'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function HrLeavePage() {
  const h = useHr()
  const mobile = useIsMobile()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as LeaveTab) || 'calendar'
  const [add, setAdd] = useState(false)
  const own = h.get<Holiday[]>('leave:holidays') ?? []
  const holiday = !!h.get('leave:holiday31')
  const tabs = <RouteTabs value={tab} base="/hr/leave" tabs={[{ value: 'calendar', label: 'Calendar' }, { value: 'requests', label: 'Requests', count: h.decided['lv-aisha'] ? 3 : 4 }, { value: 'balances', label: 'Balances' }]} />
  const exportBtn = <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('leave-list', tab)}>Export</Btn>
  const actions = (
    <div className="row gsm">
      <Btn v="secondary" icon={<CalendarBlankIcon />} onClick={() => setAdd(true)}>Add public holiday</Btn>
      {exportBtn}
    </div>
  )
  return (
    <Page title="Leave" sub="Staff on leave, pending requests and leave balances." actions={!mobile ? actions : undefined}>
      {tabs}
      {tab === 'calendar' ? <LeaveCalendar holiday={holiday} own={own} /> : tab === 'requests' ? <LeaveRequests /> : <LeaveBalances holiday={holiday} />}
      {mobile && actions}
      {add && <HolidaySheet onClose={() => setAdd(false)} taken={[...own.map((x) => x.date), ...DEC_HOLIDAYS.map((d) => `${d}/12/2026`)]} onDone={(x) => {
        const credit = x.date === '31/12/2026' && x.where !== 'Lagos'
        h.put('leave:holidays', [...own, x]); if (credit) h.put('leave:holiday31', true)
        setAdd(false)
        h.toast(`${x.name} added for ${x.date}${x.where ? ` in ${x.where} State` : ''}. ${credit ? '4 people were credited 1 day and have been notified.' : 'Staff see it in their calendars.'}`)
      }} />}
    </Page>
  )
}

interface Holiday { name: string; date: string; /** a state, or empty for every branch */ where: string }
function LeaveCalendar({ holiday, own }: { holiday: boolean; own: Holiday[] }) {
  const mobile = useIsMobile()
  const loading = useLoading()
  const [month, setMonth] = useState(11)
  const dec = month === 11
  const days = new Date(2026, month + 1, 0).getDate()
  const dows = Array.from({ length: days }, (_, i) => new Date(2026, month, i + 1).getDay())
  // The calendar shows the Kano team, so a holiday only for Lagos is not marked on it.
  const mine = own.filter((x) => x.where !== 'Lagos' && Number(x.date.slice(3, 5)) === month + 1 && x.date.endsWith('/2026'))
  const hol = [...(dec ? DEC_HOLIDAYS : []), ...mine.map((x) => Number(x.date.slice(0, 2)))]
  const head = (
    <div className="row gsm wrap-row">
      <div className="row gsm grow">
        <button className="icon-btn" aria-label="Previous month" disabled={month === 0} onClick={() => setMonth(month - 1)}><CaretLeftIcon /></button>
        <h2 className="h3 num">{MONTHS[month]} 2026</h2>
        <button className="icon-btn" aria-label="Next month" disabled={month === 11} onClick={() => setMonth(month + 1)}><CaretRightIcon /></button>
      </div>
      <div className="row gsm small c2 wrap-row cal-legend">
        <span className="row g2xs"><i className="lg appr" />Approved</span><span className="row g2xs"><i className="lg wait" />Waiting</span>
        <span className="row g2xs"><i className="lg hol" />Public holiday</span><span className="row g2xs"><i className="lg wk" />Weekend</span>
      </div>
    </div>
  )
  const alert = dec && <Alert tone="success" title="Bala Usman approved leave for Halima Bello · 04/12, 14:20">Annual leave, 22/12 – 31/12/2026, {holiday ? '5' : '6'} working days. Her balance is now {holiday ? '9' : '8'} days. Memo MCG/HRM/2026/389 is filed in her staff file.</Alert>
  const note = <p className="small c2">{dec ? `25/12 Christmas Day · 28/12 Boxing Day (moved from Saturday 26/12)${mine.map((x) => ` · ${x.date.slice(0, 5)} ${x.name}`).join('')}. ` : mine.length ? `${mine.map((x) => `${x.date.slice(0, 5)} ${x.name}`).join(' · ')}. ` : ''}Days off on public holidays are not taken from anyone’s balance.</p>
  if (loading) return <Skeleton lines={7} kind="table" />
  if (mobile) {
    const rows = CAL_TEAM.flatMap((p) => (dec ? p.bars : []).map((b) => ({ p, b })))
    return (
      <>
        {head}{alert}
        <h3 className="label c2">Customer service · Kano</h3>
        <div className="list">
          {rows.length === 0 ? <div className="lrow"><span className="small c2">No leave this month.</span></div> : rows.map(({ p, b }) => (
            <div key={p.id + b[0]} className="lrow"><Avatar initials={p.initials} size="sm" /><span className="t"><span className="n">{p.name}</span><span className="s num">{b[0]}/12 – {b[1]}/12</span></span>
              <Badge tone={b[2] === 'Annual' ? 'success' : b[2] === 'Waiting' ? 'warning' : undefined}>{b[2] === 'Annual' ? 'Approved' : b[2]}</Badge></div>
          ))}
        </div>
        {note}
      </>
    )
  }
  const cls = (d: number) => cx(hol.includes(d + 1) ? 'hol' : (dows[d] === 0 || dows[d] === 6) && 'wk')
  return (
    <>
      {head}{alert}
      <div className="table-card lcal-wrap">
        <div className="lcal" style={{ gridTemplateColumns: `200px repeat(${days}, minmax(0, 1fr))` }}>
          <div className="lcal-h small c2">Customer service · Kano</div>
          {dows.map((_, d) => <div key={d} className={cx('lcal-h lcal-d small num', hol.includes(d + 1) && 'holtxt')}>{d + 1}</div>)}
          {CAL_TEAM.map((p) => (
            <div key={p.id} className={cx('lcal-row', p.id === 'halima' && dec && 'hl')} style={{ gridColumn: '1 / -1', gridTemplateColumns: `200px repeat(${days}, minmax(0, 1fr))` }}>
              <div className="lcal-name"><Who initials={p.initials} name={p.name} /></div>
              {dows.map((_, d) => <div key={d} className={cx('lcal-c', cls(d))} style={{ gridColumn: d + 2 }} />)}
              {dec && p.bars.map(([a, b, k]) => <div key={a} className={cx('lcal-bar', k.toLowerCase())} style={{ gridColumn: `${a + 1} / ${b + 2}` }}>{k}</div>)}
            </div>
          ))}
        </div>
      </div>
      {note}
    </>
  )
}

function LeaveRequests() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const loading = useLoading(900) // H4 · 05: the loading state is drawn for this list
  const aisha = h.decided['lv-aisha']
  const rows = LEAVE_REQS.map((r) => (r.to && aisha ? { ...r, status: aisha.status === 'approved' ? 'Recorded' : 'Returned', tone: (aisha.status === 'approved' ? 'success' : 'warning') as typeof r.tone, to: undefined } : r))
  const go = (to?: string) => { if (to) nav(to) }
  if (loading) return <Skeleton lines={4} kind={mobile ? 'list' : 'table'} />
  return (
    <>
      {mobile ? (
        <div className="list">{rows.map((r) => (
          <div key={r.who + r.kind} className={cx('lrow', r.to && 'click')} role={r.to ? 'button' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => go(r.to)}>
            <span className="t"><span className="n">{r.who} · {r.kind}</span><span className="s num">{r.dates} · {r.days} days{r.by ? ` · waiting for ${r.by[1]}` : ''}</span></span>
            <Badge tone={r.tone}>{r.status}</Badge>
          </div>))}
        </div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '22%' }} /><col style={{ width: '26%' }} /><col style={{ width: '7%' }} /><col style={{ width: '22%' }} /><col /></colgroup>
            <thead><tr><th>Staff</th><th>Leave</th><th>Days</th><th>Waiting for</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.who + r.kind} className={r.to ? 'click' : undefined} tabIndex={r.to ? 0 : undefined} onClick={() => go(r.to)} onKeyDown={(e) => { if (e.key === 'Enter') go(r.to) }}>
                <td><Who initials={r.initials} name={r.who} sub={r.where} /></td>
                <td><div className="stack"><span>{r.kind}</span><span className="small c2 num">{r.dates}</span></div></td>
                <td className="num">{r.days}</td>
                <td>{r.by ? <Who initials={r.by[0]} name={r.by[1]} sub={r.by[2]} /> : '—'}</td>
                <td><Badge tone={r.tone}>{r.status}</Badge></td>
              </tr>))}
            </tbody>
          </table>
          <TableFoot left={`${rows.length} requests this week`} />
        </div>
      )}
      <Alert tone="info">Maternity leave (16 weeks on full pay at McGeorge; the Labour Act minimum is 12 weeks) always comes to HR as well as the head of department.</Alert>
    </>
  )
}

function LeaveBalances({ holiday }: { holiday: boolean }) {
  const mobile = useIsMobile()
  const loading = useLoading()
  const [q, setQ] = useState('')
  const [team, setTeam] = useState('cs')
  const [type, setType] = useState('annual')
  const sick = type === 'sick'
  const rows = (team === 'sales' ? (sick ? SALES_SICK_BALANCES : SALES_BALANCES) : sick ? SICK_BALANCES : BALANCES).filter((b) => !q.trim() || b[1].toLowerCase().includes(q.trim().toLowerCase())).map((b) => (holiday && !sick && ['HB', 'ML', 'JE'].includes(b[0]) ? [...b.slice(0, 4), Number(b[4]) - 1, Number(b[5]) + 1, b[6]] : [...b]))
  const tone = (s: string) => (s.includes('unused') ? 'warning' : s.includes('waiting') || s.startsWith('On leave') ? 'info' : s.startsWith('Leaving') ? 'neutral' : 'success')
  return (
    <>
      <div className="filter-bar">
        <label className="filter-search"><MagnifyingGlassIcon size={16} /><input placeholder="Search staff" aria-label="Search staff" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <SelectChip value={team} onChange={setTeam} options={[['cs', 'Customer service · Kano'], ['sales', 'Sales · Kano']]} />
        <SelectChip value={type} onChange={setType} options={[['annual', 'Annual leave'], ['sick', 'Sick leave']]} />
        <span className="chip-static">2026</span>
      </div>
      <Alert tone="info">{sick ? 'Sick leave is 12 paid working days a year. A doctor’s note is needed after 2 days.' : 'Annual leave builds up at 1.67 days a month (20 a year). Up to 5 unused days carry into 2027 and must be used by 31/03/2027. Leave allowance (10% of annual basic) is paid with December pay.'}</Alert>
      {loading ? <Skeleton lines={6} kind="table" /> : mobile ? (
        <div className="list">{rows.map((b) => <div key={String(b[1])} className="lrow"><Avatar initials={String(b[0])} size="sm" /><span className="t"><span className="n">{b[1]}</span><span className="s num">{b[5]} left · taken {b[3]} · booked {b[4]} of {b[2]}</span></span><Badge tone={tone(String(b[6]))}>{b[6]}</Badge></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '30%' }} /><col /><col /><col /><col /><col style={{ width: '20%' }} /></colgroup>
            <thead><tr><th>Staff</th><th>Entitled</th><th>Taken</th><th>Booked</th><th>Left</th><th>Status</th></tr></thead>
            <tbody>{rows.map((b) => (
              <tr key={String(b[1])}><td><Who initials={String(b[0])} name={b[1]} sub={team === 'sales' ? 'Sales officer' : 'Customer service officer'} /></td><td className="num">{b[2]}</td><td className="num">{b[3]}</td><td className="num">{b[4]}</td><td className="num label">{b[5]}</td><td><Badge tone={tone(String(b[6]))}>{b[6]}</Badge></td></tr>
            ))}</tbody>
          </table>
          <TableFoot left={`${rows.length} staff · Booked = approved but not yet taken`} />
        </div>
      )}
    </>
  )
}

/** A filter chip that only switches between named views. */
function SelectChip({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="chip-select">
      <span className="sr-only">Filter</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  )
}

function HolidaySheet({ taken, onClose, onDone }: { taken: string[]; onClose: () => void; onDone: (x: Holiday) => void }) {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [where, setWhere] = useState('all')
  const [state, setState] = useState('')
  const [tried, setTried] = useState(false)
  const dup = taken.includes(date)
  const add = () => { setTried(true); if (name.trim() && date && !dup && (where === 'all' || state)) onDone({ name: name.trim(), date, where: where === 'all' ? '' : state }) }
  return (
    <Sheet title="Add a public holiday" onClose={onClose}>
      <Field label="Name" required value={name} onChange={setName} maxLength={60} error={tried && !name.trim() ? 'Enter the name of the holiday.' : undefined} />
      <DateField label="Date" required value={date} onChange={setDate} error={tried && !date ? 'Select the date.' : dup ? 'This date is already a public holiday.' : undefined} />
      <fieldset className="plain stack gsm"><legend className="label">Where it applies</legend>
        <RadioCards name="where" value={where} onChange={setWhere} options={[{ value: 'all', label: 'All branches' }, { value: 'some', label: 'One state only' }]} />
      </fieldset>
      {where === 'some' && <Select label="State" required value={state} onChange={setState} options={['Kano', 'Lagos'].map((x) => ({ value: x, label: `${x} State` }))} error={tried && !state ? 'Select the state.' : undefined} />}
      {date === '31/12/2026' && !dup && (where === 'all' || state === 'Kano') && <Alert tone="warning" title="4 approved leave requests include 31/12">Each person has 1 day credited to their balance and is notified by app and email. Halima Bello goes from 8 to 9 days.</Alert>}
      <div className="stack gsm">
        <Btn block onClick={add}>Add holiday</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/* =============================== Attendance =============================== */
type AttTab = 'today' | 'timesheets' | 'rosters' | 'rules' | 'imports'
export function HrAttendancePage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [q] = useSearchParams()
  const tab = (q.get('tab') as AttTab) || 'today'
  const tabs = <RouteTabs value={tab} base="/hr/attendance" tabs={[{ value: 'today', label: 'Today' }, { value: 'timesheets', label: 'Timesheets' }, { value: 'rosters', label: 'Shifts and rosters' }, { value: 'rules', label: 'Overtime rules' }, { value: 'imports', label: 'Device imports' }]} />
  const importBtn = <Btn v="secondary" icon={<FingerprintIcon />} onClick={() => nav('/hr/attendance/import')}>Import from a device</Btn>
  const subs: Record<AttTab, string> = {
    today: 'Monday, 07/12/2026 · updated 09:40', imports: 'Monday, 07/12/2026 · updated 09:40',
    timesheets: 'Timesheet period 21/11 – 20/12/2026 · feeds the December pay run',
    rosters: 'Shifts are the working hours; the roster says who works which shift each day.',
    rules: 'Rules apply from the date you save them. Past timesheets keep the rules they were worked under.',
  }
  let body: ReactNode = null, actions: ReactNode = null
  if (tab === 'today' || tab === 'imports') { actions = importBtn; body = tab === 'today' ? <AttToday /> : <AttImports /> }
  else if (tab === 'timesheets') body = <Timesheets />
  else if (tab === 'rosters') body = <Rosters />
  else body = <Rules />
  return (
    <Page title="Attendance" sub={subs[tab]} actions={!mobile ? actions : undefined}>
      {tabs}
      {body}
      {mobile && actions}
      {h.s.online ? null : <Alert tone="info">You are offline. Changes wait until you are back online.</Alert>}
    </Page>
  )
}

function AttToday() {
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const icons = [<FingerprintIcon />, <ClockIcon />, <WarningIcon />, <CalendarCheckIcon />]
  return (
    <>
      <div className={mobile ? 'kpi-grid two' : 'kpi-grid four'}>{ATT_KPIS.map(([l, v, m], i) => <Kpi key={l} label={l} value={<span className="num">{v}</span>} meta={m} icon={icons[i]} />)}</div>
      <div className="row gsm"><h2 className="h3 grow">Requires review</h2><button className="link" onClick={() => review('clock-ins')}>View everyone</button></div>
      {loading ? <Skeleton lines={4} kind="table" /> : mobile ? (
        <div className="list">{ATT_LOOK.map((r) => <div key={r[1]} className="lrow"><Avatar initials={r[0]} size="sm" /><span className="t"><span className="n">{r[1]}</span><span className="s num">{r[3]} · {r[4]} · {r[5]}</span></span><Badge tone={r[7]}>{r[6]}</Badge></div>)}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead><tr><th>Staff</th><th>Site</th><th>Shift</th><th>Clocked in</th><th>Status</th></tr></thead>
            <tbody>{ATT_LOOK.map((r) => <tr key={r[1]}><td><Who initials={r[0]} name={r[1]} sub={r[2]} /></td><td>{r[3]}</td><td className="num">{r[4]}</td><td className="num">{r[5]}</td><td><Badge tone={r[7]}>{r[6]}</Badge></td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="small c2">Kano branch clocks in on the app and the fingerprint reader; Lagos HQ uses the app only. The reader is imported every evening at 19:00.</p>
    </>
  )
}

interface TsState { absent?: boolean; reminded?: number; ot?: boolean; locked?: boolean }
function Timesheets() {
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const st = h.get<TsState>('att:ts') ?? {}
  const set = (p: Partial<TsState>) => h.put('att:ts', { ...st, ...p })
  const [confirm, setConfirm] = useState(false)
  const [lock, setLock] = useState(false)
  // Stand-in for Bala Usman: he approves the overtime a few seconds after HR reminds him.
  useEffect(() => {
    if (!st.reminded || st.ot) return
    const t = setTimeout(() => { set({ ot: true }); h.toast('Bala Usman approved Fatima Bako’s 4 h and Musa Danjuma’s 3 h overtime.') }, Math.max(0, st.reminded + 4000 - Date.now()))
    return () => clearTimeout(t)
  }, [st.reminded, st.ot]) // eslint-disable-line react-hooks/exhaustive-deps
  const dir = useDirectory()
  const all = useMemo(() => dir?.timesheetRows() ?? TIMESHEET, [dir])
  const everyone = all.map((r) => {
    const x = [...r]
    if (st.locked && x[9] !== 'Leaving 31/12') x[9] = 'Ready'
    if (x[0] === 'emeka' && st.absent) x[9] = 'Ready'
    if (st.ot && x[0] === 'fatima') { x[7] = '4 h'; x[8] = '—'; x[9] = 'Ready' }
    if (st.ot && x[0] === 'musa') { x[7] = '4 h 30 min'; x[8] = '—'; x[9] = 'Ready' }
    if (x[0] === 'kunle' && st.locked) x[9] = 'Ready'
    return x
  })
  const pg = usePages(everyone, 6)
  const rows = pg.shown
  const foot = <TableFoot left={`Showing ${pg.range} of 205 · so far: 1,742 days worked, 31 late, 6 absent`} {...pg.foot} />
  const blocked = !st.absent || !st.ot
  const tone = (s: string) => (s === 'Ready' ? 'success' : s.startsWith('Leaving') ? 'neutral' : s.startsWith('Confirm') ? 'error' : 'warning')
  const actions = st.locked ? (
    <div className="row gsm wrap-row"><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('timesheet')}>Export</Btn><Btn v="secondary" disabled>Reopen (payroll only)</Btn></div>
  ) : (
    <div className="row gsm wrap-row"><Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('timesheet')}>Export</Btn><Btn icon={<LockIcon />} disabled={blocked || !h.s.online} onClick={() => setLock(true)}>Lock and send to payroll</Btn></div>
  )
  return (
    <>
      <div className="row gsm wrap-row"><span className="grow"><Badge tone={st.locked ? 'success' : 'info'}>{st.locked ? 'Locked' : 'Open'}</Badge></span>{actions}</div>
      {st.locked ? <Alert tone="success" title="Locked · 18/12/2026, 16:00">Sent to payroll for the December pay run. To change anything now, payroll has to reopen it.</Alert>
        : blocked ? (
          <Alert tone="warning" title="Cannot lock yet" action={<div className="row gsm wrap-row">
            {!st.absent && <button className="link" onClick={() => setConfirm(true)}>Confirm absent days</button>}
            {!st.ot && <button className="link" disabled={!!st.reminded} onClick={() => { set({ reminded: Date.now() }); h.toast('Reminder sent to Bala Usman about 2 overtime claims.') }}>{st.reminded ? 'Reminder sent' : 'Remind heads of department'}</button>}
          </div>}>
            {!st.ot ? '3 overtime claims are waiting for heads of department' : 'Overtime is all approved'}{!st.absent ? ', and 2 absent days need you to confirm them.' : '.'} Lock by 20/12 so payroll has them for pre-run checks.
          </Alert>
        ) : <Alert tone="success">All checks are complete. Lock the timesheet to send it to payroll.</Alert>}
      {loading ? <Skeleton lines={6} kind="table" /> : mobile ? (
        <div className="list">{rows.map((r) => <div key={r[0]} className="lrow"><Avatar initials={r[1]} size="sm" /><span className="t"><span className="n">{r[2]}</span><span className="s num">{r[4]} days · {r[5]} late · {r[6]} absent{r[7] !== '—' ? ` · overtime ${r[7]}` : ''}{r[8] !== '—' ? ` · waiting ${r[8]}` : ''}</span></span><Badge tone={tone(r[9])}>{r[9]}</Badge></div>)}{foot}</div>
      ) : (
        <div className="table-card">
          <table className="table">
            <colgroup><col style={{ width: '22%' }} /><col /><col /><col /><col /><col style={{ width: '16%' }} /><col style={{ width: '18%' }} /></colgroup>
            <thead><tr><th>Staff</th><th>Days worked</th><th>Late</th><th>Absent</th><th>Overtime approved</th><th>Overtime waiting</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r[0]}><td><Who initials={r[1]} name={r[2]} sub={r[3]} /></td><td className="num">{r[4]}</td><td className="num">{r[5]}</td><td className="num">{r[6]}</td><td className="num">{r[7]}</td><td className="num">{r[8]}</td>
                <td>{r[9].startsWith('Confirm') ? <button className="link small" onClick={() => setConfirm(true)}>{r[9]}</button> : <Badge tone={tone(r[9])}>{r[9]}</Badge>}</td></tr>
            ))}</tbody>
          </table>
          {foot}
        </div>
      )}
      {confirm && (
        <Sheet title="Confirm Emeka Obi’s absent days" onClose={() => setConfirm(false)}>
          <p className="body c2">No clock-in and no leave on Thu 03/12 and Fri 04/12/2026. Confirmed absent days are unpaid. Emeka and Bala Usman are notified.</p>
          <div className="stack gsm"><Btn block onClick={() => { set({ absent: true }); setConfirm(false); h.toast('2 absent days confirmed for Emeka Obi.') }}>Confirm 2 absent days</Btn><Btn block v="tertiary" onClick={() => setConfirm(false)}>Cancel</Btn></div>
        </Sheet>
      )}
      {lock && (
        <Sheet title="Lock the timesheet?" onClose={() => setLock(false)}>
          <p className="body c2">Payroll uses it for the December pay run. After locking, only payroll can reopen it.</p>
          <div className="stack gsm"><Btn block onClick={() => { set({ locked: true }); setLock(false); h.toast('Timesheet locked and sent to payroll for the December run.') }}>Lock and send to payroll</Btn><Btn block v="tertiary" onClick={() => setLock(false)}>Cancel</Btn></div>
        </Sheet>
      )}
    </>
  )
}

function Rosters() {
  const h = useHr()
  const mobile = useIsMobile()
  const published = !!h.get('att:roster')
  const [day, setDay] = useState(0)
  const [adding, setAdding] = useState(false)
  const added = h.get<string[][]>('att:shifts') ?? []
  const actions = (
    <div className="row gsm wrap-row">
      <Btn v="secondary" icon={<CopyIcon />} onClick={() => h.toast('Last week’s roster copied into this week. Check the gaps before you publish.')}>Copy last week</Btn>
      <Btn icon={<PaperPlaneTiltIcon />} disabled={published || !h.s.online} onClick={() => { h.put('att:roster', true); h.toast('Roster published. 57 Kano staff received their shifts by app and SMS.') }}>{published ? 'Published' : 'Publish roster'}</Btn>
    </div>
  )
  return (
    <>
      <div className="row gsm wrap-row" style={{ justifyContent: 'flex-end' }}>{actions}</div>
      <div className="hr-roster-grid">
        <InfoCard title="Shifts" end={<button className="link small" onClick={() => setAdding(true)}>Add</button>}>
          <div className="list flush">{[...SHIFTS, ...added].map(([n, t, s]) => <div key={n} className="lrow"><span className="t"><span className="n">{n} · <span className="num">{t}</span></span><span className="s">{s}</span></span></div>)}</div>
        </InfoCard>
        <section className="card pad-xl stack gmd">
          <div className="row gsm"><h2 className="h3 grow num">Operations · Kano · week of 07/12/2026</h2><Badge tone={published ? 'success' : undefined}>{published ? 'Published' : 'Draft'}</Badge></div>
          {mobile ? (
            <>
              <Select label="Day" value={String(day)} onChange={(v) => setDay(Number(v))} options={ROSTER_DAYS.map((d, i) => ({ value: String(i), label: d }))} />
              <div className="list flush">{ROSTER.map(([n, s]) => <div key={n} className="lrow"><span className="t"><span className="n">{n}</span></span><span className={cx('shift', s[day].toLowerCase())}>{s[day]}</span></div>)}</div>
            </>
          ) : (
            <div className="table-card">
              <table className="table roster">
                <thead><tr><th>Staff</th>{ROSTER_DAYS.map((d) => <th key={d} className="num">{d}</th>)}</tr></thead>
                <tbody>{ROSTER.map(([n, s]) => <tr key={n}><td>{n}</td>{s.map((x, i) => <td key={i}><span className={cx('shift', x.toLowerCase())}>{x}</span></td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          <Alert tone="warning">Wed 09 and Thu 10 have only 2 people on the Day shift; Kano needs at least 3. Grace Adamu is on approved leave those days.</Alert>
          <p className="small c2">Staff see their shifts in the app once you publish. Changes after publishing send them a notification.</p>
        </section>
      </div>
      {adding && <AddShift taken={[...SHIFTS, ...added].map((x) => x[0])} onClose={() => setAdding(false)} onAdd={(x) => { h.put('att:shifts', [...added, x]); setAdding(false); h.toast(`${x[0]} shift added. It can be used from the next roster.`) }} />}
    </>
  )
}

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).map((x) => ({ value: x, label: x }))
const BREAKS = ['No break', '30 min break', '1 h break'].map((x) => ({ value: x, label: x }))
const GRACE = ['No grace period', '10 min grace', '15 min grace', '30 min grace'].map((x) => ({ value: x, label: x }))
/** A new shift for the roster: its name, hours, break and grace period (no Figma frame). */
function AddShift({ taken, onAdd, onClose }: { taken: string[]; onAdd: (x: string[]) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  const [from, setFrom] = useState('08:00')
  const [to, setTo] = useState('17:00')
  const [rest, setRest] = useState('1 h break')
  const [grace, setGrace] = useState('15 min grace')
  const [tried, setTried] = useState(false)
  const n = name.trim()
  const nameErr = !n ? 'Enter a name for the shift.' : taken.some((x) => x.toLowerCase() === n.toLowerCase()) ? 'A shift with this name already exists.' : undefined
  const timeErr = from === to ? 'The end time must differ from the start time.' : undefined
  return (
    <Sheet title="Add a shift" onClose={onClose}>
      <Field label="Shift name" required value={name} onChange={setName} maxLength={30} placeholder="Evening" error={tried ? nameErr : undefined} />
      <div className="form-grid">
        <Select label="Starts" required value={from} onChange={setFrom} options={HALF_HOURS} />
        <Select label="Ends" required value={to} onChange={setTo} options={HALF_HOURS} error={tried ? timeErr : undefined} help={to < from ? 'Ends the next day' : undefined} />
        <Select label="Break" required value={rest} onChange={setRest} options={BREAKS} />
        <Select label="Grace period" required value={grace} onChange={setGrace} options={GRACE} />
      </div>
      <div className="stack gsm">
        <Btn block onClick={() => { setTried(true); if (!nameErr && !timeErr) onAdd([n, `${from} – ${to}`, `${rest} · ${grace}`]) }}>Add shift</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

function Rules() {
  const h = useHr()
  const saved = h.get<{ f: Record<string, string>; t: Record<string, boolean> }>('att:rules')
  const [f, setF] = useState({ who: 'Grades 1 – 6', week: '1.5 × hourly pay', wkend: '2 × hourly pay', after: '30 minutes', most: '40 hours', hourly: 'Basic pay ÷ 22 days ÷ 8 hours', late: '15 minutes', ...saved?.f })
  const [t, setT] = useState({ hod: true, tell: true, deduct: false, absent: true, ...saved?.t })
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const opt = (xs: string[]) => xs.map((x) => ({ value: x, label: x }))
  return (
    <>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Overtime</h2>
        <div className="form-grid">
          <Select label="Who can earn overtime" required value={f.who} onChange={set('who')} help="Managers (Grade 7 and above) do not earn overtime" options={opt(['Grades 1 – 4', 'Grades 1 – 6', 'Everyone'])} />
          <Select label="Weekday rate" required value={f.week} onChange={set('week')} options={opt(['1.25 × hourly pay', '1.5 × hourly pay', '2 × hourly pay'])} />
          <Select label="Weekends and public holidays" required value={f.wkend} onChange={set('wkend')} options={opt(['1.5 × hourly pay', '2 × hourly pay'])} />
          <Select label="Counts after the shift ends by" required value={f.after} onChange={set('after')} options={opt(['15 minutes', '30 minutes', '60 minutes'])} />
          <Select label="Maximum monthly overtime" required value={f.most} onChange={set('most')} help="Above this needs the MD" options={opt(['20 hours', '40 hours', '60 hours'])} />
          <Select label="Hourly pay is calculated from" required value={f.hourly} onChange={set('hourly')} options={opt(['Basic pay ÷ 22 days ÷ 8 hours', 'Gross pay ÷ 22 days ÷ 8 hours'])} />
          <div className="full"><Toggle checked={t.hod} onChange={(v) => setT({ ...t, hod: v })} label="Head of department must approve each claim" sub="Unapproved time is shown on the timesheet but not paid" /></div>
        </div>
      </section>
      <section className="card pad-xl stack gmd">
        <h2 className="h3">Lateness and absence</h2>
        <div className="form-grid">
          <Select label="Late after" required value={f.late} onChange={set('late')} help="Grace after the shift starts" options={opt(['5 minutes', '10 minutes', '15 minutes', '30 minutes'])} />
          <div className="full stack gsm">
            <Toggle checked={t.tell} onChange={(v) => setT({ ...t, tell: v })} label="Notify the head of department after 3 late days in a month" />
            <Toggle checked={t.deduct} onChange={(v) => setT({ ...t, deduct: v })} label="Deduct pay for lateness" sub={t.deduct ? 'On: late minutes are deducted from pay' : 'Off: lateness is recorded, not deducted'} />
            <Toggle checked={t.absent} onChange={(v) => setT({ ...t, absent: v })} label="Mark as absent when there is no clock-in and no leave" sub="Absent days without pay need HR to confirm before the timesheet is locked" />
          </div>
        </div>
      </section>
      <div className="row gsm"><Btn disabled={!h.s.online} onClick={() => { h.put('att:rules', { f, t }); h.toast('Rules saved. They apply from 07/12/2026.') }}>Save rules</Btn></div>
    </>
  )
}

function AttImports() {
  const h = useHr()
  const mobile = useIsMobile()
  const loading = useLoading()
  const done = !!h.get('att:import')
  const rows = [...(done ? [['Kano · Bompai Road front door', 'Uploaded by Funke Adeyemi', '07/12/2026, 09:52', '1,289', '1,284', '3 unknown IDs skipped']] : []), ...IMPORTS]
  if (loading) return <Skeleton lines={4} kind="table" />
  return mobile ? (
    <div className="list">{rows.map((r) => <div key={r[2] + r[0]} className="lrow"><span className="t"><span className="n">{r[0]}</span><span className="s num">{r[1]} · {r[2]} · {r[4]} of {r[3]} matched</span></span><Badge tone={r[5] === 'All matched' ? 'success' : 'warning'}>{r[5]}</Badge></div>)}</div>
  ) : (
    <div className="table-card">
      <table className="table">
        <colgroup><col style={{ width: '28%' }} /><col style={{ width: '18%' }} /><col /><col /><col style={{ width: '20%' }} /></colgroup>
        <thead><tr><th>Reader</th><th>Imported</th><th>Punches</th><th>Matched</th><th>Result</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[2] + r[0]}><td><div className="stack"><span>{r[0]}</span><span className="small c2">{r[1]}</span></div></td><td className="num">{r[2]}</td><td className="num">{r[3]}</td><td className="num">{r[4]}</td><td><Badge tone={r[5] === 'All matched' ? 'success' : 'warning'}>{r[5]}</Badge></td></tr>)}</tbody>
      </table>
    </div>
  )
}

/* H5 · 04 Import from a fingerprint reader */
export function AttImportPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [reader, setReader] = useState('kano-front')
  const [file, setFile] = useState<string | undefined>('kano-front-door_21-11_02-12.csv')
  const [matched, setMatched] = useState(false)
  const go = () => {
    h.put('att:import', true)
    h.toast({ text: matched ? '1,287 punches imported. Nothing was skipped.' : '1,284 punches imported. 3 with unknown reader IDs were skipped.', action: matched ? undefined : { label: 'View skipped', onClick: () => h.toast('Skipped: reader ID 9104 (2 punches) and 9117 (1 punch).') } })
    nav('/hr/attendance?tab=imports')
  }
  const buttons = <><Btn v="secondary" onClick={() => nav('/hr/attendance?tab=imports')}>Cancel</Btn><Btn disabled={!file || !h.s.online} onClick={go}>Import {matched ? '1,287' : '1,284'} punches</Btn></>
  return (
    <Page title="Import clock-ins from Kano branch reader" back="/hr/attendance?tab=imports" backLabel="Device imports" width="form" sub="Export the log from the reader and upload it here. Each punch is matched to a staff ID."
      bar={mobile ? <div className="row gsm ap-bar">{buttons}</div> : undefined}>
      <Select label="Reader" required value={reader} onChange={setReader} options={[{ value: 'kano-front', label: 'Kano branch · front door' }, { value: 'kano-wh', label: 'Kano branch · warehouse' }]} />
      <Upload label="Reader log" required hint="CSV · 38 KB · 1,289 rows" file={file} onFile={setFile} />
      {file && (
        <ul className="check-list" role="list">
          <li className="check-result ok"><CheckCircleIcon weight="fill" aria-label="OK" /><span className="stack g2xs"><span className="label num">1,284 punches matched to 61 staff</span><span className="small c2 num">21/11/2026 – 02/12/2026</span></span></li>
          <li className={cx('check-result', matched ? 'ok' : 'warn')}>{matched ? <CheckCircleIcon weight="fill" aria-label="OK" /> : <WarningIcon aria-label="Requires review" />}<span className="stack g2xs grow"><span className="label">{matched ? '3 punches matched to Emeka Obi and Grace Adamu' : '3 punches have a reader ID we do not know'}</span><span className="small c2 num">Reader IDs 9104 (2 punches) and 9117 · match them to staff, or they are skipped</span></span>{!matched && <button className="link small" onClick={() => { setMatched(true); h.toast('9104 matched to Emeka Obi and 9117 to Grace Adamu.') }}>Match</button>}</li>
          <li className="check-result ok"><XCircleIcon aria-label="Ignored" /><span className="stack g2xs"><span className="label">2 duplicate punches will be ignored</span><span className="small c2">Same person within 2 minutes</span></span></li>
          <li className="check-result ok"><CheckCircleIcon weight="fill" aria-label="OK" /><span className="label">Already imported up to 20/11 — nothing will be counted twice</span></li>
        </ul>
      )}
      {file && (
        <section className="stack gsm">
          <h2 className="label c2">First rows</h2>
          <div className="table-card"><table className="table"><thead><tr><th>Reader ID</th><th>Staff</th><th>Time</th></tr></thead>
            <tbody>{IMPORT_ROWS.map((r) => <tr key={r[0] + r[2]}><td className="num">{r[0]}</td><td>{r[1] === 'Not matched' ? (matched ? 'Emeka Obi' : <Badge tone="warning">Not matched</Badge>) : r[1]}</td><td className="num">{r[2]}</td></tr>)}</tbody></table></div>
        </section>
      )}
      <Alert tone="info">Which readers we support directly is still being decided with engineering. Until then, any reader that exports a CSV with ID and time works.</Alert>
      {!mobile && <div className="row gsm">{buttons}</div>}
    </Page>
  )
}

