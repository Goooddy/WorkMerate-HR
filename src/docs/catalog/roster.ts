// Everyone on McGeorge's payroll, so the register, bank file and schedules have a line for each person. The people in the
// story keep their own figures; the rest are made-up names whose pay is shared out so every total matches the screens to the kobo.
import { contractsOf, grossOf, splitPay, type Contract } from '../../data/contracts'
import { REGISTER } from '../../data/pay'
import { workOut } from '../../data/payroll'
import { num } from './base'

export interface Line {
  name: string; staffId: string; dept: string; group: Group; title: string; bank: string; last4: string; pfa: string; taxId: string; nhfNo: string
  basic: number; housing: number; transport: number; other: number; leaveAllowance: number; overtime: number; unpaid: number
  gross: number; paye: number; pension: number; employer: number; nhf: number; loan: number; coop: number; net: number
}
type Group = 'sl' | 'sk' | 'ok' | 'ot'
export type RunMonth = 'nov' | 'dec'
export const GROUP_NAME: Record<Group, string> = { sl: 'Sales · Lagos', sk: 'Sales · Kano', ok: 'Operations · Kano', ot: 'Other departments' }

interface Totals { n: Record<Group, number>; gross: Record<Group, number>; payeKano: number; payeLagos: number; pension: number; employer: number; nhf: number; nhfStaff: number; loans: number; coop: number; net: number; leave: number; leaveStaff: number; overtime: number; overtimeStaff: number }
/** In kobo, straight from the pay run screens. */
export const RUN: Record<RunMonth, Totals> = {
  dec: { n: { sl: 62, sk: 31, ok: 57, ot: 57 }, gross: { sl: 2160400000, sk: 982200000, ok: 1988400000, ot: 2275022407 }, payeKano: 262656176, payeLagos: 438451610, pension: 412848182, employer: 516060227, nhf: 64418750, nhfStaff: 199, loans: 185900000, coop: 135500000, net: 5906247689, leave: 483600000, leaveStaff: 31, overtime: 41286043, overtimeStaff: 23 },
  nov: { n: { sl: 62, sk: 31, ok: 57, ot: 55 }, gross: { sl: 2050000000, sk: 940000000, ok: 1988400000, ot: 1866600000 }, payeKano: 214875000, payeLagos: 391240000, pension: 410680000, employer: 513350000, nhf: 64050000, nhfStaff: 198, loans: 187900000, coop: 133500000, net: 5442755000, leave: 0, leaveStaff: 0, overtime: 0, overtimeStaff: 0 },
}

