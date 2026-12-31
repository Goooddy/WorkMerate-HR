// Company papers: certificates, the tender pack, MD and auditor logs, the cooperative's books, and the pages of the smaller portals.
import { TENDER, MD_REPORTS } from '../../data/md'
import { claimBy, injuriesOf, injuryBadge } from '../../data/injuries'
import { PRICE, invoices } from '../../data/invoices'
import { packOf, packUntil, reqDoc, type Pack } from '../../data/packs'
import { swap } from '../../portal/lib'
import type { Cell } from '../../portal/types'
import type { Block, Doc, PdfDoc, SheetDoc, TextDoc, ZipDoc } from '../types'
import { CHIDI, MD, facts, h, minus, n2, num, outside, p, slug, type DocCtx, type Make, type Pair } from './base'
import { coopStatement } from './employee'
import { NOV_RECEIPTS, PAY, receipt } from './pay'
import { roster } from './roster'

/* ---------------- Certificates and tender papers ---------------- */
export const MARK = 'For FCT Water Board tender FCTWB/PS/2026/044 only'
const MCG: Pair[] = [['Issued to', 'McGeorge Consulting Ltd'], ['RC number', '1184207'], ['Address', 'Victoria Island, Lagos']]
const cert = (file: string, title: string, issuer: string, line: string, number: string, issued: string, until: string, text: string, more: Pair[] = []): PdfDoc => outside(file, title, issuer, line, [{ k: 'p', t: text }, facts([...MCG, ...more, ['Certificate number', number], ['Issued', issued], ['Valid until', until]]), { k: 'sign', who: [{ name: 'Authorised officer', role: issuer, blank: true, when: issued }] }], { ref: number, date: issued })
const NAIJA = {
  cac: () => cert('CAC_certificate.pdf', 'Certificate of incorporation', 'Corporate Affairs Commission (CAC)', 'Federal Republic of Nigeria', 'RC 1184207', '12/11/2013', 'No expiry', 'This certifies that the company named below is incorporated under the Companies and Allied Matters Act as a company limited by shares.'),
  pencom: () => cert('PenCom_compliance_certificate_2026.pdf', 'Pension compliance certificate', 'National Pension Commission (PenCom)', 'Abuja', 'PENCOM/CC/2026/18842', '12/01/2026', '31/12/2026', 'This certifies that the employer named below has paid pension contributions for its staff and holds group life insurance, under the Pension Reform Act 2014.', [['Group life policy', 'Leadway Assurance · GL/2026/00418']]),
  nsitf: () => cert('NSITF_certificate_2026-12.pdf', 'Certificate of compliance', 'Nigeria Social Insurance Trust Fund (NSITF)', 'Employee’s Compensation Scheme', 'NSITF/ECS/KN/26/0912', '08/12/2026', '07/12/2027', 'This certifies that the employer named below has paid its contributions under the Employee’s Compensation Act 2010.', [['Latest contribution', `November 2026 · ${n2(684500)}`]]),
  itf: () => cert('ITF_compliance_certificate_2026.pdf', 'Certificate of compliance', 'Industrial Training Fund (ITF)', 'Jos, Plateau State', 'ITF/CC/LAG/2026/7714', '15/04/2026', '31/03/2027', 'This certifies that the employer named below has paid its annual training contribution.', [['Contribution for 2026', `${n2(7890000)} · paid 28/03/2026`]]),
  bpp: () => cert('BPP_IRR_2026.pdf', 'Interim registration report', 'Bureau of Public Procurement (BPP)', 'National Database of Contractors, Consultants and Service Providers', 'BPP/IRR/2026/40718', '02/02/2026', '01/02/2027', 'This certifies that the company named below is registered on the national database of contractors, consultants and service providers.', [['Category', 'Consultancy services']]),
}
const tcc = (y: number): PdfDoc => {
  const f = { 2024: [41200000, 12360000], 2025: [48900000, 14670000], 2026: [55300000, 16590000] }[y]!
  return cert(`Tax_clearance_${y}.pdf`, `Tax clearance certificate ${y}`, 'Lagos State Internal Revenue Service (LIRS)', 'Alausa, Ikeja, Lagos', y === 2026 ? 'LIRS/TCC/2026/330915' : `LIRS/TCC/${y}/${y === 2025 ? '298104' : '261770'}`, `20/01/${y}`, `31/12/${y}`, 'This certifies that the company named below has paid the tax due for the three years before this certificate.', [['Taxable profit, last year', n2(f[0])], ['Tax paid, last year', n2(f[1])]])
}
const accounts = (y: number): PdfDoc => {
  const g = { 2023: 0.78, 2024: 0.89, 2025: 1 }[y]!, r = (n: number) => Math.round((n * g) / 1000) * 1000
  const rev = r(1284600000), staff = r(872400000), other = r(286900000), dep = r(31400000), pbt = rev - staff - other - dep, tax = Math.round(pbt * 0.3), pat = pbt - tax
  const fixed = r(164200000), debtors = r(231500000), cash = r(98700000), cred = r(143900000), cap = 10000000, kept = fixed + debtors + cash - cred - cap
  return {
    kind: 'pdf', look: 'report', file: `Audited_accounts_${y}.pdf`, title: `Audited accounts ${y}`, sub: `Year ended 31/12/${y}`, mark: 'Sample figures',
    blocks: [
      h('Independent auditor’s report'), p(`To the members of McGeorge Consulting Ltd. We have audited the financial statements for the year ended 31/12/${y}. In our opinion they give a true and fair view of the company’s position on that date and of its result for the year, under International Financial Reporting Standards (IFRS) and the Companies and Allied Matters Act 2020.`),
      { k: 'sign', who: [{ name: 'Oluwaseun Adebayo', role: 'For the external auditor', when: y === 2025 ? '30/06/2026' : `30/03/${y + 1}` }] },
      { k: 'table', title: 'Profit or loss', cols: [{ t: `Year ended 31/12/${y}`, w: 3 }, { t: 'Amount', r: true, w: 1.4 }], rows: [['Revenue', n2(rev)], ['Staff costs', minus(staff)], ['Other running costs', minus(other)], ['Depreciation', minus(dep)], ['Profit before tax', n2(pbt)], ['Tax', minus(tax)]], total: ['Profit for the year', n2(pat)] },
      { k: 'table', title: 'Financial position', cols: [{ t: `On 31/12/${y}`, w: 3 }, { t: 'Amount', r: true, w: 1.4 }], rows: [['Property and equipment', n2(fixed)], ['Trade receivables', n2(debtors)], ['Cash and bank', n2(cash)], ['Trade and tax payables', minus(cred)], ['Net assets', n2(fixed + debtors + cash - cred)], ['Share capital', n2(cap)]], total: ['Retained profit', n2(kept)] },
      h('Approved by the board'), { k: 'sign', who: [{ ...MD, when: y === 2025 ? '26/06/2026' : `28/03/${y + 1}` }, { ...CHIDI, when: y === 2025 ? '26/06/2026' : `28/03/${y + 1}` }] },
    ],
  }
}
const marked = (d: PdfDoc, mark = MARK): PdfDoc => ({ ...d, watermark: mark })
/** What sits behind each of the 7 requirements. */
export const TENDER_FILES: [string, () => PdfDoc[]][] = [
  ['Certificate of incorporation', () => [NAIJA.cac()]], ['Tax clearance 2024–2026', () => [2024, 2025, 2026].map(tcc)], ['PenCom compliance certificate', () => [NAIJA.pencom()]], ['NSITF compliance certificate', () => [NAIJA.nsitf()]], ['ITF compliance certificate', () => [NAIJA.itf()]], ['BPP registration (IRR)', () => [NAIJA.bpp()]], ['Audited accounts 2023–2025', () => [2023, 2024, 2025].map(accounts)],
]
interface PackFacts { buyer: string; title: string; ref: string; closes: string; until: string; mark: string; contents: [string, PdfDoc[]][] }
/** The front page and the contents. `draft`: the MD is still reading it, so it isn't approved yet. */
const cover = (x: PackFacts, draft: boolean): PdfDoc => marked({
  kind: 'pdf', look: 'report', file: 'Cover_and_contents.pdf', title: 'Tender documents', sub: x.title, ref: x.ref,
  blocks: [
    facts([['From', 'McGeorge Consulting Ltd · RC 1184207'], ['To', x.buyer], ['Tender', x.title], ['Tender closes', x.closes], ['Prepared by', 'Amaka Obi, Compliance officer'], ['Approved by', draft ? 'Waiting for the Managing Director' : 'Adebayo Okafor, Managing Director'], ['Link works until', x.until]]),
    p('These documents are for this tender only. Please do not copy them or pass them on for any other use.'), { k: 'break' },
    h('Pack contents'), { k: 'table', cols: [{ t: 'No.', w: 0.4 }, { t: 'What you requested', w: 2.4 }, { t: 'File', w: 2.6 }], rows: x.contents.flatMap(([t, f], i) => f.map((d, j) => [j ? '' : String(i + 1), j ? '' : t, d.file])) },
  ],
}, x.mark)
const VAULT_KEYS = ['cac', 'tcc', 'pencom', 'nsitf', 'itf', 'bpp', 'accounts']
/** A renewed certificate carries its new number and dates. */
const renewed = (f: DocCtx['s']['flags'], key: string, ds: PdfDoc[]): PdfDoc[] => {
  const [name, no, issued, until] = ({ tcc: ['Tax clearance certificate 2026', 'LIRS/TCC/2026/330915', '20/01/2026', '31/12/2026'], pencom: ['Pension compliance certificate', 'PENCOM/CC/2026/18842', '12/01/2026', '31/12/2026'], nsitf: ['NSITF compliance certificate', 'NSITF/ECS/KN/26/0912', '08/12/2026', '07/12/2027'], itf: ['ITF compliance certificate', 'ITF/CC/LAG/2026/7714', '15/04/2026', '31/03/2027'] } as Record<string, string[]>)[key] ?? []
  const c = name ? (f['compliance:certs'] as Record<string, { number: string; issued: string; until: string }> | undefined)?.[name] : undefined
  return c ? swap(ds, { [no]: c.number, [issued]: c.issued, [until]: c.until }) : ds
}
/** The files behind each requirement of a pack Amaka built. A file she added herself is drawn as a stand-in. */
const packFacts = (f: DocCtx['s']['flags'], x: Pack): PackFacts => {
  const used = new Set<string>()
  const own = (d: PdfDoc): PdfDoc => { let file = d.file, n = 2; while (used.has(file)) file = d.file.replace(/(\.\w+)?$/, `_${n++}$1`); used.add(file); return { ...d, file } }
  const contents = x.reqs.map((r): [string, PdfDoc[]] => {
    const i = VAULT_KEYS.indexOf(r.doc ?? ''), d = reqDoc(f, r)
    const ds = i >= 0 && !r.up ? renewed(f, VAULT_KEYS[i], TENDER_FILES[i][1]()) : d ? [{
      kind: 'pdf', look: 'report', file: r.up ? d.t.replace(/\.\w+$/, '') + '.pdf' : `${slug(d.t)}.pdf`, title: r.up ? r.t : d.t, sub: 'McGeorge Consulting Ltd', mark: 'Sample page',
      blocks: [facts([['Requirement', r.t], ['Uploaded by', 'Amaka Obi, Compliance officer'], ['Valid until', d.until ?? 'No expiry']]), p('This page stands in for the uploaded file. In the live system, the file itself appears here.')],
    } satisfies PdfDoc] : []
    return [r.t, ds.map(own)]
  })
  return { buyer: x.buyer, title: `${x.buyer} · ${x.service}`, ref: x.ref, closes: x.closes, until: packUntil(x), mark: x.mark, contents }
}
const FCT = (): PackFacts => ({ buyer: 'FCT Water Board, procurement', title: TENDER.title, ref: 'FCTWB/PS/2026/044', closes: '15/12/2026', until: TENDER.until, mark: MARK, contents: TENDER_FILES.map(([t, f]) => [t, f()]) })
const factsOf = (a: DocCtx, id: string) => { const x = packOf(a.s.flags, id); return x ? packFacts(a.s.flags, x) : FCT() }
/** `arg`: the pack's id ('fct' is the sample), then ':preview' while the MD is still reading it. */
const tenderPack: Make = (a, arg): ZipDoc => {
  const [id, view] = arg.split(':'), x = factsOf(a, id)
  return { kind: 'zip', file: `McGeorge_tender_pack_${x.ref.replace(/[^\w]+/g, '-')}.zip`, title: `Tender pack · ${id === 'fct' ? 'FCT Water Board' : x.buyer}`, files: [{ path: '', doc: cover(x, view === 'preview') }, ...x.contents.flatMap(([t, f], i) => f.map((d) => ({ path: `${i + 1} ${t.replace(/[/\\]/g, '-')}/`, doc: marked(d, x.mark) })))] }
}
/** `arg`: the pack's id, then the number of the requirement. */
const tenderFile: Make = (a, arg): Doc => {
  const [id, n] = arg.split(':'), x = factsOf(a, id), [t, f] = x.contents[Number(n)] ?? x.contents[0], fs = f.map((d) => marked(d, x.mark))
  return fs.length === 1 ? fs[0] : { kind: 'zip', file: `${slug(t)}.zip`, title: t, files: fs.map((doc) => ({ path: '', doc })) }
}
const nsitfCert: Make = () => NAIJA.nsitf()

