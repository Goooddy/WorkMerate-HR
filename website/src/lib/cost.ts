import { ANNUAL_DISCOUNT, MIN_STAFF } from '@/content/pricing'

/** Whole naira below a million, then "₦10.8 million" with at most two decimals. */
export function naira(n: number) {
  if (n < 1_000_000) return `₦${n.toLocaleString('en-NG')}`
  return `₦${(n / 1_000_000).toLocaleString('en-NG', { maximumFractionDigits: 2 })} million`
}
/** Twelve months of a monthly price: the full amount, and what is due when it is paid once a year. */
export function yearOf(monthly: number) {
  const full = monthly * 12
  return { full, due: Math.round((full * (100 - ANNUAL_DISCOUNT)) / 100) }
}
export function cost(staff: string, price: number) {
  const clean = staff.trim().replace(/,/g, '')
  const n = /^\d+$/.test(clean) ? Number(clean) : 0
  if (!Number.isSafeInteger(n) || n < 1) return null
  const monthly = price * Math.max(n, MIN_STAFF)
  const year = yearOf(monthly)
  // The annual price is what gets paid, so it stays exact until it's too long to fit.
  const annual = year.due < 1_000_000_000 ? `₦${year.due.toLocaleString('en-NG')}` : naira(year.due)
  return { monthly: naira(monthly), yearly: naira(year.full), annual, below: n < MIN_STAFF }
}