const FIRST = 'Abubakar,Adaeze,Ahmed,Aliyu,Amara,Amina,Ayodele,Azeez,Babatunde,Bashir,Bukola,Chidinma,Chinedu,Chinonso,Chukwudi,Damilola,Dauda,Deborah,Ebuka,Efe,Ejike,Emmanuel,Esther,Faith,Farouk,Folake,Funmilayo,Gbenga,Gloria,Habiba,Hafsat,Hassan,Ibukun,Idris,Ifeanyi,Ikechukwu,Ismail,Jamila,Jumoke,Kabiru,Kelechi,Khalid,Ladi,Lateef,Lawal,Lilian,Maryam,Mercy,Mohammed,Mustapha,Nafisa,Nkechi,Nnamdi,Obinna,Olamide,Oluwatobi,Omolara,Osagie,Patience,Rabiu,Rasheed,Rukayat,Sadiq,Salisu,Samuel,Seun,Shehu,Simisola,Suleiman,Temitope,Titilayo,Uche,Umar,Usman,Victor,Yakubu,Yewande,Zahra'.split(',')
const LAST = 'Abdullahi,Abiola,Adamu,Adeleke,Adeniyi,Afolabi,Agbaje,Akande,Akpan,Aliyu,Aminu,Anyanwu,Ayuba,Balogun,Bassey,Chukwu,Danladi,Dikko,Effiong,Egbuna,Ekwueme,Eze,Fashola,Gambo,Haruna,Hassan,Ibe,Idowu,Igwe,Inuwa,Isah,Jibril,Kalu,Lawan,Maduka,Mohammed,Mustafa,Ndukwe,Nwachukwu,Obaseki,Odili,Ogunbanjo,Ojukwu,Okafor,Okonkwo,Oladipo,Olatunji,Onyekachi,Oyelade,Sadiq,Salami,Sanusi,Shehu,Sodiq,Tijani,Udo,Umeh,Yahaya,Yakubu,Zubairu'.split(',')
const BANKS = ['Access Bank', 'First Bank', 'GTBank', 'Stanbic IBTC Bank', 'UBA', 'Zenith Bank']
const PFAS: [string, number][] = [['Stanbic IBTC Pension Managers', 74], ['ARM Pension Managers', 41], ['Leadway Pensure', 33], ['Premium Pension', 28], ['Access-ARM Pensions', 19], ['Crusader Sterling Pensions', 12]]
const TITLE: Record<Group, string[]> = { sl: ['Sales officer', 'Sales officer', 'Sales executive', 'Merchandiser', 'Sales supervisor'], sk: ['Sales officer', 'Sales officer', 'Merchandiser', 'Van sales officer'], ok: ['Customer service officer', 'Store assistant', 'Driver', 'Warehouse officer', 'Operations supervisor'], ot: ['Operations officer', 'Driver', 'Administrative officer', 'Accountant', 'Technician'] }
const KNOWN_BANK: Record<string, [string, string]> = { halima: ['Access Bank', '7781'], kunle: ['Zenith Bank', '2045'], tunde: ['Zenith Bank', '6620'], aisha: ['GTBank', '4412'], musa: ['Access Bank', '6630'], fatima: ['UBA', '1147'], ibrahim: ['GTBank', '3307'], 'MCG-0266': ['First Bank', '5521'] }
/** Emeka Obi has no contract page, but his pay is known: Grade 4 · Step 1. */
const KNOWN_PAY: Record<string, number> = { 'MCG-0266': 20000000 }
const KNOWN_TAX: Record<string, string> = { bala: '2210', halima: '8830', fatima: '4419', musa: '6603' }
const KNOWN_NHF: Record<string, string> = { halima: '2207', fatima: '6130', ngozi: '0841', bala: '5512' }
const KNOWN_PFA: Record<string, string> = { halima: 'Stanbic IBTC Pension Managers', tunde: 'ARM Pension Managers' }

/** Seven people chose not to pay into the National Housing Fund, and Bello Sule hasn't joined it yet. */
const NO_NHF = new Set(['kunle', 'tunde', 'aisha', 'peace', 'ibrahim', 'tolulope', 'amaka', 'bello'])

let seed = 1
const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
const dig = (n: number) => String(Math.floor(rnd() * 10 ** n)).padStart(n, '0')

