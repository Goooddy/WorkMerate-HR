// The verifier's pages (V3 and V4), with no sign-in: check a letter by its code, and open a tender pack shared by link.
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CaretRightIcon, FileTextIcon, ScanIcon, ShieldCheckIcon, WarningIcon, WifiSlashIcon, XCircleIcon } from '@phosphor-icons/react'
import { Alert, Btn, Details, Empty, Field, Hero } from '../../components/ui'
import { COMPANY } from '../../data/people'
import { TENDER } from '../../data/md'
import { packDec, packOf, packState, packUntil, reqDoc } from '../../data/packs'
import { maskEmail, withVisit, type ShareVisit } from '../../data/shares'
import { useApp } from '../../store/app'
import { actingData, appointments, letterDate } from '../../data/acting'
import { letterCode } from '../../docs/catalog/base'
import { CareersShell, VerifyShell } from './Careers'
import { download, review } from '../../docs'

/* ---------------- V3 · 01 – 09 Check a letter ---------------- */
export function VerifyStart() {
  const nav = useNavigate()
  const { s } = useApp()
  const [code, setCode] = useState('K7Q4PX')
  const [err, setErr] = useState<string>()
  const check = () => { if (/^[A-Z0-9]{6}$/.test(code)) nav(`/verify/${code}`); else setErr('Enter the 6 letters and numbers under the QR code.') }
  if (!s.online) return (
    <VerifyShell>
      <h1 className="h2">Check a letter</h1>
      <div className="card"><Empty icon={<WifiSlashIcon />} title="You are offline" action={<Btn v="secondary" onClick={() => window.location.reload()}>Try again</Btn>}>Checking a letter needs a connection, so we can compare it with McGeorge’s record.</Empty></div>
    </VerifyShell>
  )
  return (
    <VerifyShell>
      <div className="stack g2xs"><h1 className="h2">Check a letter</h1><p className="body c2">Scan the QR code on the letter, or enter the code printed under it.</p></div>
      <Btn block icon={<ScanIcon />} onClick={() => nav('/verify/K7Q4PX')}>Scan the QR code</Btn>
      <p className="body c2 center">or</p>
      <Field label="Code from the letter" required value={code} onChange={(v) => { setCode(v.toUpperCase().replace(/\s/g, '').slice(0, 6)); setErr(undefined) }} help="6 letters and numbers, under the QR code" error={err} />
      <Btn block v="secondary" onClick={check}>Check</Btn>
    </VerifyShell>
  )
}
/** Halima's employment letter, the version of it that was withdrawn, an acting appointment letter, or a code nobody issued. */
export function LetterResult({ code }: { code: string }) {
  const { s } = useApp()
  const act = appointments(s.requests).map(actingData).find((d) => letterCode(d.letter) === code)
  const res = code === 'K7Q4PX' || act ? 'ok' : code === 'H2W9LD' ? 'withdrawn' : 'no'
  const rows: [string, string][] = res === 'no' ? [['Code you entered', code || '—'], ['Issuer', 'No record']] : act ? [['Document', 'Acting appointment letter'], ['Issued to', `${act.name.split(' ')[0]} ${act.name.split(' ')[1][0]}••• (name partly hidden)`], ['Issued by', 'McGeorge Consulting Ltd, Lagos'], ['Date issued', letterDate(act)], ['Reference', act.letter]] : [['Document', 'Employment letter'], ['Issued to', 'Halima B••• (name partly hidden)'], ['Issued by', 'McGeorge Consulting Ltd, Lagos'], ['Date issued', '20/11/2026'], ['Reference', 'MCG/HR/2026/0145']]
  const [icon, title, text] = res === 'ok' ? [<ShieldCheckIcon weight="fill" />, 'This document is genuine', 'It matches the record WorkMerate HR holds for McGeorge Consulting Ltd.']
    : res === 'withdrawn' ? [<WarningIcon />, 'This document has been withdrawn', 'McGeorge Consulting Ltd withdrew this letter on 21/11/2026 and issued a new one. Ask the holder for the current version.']
      : [<XCircleIcon weight="fill" />, 'We could not verify this document', 'The code does not match any document we issued. It may have been changed or copied. Contact the issuer before you rely on it.']
  return (
    <VerifyShell>
      <div className="card stack gmd">
        <div className="stack gsm center careers-done"><span className={`ring ${res === 'ok' ? 'success' : res === 'withdrawn' ? 'warning' : 'error'}`}>{icon}</span><h1 className="h3">{title}</h1><p className="body c2 num">{text}</p></div>
        <Details variant="stacked" rows={rows.map(([a, b]) => [a, <span className="num">{b}</span>])} />
        <p className="small c2 center num">Checked 22/12/2026, {res === 'ok' ? '10:14' : res === 'no' ? '10:16' : '10:18'} WAT · verify.workmerate.com</p>
        {res === 'no' && <p className="small c2 center">Report a problem: verify@workmerate.com</p>}
      </div>
      {res === 'ok' && <Alert tone="info"><span className="num">This page confirms the letter is real. It does not show what it says. Compare the reference and date with the paper, and call McGeorge HR on {COMPANY.hrPhone} to confirm figures such as salary.</span></Alert>}
      <Btn block v="secondary" icon={<ScanIcon />} to="/verify">Check another document</Btn>
    </VerifyShell>
  )
}

