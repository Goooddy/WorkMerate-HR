/** Every address and switch that may change before launch, in one place. */

/**
 * Demo mode. While true, "/" is a demo copy of the WorkMerate homepage, the WorkMerate logo returns to it, and the only route that opens is
 * homepage, WorkMerate HR, platform. Every other link shows but opens nothing. Set to false for launch: all links get their real addresses back.
 */
export const DEMO: boolean = true

/** The parent WorkMerate site. Links to it open in the same tab, so moving between the two feels like one site. */
export const PARENT_SITE = 'https://workmeraterp.com.ng'
export const parent = (path = '/') => (DEMO && path === '/' ? '/' : PARENT_SITE + path)

/** Where the product pages live. Keep this path when the pages move onto the parent site. */
export const HR = '/products/hr'

/** Sign in opens the platform's own sign-in page. */
export const SIGN_IN_URL = 'https://workmerate-hr.vercel.app/sign-in'

/** Links that show but open nothing in the demo: everything outside these pages and the platform. */
export const isClosed = (href: string) => DEMO && !/^[/#]/.test(href) && !href.startsWith(new URL(SIGN_IN_URL).origin)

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
