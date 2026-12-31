// The review window: the real pages of a PDF, the rows of a spreadsheet, or the files in a ZIP pack, with Download in view.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeftIcon, CaretRightIcon, DownloadSimpleIcon, FileTextIcon, PrinterIcon, XIcon } from '@phosphor-icons/react'
import { Alert, Btn, Tabs } from '../components/ui'
import { useIsMobile } from '../components/useIsMobile'
import { naira } from '../data/dates'
import { makeFile } from './make'
import type { Doc, ImageDoc, PdfDoc, SheetDoc, TextDoc, Val, ZipDoc } from './types'
import './docs.css'

const KIND = { pdf: 'PDF', sheet: 'Excel', text: 'Text file', zip: 'ZIP', image: 'Photo' }
const kindOf = (d: Doc) => (d.kind === 'text' && d.file.endsWith('.csv') ? 'CSV' : KIND[d.kind])

export default function Viewer({ doc, viewOnly, onClose, onSave }: { doc: Doc; viewOnly?: boolean; onClose: () => void; onSave: (d: Doc) => Promise<void> }) {
  const mobile = useIsMobile()
  const box = useRef<HTMLDivElement>(null)
  const [inner, setInner] = useState<Doc | null>(null)
  const [busy, setBusy] = useState(false)
  const [pages, setPages] = useState(0)
  const [pdf, setPdf] = useState<Blob | null>(null)
  const d = inner ?? doc
  const esc = useRef(() => {}); esc.current = () => (inner ? setInner(null) : onClose())
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); esc.current() }
      if (e.key !== 'Tab' || !box.current) return
      const f = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')]
      if (!f.length) return
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === box.current)) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    document.addEventListener('keydown', k, true)
    const scroll = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.focus()
    return () => { document.removeEventListener('keydown', k, true); document.body.style.overflow = scroll; prev?.focus?.() }
  }, [])
  const dl = async () => { setBusy(true); try { await onSave(d) } finally { setBusy(false) } }
  const print = () => {
    if (!pdf) return
    const url = URL.createObjectURL(pdf)
    const f = document.createElement('iframe')
    f.style.cssText = 'position:fixed;width:0;height:0;border:0'
    f.src = url
    f.onload = () => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => { f.remove(); URL.revokeObjectURL(url) }, 120_000) }
    document.body.appendChild(f)
  }
  const meta = [kindOf(d), d.kind === 'pdf' ? (pages ? `${pages} ${pages === 1 ? 'page' : 'pages'}` : '') : d.kind === 'zip' ? `${d.files.length} files` : d.kind === 'text' ? `${d.rows.length} rows`  : d.kind === 'image' ? '' : `${d.sheets.reduce((n, s) => n + s.rows.length, 0)} rows`].filter(Boolean).join(' · ')
  return createPortal(
    <div className="scrim docv-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="docv" role="dialog" aria-modal="true" aria-label={`Review ${d.title}`} tabIndex={-1} ref={box}>
        <header className="docv-head">
          {inner && <button type="button" className="icon-btn" aria-label={`Back to ${doc.title}`} onClick={() => setInner(null)}><ArrowLeftIcon /></button>}
          <div className="stack g2xs grow" style={{ minWidth: 0 }}><h2 className="h3 ellipsis">{d.title}</h2><span className="small c2 num ellipsis">{d.file} · {meta}</span></div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><XIcon /></button>
        </header>
        <div className="docv-body" tabIndex={0} aria-label="Document" key={d.file}>
          {d.kind === 'pdf' ? <PdfPages d={d} onPages={setPages} onFile={setPdf} /> : d.kind === 'zip' ? <Files d={d} open={setInner} /> : d.kind === 'image' ? <Photo d={d} /> : <Rows d={d} />}
        </div>
        {!viewOnly && <footer className="docv-foot">
          {!mobile && d.kind === 'pdf' && <Btn v="secondary" icon={<PrinterIcon />} disabled={!pdf} onClick={print}>Print</Btn>}
          <Btn block={mobile} icon={<DownloadSimpleIcon />} loading={busy} onClick={dl}>{d.kind === 'zip' ? 'Download all (ZIP)' : `Download ${d.kind === 'text' ? 'file' : d.kind === 'image' ? 'photo' : kindOf(d)}`}</Btn>
        </footer>}
      </div>
    </div>,
    document.body,
  )
}

