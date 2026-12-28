// Every file the app can make, by name. Add one here (in the module it belongs to) and call download('its-name') or
// review('its-name') from the button.
import type { Doc } from '../types'
import type { DocCtx, Make } from './base'
import { EMPLOYEE } from './employee'
import { HR } from './hr'
import { PAY } from './pay'
import { COMPANY_DOCS } from './company'
import { GROUP_DOCS } from './group'

export const DOCS = { ...EMPLOYEE, ...HR, ...PAY, ...COMPANY_DOCS, ...GROUP_DOCS }
export type DocKey = keyof typeof DOCS
export const buildDoc = (key: DocKey, app: DocCtx, arg = ''): Doc => (DOCS[key] as Make)(app, arg)
