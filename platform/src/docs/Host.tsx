// Listens for download and review buttons anywhere in the app: makes the file, saves it, and shows the review window.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../store/app'
import { onDoc, plain, type DocRequest } from './index'
import type { Doc } from './types'

const Viewer = lazy(() => import('./Viewer'))

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = plain(name)
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function DocHost() {
  const app = useApp()
  const latest = useRef(app); latest.current = app
  const [open, setOpen] = useState<{ doc: Doc; note?: string; viewOnly?: boolean } | null>(null)
  const saveDoc = useCallback(async (doc: Doc, note?: string, view = true) => {
    const { makeFile } = await import('./make')
    save(await makeFile(doc), doc.file)
    latest.current.toast({ text: `${plain(doc.file)} downloaded.${note ? ` ${note}` : ''}`, tone: 'success', action: view ? { label: 'View', onClick: () => setOpen({ doc, note }) } : undefined })
  }, [])
  useEffect(() => onDoc(async (r: DocRequest) => {
    const { toast, s } = latest.current
    if (!s.online) { toast('Downloads work when you are back online.'); return }
    try {
      const { buildDoc } = await import('./catalog')
      const doc = buildDoc(r.key, latest.current, r.arg)
      if (r.review) setOpen({ doc, note: r.note, viewOnly: r.viewOnly })
      else await saveDoc(doc, r.note)
    } catch (e) {
      console.error(e)
      toast({ text: 'The file could not be made. Check your connection and try again.', tone: 'error' })
    }
  }), [saveDoc])
  const close = useCallback(() => setOpen(null), [])
  if (!open) return null
  return <Suspense fallback={null}><Viewer doc={open.doc} viewOnly={open.viewOnly} onClose={close} onSave={(d) => saveDoc(d, open.note, false)} /></Suspense>
}
