// Letters HR issues without a request (Letters › Issue a letter). They live in the shared flag `hr:letters`,
// so the staff member sees theirs under My letters.
import type { AppState } from '../store/app'
import { naira } from './dates'

export type LetterKind = 'salary' | 'plain' | 'reference'
export const LETTER_KINDS: { value: LetterKind; label: string; sub: string; name: string }[] = [
  { value: 'salary', label: 'Employment letter with salary', sub: 'Confirms the job, start date and gross pay', name: 'Employment letter' },
  { value: 'plain', label: 'Employment letter without salary', sub: 'Confirms the job and start date only', name: 'Employment letter (no salary)' },
  { value: 'reference', label: 'Reference letter', sub: 'For a new employer or a school', name: 'Reference letter' },
]
export interface NewLetter {
  id: string; staffId: string; initials: string; who: string; role: string; letter: string
  to: [string, string]; subject: string; body: string; ref: string; date: string; at: string
  withdrawn?: { why: string; on: string }
}
export const newLetters = (f: AppState['flags']) => (f['hr:letters'] as NewLetter[] | undefined) ?? []
/** The day in HR's story. */
export const LETTER_DAY = '03/12/2026'

export interface LetterPerson { name: string; title: string; branch: string; joined: string; gross?: number }
export const letterSubject = (k: LetterKind, name: string) => (k === 'reference' ? `Reference: ${name}` : `Employment confirmation: ${name}`)
export function letterText(k: LetterKind, p: LetterPerson, purpose: string): string {
  const where = p.branch === 'Kano' ? 'Kano branch' : 'Lagos head office', why = purpose.trim() ? ` This letter is issued for the following purpose: ${purpose.trim().replace(/\.$/, '')}.` : ''
  const ask = ' Please contact us if you need anything else.'
  if (k === 'reference') return `${p.name} has worked for McGeorge Consulting Ltd since ${p.joined}, as ${p.title} in our ${where}. We are pleased to recommend ${p.name.split(' ')[0]}.${why}${ask}`
  return `This is to confirm that ${p.name} has worked for McGeorge Consulting Ltd since ${p.joined}, as ${p.title} in our ${where}.${k === 'salary' && p.gross ? ` The gross pay is ${naira(p.gross)} a month.` : ''}${why}${ask}`
}