/* ---------------- Logs ---------------- */
const auditCsv: Make = (_a, json): TextDoc => {
  const { who, rows } = JSON.parse(json) as { who: string; rows: [string, string][] }
  return { kind: 'text', file: `Audit_log_${slug(who)}_2026-12.csv`, title: `Audit log · ${who}`, cols: ['Description', 'When and reference'], rows }
}

/* ---------------- Cooperative ---------------- */
const remittance: Make = (): SheetDoc => {
  const story: [string, string, number, number][] = [['Halima Bello', 'MCG-0187', 20000, 0], ['Musa Lawal', 'MCG-0126', 25000, 17500], ['Grace Adamu', 'MCG-0140', 15000, 12500], ['Fatima Bako', 'MCG-0203', 10000, 8750], ['Emeka Obi', 'MCG-0266', 15000, 0], ['Bala Usman', 'MCG-0044', 50000, 0], ['Tunde Bakare', 'MCG-0166', 10000, 0], ['Zainab Ibrahim', 'MCG-0158', 15000, 0]]
  const names = new Set(story.map((x) => x[0])), rest = roster('nov').filter((l) => !names.has(l.name)).filter((_, i) => i % 2 === 0).slice(0, 102 - story.length)
  const even = (total: number, n: number, i: number, unit: number) => { const base = Math.floor(total / n / unit) * unit; return base + (i < Math.floor((total - base * n) / unit) ? unit : 0) }
  const s0 = 1015000 - story.reduce((a, x) => a + x[2], 0), l0 = 320000 - story.reduce((a, x) => a + x[3], 0)
  const rows = [...story, ...rest.map((l, i): [string, string, number, number] => [l.name, l.staffId, even(s0, rest.length, i, 500), i < 21 ? even(l0, 21, i, 250) : 0])]
  const last = rows[rows.length - 1]; last[2] += 1015000 - rows.reduce((a, x) => a + x[2], 0); rows[8][3] += 320000 - rows.reduce((a, x) => a + x[3], 0)
  return { kind: 'sheet', file: 'Cooperative_remittance_schedule_Nov-2026.xlsx', title: 'Remittance schedule · November 2026', sheets: [{ name: 'November 2026', heading: 'McGeorge Staff Cooperative · remittance schedule · November 2026', lines: ['What payroll took from each member · 102 members'], cols: [{ t: 'Member' }, { t: 'Staff ID' }, { t: 'Savings', f: 'money', w: 16 }, { t: 'Loan repayment', f: 'money', w: 18 }, { t: 'Total', f: 'money', w: 16 }], rows: rows.map((r) => [...r, r[2] + r[3]]), total: ['Total', '102 members', 1015000, 320000, 1335000] }] }
}
const halimaCoop: Make = (_a, member) => coopStatement(member ? JSON.parse(member) : { name: 'Halima Bello', staffId: 'MCG-0187', balance: 260000, monthly: 20000, since: '03/2024', dividend: 12400 })

