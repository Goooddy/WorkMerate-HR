/** Every address and switch that may change before launch, in one place. */

/** The parent WorkMerate site. Links to it open in the same tab, so moving between the two feels like one site. */
export const PARENT_SITE = 'https://workmeraterp.com.ng'
export const parent = (path = '/') => PARENT_SITE + path

/** Where the product pages live. Keep this path when the pages move onto the parent site. */
export const HR = '/products/hr'

/** TODO: the real app sign-in address (assumed: https://app.workmeraterp.com.ng/hr/sign-in). Until it exists, Sign in opens the clickable platform. */
export const SIGN_IN_URL = 'https://workmerate-hr.vercel.app'

/** TODO: the real verification address (assumed: https://verify.workmerate.com). Until it exists, the QR code opens the platform's own check page. */
export const VERIFY_URL = 'https://workmerate-hr.vercel.app/verify/K7Q4PX'

/** Search engines stay out until the pages go live on the parent site. */
export const INDEXABLE = false

/** TODO: exact article addresses for the three sources. They show as plain text until then. */
export const STAT_SOURCES: { name: string; url?: string }[] = [
  { name: 'BusinessDay' },
  { name: 'AllAfrica' },
  { name: 'Nairametrics' },
]

export const PRODUCT = 'WorkMerate HR'
