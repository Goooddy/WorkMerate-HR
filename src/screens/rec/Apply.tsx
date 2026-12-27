// X4 · 02, 03 and 14, X5 · 01 – 04: the application form and the screen after it is sent.
// Every job uses this one form. When the company has AI recruitment on, it also asks if a computer may suggest a score.
import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircleIcon, DownloadSimpleIcon, FileTextIcon, ImageIcon, TrashIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react'
import { Alert, Btn, Check, Details, Field, Progress, RadioCards, Select, TextLink, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { useApp } from '../../store/app'
import { STATE_OPTIONS, lgaOptions } from '../../data/places'
import { download } from '../../docs'
import { POOL_JOBS } from '../../data/pool'
import { CareersShell, Head } from './Careers'
import type { Answers } from './pool'

export type JobId = '021' | '029' | '093'
export const JOBS: Record<JobId, { closes: string; sent: string; ai: boolean }> = {
  '021': { closes: '30/11/2026', sent: '18/11/2026, 20:14', ai: false },
  '029': { closes: '23/12/2026', sent: '10/12/2026, 21:02', ai: true },
  // Reached only from a talent pool invitation: the store keeper job has no public page in the designs.
  '093': { closes: '31/12/2026', sent: '09/12/2026, 18:20', ai: false },
}
const titleOf = (job: JobId) => (job === '093' ? 'Store keeper' : 'Sales officer')
export const jobFacts = (job: JobId): [string, ReactNode][] => [
  ['Location', 'Kano'], ['Type', 'Full time'], ['Pay', <span className="num">{job === '093' ? POOL_JOBS['093'].pay : '₦200,000 – ₦280,000 a month'}</span>], ['Closes', <span className="num">{JOBS[job].closes}</span>],
]

/** `file` is only there for a file picked on this device; the others are the story's samples. */
interface Doc { id: number; name: string; bytes: number; pct: number; file?: File }
const KB = 1024, MB = 1024 * KB, MAX = 5 * MB
const SAMPLE = {
  '021': { name: 'Khadija Umar', email: 'khadija.umar@gmail.com', phone: '806 412 3318', lga: 'Tarauni', cv: { id: 1, name: 'Khadija Umar CV.pdf', bytes: 180 * KB, pct: 100 }, certs: [{ id: 2, name: 'BSc certificate.jpg', bytes: 2 * MB, pct: 60 }] },
  '029': { name: 'Hadiza Bello', email: 'hadiza.bello@gmail.com', phone: '805 117 2290', lga: 'Nassarawa', cv: { id: 1, name: 'Hadiza Bello CV.pdf', bytes: 260 * KB, pct: 100 }, certs: [] },
} satisfies Record<'021' | '029', { name: string; email: string; phone: string; lga: string; cv: Doc; certs: Doc[] }>

const okType = (n: string) => /\.(pdf|jpe?g|png)$/i.test(n)
const isImage = (n: string) => /\.(jpe?g|png)$/i.test(n)
const kind = (n: string) => (/\.pdf$/i.test(n) ? 'PDF' : /\.png$/i.test(n) ? 'PNG' : 'JPG')
const size = (b: number) => (b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / KB))} KB`)
let nextId = 10

/* ---------------- Uploads ---------------- */
function FileRow({ doc, onDownload, onRemove, single }: { doc: Doc; onDownload?: () => void; onRemove: () => void; single?: boolean }) {
  return (
    <div className="careers-file">
      <span className="careers-file-ic">{isImage(doc.name) ? <ImageIcon /> : <FileTextIcon />}</span>
      <span className="t">
        <span className="n" title={doc.name}>{doc.name}</span>
        {doc.pct < 100
          ? <><Progress value={doc.pct} label={`Uploading ${doc.name}`} /><span className="small c2 num">{doc.pct}% · {(doc.bytes * doc.pct / 100 / MB).toFixed(1)} of {(doc.bytes / MB).toFixed(1)} MB</span></>
          : <span className="small c2 num">{kind(doc.name)} · {size(doc.bytes)}</span>}
      </span>
      {onDownload && <button type="button" className="icon-btn" aria-label={`Download ${doc.name}`} onClick={onDownload}><DownloadSimpleIcon /></button>}
      <button type="button" className="icon-btn" aria-label={`Remove ${doc.name}`} onClick={onRemove}>{single ? <TrashIcon /> : <XIcon />}</button>
    </div>
  )
}

/** Click to choose, or drop files on it. */
function DropZone({ title, multiple, onFiles, describedBy, invalid }: { title: string; multiple?: boolean; onFiles: (f: File[]) => void; describedBy?: string; invalid?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const mobile = useIsMobile()
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]) }
  return (
    <>
      <button type="button" className={cx('upload careers-add', over && 'over', invalid && 'invalid')} aria-describedby={describedBy} onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <UploadSimpleIcon />
        <span className="stack g2xs">
          <span className="body"><span className="link">{title}</span>{!mobile && (multiple ? ' or drag files here' : ' or drag a file here')}</span>
          <span className="small c2">PDF, JPG or PNG · up to 5 MB{multiple ? ' each' : ''}</span>
        </span>
      </button>
      <input ref={input} type="file" hidden multiple={multiple} accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) onFiles(f) }} />
    </>
  )
}

const Problems = ({ what, list }: { what: string; list: string[] }) => list.length ? (
  <Alert tone="error" title={`Your ${what} could not be uploaded`}>{list.map((x) => <span key={x} className="careers-problem num">{x}</span>)}</Alert>
) : null
const problem = (f: File) => (!okType(f.name) ? `${f.name} is not a PDF, JPG or PNG. Save it as one of these and try again.`
  : f.size > MAX ? `${f.name} is ${(f.size / MB).toFixed(1)} MB. Files must be under 5 MB. Try a smaller scan, or take photos of each page.` : '')

/* ---------------- X4 · 02 and 14 Apply ---------------- */
/** Someone invited from the talent pool: the form opens with the details we hold, and their answers go back to the invitation. */
export interface Invited { name: string; email: string; phone: string; lga: string; back: string; closes: string; onSend: (a: Answers) => void }
export function CareersApply({ job = '021', invited }: { job?: JobId; invited?: Invited }) {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const { s: { online } } = useApp()
  const { ai: aiOn } = JOBS[job]
  const sample = invited ? { ...invited, cv: { id: 1, name: `${invited.name} CV.pdf`, bytes: 200 * KB, pct: 100 }, certs: [] } : SAMPLE[job === '093' ? '021' : job]
  const [name, setName] = useState<string>(sample.name)
  const [email, setEmail] = useState<string>(sample.email)
  const [phone, setPhone] = useState<string>(sample.phone)
  const [state, setState] = useState('Kano')
  const [lga, setLga] = useState<string>(sample.lga)
  const [cv, setCv] = useState<Doc | undefined>(sample.cv)
  const [certs, setCerts] = useState<Doc[]>(sample.certs)
  const [cvBad, setCvBad] = useState<string[]>([])
  const [certBad, setCertBad] = useState<string[]>([])
  const [start, setStart] = useState('yes')
  const [keep, setKeep] = useState(true)
  const [ai, setAi] = useState(true)
  const [tried, setTried] = useState(false)
  const [waiting, setWaiting] = useState(false)

  const uploading = certs.some((c) => c.pct < 100)
  useEffect(() => {
    if (!uploading) return
    const t = setInterval(() => setCerts((l) => l.map((c) => (c.pct < 100 ? { ...c, pct: Math.min(100, c.pct + 20) } : c))), 500)
    return () => clearInterval(t)
  }, [uploading])
  // A file dropped beside an upload box would otherwise open in the browser and lose the form.
  useEffect(() => {
    const stop = (e: globalThis.DragEvent) => e.preventDefault()
    window.addEventListener('dragover', stop); window.addEventListener('drop', stop)
    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop) }
  }, [])

  const addCv = (files: File[]) => {
    if (files.length > 1) { setCvBad(['Add one CV only. Certificates go in the box below.']); return }
    const f = files[0], bad = problem(f)
    setCvBad(bad ? [bad] : [])
    if (!bad) setCv({ id: nextId++, name: f.name, bytes: f.size, pct: 100, file: f })
  }
  const addCerts = (files: File[]) => {
    setCertBad(files.map(problem).filter(Boolean))
    const has = (f: File) => certs.some((c) => c.name === f.name && c.bytes === f.size)
    setCerts([...certs, ...files.filter((f) => !problem(f) && !has(f)).map((f) => ({ id: nextId++, name: f.name, bytes: f.size, pct: 20, file: f }))])
  }
  const openCv = () => {
    if (!cv) return
    if (!cv.file) { download('cv', `${name || cv.name}|${cv.name}`); return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(cv.file); a.download = cv.name; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const bad = { name: !name.trim(), email: !/^\S+@\S+\.\S+$/.test(email), phone: phone.replace(/\D/g, '').length !== 10, lga: !lga, cv: !cv }
  const go = () => invited ? invited.onSend({ phone, email: email.trim(), start, keep, ai: aiOn ? ai : undefined, cv: cv?.name ?? '' }) : nav(`/careers/jobs/${job}/sent`, { state: { first: name.trim().split(' ')[0], keep, ai: aiOn ? ai : undefined } })
  const send = () => {
    setTried(true)
    if (Object.values(bad).some(Boolean)) {
      // The button is at the bottom, so take them to the first thing to fix.
      setTimeout(() => {
        const el = document.querySelector<HTMLElement>('.careers-form :is(.field.error input, .field.error button, .careers-add.invalid)')
        el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' })
      }, 50)
      return
    }
    if (uploading) return
    if (!online) { setWaiting(true); return }
    go()
  }
  // An application written offline goes by itself once there is a connection.
  useEffect(() => { if (waiting && online) go() }, [waiting, online]) // eslint-disable-line react-hooks/exhaustive-deps

  const form = (
    <div className="careers-form">
      <section className="careers-sec" aria-labelledby="ap-you">
        <h2 className="h4 only-desktop" id="ap-you">Your details</h2>
        <div className="form-grid">
          <Field className="full" label="Full name" required value={name} onChange={setName} error={tried && bad.name ? 'Enter your full name.' : undefined} autoComplete="name" />
          <Field label="Email" required type="email" value={email} onChange={setEmail} help="We will send updates here." error={tried && bad.email ? 'Enter an email address like name@example.com.' : undefined} autoComplete="email" />
          <Field label="Phone" required prefix="+234" inputMode="tel" value={phone} onChange={setPhone} error={tried && bad.phone ? 'Enter the 10 digits after +234.' : undefined} autoComplete="tel-national" />
          <Select label="State you live in" required value={state} onChange={(v) => { if (v !== state) setLga(''); setState(v) }} options={STATE_OPTIONS} title="State you live in" />
          <Select label="Local Government Area (LGA)" required value={lga} onChange={setLga} options={lgaOptions(state)} title={`Local Government Area (LGA) in ${state}`} error={tried && bad.lga ? 'Choose your Local Government Area.' : undefined} />
        </div>
      </section>

      <section className="careers-sec" aria-labelledby="ap-docs">
        <h2 className="h4 only-desktop" id="ap-docs">Your documents</h2>
        <div className="field careers-docs" role="group" aria-labelledby="ap-cv">
          <span className="field-label" id="ap-cv">CV<span className="req" aria-hidden>*</span></span>
          {cv ? <FileRow doc={cv} single onDownload={openCv} onRemove={() => setCv(undefined)} />
            : <DropZone title="Choose your CV" onFiles={addCv} invalid={tried} describedBy={tried ? 'ap-cv-err' : undefined} />}
          {tried && bad.cv && <span className="field-error" id="ap-cv-err">Add your CV.</span>}
          <Problems what="CV" list={cvBad} />
        </div>
        <div className="field careers-docs" role="group" aria-labelledby="ap-certs">
          <span className="field-label" id="ap-certs">Certificates<span className="opt"> (optional)</span></span>
          <span className="small c2">Add as many as you need, for example your degree and NYSC certificates.</span>
          {certs.length > 0 && <div className="careers-files">{certs.map((c) => <FileRow key={c.id} doc={c} onRemove={() => setCerts((l) => l.filter((x) => x.id !== c.id))} />)}</div>}
          <DropZone multiple title={certs.length ? 'Add more certificates' : 'Choose certificates'} onFiles={addCerts} />
          <Problems what={certBad.length > 1 ? 'certificates' : 'certificate'} list={certBad} />
        </div>
      </section>

      <section className="careers-sec" aria-labelledby="ap-start">
        <h2 className="h4 only-desktop" id="ap-start">When you can start</h2>
        <div className="field careers-yesno">
          <span className="field-label">Can you start within 4 weeks?</span>
          <RadioCards name="start" value={start} onChange={setStart} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        </div>
      </section>

      <section className="careers-sec" aria-labelledby="ap-use">
        <h2 className="h4" id="ap-use">How we use your details</h2>
        <Check checked={keep} onChange={setKeep} sub="So we can notify you about other jobs">Keep my details for 6 months</Check>
        {aiOn && <>
          <Check checked={ai} onChange={setAi} sub="A person makes every decision">Let a computer suggest a score</Check>
          <div className="stack gsm">
            <p className="small c2">It reads your CV and suggests a score. A person reads every application and makes every decision. Untick this and a person reads your CV instead.</p>
            <p className="small c2">We never use your age, gender, state of origin, religion or photo to score you. You can contact HR to see why you were scored as you were.</p>
          </div>
        </>}
      </section>

      {tried && uploading && <Alert tone="warning">Wait for your certificates to finish uploading.</Alert>}
      <div className="careers-send"><Btn block={mobile} onClick={send} disabled={waiting}>{online ? 'Submit application' : waiting ? 'Waiting for a connection' : 'Send when online'}</Btn></div>
    </div>
  )
  const back = <TextLink to={invited?.back ?? `/careers/jobs/${job}`}>{invited ? '← Back to the invitation' : '← Back to the job'}</TextLink>
  const facts = invited ? jobFacts(job).map(([k, v]): [string, ReactNode] => [k, k === 'Closes' ? <span className="num">{invited.closes}</span> : v]) : jobFacts(job)
  return (
    <CareersShell wide>
      <div className="stack gsm">{back}<Head title={`Apply for ${titleOf(job)}`} sub="McGeorge Consulting Ltd · Kano" /></div>
      {invited && <Alert>We have filled in the details from your earlier application. Please check them and replace anything that has changed.</Alert>}
      {!online && <Alert tone="warning" title="You are offline">Your answers are saved on this device. {waiting ? 'We will send your application as soon as you are back online.' : 'Send your application when you are back online.'}</Alert>}
      {mobile ? form : (
        <div className="careers-job">
          {form}
          <aside className="card stack gmd careers-side"><h2 className="h4">{titleOf(job)}</h2><Details variant="stacked" rows={facts} /></aside>
        </div>
      )}
    </CareersShell>
  )
}

/* ---------------- X4 · 03 Sent ---------------- */
export function CareersSent({ job = '021' }: { job?: JobId }) {
  const said = (useLocation().state ?? {}) as { first?: string; keep?: boolean; ai?: boolean }
  const { ai: aiOn, sent, closes } = JOBS[job]
  return (
    <CareersShell>
      <div className="stack gsm center careers-done">
        <span className="ring success"><CheckCircleIcon weight="fill" /></span>
        <Head title={`Thank you, ${said.first ?? SAMPLE[job === '029' ? '029' : '021'].name.split(' ')[0]}`} sub="Sales officer · McGeorge Consulting Ltd, Kano" />
      </div>
      <Alert tone="success">Application sent. We have emailed and texted you a link to check where it is.</Alert>
      <Details variant="stacked-boxed" rows={[
        ['Job', 'Sales officer · Kano'], ['Sent', <span className="num">{sent}</span>], ['Applications close', <span className="num">{closes}</span>],
        ['Your details', said.keep === false ? 'Used for this job only' : 'Kept for 6 months, as you agreed'],
        ...(aiOn ? [['Reading your CV', said.ai === false ? 'A person only, as you chose' : 'A computer suggests a score and a person decides'] as [string, ReactNode]] : []),
      ]} />
    </CareersShell>
  )
}
