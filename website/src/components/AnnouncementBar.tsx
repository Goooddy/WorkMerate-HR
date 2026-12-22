'use client'
import { useState } from 'react'
import { X } from 'lucide-react'
import { HR } from '@/config'
import { A } from './ui'

export function AnnouncementBar() {
  const [shown, setShown] = useState(true)
  if (!shown) return null
  return (
    <div className="flex items-center gap-3 bg-lime px-4 py-2.5 sm:px-6">
      <p className="t-m flex-1 text-center font-medium"><strong className="font-semibold">New:</strong> WorkMerate HR, HR and payroll with compliance proof built in. <A href={HR} className="rounded-sm whitespace-nowrap underline underline-offset-4">Learn more →</A></p>
      <button type="button" aria-label="Dismiss" onClick={() => setShown(false)} className="flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-black/5"><X aria-hidden size={18} /></button>
    </div>
  )
}
