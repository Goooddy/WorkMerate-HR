// MD · Tender packs · Preview the pack. A first version for Goodness to guide: Figma has the button but no screen.
// The MD reads the pack exactly as the tender board will get it, marks any file that is wrong, then approves or rejects.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CaretLeftIcon, CaretRightIcon, DownloadSimpleIcon, FileTextIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Skeleton, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { download } from '../../docs'
import type { PdfDoc, ZipDoc } from '../../docs/types'
import { useApp } from '../../store/app'
import { DecideSheet } from './parts'
import { useMd } from './state'
import { mdPack, type MarkedFile, type MdPack } from './tender'

const PdfPages = lazy(() => import('../../docs/Viewer').then((m) => ({ default: m.PdfPages })))

/** The approve and reject questions, the same from the pack's page and from its preview. */
export function TenderSheets({ pack, open, files, onClose, reason = pack.reason }: { pack: MdPack; open: 'approve' | 'reject'; files: MarkedFile[]; onClose: () => void; reason?: string }) {
  const md = useMd()
  const nav = useNavigate()
  const done = (status: 'approved' | 'rejected', text?: string) => {
    md.setFlag(...pack.decide({ status, text, ...(files.length ? { files } : {}) }))
    nav(`/md/tender-packs/${pack.id}/done`, { replace: true })
  }
  if (open === 'approve') return <DecideSheet d={{ button: 'Approve', title: 'Send this pack?', text: `The link goes to ${pack.to} when you approve. You will see every time it is opened.`, head: '', result: '', rows: [] }} onClose={onClose} onDone={() => done('approved')} />
  const marked = files.length ? ` Marked as incorrect: ${files.map((f) => f.title).join(', ')}.` : ''
  return <DecideSheet danger d={{ button: 'Reject', title: 'Reject this pack', text: `Nothing is sent. Amaka Obi sees your reason${files.length ? ' and which files to correct' : ''}.${marked}`, label: 'Reason (needed)', required: true, value: reason, head: '', result: '', rows: [] }} onClose={onClose} onDone={(x) => done('rejected', x)} />
}

