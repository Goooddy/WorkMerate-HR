// Download and review buttons call these. The files themselves, and the libraries that make them, load only when first needed.
import type { DocKey } from './catalog'

export interface DocRequest { key: DocKey; arg?: string; review: boolean; note?: string; /** read on screen only: no Download or Print */ viewOnly?: boolean }
type Listener = (r: DocRequest) => void
let listener: Listener | undefined
export const onDoc = (l: Listener) => { listener = l; return () => { if (listener === l) listener = undefined } }

/** Makes the file and saves it straight away. The message that follows has a View button. */
export const download = (key: DocKey, arg?: string, note?: string) => listener?.({ key, arg, note, review: false })
/** Opens the review window first. The file is saved from there. For anything that is signed, sent out, filed or paid on. */
export const review = (key: DocKey, arg?: string, note?: string, viewOnly?: boolean) => listener?.({ key, arg, note, review: true, viewOnly })

/** Long dashes and curly quotes in a file name trip some phones and older Windows programs, so the saved name uses plain ones. */
export const plain = (name: string) => name.replace(/[–—·]/g, '-').replace(/[‘’]/g, "'")
