// Each company's own rules for acting appointments: the suggested allowance and the longest period, for every role or
// for one role. In Company rules for McGeorge Consulting and in Company Settings for the group's other companies.
// No Figma frame (RESERVATIONS); it follows Change a limit (M4 · 02).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Details, Field, Select, Sheet } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { MONTH_LIMITS, actingRules, actingRulesKey, monthsText, ruleRows, ruleText, type ActingRule, type ActingRules } from '../../data/acting'
import { naira, parseNaira } from '../../data/dates'

export function ActingRulesCard({ company, to }: { company: string; to: string }) {
  const { s } = useApp()
  const mobile = useIsMobile()
  const r = actingRules(s.flags, company)
  return (
    <section className="card stack gsm">
      <div className="stack g2xs"><h2 className="label">Acting appointments</h2><p className="small c2">The suggested allowance and the longest period when someone is appointed to act. A role with its own rule uses that one.</p></div>
      <Details variant="stacked" rows={ruleRows(r).map(([a, b]) => [a, <span className="num">{b}</span>])} />
      {r.at && <p className="small c2 num">Signed by {r.by}, {r.at}</p>}
      <div><Btn block={mobile} v="secondary" to={to}>Change acting rules</Btn></div>
    </section>
  )
}

interface Draft { role: string; allowance: string; months: string }
const draft = (role: string, r: ActingRule): Draft => ({ role, allowance: naira(r.allowance).slice(1), months: String(r.months) })
const rule = (d: Draft): ActingRule => ({ allowance: parseNaira(d.allowance), months: Number(d.months) })
const MONTHS = MONTH_LIMITS.map((n) => ({ value: String(n), label: monthsText(n) }))

export function ActingRulesEdit({ company, name, roles, back, backLabel, notified }: { company: string; name: string; roles: string[]; back: string; backLabel: string; notified?: string }) {
  const { s, setFlag, toast, person } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const cur = actingRules(s.flags, company)
  const [base, setBase] = useState(() => draft('', cur))
  const [list, setList] = useState(() => cur.roles.map((r) => draft(r.role, r)))
  const [tried, setTried] = useState(false)
  const [sign, setSign] = useState(false)
  const next: Omit<ActingRules, 'at' | 'by' | 't'> = { ...rule(base), roles: list.map((d) => ({ role: d.role, ...rule(d) })) }
  const same = JSON.stringify(ruleRows(next)) === JSON.stringify(ruleRows(cur))
  const bad = [base, ...list].some((d) => !parseNaira(d.allowance)) || list.some((d) => !d.role)
  const change = (i: number, p: Partial<Draft>) => setList(list.map((d, n) => (n === i ? { ...d, ...p } : d)))
  const free = (own: string) => roles.filter((x) => x === own || !list.some((d) => d.role === x)).map((x) => ({ value: x, label: x }))
  const fields = (d: Draft, set: (p: Partial<Draft>) => void) => (
    <>
      <Field label="Suggested allowance a month" required prefix="₦" inputMode="decimal" value={d.allowance} onChange={(allowance) => set({ allowance })} error={tried && !parseNaira(d.allowance) ? 'Enter the monthly allowance.' : undefined} />
      <Select label="Longest period" required value={d.months} onChange={(months) => set({ months })} title="Longest period" options={MONTHS} />
    </>
  )
  const save = () => {
    setFlag(actingRulesKey(company), { ...next, at: '22/12/2026, 10:05', by: `${person.first} ${person.last}`, t: Date.now() } satisfies ActingRules)
    nav(back, { replace: true })
    toast({ text: `Acting rules for ${name} signed and saved.`, tone: 'success' })
  }
  const btns = <><Btn block={mobile} disabled={!s.online || same} onClick={() => { setTried(true); if (!bad) setSign(true) }}>Save and sign</Btn><Btn block={mobile} v="secondary" onClick={() => nav(back)}>Cancel</Btn></>
  return (
    <Page title="Acting rules" back={back} backLabel={backLabel} width="form" sub={`These apply to ${name} only. A manager can still change the allowance on a request, and HR and the MD approve the amount. No one can go over the longest period.`} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <section className="stack gsm">
        <h2 className="h4">All roles</h2>
        <div className="form-grid">{fields(base, (p) => setBase({ ...base, ...p }))}</div>
      </section>
      <section className="stack gmd">
        <div className="stack g2xs"><h2 className="h4">Roles with their own rule</h2><p className="small c2">{roles.length ? 'Use this when a role should have a different allowance or period.' : `${name} has no staff yet, so there are no roles to select.`}</p></div>
        {list.map((d, i) => (
          <div className="card stack gmd" key={i}>
            <div className="form-grid">
              <Select className="full" label="Role" required value={d.role} onChange={(role) => change(i, { role })} title="Role" placeholder="Select a role" options={free(d.role)} error={tried && !d.role ? 'Select a role.' : undefined} />
              {fields(d, (p) => change(i, p))}
            </div>
            <div><Btn v="tertiary" icon={<TrashIcon />} onClick={() => setList(list.filter((_, n) => n !== i))}>Remove{d.role ? ` ${d.role}` : ''}</Btn></div>
          </div>
        ))}
        {list.length < roles.length && <div><Btn block={mobile} v="secondary" icon={<PlusIcon />} onClick={() => { setTried(false); setList([...list, { ...base, role: '' }]) }}>Add a role</Btn></div>}
      </section>
      <Alert tone="info">Appointments already sent or approved keep the figures they were sent with.</Alert>
      {!mobile && <div className="row gsm">{btns}</div>}
      {sign && (
        <Sheet title="Sign this change" onClose={() => setSign(false)}>
          <Details variant="stacked-boxed" rows={[['Company', name], ...ruleRows(next).map(([a, b]) => [a, <span className="num">{b}</span>] as [string, React.ReactNode]), ...cur.roles.filter((r) => !next.roles.some((x) => x.role === r.role)).map((r) => [r.role, <span className="num">Own rule removed · was {ruleText(r)}</span>] as [string, React.ReactNode]), ['From', 'Now'], ...(notified ? [['Notified', notified] as [string, string]] : [])]} />
          <p className="body c2">Your signature on file is added.</p>
          <div className="row gsm sheet-btns"><Btn onClick={save}>Sign and save</Btn><Btn v="secondary" onClick={() => setSign(false)}>Cancel</Btn></div>
        </Sheet>
      )}
    </Page>
  )
}
