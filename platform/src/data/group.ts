// Multiple companies in one account (PRD ENT-01, Figma A9 · 01–03): "one account manages several companies or
// subsidiaries, each with its own payroll, tax state and settings, plus group reports". Only logins with `group: true`
// see any of this. McGeorge Consulting Ltd is the portal every other login uses, unchanged; McGeorge EPC Ltd's sample
// staff and pay are in data/epc.ts. This file is what the side menu needs, so keep it small.
//   grp:co:<id>    a company someone added
//   grp:set:<id>   settings changed for a company
//   grp:epc:run    the MD's decision on McGeorge EPC's December pay run
//   grp:grades:<id> a new company's grades and pay bands were copied in
import type { AppState } from '../store/app'

type Flags = AppState['flags']
export type CompanyId = string
export interface Company {
  id: CompanyId
  name: string
  /** Short name for tight places */
  short: string
  rc: string
  kind: 'parent' | 'subsidiary'
  /** State of residence tax office(s) its PAYE goes to */
  irs: string
  state: string
  tin: string
  bank: string
  payDay: string
  approver: string
  prefix: string
  status: 'Active' | 'Setting up'
  copied?: string[]
  at?: string
}

export const PAY_DAYS = ['20th monthly', '25th monthly', '28th monthly']
export const SALARY_ACCOUNTS = ['Zenith Bank ••••8840', 'Access Bank ••••3316', 'First Bank ••••5072']
export const APPROVERS = ['Adebayo Okafor (MD)', 'Olumide Bankole (Executive Director)']
export const COPY = ['Leave types and holidays', 'Letter and memo templates', 'Roles', 'Approval chains', 'Grades and pay bands', 'Cooperative']

const BASE: Company[] = [
  { id: 'mcg', name: 'McGeorge Consulting Ltd', short: 'McGeorge Consulting', rc: 'RC 1184207', kind: 'parent', irs: 'Lagos and Kano State IRS', state: 'Lagos and Kano', tin: '••••••2207', bank: 'Zenith Bank ••••1108', payDay: '25th monthly', approver: 'Adebayo Okafor (MD)', prefix: 'MCG', status: 'Active' },
  { id: 'epc', name: 'McGeorge EPC Ltd', short: 'McGeorge EPC', rc: 'RC 1799032', kind: 'subsidiary', irs: 'Rivers State IRS', state: 'Rivers', tin: '••••••5517', bank: 'Zenith Bank ••••8840', payDay: '25th monthly', approver: 'Adebayo Okafor (MD)', prefix: 'EPC', status: 'Active', copied: ['Leave types and holidays', 'Letter and memo templates', 'Roles', 'Approval chains'] },
]

export type CompanySettings = Pick<Company, 'bank' | 'payDay' | 'approver'>
export function companies(f: Flags): Company[] {
  const added = Object.keys(f).filter((k) => k.startsWith('grp:co:')).map((k) => f[k] as Company).filter(Boolean).sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''))
  return [...BASE, ...added].map((c) => ({ ...c, ...(f['grp:set:' + c.id] as CompanySettings | undefined) }))
}
export const companyOf = (f: Flags, id: CompanyId | undefined) => companies(f).find((c) => c.id === id)
/** Where a company opens. McGeorge Consulting is the MD portal itself. */
export const companyHome = (id: CompanyId) => (id === 'mcg' ? '/md' : `/company/${id}`)
/** /company/<id>/… → id. Pages every workspace shares (search, notifications, settings) use the last company opened. */
export const companyIn = (path: string, f: Flags): CompanyId | undefined => {
  const m = /^\/company\/([^/]+)/.exec(path)
  if (m) return m[1]
  const sp = String(f.space ?? '')
  return sp.startsWith('co:') ? sp.slice(3) : undefined
}

export interface RunDecision { status: 'approved' | 'returned'; text?: string; at: string; by: string }
export const epcRun = (f: Flags) => f['grp:epc:run'] as RunDecision | undefined
export const grades = (f: Flags, id: CompanyId) => !!f['grp:grades:' + id] || !!companyOf(f, id)?.copied?.includes('Grades and pay bands')
