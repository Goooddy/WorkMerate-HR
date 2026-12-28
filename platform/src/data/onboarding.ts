// The new starter's form (Aisha) and Funke's check of it share these, so both sides always agree.
import { ACCOUNTS } from './people'

export const PHOTO_NOTE = 'Your face is not clear in this photo. Please upload a new one with a plain background.'

/** Funke's answer on the details Aisha sent. `resent`: Aisha has uploaded the new photo. Stored under HR_DETAILS. */
export interface DetailsBack { status: 'returned' | 'resent' | 'accepted'; note?: string }
export const HR_DETAILS = 'hr:onb:aishaDetails'
/** Funke's payroll checks for Aisha: tax ID exception, payroll, assets. */
export const HR_CHECKS = 'hr:onb:aisha'

/** Which copy of the form a login uses. Only 'onb' is linked to Funke's side. */
export const onbKeyOf = (email: string | null) => ACCOUNTS.find((a) => a.email === email)?.onbKey ?? 'onb'