/** The real pages of a PDF, one under the other. Also used by the MD's tender pack preview. */
export function PdfPages({ d, onPages, onFile }: { d: PdfDoc; onPages: (n: number) => void; onFile: (b: Blob | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'busy' | 'ready' | 'error'>('busy')
  useEffect(() => {
    let live = true
    onPages(0); onFile(null)
    const run = async () => {
      const [blob, js, worker] = await Promise.all([makeFile(d), import('pdfjs-dist/legacy/build/pdf.min.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')])
      js.GlobalWorkerOptions.workerSrc = worker.default
      const file = await js.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise
      if (!live) return
      onFile(blob); onPages(file.numPages)
      for (let n = 1; n <= file.numPages && live; n++) {
        const page = await file.getPage(n)
        const one = page.getViewport({ scale: 1 })
        const width = Math.min(ref.current?.clientWidth ?? 320, one.width > one.height ? 960 : 760)
        const view = page.getViewport({ scale: (width / one.width) * Math.min(2, Math.max(window.devicePixelRatio || 1, 1.5)) })
        const c = document.createElement('canvas')
        c.width = view.width; c.height = view.height
        c.className = 'docv-page'; c.style.width = `${width}px`
        c.setAttribute('role', 'img')
        const words = (await page.getTextContent()).items.map((x) => ('str' in x ? x.str : '')).join(' ')
        c.setAttribute('aria-label', `Page ${n} of ${file.numPages}. ${words}`)
        await page.render({ canvas: c, viewport: view }).promise
        if (!live) return
        ref.current?.appendChild(c)
        if (n === 1) setState('ready')
      }
    }
    run().catch((e) => { console.error(e); if (live) setState('error') })
    return () => { live = false; ref.current?.replaceChildren() }
  }, [d, onPages, onFile])
  return (
    <>
      {state === 'busy' && <div className="docv-blank" role="status"><span className="small c2">Opening the document…</span></div>}
      {state === 'error' && <Alert tone="error" title="This document could not be opened">Check your connection, close this window and try again.</Alert>}
      <div className="docv-pages" ref={ref} />
    </>
  )
}

function Photo({ d }: { d: ImageDoc }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let live = true, u = ''
    makeFile(d).then((b) => { if (live) setUrl(u = URL.createObjectURL(b)) })
    return () => { live = false; if (u) URL.revokeObjectURL(u) }
  }, [d])
  return url ? <img className="docv-page docv-photo" src={url} alt={d.title} /> : null
}

const SHOWN = 100
function Rows({ d }: { d: SheetDoc | TextDoc }) {
  const [tab, setTab] = useState('0')
  const s = d.kind === 'sheet' ? d.sheets[+tab] : undefined
  const cols = s ? s.cols : (d.kind === 'text' ? d.cols ?? d.rows[0]?.map(() => '') : [])!.map((t) => ({ t }))
  const rows = s ? s.rows : d.kind === 'text' ? d.rows : []
  const show = (v: Val, i: number): ReactNode => (typeof v !== 'number' ? v : s?.cols[i]?.f === 'money' ? naira(v) : s ? v.toLocaleString('en-NG') : String(v))
  const total = s?.total
  return (
    <div className="docv-sheet stack gmd">
      {d.kind === 'sheet' && d.sheets.length > 1 && <Tabs value={tab} onChange={setTab} tabs={d.sheets.map((x, i) => ({ value: String(i), label: x.name }))} />}
      {s?.heading && <div className="stack g2xs"><h3 className="h4">{s.heading}</h3>{s.lines?.map((l) => <span key={l} className="small c2 num">{l}</span>)}</div>}
      <div className="docv-table"><table>
        {cols.some((c) => c.t) && <thead><tr>{cols.map((c, i) => <th key={i} className={typeof rows[0]?.[i] === 'number' ? 'r' : undefined}>{c.t}</th>)}</tr></thead>}
        <tbody>{rows.slice(0, SHOWN).map((r, y) => <tr key={y}>{r.map((v, i) => <td key={i} className={typeof v === 'number' ? 'num r' : 'num'}>{show(v, i)}</td>)}</tr>)}</tbody>
        {total && <tfoot><tr>{total.map((v, i) => <td key={i} className={typeof v === 'number' ? 'num r' : 'num'}>{show(v, i)}</td>)}</tr></tfoot>}
      </table></div>
      {rows.length > SHOWN && <p className="small c2 num">Showing the first {SHOWN} of {rows.length} rows. The file has them all.</p>}
    </div>
  )
}

function Files({ d, open }: { d: ZipDoc; open: (x: Doc) => void }) {
  const folders = [...new Set(d.files.map((f) => f.path))]
  return (
    <div className="docv-sheet stack glg">
      {folders.map((p) => (
        <section key={p} className="stack gsm">
          {p && <h3 className="label c2">{p.replace(/\/$/, '')}</h3>}
          <div className="list card flush">{d.files.filter((f) => f.path === p).map((f) => (
            <button type="button" key={f.doc.file} className="lrow" onClick={() => open(f.doc)}>
              <span className="lead plain"><FileTextIcon /></span><span className="t"><span className="n">{f.doc.title}</span><span className="s num">{f.doc.file}</span></span><CaretRightIcon className="chev" aria-hidden />
            </button>
          ))}</div>
        </section>
      ))}
    </div>
  )
}