/* ---------------- Pages of the smaller portals ---------------- */
const cellText = (c: Cell) => (typeof c === 'string' ? c : Array.isArray(c) ? c.join(' · ') : c.b)
export interface PageIn { title: string; sub?: string; file?: string; tables?: { cols: string[]; rows: Cell[][] }[]; rows?: Pair[] }
const amount = (s: string) => (/^[+−-]?₦[\d,]+(\.\d\d)?$/.test(s) ? num(s) : s)
/** The table on the page, as a spreadsheet, with what the filters show. */
const pageSheet: Make = (_a, json): SheetDoc => {
  const d = JSON.parse(json) as PageIn
  return { kind: 'sheet', file: d.file ?? `${slug(d.title)}.xlsx`, title: d.title, sheets: (d.tables ?? []).map((t, i) => {
    const rows = t.rows.map((r) => r.map((c) => amount(cellText(c))))
    return { name: i ? `Part ${i + 1}` : d.title.split(' · ')[0], heading: i ? undefined : d.title, lines: i || !d.sub ? undefined : [d.sub], cols: t.cols.map((c, j) => ({ t: c, f: rows.some((r) => typeof r[j] === 'number') ? ('money' as const) : undefined })), rows }
  }) }
}
/** The paper behind a details page: a certificate or receipt when we have it, otherwise a record of what the page shows. */
const pageRecord: Make = (_a, json): Doc => {
  const { title, rows = [] } = JSON.parse(json) as PageIn, get = (k: string) => rows.find((r) => r[0] === k)?.[1] ?? ''
  const r = NOV_RECEIPTS.find((x) => get('Receipt').startsWith(x.ref) || get('Receipt').includes(x.ref))
  if (r) return receipt(r)
  if (get('Receipt')) return receipt({ file: `Receipt_${slug(title)}.pdf`, to: get('Paid to') || title, line: 'Payment confirmed', what: title, amount: get('Amount'), on: get('Paid').slice(0, 10), ref: get('Receipt').split(' · ')[0] })
  const dated = (d: PdfDoc): PdfDoc => { const no = get('Number'); if (!no || d.ref === no) return d; return { ...d, ref: no, date: get('Issued'), blocks: d.blocks.map((b) => (b.k === 'facts' ? { ...b, rows: b.rows.map(([k, v]): Pair => (k === 'Certificate number' ? [k, no] : k === 'Issued' ? [k, get('Issued')] : k === 'Valid until' ? [k, get('Valid until')] : [k, v])) } : b)) } }
  if (/^NSITF/.test(title)) return dated(NAIJA.nsitf())
  if (/^ITF compliance/.test(title)) return dated(NAIJA.itf())
  if (/^ITF/.test(title)) return receipt({ file: 'ITF_receipt_2026.pdf', to: 'Industrial Training Fund (ITF)', line: 'Annual contribution', what: '1% of 2025 payroll', amount: n2(7890000), on: '28/03/2026', ref: 'ITF/REC/2026/20931' })
  if (/^Pension compliance/.test(title)) return dated(NAIJA.pencom())
  if (/^Certificate of incorporation/.test(title)) return NAIJA.cac()
  if (/^BPP/.test(title)) return NAIJA.bpp()
  if (/^Tax clearance certificate/.test(title)) return dated(tcc(2026))
  if (/^Tax clearance/.test(title)) return { kind: 'zip', file: 'Tax_clearance_2024-2026.zip', title, files: [2024, 2025, 2026].map((y) => ({ path: '', doc: tcc(y) })) }
  if (/^Audited accounts/.test(title)) return { kind: 'zip', file: 'Audited_accounts_2023-2025.zip', title, files: [2023, 2024, 2025].map((y) => ({ path: '', doc: accounts(y) })) }
  if (/^Doctor/.test(title)) return outside('Doctors_note_Emeka_Obi.pdf', 'Medical note', 'Aminu Kano Teaching Hospital', 'Zaria Road, Kano', [facts([['Patient', 'Emeka Obi'], ['Seen on', '02/12/2026'], ['Rest from work', '03/12/2026 – 09/12/2026 (7 days)'], ['Back to work', '10/12/2026']]), p('The patient was seen with an injury to the wrist and should rest it for the days above.'), { k: 'sign', who: [{ name: 'Attending doctor', role: 'Accident and emergency', blank: true, when: '02/12/2026' }] }], { date: '02/12/2026' })
  if (get('Insurer') || get('Provider')) return outside(`${slug(title)}.pdf`, 'Policy schedule', get('Insurer') || get('Provider'), 'Insurance cover for McGeorge Consulting Ltd', [facts([['Policy', title], ['Insured', 'McGeorge Consulting Ltd'], ...rows]), p('This schedule is part of the policy. Notify the insurer when staff join or leave.')])
  return { kind: 'pdf', look: 'report', file: `${slug(title)}.pdf`, title, sub: 'Record from WorkMerate HR', blocks: [facts(rows), { k: 'p', muted: true, t: 'This copy shows the record on the day it was downloaded. Each download is in McGeorge’s audit log.' } as Block] }
}
const REPORTS: Record<string, () => SheetDoc['sheets'][0]> = {
  'Remittance register': () => ({ name: 'Remittances', heading: 'Statutory payments · 2026', cols: [{ t: 'Description' }, { t: 'Paid to' }, { t: 'Amount', f: 'money', w: 16 }, { t: 'Paid on' }, { t: 'Reference' }, { t: 'Status' }], rows: NOV_RECEIPTS.filter((r) => !r.to.startsWith('McGeorge')).map((r) => [r.what, r.to, num(r.amount), r.on, r.ref, 'Confirmed']) }),
  'Certificates and expiry dates': () => ({ name: 'Certificates', cols: [{ t: 'Certificate' }, { t: 'From' }, { t: 'Number' }, { t: 'Issued' }, { t: 'Valid until' }], rows: [NAIJA.nsitf(), NAIJA.pencom(), tcc(2026), NAIJA.itf()].map((d) => { const f = d.blocks.find((b) => b.k === 'facts') as { rows: Pair[] }, g = (k: string) => f.rows.find((r) => r[0] === k)![1]; return [d.title === 'Certificate of compliance' ? `${d.issuer!.name.match(/\((\w+)\)/)![1]} compliance certificate` : d.title, d.issuer!.name, g('Certificate number'), g('Issued'), g('Valid until')] }) }),
  'Shared links and downloads': () => ({ name: 'Shared links', cols: [{ t: 'Pack' }, { t: 'When' }, { t: 'Activity' }, { t: 'Where' }, { t: 'Result' }], rows: [['FCT Water Board', '10/12/2026, 10:05', `Opened by ${TENDER.to}`, 'Abuja', 'Allowed'], ['FCT Water Board', '10/12/2026, 10:07', 'Downloaded all files (ZIP)', 'Abuja', 'Allowed'], ['FCT Water Board', '11/12/2026, 14:30', 'Someone else tried the forwarded link', '—', 'Blocked'], ['Lagos State Ministry of Health', '31/10/2026', 'Link expired', '—', 'Expired']] }),
  'Work injuries 2026': () => ({ name: 'Work injuries', cols: [{ t: 'Case' }, { t: 'Name' }, { t: 'Injury' }, { t: 'Injured on' }, { t: 'NSITF notified' }, { t: 'Claim due' }, { t: 'Status' }], rows: [['MCG/CMP/2026/011', 'Emeka Obi', 'Wrist', '02/12/2026', '04/12/2026', '23/12/2026', 'Claim due']] }),
  'Insurance cover': () => ({ name: 'Insurance', cols: [{ t: 'Policy' }, { t: 'Insurer' }, { t: 'Covers' }, { t: 'Ends' }, { t: 'Status' }], rows: [['Group life · GL/2026/00418', 'Leadway Assurance', '204 of 207 staff', '31/01/2027', '3 to add: Hauwa Sani, Ifeoma Chukwu, Khadija Umar'], ['Health (HMO)', 'Hygeia HMO', '207 of 207 staff', '30/06/2027', 'Covered'], ['Employer’s liability · EL/2026/1172', 'AIICO Insurance', 'All premises', '31/12/2026', 'Renew']] }),
}
const complianceReport: Make = (a, t): SheetDoc => {
  const s = REPORTS[t]()
  if (t === 'Work injuries 2026') s.rows = [...injuriesOf(a.s.flags).map((x) => [x.ref, x.name, x.what, x.date, x.notified ?? 'Not yet', claimBy(x), injuryBadge(x)]), ...s.rows]
  return { kind: 'sheet', file: `${slug(t)}.xlsx`, title: t, sheets: [{ heading: t, ...s }] }
}
const mdReport: Make = (a, i) => PAY.report(a, MD_REPORTS[Number(i)]?.[0] ?? 'Payroll register')

