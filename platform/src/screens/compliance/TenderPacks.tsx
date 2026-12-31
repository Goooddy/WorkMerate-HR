// Compliance · Tender packs Amaka builds herself: an empty form, the wait for the MD, his answer, and the shared link.
// Figma draws only the FCT Water Board pack (K5, K6), so these pages follow its layout and wording for any tender.
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CaretRightIcon, CheckCircleIcon, CopyIcon, HourglassMediumIcon, PlusIcon, VaultIcon, WarningCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, DateField, Details, Empty, Field, Hero, Row, Select, Sheet, Upload, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { fmtDate, parseDate, stampOn } from '../../data/dates'
import {
  LAST_CLOSE, PACK_TODAY, countText, decKey, expiresEarly, isPast, linkUntil, markFor, packDec, packDocs, packKey, packOf, packPath, packState, packUntil, readyCount, reqDoc, vaultDocs,
  type Pack, type PackLink, type PackReq,
} from '../../data/packs'
import { shareVisits, visitRow } from '../../data/shares'
import { useApp } from '../../store/app'

const LIST = '/compliance/tender-packs'
const nameOf = (p: Pick<Pack, 'buyer'>) => `Tender pack · ${p.buyer}`
const EMAIL = /^\S+@\S+\.\S+$/
const tomorrow = () => { const d = parseDate(PACK_TODAY)!; return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) }
const newId = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

