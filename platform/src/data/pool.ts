// Talent pool recommendations (no Figma frame: RESERVATIONS #440). What the pool holds about each person, and what each open
// job asks for. The comparison itself is in src/screens/rec/pool.ts. All of this is sample data.

export type PoolJob = '029' | '093'
export type Fit = 'met' | 'check' | 'no'

/** What a person in the pool told us when they applied before. Only job facts: never age, gender, state of origin, religion or photo. */
export interface PoolFacts {
  first: string
  /** where they work now, as "job, employer" */
  now: string
  sales?: { years: number; at: string }
  stores?: { years: number; at: string }
  /** goods that sell fast: food, drinks, household items */
  fmcg?: string
  markets?: string
  stock?: string
  hausa: 'yes' | 'check'
  lives: string
  outside?: boolean
  /** "Interviewed for Sales officer · Kano, 12/08/2026 · panel score 3.8 of 5" */
  last: string
  /** orders people whose requirements match equally: a panel score, or how far they reached */
  reached: number
  email: string
  /** ten digits after +234 */
  phone: string
  lga: string
}

export const POOL_FACTS: Record<string, PoolFacts> = {
  'zainab-y': {
    first: 'Zainab', now: 'Sales representative, Promasidor', sales: { years: 3, at: 'Promasidor, Kano' }, fmcg: 'Promasidor sells milk and seasoning to shops', markets: 'Covers Sabon Gari and Kantin Kwari',
    hausa: 'yes', lives: 'Kano · Nassarawa', last: 'Interviewed for Sales officer · Kano, 12/08/2026', reached: 3.8, email: 'zainab.yusuf@gmail.com', phone: '806 214 2241', lga: 'Nassarawa',
  },
  femi: {
    first: 'Femi', now: 'Field sales, Airtel dealer', sales: { years: 2, at: 'Airtel dealer, Kano' }, markets: 'Covers Sabon Gari',
    hausa: 'check', lives: 'Kano · Fagge', last: 'Screened for Sales officer · Kano, 12/08/2026', reached: 2, email: 'femi.lawal@gmail.com', phone: '803 662 7710', lga: 'Fagge',
  },
  ibrahim: {
    first: 'Ibrahim', now: 'Field sales, Dangote', sales: { years: 2, at: 'Dangote, Kano' }, fmcg: 'Sells sugar and flour to distributors', markets: 'Knows the Dangote distributors in Kano',
    hausa: 'yes', lives: 'Kano · Gwale', last: 'Interviewed for Sales officer · Kano, 09/12/2026', reached: 3.7, email: 'ibrahim.yakubu@gmail.com', phone: '805 330 9126', lga: 'Gwale',
  },
  hafsat: {
    first: 'Hafsat', now: 'Merchandiser, Unilever', sales: { years: 1, at: 'Unilever, Kano' }, fmcg: 'Unilever sells household goods to shops', markets: 'Visits supermarkets in Kano',
    hausa: 'yes', lives: 'Kano · Tarauni', last: 'Screened for Merchandiser · Kano, 22/09/2026', reached: 2, email: 'hafsat.idris@gmail.com', phone: '809 441 3057', lga: 'Tarauni',
  },
  rakiya: {
    first: 'Rakiya', now: 'Store keeper, Sahad Stores', stores: { years: 3, at: 'Sahad Stores, Kano' }, stock: 'Uses a barcode stock system every day',
    hausa: 'yes', lives: 'Kano · Fagge', last: 'Interviewed for Store assistant · Kano, 14/07/2026', reached: 3.9, email: 'rakiya.usman@gmail.com', phone: '807 518 6640', lga: 'Fagge',
  },
  suleiman: {
    first: 'Suleiman', now: 'Stock clerk, Spar', stores: { years: 1, at: 'Spar, Kano' },
    hausa: 'yes', lives: 'Kano · Gwale', last: 'Screened for Store assistant · Kano, 14/07/2026', reached: 2, email: 'suleiman.audu@gmail.com', phone: '802 907 1183', lga: 'Gwale',
  },
  obinna: { first: 'Obinna', now: 'Accountant, Lagos', hausa: 'check', lives: 'Lagos · Ikeja', outside: true, last: 'Declined our offer for Accountant · Lagos HQ, 20/10/2026', reached: 5, email: 'obinna.eke@gmail.com', phone: '802 774 5531', lga: 'Ikeja' },
  amina: { first: 'Amina', now: 'HR assistant, Kano', hausa: 'yes', lives: 'Kano · Ungogo', last: 'Interviewed for HR officer · Kano, 01/12/2026', reached: 3, email: 'amina.garba@gmail.com', phone: '807 260 9012', lga: 'Ungogo' },
  // From Sales officer · Kano (MCG/SAL/2026/021), once they are out of it and agreed to be kept.
  aminu: {
    first: 'Aminu', now: 'Sales representative, Nestlé', sales: { years: 3, at: 'Nestlé, Kano' }, fmcg: 'Nestlé sells food and drinks to shops', markets: 'Sells to shops in Kano',
    hausa: 'yes', lives: 'Kano · Fagge', last: 'Interviewed for Sales officer · Kano, 09/12/2026', reached: 4.2, email: 'aminu.bello@gmail.com', phone: '803 518 7741', lga: 'Fagge',
  },
  khadija: {
    first: 'Khadija', now: 'Van sales representative, Coca-Cola', sales: { years: 4, at: 'Nigerian Bottling Company, Kano' }, fmcg: 'Sells soft drinks to shops', markets: 'Knows the Sabon Gari and Kantin Kwari traders',
    hausa: 'yes', lives: 'Kano · Tarauni', last: 'Interviewed for Sales officer · Kano, 09/12/2026', reached: 4.6, email: 'khadija.umar@gmail.com', phone: '806 412 3318', lga: 'Tarauni',
  },
  grace: {
    first: 'Grace', now: 'Shop manager, Shoprite', stores: { years: 5, at: 'Shoprite, Kano' }, stock: 'Runs the shop’s stock counts', fmcg: 'Shoprite sells food and household goods',
    hausa: 'check', lives: 'Kano · Nassarawa', last: 'Applied for Sales officer · Kano, 19/11/2026', reached: 3.4, email: 'grace.okon@gmail.com', phone: '806 903 4472', lga: 'Nassarawa',
  },
  joy: {
    first: 'Joy', now: 'Sales representative, PZ Cussons', sales: { years: 2, at: 'PZ Cussons, Kano' }, fmcg: 'PZ Cussons sells soap and household goods',
    hausa: 'check', lives: 'Kano · Nassarawa', last: 'Applied for Sales officer · Kano, 20/11/2026', reached: 2.8, email: 'joy.eke@gmail.com', phone: '805 118 2093', lga: 'Nassarawa',
  },
  'musa-lawan': {
    first: 'Musa', now: 'Van sales, Pepsi', sales: { years: 2, at: 'Pepsi, Kano' }, fmcg: 'Sells soft drinks to shops',
    hausa: 'check', lives: 'Kano · Dala', last: 'Screened for Sales officer · Kano, 01/12/2026', reached: 2, email: 'musa.lawan@gmail.com', phone: '803 447 1068', lga: 'Dala',
  },
}