const invoiceDoc: Make = (_a, no): PdfDoc => {
  const v = invoices().find((x) => x.no === no) ?? invoices()[0]
  return outside(`${v.no.replace(/\//g, '-')}.pdf`, 'Invoice', 'WorkMerate', 'WorkMerate HR · Compliance plan', [
    { k: 'figure', label: 'Amount', value: n2(v.amount), sub: v.month },
    facts([['Billed to', 'McGeorge Consulting Ltd · RC 1184207'], ['Address', 'Victoria Island, Lagos'], ['Invoice number', v.no], ['Issued', v.issued], ['Status', `Paid ${v.paid} by bank transfer`]]),
    { k: 'table', cols: [{ t: 'Description', w: 3 }, { t: 'Active employees', r: true }, { t: 'Price', r: true }, { t: 'Amount', r: true, w: 1.4 }], rows: [[`Compliance plan · ${v.month}`, String(v.staff), n2(PRICE), n2(v.amount)]], total: ['Total', '', '', n2(v.amount)] },
  ], { ref: v.no, date: v.issued })
}

export const COMPANY_DOCS = {
  invoice: invoiceDoc,
  'tender-pack': tenderPack, 'tender-file': tenderFile, 'nsitf-cert': nsitfCert, 'audit-csv': auditCsv, 'coop-remittance': remittance, 'coop-halima': halimaCoop, 'page-sheet': pageSheet, 'page-record': pageRecord, 'compliance-report': complianceReport, 'md-report': mdReport,
} satisfies Record<string, Make>