interface Person { id: string; name: string; staffId: string; title: string; group: Group; dept: string; c?: Contract; w: number }
let cache: Person[] | undefined
function people(): Person[] {
  if (cache) return cache
  seed = 20261222
  const groupOf = (c: Contract): Group => (c.id === 'bello' ? 'ok' : c.id === 'ngozi' ? 'sl' : c.dept === 'Sales' ? (c.branch.includes('Kano') ? 'sk' : 'sl') : c.dept === 'Operations' && c.branch.includes('Kano') ? 'ok' : 'ot')
  const out: Person[] = contractsOf({}).filter((c) => c.status === 'Running' && /^MCG-/.test(c.staffId)).map((c) => { const g = groupOf(c); return { id: c.id, name: c.name, staffId: c.staffId, title: c.title, group: g, dept: g === 'ot' ? `${c.dept} · ${c.branch.includes('Kano') ? 'Kano' : 'Lagos'}` : GROUP_NAME[g], c, w: c.pay ? 0 : 1650 } })
  const more: [string, string, Group, string][] = [['Emeka Obi', 'Store assistant', 'ok', 'MCG-0266'], ['Bisi Alade', 'Sales supervisor', 'sl', 'MCG-0092'], ['Yusuf Garba', 'Sales officer', 'sk', 'MCG-0131'], ['Peter Okon', 'Sales officer', 'sl', 'MCG-0172'], ['Grace Adamu', 'Supervisor', 'ok', 'MCG-0140'], ['Aminat Yusuf', 'Customer service officer', 'ok', 'MCG-0178'], ['Musa Lawal', 'Operations officer', 'ok', 'MCG-0126'], ['Joy Eke', 'Customer service officer', 'ok', 'MCG-0219'], ['Sani Abdullahi', 'Driver', 'ok', 'MCG-0009'], ['Kemi Ojo', 'Accountant', 'ot', 'MCG-0101'], ['Kemi Adebayo', 'Customer service supervisor', 'ot', 'MCG-0088'], ['Tayo Ogunleye', 'Operations supervisor', 'ot', 'MCG-0077']]
  const used = new Set(out.map((x) => x.staffId))
  for (const [name, title, group, staffId] of more) if (!out.some((x) => x.name === name)) { used.add(staffId); out.push({ id: staffId, name, title, group, dept: group === 'ot' ? (title === 'Accountant' ? 'Finance · Lagos' : 'Operations · Lagos') : GROUP_NAME[group], staffId, w: 300 + rnd() * 120 }) }
  const names = new Set(out.map((x) => x.name))
  let id = 1
  const nextId = () => { do id++; while (used.has(`MCG-${String(id).padStart(4, '0')}`)); return `MCG-${String(id).padStart(4, '0')}` }
  for (const g of ['sl', 'sk', 'ok', 'ot'] as Group[]) {
    let made = out.filter((x) => x.group === g).length, i = 0
    while (made < RUN.dec.n[g]) {
      const name = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`
      if (names.has(name)) continue
      names.add(name)
      const title = TITLE[g][i++ % TITLE[g].length]
      const dept = g !== 'ot' ? GROUP_NAME[g] : title === 'Accountant' ? 'Finance · Lagos' : title === 'Administrative officer' ? 'Administration · Lagos' : 'Operations · Lagos'
      out.push({ id: `g${out.length}`, name, title, group: g, dept, staffId: nextId(), w: (/supervisor/i.test(title) ? 420 : /Driver|assistant|Merch/.test(title) ? 200 : 290) + rnd() * 90 })
      made++
    }
  }
  return (cache = out)
}

/** Shares a total by weight, in whole kobo (or whole naira thousands), with the rounding on the last one. */
function share(total: number, w: number[], unit = 1): number[] {
  const all = w.reduce((a, b) => a + b, 0)
  const out = w.map((x) => Math.floor((total * x) / all / unit) * unit)
  let rest = total - out.reduce((a, b) => a + b, 0)
  for (let i = w.length - 1; i >= 0 && rest > 0; i--) if (w[i] > 0) { const add = unit === 1 ? rest : Math.min(rest, Math.max(unit, rest % unit || unit)); out[i] += add; rest -= add }
  return out
}
const k = (n: number) => Math.round(n * 100)
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

const lines: Partial<Record<RunMonth, Line[]>> = {}
/** One line for each person paid that month, in naira. */
export function roster(m: RunMonth): Line[] {
  if (lines[m]) return lines[m]!
  const T = RUN[m]
  let ps = people()
  if (m === 'nov') {
    // Two people joined in December. One driver moved from Kano operations to Lagos that month.
    ps = ps.filter((x) => x.id !== 'hauwa' && x.id !== 'bello')
    const mover = ps.filter((x) => x.group === 'ot' && x.title === 'Driver')[0]
    ps = ps.map((x) => (x === mover ? { ...x, group: 'ok' as Group, dept: GROUP_NAME.ok } : x))
    const short = T.n.ot - ps.filter((x) => x.group === 'ot').length
    if (short > 0) ps = [...ps, ...Array.from({ length: short }, (_, i) => ({ id: `t${i}`, name: 'Sunday Okon', staffId: 'MCG-0118', title: 'Driver', group: 'ot' as Group, dept: 'Operations · Lagos', w: 190 }))]
  }
  seed = 77
  const gen = (p: Person) => !p.c?.pay
  // Regular pay
  const pick = (n: number, first: string[]) => { const s = new Set(first); const pool = ps.filter(gen).filter((x) => x.w < 1000); let i = 3; while (s.size < n) { s.add(pool[i % pool.length].id); i += 5; if (i > 5000) break } return s }
  const onLeave = pick(T.leaveStaff, T.leaveStaff ? ['halima'] : []), onOt = pick(T.overtimeStaff, T.overtimeStaff ? ['halima'] : [])
  const leave = new Map<string, number>(), ot = new Map<string, number>()
  if (T.leaveStaff) {
    leave.set('halima', 18600000); ot.set('halima', 572443)
    const L = ps.filter((x) => onLeave.has(x.id) && x.id !== 'halima'), O = ps.filter((x) => onOt.has(x.id) && x.id !== 'halima')
    share(T.leave - 18600000, L.map((x) => x.w)).forEach((v, i) => leave.set(L[i].id, v))
    share(T.overtime - 572443, O.map((x) => x.w)).forEach((v, i) => ot.set(O[i].id, v))
  }
  const unpaid = new Map<string, number>(m === 'dec' ? [['kunle', 6363636]] : [])
  const extra = (x: Person) => (leave.get(x.id) ?? 0) + (ot.get(x.id) ?? 0) - (unpaid.get(x.id) ?? 0)
  const regular = new Map<string, number>()
  for (const g of ['sl', 'sk', 'ok', 'ot'] as Group[]) {
    const G = ps.filter((x) => x.group === g)
    G.filter((x) => !gen(x)).forEach((x) => regular.set(x.id, k(grossOf(x.c!.pay!))))
    const rest = G.filter((x) => gen(x) && !KNOWN_PAY[x.id])
    G.filter((x) => KNOWN_PAY[x.id]).forEach((x) => regular.set(x.id, KNOWN_PAY[x.id]))
    const left = T.gross[g] - sum(G.map(extra)) - sum(G.map((x) => regular.get(x.id) ?? 0))
    share(left, rest.map((x) => x.w)).forEach((v, i) => regular.set(rest[i].id, v))
  }
  // What comes off. People in the story first, from the pay rules and the register; everyone else shares what is left.
  const nets = new Map(REGISTER.map((r) => [r.name, num(r[m])]))
  const own = new Map<string, { paye: number; pension: number; nhf: number; coop: number; loan: number }>()
  const loanOf: Record<string, number> = { musa: 5000000, fatima: 2500000, ibrahim: 3750000, tunde: m === 'nov' ? 2000000 : 0 }
  for (const x of ps.filter((y) => !gen(y))) {
    const c = x.c!, w = workOut({}, { contract: c, month: m === 'dec' ? '2026-12' : '2026-11', rules: [], essentials: false })
    const nhf = c.nhf || !NO_NHF.has(x.id) ? k(c.pay!.basic * 0.025) : 0, coop2 = k(c.coop ?? 0), loan = loanOf[x.id] ?? 0
    const pension = Math.round((k(c.pay!.basic + c.pay!.housing + c.pay!.transport) - Math.round((unpaid.get(x.id) ?? 0) * 0.75)) * 0.08)
    const net = nets.get(x.name)
    const paye = net ? regular.get(x.id)! + extra(x) - pension - nhf - coop2 - loan - k(net) : k(w.paye)
    own.set(x.id, { paye: Math.max(0, paye), pension, nhf, coop: coop2, loan })
  }
  const O = [...own.values()]
  const rest = ps.filter(gen)
  const g0 = (x: Person) => regular.get(x.id)! + extra(x)
  const taxW = (x: Person) => Math.max(0, regular.get(x.id)! * 0.94 - 6600000) + extra(x) * 0.5
  const put = (list: Person[], v: number[]) => new Map(list.map((x, i) => [x.id, v[i]]))
  const inKano = (x: Person) => x.group === 'ok'
  const ownPaye = (kano: boolean) => sum(ps.filter((x) => own.has(x.id) && inKano(x) === kano).map((x) => own.get(x.id)!.paye))
  const RK = rest.filter(inKano), RL = rest.filter((x) => !inKano(x))
  const paye = new Map([...put(RK, share(T.payeKano - ownPaye(true), RK.map(taxW))), ...put(RL, share(T.payeLagos - ownPaye(false), RL.map(taxW)))])
  const pens = put(rest, share(T.pension - sum(O.map((x) => x.pension)), rest.map((x) => regular.get(x.id)!)))
  const nhfN = T.nhfStaff - O.filter((x) => x.nhf).length
  const nhfers = rest.slice(0, nhfN)
  const nhf = put(nhfers, share(T.nhf - sum(O.map((x) => x.nhf)), nhfers.map((x) => regular.get(x.id)!)))
  const coopers = rest.filter((_, i) => i % 2 === 0).slice(0, 101 - O.filter((x) => x.coop).length), borrowers = rest.filter((_, i) => i % 4 === 1).slice(0, 44)
  const coop = put(coopers, share(T.coop - sum(O.map((x) => x.coop)), coopers.map((x) => x.w ** 0.6), 50000))
  const loan = put(borrowers, share(T.loans - sum(O.map((x) => x.loan)), borrowers.map((x) => x.w ** 0.8), 50000))
  const empl = put(ps, share(T.employer, ps.map((x) => (own.get(x.id)?.pension ?? pens.get(x.id) ?? 0))))
  const pfas = PFAS.flatMap(([n, c]) => Array<string>(c).fill(n))
  seed = 4242
  const all = ps.map((x, i): Line => {
    const o = own.get(x.id), reg = regular.get(x.id)!, s = x.c?.pay ?? splitPay(reg / 100)
    const part = [k(s.basic), k(s.housing), k(s.transport)]
    const l = { paye: o?.paye ?? paye.get(x.id) ?? 0, pension: o?.pension ?? pens.get(x.id) ?? 0, nhf: o?.nhf ?? nhf.get(x.id) ?? 0, coop: o?.coop ?? coop.get(x.id) ?? 0, loan: o?.loan ?? loan.get(x.id) ?? 0 }
    const gross = g0(x), [bank, last4] = KNOWN_BANK[x.id] ?? [BANKS[Math.floor(rnd() * 6)], dig(4)]
    const t = dig(4), h = dig(4)
    return {
      name: x.name, staffId: x.staffId, dept: x.dept, group: x.group, title: x.title, bank: x.id === 'halima' && m === 'nov' ? 'GTBank' : bank, last4: x.id === 'halima' && m === 'nov' ? '4412' : last4, pfa: KNOWN_PFA[x.id] ?? pfas[(i * 37) % pfas.length], taxId: `••••${KNOWN_TAX[x.id] ?? t}`, nhfNo: l.nhf ? `••••${KNOWN_NHF[x.id] ?? h}` : '',
      basic: part[0] / 100, housing: part[1] / 100, transport: part[2] / 100, other: (reg - sum(part)) / 100, leaveAllowance: (leave.get(x.id) ?? 0) / 100, overtime: (ot.get(x.id) ?? 0) / 100, unpaid: -(unpaid.get(x.id) ?? 0) / 100,
      gross: gross / 100, paye: l.paye / 100, pension: l.pension / 100, employer: empl.get(x.id)! / 100, nhf: l.nhf / 100, loan: l.loan / 100, coop: l.coop / 100, net: (gross - l.paye - l.pension - l.nhf - l.loan - l.coop) / 100,
    }
  })
  return (lines[m] = all.sort((a, b) => a.name.localeCompare(b.name)))
}
export const total = (ls: Line[], key: 'gross' | 'paye' | 'pension' | 'employer' | 'nhf' | 'loan' | 'coop' | 'net' | 'basic' | 'housing' | 'transport' | 'other' | 'leaveAllowance' | 'overtime' | 'unpaid') => Math.round(ls.reduce((a, l) => a + l[key] * 100, 0)) / 100
