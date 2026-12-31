// HR manager · Letters: issue a letter without a request, and the letters issued that way (no Figma frame; RESERVATIONS).
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, DownloadSimpleIcon, ProhibitIcon, SignatureIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, RadioCards, Select, Skeleton } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { LETTER_DAY, LETTER_KINDS, letterSubject, letterText, newLetters, type LetterKind, type NewLetter } from '../../data/hrLetters'
import { contractOf, grossOf } from '../../data/contracts'
import { letterCode } from '../../docs/catalog/base'
import { review } from '../../docs'
import { ResultHead, nowTime } from '../common'
import { ReasonSheet } from './parts'
import { useDirectory } from './useDirectory'
import { useHr } from './state'

export function IssueLetter() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const dir = useDirectory()
  const [q] = useSearchParams()
  const from = q.get('staff') ?? ''
  const [staff, setStaff] = useState(from)
  const [kind, setKind] = useState<LetterKind>('salary')
  const [to, setTo] = useState('')
  const [org, setOrg] = useState('')
  const [purpose, setPurpose] = useState('')
  const [text, setText] = useState('')
  const [own, setOwn] = useState(false)
  const [tried, setTried] = useState(false)
  const people = dir ? dir.directory(h.s.flags) : []
  const person = people.find((p) => p.id === staff)
  // Normal monthly pay, as on the staff record: without the December leave allowance.
  const gross = (id: string, no: string) => { const c = contractOf(h.s.flags, id), l = dir?.lineOf(no); return c?.pay ? grossOf(c.pay) : l ? l.basic + l.housing + l.transport + l.other : undefined }
  const made = person ? letterText(kind, { ...person, gross: gross(person.id, person.staffId) }, purpose) : ''
  // The text follows the choices above it until HR edits it.
  useEffect(() => { if (!own) setText(made) }, [made, own])
  const back = from ? `/hr/staff/${from}` : '/hr/letters'
  const issue = () => {
    setTried(true)
    if (!person || !to.trim() || !org.trim() || !text.trim()) return
    const list = newLetters(h.s.flags), k = LETTER_KINDS.find((x) => x.value === kind)!
    const l: NewLetter = {
      id: `new-${Date.now().toString(36)}`, staffId: person.staffId, initials: person.initials, who: person.name, role: person.title, letter: k.name, to: [to.trim(), org.trim()],
      subject: letterSubject(kind, person.name), body: text.trim(), ref: `MCG/HR/2026/${String(190 + list.length).padStart(4, '0')}`, date: LETTER_DAY, at: `${LETTER_DAY}, ${nowTime()}`,
    }
    h.put('letters', [l, ...list])
    nav(`/hr/letters/${l.id}`, { replace: true, state: { issued: true } })
  }
  const buttons = <><Btn v="secondary" onClick={() => nav(back)}>Cancel</Btn><Btn icon={<SignatureIcon />} disabled={!h.s.online} onClick={issue}>Issue letter</Btn></>
  return (
    <Page title="Issue a letter" back={back} backLabel={from && person ? person.name : 'Letters'} width="form" sub="Your signature and a registry number are added when you issue it. The letter is filed in the staff member’s file."
      bar={<div className={mobile ? 'row gsm ap-bar' : 'row gsm'}>{buttons}</div>}>
      {!dir ? <Skeleton lines={5} /> : (
        <section className={mobile ? 'card pad-xl stack gmd' : 'stack gmd'}>
          <Select label="Staff member" required value={staff} onChange={(v) => { setStaff(v); setOwn(false) }} placeholder="Select a staff member" error={tried && !person ? 'Select a staff member.' : undefined}
            options={people.map((p) => ({ value: p.id, label: p.name, sub: `${p.title} · ${p.branch} · ${p.staffId}` }))} />
          <RadioCards name="letter-kind" value={kind} onChange={(v) => { setKind(v as LetterKind); setOwn(false) }} options={LETTER_KINDS} />
          <div className="form-grid">
            <Field label="Addressed to" required value={to} onChange={setTo} placeholder="The Branch Manager" error={tried && !to.trim() ? 'Enter who the letter is addressed to.' : undefined} />
            <Field label="Organisation and address" required value={org} onChange={setOrg} placeholder="GTBank, Bompai Road, Kano" error={tried && !org.trim() ? 'Enter the organisation.' : undefined} />
            <Field className="full" label="Purpose" optional value={purpose} onChange={(v) => { setPurpose(v); setOwn(false) }} placeholder="Visa application" maxLength={80} />
            <div className="full"><Field label="Letter text" required multiline maxLength={1000} count value={text} onChange={(v) => { setText(v); setOwn(true) }} help="Filled in from the staff record. You can edit it." error={tried && person && !text.trim() ? 'Enter the letter text.' : undefined} /></div>
          </div>
        </section>
      )}
    </Page>
  )
}

/** A letter issued from the form: what it says, a copy to download, and Withdraw. */
export function NewLetterPage({ id, fresh }: { id: string; fresh?: boolean }) {
  const h = useHr()
  const mobile = useIsMobile()
  const [dlg, setDlg] = useState(false)
  const list = newLetters(h.s.flags), l = list.find((x) => x.id === id)
  if (!l) return <Navigate to="/hr/letters?tab=issued" replace />
  const first = l.who.split(' ')[0]
  const btns = <>
    {!l.withdrawn && <Btn block={mobile} v="danger-outline" icon={<ProhibitIcon />} disabled={!h.s.online} onClick={() => setDlg(true)}>Withdraw</Btn>}
    <Btn block={mobile} icon={<DownloadSimpleIcon />} onClick={() => review('hr-letter', l.id)}>Download PDF</Btn>
  </>
  return (
    <Page title={l.letter} back={`/hr/letters?tab=${l.withdrawn ? 'withdrawn' : 'issued'}`} backLabel="Letters" width="form" noHeading={fresh && !l.withdrawn}
      bar={<div className={mobile ? 'stack gsm' : 'row gsm'}>{btns}</div>}>
      {l.withdrawn ? <Alert tone="error" title="Withdrawn"><span className="num">Withdrawn on {l.withdrawn.on}. {l.withdrawn.why}</span></Alert>
        : fresh ? <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title={`Letter issued to ${l.who}`}>{first} is notified by app and email, and can download it under My letters.</ResultHead>
          : <div><Badge tone="success">Issued</Badge></div>}
      <Details variant="stacked-boxed" rows={[['Staff member', <span className="num">{l.who} · {l.role} · {l.staffId}</span>], ['Registry number', <span className="num">{l.ref}</span>], ['Issued', <span className="num">{l.at} by Funke Adeyemi</span>], ['Addressed to', `${l.to[0]}, ${l.to[1]}`], ['Letter text', <span className="num">{l.body}</span>], ['Check code', <span className="num">{letterCode(l.ref)} at verify.workmerate.com</span>]]} />
      {dlg && <ReasonSheet danger title={`Withdraw ${l.ref}?`} text={`Anyone who scans this letter will see that it was withdrawn. ${first} is notified. You cannot undo this, but you can issue a new letter.`} button="Withdraw letter" onClose={() => setDlg(false)}
        onDone={(why) => { h.put('letters', list.map((x) => (x.id === id ? { ...x, withdrawn: { why, on: LETTER_DAY } } : x))); setDlg(false); h.toast('Letter withdrawn. Anyone who scans it now sees it is withdrawn.') }} />}
    </Page>
  )
}
