// Who pays into the National Housing Fund (NHF). It is each person's own choice.

/** Seven people chose not to pay into the National Housing Fund, and Bello Sule hasn't joined it yet. */
export const NO_NHF = new Set(['kunle', 'tunde', 'aisha', 'peace', 'ibrahim', 'tolulope', 'amaka', 'bello'])
/** The last month paid by someone who has stopped. Tunde stopped in September 2026. */
export const NHF_LAST: Record<string, string> = { tunde: '2026-08' }
export const NHF_NUMBER: Record<string, string> = { halima: '2207', zainab: '3916', fatima: '6130', ngozi: '0841', bala: '5512' }

/** Whether NHF came off someone's pay in a month ("2026-08"), up to December 2026. */
export const paidNhf = (id: string, month: string) => !NO_NHF.has(id) || month <= (NHF_LAST[id] ?? '')
