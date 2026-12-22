import { MIN_STAFF } from '@/content/pricing'

/** Whole naira below a million, then "₦10.8 million" with at most two decimals. */
export function naira(n: number) {
  if (n < 1_000_000) return `₦${n.toLocaleString('en-NG')}`
  return `₦${(n / 1_000_000).toLocaleString('en-NG', { maximumFractionDigits: 2 })} million`
}
export function cost(staff: string, price: number) {
  const clean = staff.trim().replace(/,/g, '')
  const n = /^\d+$/.test(clean) ? Number(clean) : 0
  if (!Number.isSafeInteger(n) || n < 1) return null
  const monthly = price * Math.max(n, MIN_STAFF)
  return { monthly: naira(monthly), yearly: naira(monthly * 12), below: n < MIN_STAFF }
}