/* ---------------- One requirement ---------------- */
function ReqSheet({ req, onSave, onRemove, onClose }: { req?: PackReq; onSave: (r: PackReq) => void; onRemove?: () => void; onClose: () => void }) {
  const { s } = useApp()
  const vault = vaultDocs(s.flags)
  const [t, setT] = useState(req?.t ?? '')
  const [doc, setDoc] = useState(req?.up ? 'up' : req?.doc ?? '')
  const [file, setFile] = useState(req?.up?.file)
  const [big, setBig] = useState(false)
  const [until, setUntil] = useState(req?.up?.until ?? '')
  const [tried, setTried] = useState(false)
  const save = () => {
    setTried(true)
    if (!t.trim() || (doc === 'up' && !file)) return
    onSave({ id: req?.id ?? newId(), t: t.trim(), ...(doc === 'up' ? { up: { file: file!, until: until || undefined } } : doc ? { doc } : {}) })
  }
  return (
    <Sheet title={req ? 'Edit requirement' : 'Add a requirement'} onClose={onClose}>
      <Field label="Requirement" required value={t} onChange={setT} maxLength={120} help="As written in the tender" error={tried && !t.trim() ? 'Enter this before you continue.' : undefined} />
      <Select label="Document" value={doc} onChange={setDoc} placeholder="Add later" options={[
        { value: '', label: 'Add later' }, { value: 'up', label: 'Upload a new document' },
        ...vault.map((v) => ({ value: v.key, label: v.t, sub: `From the vault · ${v.until ? `valid until ${v.until}` : 'no expiry date'}` })),
      ]} />
      {doc === 'up' && (
        <>
          <div className={cx('field', ((tried && !file) || big) && 'error')}>
            <Upload label="File" required hint="PDF, JPG or PNG · up to 10 MB" file={file} onFile={(f, size) => { const over = !!f && (size ?? 0) > 10_000_000; setBig(over); setFile(over ? undefined : f) }} />
            {(big || (tried && !file)) && <span className="field-help">{big ? 'This file is larger than 10 MB. Choose a smaller one.' : 'Add the file, or select “Add later”.'}</span>}
          </div>
          <DateField label="Valid until" value={until} onChange={setUntil} help="Leave this empty if the document does not expire" />
        </>
      )}
      <div className="row gsm wrap-row sheet-btns">
        <Btn onClick={save}>{req ? 'Save' : 'Add requirement'}</Btn>
        {onRemove && <Btn v="danger-outline" onClick={onRemove}>Remove</Btn>}
        <Btn v="secondary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}
/** Several vault documents at once; each becomes a requirement with its document in place. */
function VaultSheet({ used, onAdd, onClose }: { used: string[]; onAdd: (keys: string[]) => void; onClose: () => void }) {
  const { s } = useApp()
  const left = vaultDocs(s.flags).filter((v) => !used.includes(v.key))
  const [on, setOn] = useState<string[]>([])
  return (
    <Sheet title="Add from the document vault" onClose={onClose}>
      {left.length ? <div className="stack gmd">{left.map((v) => <Check key={v.key} checked={on.includes(v.key)} onChange={(c) => setOn((x) => (c ? [...x, v.key] : x.filter((k) => k !== v.key)))} sub={<span className="num">{countText(v.files, 'file')} · {v.until ? `valid until ${v.until}` : 'no expiry date'}</span>}>{v.t}</Check>)}</div>
        : <p className="body c2">Every document in the vault is already in this pack.</p>}
      <div className="row gsm sheet-btns">
        {left.length > 0 && <Btn disabled={!on.length} onClick={() => onAdd(on)}>{on.length ? `Add ${countText(on.length, 'document')}` : 'Add documents'}</Btn>}
        <Btn v="secondary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/* ---------------- The form: new, draft or returned by the MD ---------------- */
function PackForm({ old }: { old?: Pack }) {
  const app = useApp()
  const { s, set, toast } = app
  const nav = useNavigate()
  const mobile = useIsMobile()
  const f = s.flags
  const [id] = useState(() => old?.id ?? `tp-${Date.now().toString(36)}`)
  const [buyer, setBuyer] = useState(old?.buyer ?? '')
  const [service, setService] = useState(old?.service ?? '')
  const [ref, setRef] = useState(old?.ref ?? '')
  const [closes, setCloses] = useState(old?.closes ?? '')
  const [reqs, setReqs] = useState<PackReq[]>(old?.reqs ?? [])
  const [to, setTo] = useState(old?.to ?? '')
  const [link, setLink] = useState<PackLink>(old?.link ?? 'three')
  // The watermark follows the organisation and the reference until she writes her own.
  const [ownMark, setOwnMark] = useState(old && old.mark !== markFor(old.buyer, old.ref) ? old.mark : undefined)
  const [viewOnly, setViewOnly] = useState(!!old?.viewOnly)
  const [sheet, setSheet] = useState<'req' | 'vault' | PackReq | null>(null)
  const [tried, setTried] = useState<'draft' | 'send' | null>(null)
  const mark = ownMark ?? markFor(buyer, ref)
  const ready = readyCount(f, { reqs })
  const dec = old && packDec(f, old)
  const wrong = new Set((dec?.files ?? []).map((x) => old!.reqs[(x.req ?? 0) - 1]?.id))
  /** The MD marked this file, and it has not been changed since. */
  const toCorrect = (r: PackReq) => wrong.has(r.id) && JSON.stringify(old!.reqs.find((x) => x.id === r.id)) === JSON.stringify(r)

  const need = 'Enter this before you continue.'
  const send = tried === 'send'
  const errs = {
    buyer: tried && !buyer.trim() ? (send ? need : 'Enter the organisation to save a draft.') : undefined,
    service: send && !service.trim() ? need : undefined,
    ref: send && !ref.trim() ? need : undefined,
    closes: send && !parseDate(closes) ? need : closes && isPast(closes) && (send || tried) ? `Enter a date after ${PACK_TODAY}.` : undefined,
    reqs: send && !reqs.length ? 'Add at least one requirement before you send the pack.' : send && ready < reqs.length ? `${countText(reqs.length - ready, 'requirement has', 'requirements have')} no document yet. Add ${reqs.length - ready === 1 ? 'it' : 'them'} before you send the pack.` : undefined,
    to: send && !to.trim() ? need : to.trim() && tried && !EMAIL.test(to.trim()) ? 'Enter an email address like name@example.com.' : undefined,
    mark: send && !mark.trim() ? need : undefined,
  }
  useEffect(() => { if (tried) document.querySelector('main .field.error, main [data-error]')?.scrollIntoView({ block: 'center' }) }, [tried])
  const pack = (): Pack => ({ id, t: old?.t ?? Date.now(), buyer: buyer.trim(), service: service.trim(), ref: ref.trim(), closes, reqs, to: to.trim(), link, mark: mark.trim(), viewOnly: viewOnly || undefined, sent: old?.sent })
  const put = (p: Pack) => set((x) => ({ flags: { ...x.flags, [packKey(id)]: p } }))
  const save = () => {
    setTried(null)
    if (!buyer.trim() || (closes && isPast(closes)) || (to.trim() && !EMAIL.test(to.trim()))) { setTimeout(() => setTried('draft')); return }
    put(pack()); toast({ text: dec ? 'Changes saved. Resubmit the pack to the MD when it is ready.' : 'Draft saved.', tone: 'success' }); nav(LIST)
  }
  const submit = () => {
    const ok = buyer.trim() && service.trim() && ref.trim() && parseDate(closes) && !isPast(closes) && reqs.length && ready === reqs.length && EMAIL.test(to.trim()) && mark.trim()
    if (!ok) { setTried(null); setTimeout(() => setTried('send')); return }
    put({ ...pack(), sent: { t: Date.now(), at: stampOn(PACK_TODAY), round: (old?.sent?.round ?? 0) + 1 } })
    nav(`${LIST}/${id}`, { replace: true })
  }
  const remove = () => {
    const was = f[packKey(id)]
    set((x) => ({ flags: { ...x.flags, [packKey(id)]: undefined } }))
    toast({ text: 'Draft deleted.', undo: () => app.setFlag(packKey(id), was) }); nav(LIST, { replace: true })
  }
  const saveReq = (r: PackReq) => { setReqs((x) => (x.some((y) => y.id === r.id) ? x.map((y) => (y.id === r.id ? r : y)) : [...x, r])); setSheet(null) }
  const addVault = (keys: string[]) => { const v = vaultDocs(f); setReqs((x) => [...x, ...keys.map((k) => ({ id: newId(), t: v.find((d) => d.key === k)!.t, doc: k }))]); setSheet(null) }

  const sendBtn = <Btn block={mobile} disabled={!s.online} onClick={submit}>{old?.sent ? 'Resubmit to the MD' : 'Send to the MD for approval'}</Btn>
  const saveBtn = <Btn block={mobile} v="secondary" onClick={save}>{old?.sent ? 'Save changes' : 'Save draft'}</Btn>
  const delBtn = old && !old.sent && <Btn block={mobile} v="tertiary" onClick={remove}>Delete draft</Btn>
  return (
    <Page title={mobile ? 'Tender pack' : old ? nameOf(old) : 'Build a tender pack'} heading={mobile ? (old ? nameOf(old) : 'Build a tender pack') : undefined} back={LIST} backLabel="Tender packs"
      bar={mobile ? <div className="stack gsm">{sendBtn}{saveBtn}{delBtn}</div> : <>{saveBtn}{sendBtn}{delBtn}</>}>
      {dec && <Alert tone="error" title="Rejected by Adebayo Okafor"><span className="num">{dec.at}: “{dec.text}” Nothing was sent. Correct the pack, then resubmit it.</span></Alert>}
      <section className="stack glg">
        <h2 className="label c2">Tender details</h2>
        <div className="portal-form">
          <Field label="Organisation" required value={buyer} onChange={setBuyer} maxLength={80} help="The organisation that published the tender" error={errs.buyer} />
          <Field label="Service or contract" required value={service} onChange={setService} maxLength={80} help="For example, consultancy services" error={errs.service} />
          <Field label="Tender reference" required value={ref} onChange={setRef} maxLength={40} error={errs.ref} />
          <DateField label="Closing date" required value={closes} onChange={setCloses} min={tomorrow()} max={LAST_CLOSE} error={errs.closes} />
        </div>
      </section>
      <section className="stack gsm" data-error={errs.reqs ? '' : undefined}>
        <h2 className="label c2 num">Tender requirements{reqs.length ? ` · ${ready} of ${reqs.length} ready` : ''}</h2>
        {reqs.length ? (
          <div className="list card flush">{reqs.map((r) => {
            const d = reqDoc(f, r), early = expiresEarly(d?.until, closes), bad = toCorrect(r)
            return (
              <button type="button" key={r.id} className="lrow" onClick={() => setSheet(r)} aria-label={`Edit ${r.t}`}>
                <span className={cx('portal-check', d && !early && !bad ? 'ok' : 'bad')}>{d && !early && !bad ? <CheckCircleIcon weight="fill" /> : <WarningCircleIcon weight="fill" />}</span>
                <span className="t"><span className="n num">{r.t}</span><span className="s num">{!d ? 'No document yet' : `${d.vault ? `From the vault${d.t !== r.t ? ` · ${d.t}` : ''}` : d.t} · ${countText(d.files, 'file')}${d.until ? ` · ${early ? `expires ${d.until}, before the tender closes` : `valid until ${d.until}`}` : ''}`}</span></span>
                {bad && <Badge tone="error">To correct</Badge>}
                <CaretRightIcon className="chev" aria-hidden />
              </button>
            )
          })}</div>
        ) : <div className="card"><p className="body c2">No requirements added yet. List what the tender asks for, then add a document to each one.</p></div>}
        {errs.reqs && <p className="small ce" role="alert">{errs.reqs}</p>}
        <div className={mobile ? 'stack gsm' : 'row gsm wrap-row'}>
          <Btn v="secondary" block={mobile} icon={<VaultIcon />} onClick={() => setSheet('vault')}>Add from the vault</Btn>
          <Btn v="secondary" block={mobile} icon={<PlusIcon />} onClick={() => setSheet('req')}>Add a requirement</Btn>
        </div>
      </section>
      <section className="stack glg">
        <h2 className="label c2">How it is shared</h2>
        <div className="portal-form">
          <Field label="Send to" required type="email" value={to} onChange={setTo} help="The email address of the tender office" error={errs.to} />
          <Select label="Link works" value={link} onChange={(v) => setLink(v as PackLink)} options={([['close', 'Until the tender closes'], ['three', '3 days after it closes'], ['thirty', '30 days']] as [PackLink, string][]).map(([v, l]) => { const d = linkUntil(v, closes); return { value: v, label: d ? `${l} · ${d}` : l } })} />
          <Field label="Watermark every page" required value={mark} onChange={(v) => setOwnMark(v || undefined)} maxLength={120} error={errs.mark} />
          <Select label="Downloads" value={viewOnly ? 'view' : 'all'} onChange={(v) => setViewOnly(v === 'view')} options={[{ value: 'all', label: 'Allowed · every open and download is recorded' }, { value: 'view', label: 'View only · no downloads' }]} />
        </div>
        <p className="small c2">Only the named email can open the link. The MD approves before anything is sent.</p>
      </section>
      {sheet === 'vault' ? <VaultSheet used={reqs.flatMap((r) => (r.doc ? [r.doc] : []))} onAdd={addVault} onClose={() => setSheet(null)} />
        : sheet && <ReqSheet req={sheet === 'req' ? undefined : sheet} onSave={saveReq} onClose={() => setSheet(null)} onRemove={sheet === 'req' ? undefined : () => { setReqs((x) => x.filter((r) => r.id !== sheet.id)); setSheet(null) }} />}
    </Page>
  )
}
export const NewPack = () => <PackForm />

/* ---------------- A pack: draft, with the MD, sent or rejected ---------------- */
export function PackPage() {
  const { id } = useParams()
  const { s } = useApp()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const p = packOf(s.flags, id)
  if (!p) return <Navigate to={LIST} replace />
  const st = packState(s.flags, p), dec = packDec(s.flags, p)
  if (st === 'draft' || st === 'rejected') return <PackForm key={`${p.id}:${st}:${p.sent?.round ?? 0}`} old={p} />
  const facts: [string, React.ReactNode][] = [['Tender', `${p.buyer} · ${p.service}`], ['Reference', <span className="num">{p.ref} · closes {p.closes}</span>], ['Documents', <span className="num">{packDocs(s.flags, p)}</span>]]
  return (
    <Page title={mobile ? 'Tender pack' : nameOf(p)} heading={mobile ? nameOf(p) : undefined} back={LIST} backLabel="Tender packs">
      {st === 'waiting' ? (
        <>
          <div className="card"><Empty icon={<HourglassMediumIcon />} title="With the MD" action={<Btn v="secondary" onClick={() => nav(LIST)}>Back to tender packs</Btn>}>Adebayo Okafor approves before the link goes to <span className="wrap">{p.to}</span>. You will be notified when he decides.</Empty></div>
          <Details variant="stacked-boxed" rows={[['Sent', <span className="num">{p.sent!.at}</span>], ...facts]} />
        </>
      ) : (
        <>
          {st === 'withdrawn' ? <Hero tone="error" icon={<XCircleIcon weight="fill" />} title="Link withdrawn"><span className="num">The link stopped working on {dec!.withdrawn!.at}.</span></Hero>
            : <Hero tone="success" icon={<CheckCircleIcon weight="fill" />} title="Approved and sent"><span className="num">Adebayo Okafor approved the pack on {dec!.at}. The link has gone to {p.to}.</span></Hero>}
          <Details variant="stacked-boxed" rows={[['Link works until', <span className="num">{st === 'withdrawn' ? 'Withdrawn' : packUntil(p)}</span>], ...facts]} />
          <div className={mobile ? 'stack gsm' : 'row gsm'}><Btn v="secondary" block={mobile} to={`/compliance/shared-links/${p.id}`}>View who opens it</Btn></div>
        </>
      )}
    </Page>
  )
}

/* ---------------- Who opened the link ---------------- */
export function PackLinkPage() {
  const { id } = useParams()
  const app = useApp()
  const { s, toast } = app
  const mobile = useIsMobile()
  const [ask, setAsk] = useState(false)
  const [why, setWhy] = useState('')
  const [tried, setTried] = useState(false)
  const p = packOf(s.flags, id), dec = p && packDec(s.flags, p)
  if (!p || dec?.status !== 'approved') return <Navigate to="/compliance/shared-links" replace />
  const visits = shareVisits(s.flags, p.id), gone = dec.withdrawn
  const copy = async () => { try { await navigator.clipboard.writeText(window.location.origin + packPath(p.id)); toast({ text: 'Link copied. Only the named email can open it.', tone: 'success' }) } catch { toast('The link could not be copied. Select the address and copy it.') } }
  const withdraw = () => {
    setTried(true)
    if (!why.trim()) return
    app.setFlag(decKey(p.id), { ...dec, withdrawn: { at: stampOn(PACK_TODAY), by: 'amaka', why: why.trim() } }); setAsk(false)
    toast({ text: 'Link withdrawn. The MD has been notified.', tone: 'success' })
  }
  const off = !gone && <Btn v="danger-outline" block={mobile} onClick={() => setAsk(true)}>Withdraw link</Btn>
  return (
    <Page title={mobile ? 'Shared link' : `${p.buyer} pack`} heading={mobile ? `${p.buyer} pack` : undefined} back="/compliance/shared-links" backLabel="Shared links" actions={mobile ? undefined : off || undefined} bar={mobile && off ? off : undefined}>
      {gone && <Alert tone="error" title="Link withdrawn"><span className="num">{gone.by === 'md' ? 'The MD withdrew it' : 'You withdrew it'} on {gone.at}.{gone.why ? ` Reason: ${gone.why}` : ''}</span></Alert>}
      <Details variant="stacked-boxed" rows={[['Tender', `${p.buyer} · ${p.service}`], ['Sent to', <span className="wrap">{p.to}</span>], ['Link works until', <span className="num">{gone ? 'Withdrawn' : packUntil(p)}</span>], !gone && ['Link', <span className="wrap num">{window.location.origin}{packPath(p.id)}</span>]]} />
      {!gone && <div><Btn v="secondary" block={mobile} icon={<CopyIcon />} onClick={copy}>Copy link</Btn></div>}
      <section className="stack gsm">
        <h2 className="label c2">Activity</h2>
        {visits.length ? <div className="list card flush">{visits.map((v) => { const r = visitRow(v); return <Row key={v.t} title={r.t} sub={<span className="num">{r.s}</span>} end={<Badge tone={r.badge[0]}>{r.badge[1]}</Badge>} chevron={false} /> })}</div>
          : <div className="card"><p className="body c2">No one has opened the link yet. Every visit is listed here.</p></div>}
      </section>
      {ask && (
        <Sheet title="Withdraw this link?" onClose={() => setAsk(false)}>
          <p className="body c2">The link stops working immediately. The buyer sees “This link no longer works” and can ask you for a new one.</p>
          <Field label="Reason (kept in the audit log)" required multiline value={why} onChange={setWhy} maxLength={500} error={tried && !why.trim() ? 'Enter a reason.' : undefined} />
          <div className="row gsm sheet-btns"><Btn v="danger" onClick={withdraw}>Withdraw link</Btn><Btn v="secondary" onClick={() => setAsk(false)}>Cancel</Btn></div>
        </Sheet>
      )}
    </Page>
  )
}
