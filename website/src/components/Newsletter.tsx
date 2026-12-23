'use client'
import { useState } from 'react'
import { Mail } from 'lucide-react'
import { isEmail } from '@/lib/form-rules'
import { buttonClass } from './ui'

/** TODO: connect to the parent site's newsletter list. Until then it says plainly that nothing was sent. */
export function Newsletter() {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState<{ bad: boolean; text: string }>()
  return (
    <div className="grid items-center gap-x-6 gap-y-4 lg:grid-cols-[212px_minmax(0,506px)_minmax(0,458px)] lg:justify-between">
      <h2 className="t-h2">Subscribe to our newsletter</h2>
      <p className="t-l">Stay informed with the latest news, updates, and resources from WorkMerate, sent directly to your inbox.</p>
      <form noValidate className="max-lg:mt-4" onSubmit={e => {
        e.preventDefault()
        setNote(isEmail(email) ? { bad: false, text: 'Sign-up isn’t connected on this preview yet, so nothing was sent.' } : { bad: true, text: 'Enter an email, like name@company.com' })
      }}>
        <div className="flex gap-4 lg:gap-6">
          <label className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-[#77747c] px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-green lg:px-4">
            <Mail aria-hidden size={16} className="shrink-0 text-muted" />
            <span className="sr-only">Email address</span>
            <input type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={note?.bad || undefined} aria-describedby={note ? 'newsletter-note' : undefined} className="h-8 w-full lg:h-10 min-w-0 bg-transparent text-base outline-none placeholder:text-xs placeholder:text-muted lg:text-sm" />
          </label>
          <button type="submit" className={buttonClass('primary', 'header', 'px-6! py-[7px]! text-[13px]! lg:px-8! lg:py-3!')}>Subscribe</button>
        </div>
        <p id="newsletter-note" role="status" className={`t-small ${note?.bad ? 'text-bad' : 'text-ink'} ${note ? 'mt-2' : ''}`}>{note?.text}</p>
      </form>
    </div>
  )
}