export function MdTenderPreview() {
  const { id = 'fct' } = useParams()
  const BASE = `/md/tender-packs/${id}`, HERE = `${BASE}/preview`
  const md = useMd()
  const app = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [q] = useSearchParams()
  const [pack, setPack] = useState<ZipDoc | null>(null)
  const [failed, setFailed] = useState(false)
  const [marks, setMarks] = useState<string[]>([])
  const [ask, setAsk] = useState<'approve' | 'reject' | null>(null)
  const [pages, setPages] = useState(0)
  const reader = useRef<HTMLDivElement>(null)
  const noFile = useCallback(() => {}, [])
  const first = useRef(app)
  useEffect(() => {
    let live = true
    import('../../docs/catalog').then((m) => { if (live) setPack(m.buildDoc('tender-pack', first.current, `${id}:preview`) as ZipDoc) }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [id])
  const picked = q.get('file')
  useEffect(() => { reader.current?.scrollTo(0, 0); if (mobile) window.scrollTo(0, 0); else document.querySelector('.tp-on')?.scrollIntoView({ block: 'nearest' }) }, [picked, mobile])

  const tp = mdPack(md.f, id)
  if (!tp) return <Navigate to="/md/tender-packs" replace />
  if (tp.t) return <Navigate to={`${BASE}/done`} replace />
  if (failed) return <Page title="Preview the pack" back={BASE} backLabel="Tender pack"><Alert tone="error" title="The pack could not be opened">Check your connection and try again.</Alert></Page>
  if (!pack) return <Page title="Preview the pack" back={BASE} backLabel="Tender pack"><Skeleton /></Page>

  const docs = pack.files.map((f) => f.doc as PdfDoc)
  const at = docs.findIndex((d) => d.file === picked)
  const i = at < 0 ? 0 : at, doc = docs[i]
  const files: MarkedFile[] = pack.files.filter((x) => marks.includes(x.doc.file)).map((x) => ({ title: x.doc.title, file: x.doc.file, req: parseInt(x.path) || undefined }))
  const bad = marks.includes(doc.file)
  const go = (n: number) => nav(`${HERE}?file=${encodeURIComponent(docs[n].file)}`, { replace: picked !== null })
  const toggle = () => setMarks((m) => (bad ? m.filter((x) => x !== doc.file) : [...m, doc.file]))
  const save = () => download('tender-pack', `${id}:preview`, 'The watermark is on every page.')

  const approve = <Btn block={mobile} onClick={() => setAsk('approve')} disabled={!md.s.online || files.length > 0}>Approve</Btn>
  const reject = <Btn block={mobile} v="danger" onClick={() => setAsk('reject')} disabled={!md.s.online}>Reject</Btn>
  const getAll = <Btn v="secondary" block={mobile} icon={<DownloadSimpleIcon />} onClick={save}>Download all (ZIP)</Btn>
  const markBtn = <Btn v="secondary" block={mobile} onClick={toggle}>{bad ? 'Remove the mark' : 'Mark as incorrect'}</Btn>
  const note = files.length > 0 && <Alert tone="warning" title={files.length === 1 ? '1 file marked as incorrect' : `${files.length} files marked as incorrect`}>Reject the pack so Amaka Obi can correct {files.length === 1 ? 'it' : 'them'}, or remove the {files.length === 1 ? 'mark' : 'marks'} to approve.</Alert>
  const sheet = ask && <TenderSheets pack={tp} open={ask} files={files} reason="" onClose={() => setAsk(null)} />
  const groups = [...new Set(pack.files.map((f) => f.path))]
  const list = groups.map((g) => (
    <section key={g} className="stack gxs">
      <h2 className="label c2">{g ? g.replace(/^(\d+) /, '$1. ').replace(/\/$/, '') : 'Front of the pack'}</h2>
      <div className="list card flush">
        {pack.files.map((f, n) => f.path === g && (
          <button key={f.doc.file} type="button" className={cx('lrow', !mobile && n === i && 'tp-on')} aria-current={!mobile && n === i ? 'true' : undefined} onClick={() => go(n)}>
            <span className="lead plain"><FileTextIcon /></span>
            <span className="t"><span className="n num">{n === 0 ? 'Cover and contents' : f.doc.title}</span><span className="s num tp-file">{f.doc.file}</span></span>
            {marks.includes(f.doc.file) ? <Badge tone="error">Wrong</Badge> : mobile && <CaretRightIcon className="chev" aria-hidden />}
          </button>
        ))}
      </div>
    </section>
  ))
  const paper = <Suspense fallback={<Skeleton />}><PdfPages key={doc.file} d={doc} onPages={setPages} onFile={noFile} /></Suspense>
  const count = `${i ? `File ${i} of ${docs.length - 1}` : 'Front of the pack'}${pages ? ` · ${pages} ${pages === 1 ? 'page' : 'pages'}` : ''}`

  // Phone: pick a file, then read it.
  if (mobile && at >= 0) return (
    <Page title={i === 0 ? 'Cover and contents' : doc.title} back={HERE} backLabel="Preview the pack" bar={i ? markBtn : undefined}>
      <div className="row gsm between">
        <span className="small c2 num grow">{count}</span>
        <button type="button" className="icon-btn" aria-label="Previous file" disabled={i === 0} onClick={() => go(i - 1)}><CaretLeftIcon /></button>
        <button type="button" className="icon-btn" aria-label="Next file" disabled={i === docs.length - 1} onClick={() => go(i + 1)}><CaretRightIcon /></button>
      </div>
      {bad && <Alert tone="error" title="You marked this file as incorrect">Amaka Obi sees it when you reject the pack.</Alert>}
      {paper}
    </Page>
  )
  const sub = `This is what ${tp.buyer} receives when you approve. The tender watermark is on every page.`
  if (mobile) return (
    <Page title="Preview the pack" back={BASE} backLabel="Tender pack" sub={sub} bar={<div className="stack gsm">{approve}{reject}</div>}>
      {note}
      {list}
      {getAll}
      {sheet}
    </Page>
  )
  return (
    <Page title="Preview the pack" back={BASE} backLabel={`Tender pack · ${tp.buyer}`} sub={sub} actions={<>{getAll}{reject}{approve}</>}>
      {note}
      <div className="tp">
        <nav className="tp-list stack gmd" aria-label="Files in the pack">{list}</nav>
        <section className="tp-read" aria-label={doc.title}>
          <header className="tp-bar">
            <div className="stack g2xs grow" style={{ minWidth: 0 }}><h2 className="h4 ellipsis">{i === 0 ? 'Cover and contents' : doc.title}</h2><span className="small c2 num">{count}</span></div>
            {i > 0 && markBtn}
            <button type="button" className="icon-btn" aria-label="Previous file" disabled={i === 0} onClick={() => go(i - 1)}><CaretLeftIcon /></button>
            <button type="button" className="icon-btn" aria-label="Next file" disabled={i === docs.length - 1} onClick={() => go(i + 1)}><CaretRightIcon /></button>
          </header>
          <div className="tp-paper" tabIndex={0} aria-label="Document" ref={reader}>{paper}</div>
        </section>
      </div>
      {sheet}
    </Page>
  )
}
