// WorkMerate's 2026 invoices to McGeorge: ₦4,500 per active employee a month (sample headcounts; 205 in November and 207 in December, as payroll has it).
export interface Invoice { no: string; month: string; staff: number; amount: number; issued: string; paid: string }
export const PRICE = 4500
const STAFF = [198, 197, 199, 197, 199, 198, 201, 200, 202, 203, 205, 207]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** Newest first. */
export const invoices = (): Invoice[] => STAFF.map((staff, i) => {
  const mm = String(i + 1).padStart(2, '0'), day = new Date(2026, i, 4).getDay()
  return { no: `WM/INV/2026/${mm}`, month: `${MONTHS[i]} 2026`, staff, amount: staff * PRICE, issued: `01/${mm}/2026`, paid: `0${day === 6 ? 6 : day === 0 ? 5 : 4}/${mm}/2026` }
}).reverse()