/* ---------------- V4 The shared tender pack ---------------- */
const FILES: [string, string][] = [
  ['Certificate of incorporation', 'CAC · RC 1184207 · 1 PDF'], ['Tax clearance 2024–2026', 'Lagos State IRS · 3 PDFs'], ['PenCom compliance certificate', 'Valid until 31/12/2026'], ['NSITF compliance certificate', 'Valid until 07/12/2027'],
  ['ITF compliance certificate', 'Valid until 31/03/2027'], ['BPP registration (IRR)', 'Valid until 01/02/2027'], ['Audited accounts 2023–2025', '3 PDFs'],
]
const Stop = ({ title, text, again }: { title: string; text: string; again?: () => void }) => (
  <CareersShell page pack>
    <Hero tone="error" icon={<XCircleIcon weight="fill" />} title={title}><span className="num">{text}</span></Hero>
    {again && <Btn block v="secondary" onClick={again}>Use another email</Btn>}
  </CareersShell>
)
export function SharedPack() {
  const { id } = useParams()
  const { s, set } = useApp()
  const [email, setEmail] = useState('')
  const [err, setErr] = useState<string>()
  const [at, setAt] = useState<'ask' | 'open' | 'blocked'>('ask')
  const own = packOf(s.flags, id), st = own && packState(s.flags, own), dec = own && packDec(s.flags, own)
  const pack = s.flags['md:tender'] as { withdrawn?: boolean } | undefined
  const to = (own?.to ?? (s.flags['compliance:tender'] as { to?: string } | undefined)?.to ?? TENDER.to).toLowerCase()
  const buyer = own?.buyer ?? 'FCT Water Board', until = own ? packUntil(own) : TENDER.until, key = own?.id ?? 'fct'
  const files: [string, string][] = own ? own.reqs.map((r) => { const d = reqDoc(s.flags, r); return [r.t, [d && d.files > 1 ? `${d.files} files` : '1 file', d?.until && `valid until ${d.until}`].filter(Boolean).join(' · ')] }) : FILES
  const record = (kind: ShareVisit['kind']) => set((p) => ({ flags: withVisit(p.flags, { t: Date.now(), kind, email: kind === 'blocked' ? maskEmail(email.trim().toLowerCase()) : to }, key) }))
  if (id === 'fct-late') return <Stop title="This link has expired" text={`It worked until ${TENDER.until}. If you still need the documents, ask McGeorge Consulting Ltd for a new link.`} />
  if (own ? st !== 'approved' : id !== 'fct' || pack?.withdrawn) return <Stop title="This link no longer works" text={id === 'fct' || st === 'withdrawn' ? `McGeorge Consulting Ltd withdrew it on ${dec?.withdrawn?.at.slice(0, 10) ?? '12/12/2026'}. If you still need the documents, ask them for a new link.` : 'Check the link in your email, or ask McGeorge Consulting Ltd for a new one.'} />
  if (at === 'blocked') return <Stop title="This link is not for you" text="It only opens for the email McGeorge Consulting Ltd sent it to. They have been notified someone else tried it." again={() => { setEmail(''); setAt('ask') }} />
  if (at === 'ask') {
    const open = () => { const e = email.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(e)) { setErr('Enter an email address like name@example.com.'); return } const ok = e === to; record(ok ? 'open' : 'blocked'); setAt(ok ? 'open' : 'blocked') }
    return (
      <CareersShell page pack>
        <div className="stack g2xs"><h1 className="h2">Tender pack for {buyer}</h1><p className="body c2">Shared by McGeorge Consulting Ltd. Enter the email this link was sent to.</p></div>
        {!s.online && <Alert tone="warning" title="You are offline">Connect to open the pack.</Alert>}
        <Field label="Your email" required type="email" value={email} onChange={(v) => { setEmail(v); setErr(undefined) }} error={err} autoComplete="email" />
        <Btn block onClick={open} disabled={!s.online}>Open the pack</Btn>
      </CareersShell>
    )
  }
  return (
    <CareersShell page pack>
      <div className="stack g2xs"><h1 className="h2">Tender pack for {buyer}</h1><p className="body c2 num">Works until {until} · your visits are recorded</p></div>
      <div className="list card flush">
        {files.map(([t, sub], i) => (
          <button type="button" key={i} className="lrow" onClick={() => review('tender-file', `${key}:${i}`, undefined, own?.viewOnly)}>
            <span className="lead plain"><FileTextIcon /></span><span className="t"><span className="n num">{t}</span><span className="s num">{sub}</span></span><CaretRightIcon className="c2" aria-hidden />
          </button>
        ))}
      </div>
      <p className="small c2 num">Every page is watermarked “{own?.mark ?? 'For FCT Water Board tender FCTWB/PS/2026/044 only'}”.</p>
      {own?.viewOnly ? <p className="small c2">These documents can be read here. Downloads are not allowed.</p> : <Btn block onClick={() => { record('download'); download('tender-pack', key) }}>Download all (ZIP)</Btn>}
    </CareersShell>
  )
}