/** What each open job asks for, in order. A must-have the person clearly lacks lowers the match; one we cannot see is "To confirm". */
export interface Need { key: string; label: string; must: boolean; test: (p: PoolFacts) => [Fit, string] }
const years = (n: number) => `${n} ${n === 1 ? 'year' : 'years'}`
const LIVES: Need = { key: 'lives', label: 'Lives in or near Kano', must: true, test: (p) => [p.outside ? 'no' : 'met', p.lives] }
const HAUSA = (must: boolean): Need => ({ key: 'hausa', label: 'Speaks Hausa and English', must, test: (p) => (p.hausa === 'yes' ? ['met', 'Listed on the CV'] : ['check', 'Hausa is not listed on the CV']) })
export const NEEDS: Record<PoolJob, Need[]> = {
  '029': [
    { key: 'exp', label: '2 years in field sales', must: true, test: (p) => (!p.sales ? ['no', 'No field sales experience listed'] : [p.sales.years >= 2 ? 'met' : 'no', `${years(p.sales.years)} at ${p.sales.at}`]) },
    HAUSA(true), LIVES,
    { key: 'fmcg', label: 'Fast-moving consumer goods (FMCG) experience', must: false, test: (p) => (p.fmcg ? ['met', p.fmcg] : ['no', 'None listed']) },
    { key: 'markets', label: 'Knows Kano markets', must: false, test: (p) => (p.markets ? ['met', p.markets] : ['check', 'Not stated on the CV']) },
  ],
  '093': [
    { key: 'exp', label: '1 year in stores or stock control', must: true, test: (p) => (!p.stores ? ['no', 'No stores experience listed'] : [p.stores.years >= 1 ? 'met' : 'no', `${years(p.stores.years)} at ${p.stores.at}`]) },
    LIVES,
    { key: 'stock', label: 'Has used a stock system', must: false, test: (p) => (p.stock ? ['met', p.stock] : ['check', 'Not stated on the CV']) },
    HAUSA(false),
  ],
}

export const POOL_JOBS: Record<PoolJob, { title: string; ref: string; pay: string; closes: string; about: string; need: string[] }> = {
  '029': { title: 'Sales officer', ref: 'MCG/SAL/2026/029', pay: '₦200,000 – ₦280,000 a month', closes: '23/12/2026', about: 'Sell to shops and distributors across Kano, working with a team of 12.',
    need: ['OND or degree in any field', '2 years in field sales, ideally fast-moving consumer goods (FMCG)', 'Speak Hausa and English', 'Live in or near Kano'] },
  '093': { title: 'Store keeper', ref: 'MCG/OPS/2026/093', pay: '₦120,000 – ₦150,000 a month', closes: '31/12/2026', about: 'Receive, count and issue stock at the Kano store on Bompai Road.',
    need: ['1 year in stores or stock control', 'Live in or near Kano', 'Experience with a stock system is an advantage'] },
}
export const inviteText = (job: PoolJob) => `McGeorge Consulting has an open position that matches your experience: ${POOL_JOBS[job].title}, Kano. We would be pleased to receive your application.`
