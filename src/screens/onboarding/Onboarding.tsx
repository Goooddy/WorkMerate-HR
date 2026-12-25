import { usePresence, usePresenceKnown } from '../../store/sync'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, CheckIcon, FileTextIcon, DownloadSimpleIcon, XIcon, InfoIcon } from '@phosphor-icons/react'
import { Alert, Btn, Check, DateField, Details, Field, Progress, RadioCards, Select, TextLink, cx } from '../../components/ui'
import { ContactHrSheet } from '../auth/Activate'
import { useApp } from '../../store/app'
import { STATE_OPTIONS, lgaOptions } from '../../data/places'
import { download, review } from '../../docs'
import { HR_CHECKS, HR_DETAILS, PHOTO_NOTE, onbKeyOf, type DetailsBack } from '../../data/onboarding'
import { Again } from '../../components/Again'

const STEPS = ['About you', 'IDs for payroll', 'Pension', 'Bank account', 'Documents', 'Your choices', 'Sign', 'Check and send']

export interface Onb {
  done: number // steps completed
  sent?: 'sent' | 'returned' | 'resent'
  sentAt?: number
  f: Record<string, string>
  later: { guarantor: boolean; medical: boolean }
  agree: boolean
}
const DEFAULT: Onb = {
  done: 0,
  f: {
    name: 'Aisha Lawal', dob: '14/02/1999', phone: '+234 803 214 7765', email: 'aisha.lawal@gmail.com', street: '22 Ahmadu Bello Way',
    state: 'Kano', lga: 'Tarauni', kin: 'Musa Lawal', kinEmail: 'musa.lawal@gmail.com', kinRel: 'Father', kinPhone: '+234 805 330 1182',
    bvn: '22198743561', nin: '70123456789', tin: '', rsa: 'yes', pin: 'PEN100938274651', pfa: 'Stanbic IBTC Pension Managers',
    bank: 'GTBank', acct: '0123444412', hospital: 'Kano Clinic, Zoo Road', nhf: 'yes', sign: 'Aisha Lawal', bvnChoice: '',
  },
  later: { guarantor: true, medical: true },
  agree: true,
}

export function useOnb() {
  const { flag, setFlag, account } = useApp()
  const key = onbKeyOf(account?.email ?? null)
  // Funke's side is linked to Aisha's own form only, not to the returned-form login's copy.
  const linked = key === 'onb'
  const hr = linked ? flag<DetailsBack>(HR_DETAILS) : undefined
  const o: Onb = { ...DEFAULT, ...(flag<Onb>(key) ?? {}) }
  // Funke may answer before her device has heard that Aisha sent the form: her answer still counts.
  if (o.sent && hr?.status === 'returned') o.sent = 'returned'
  const save = (p: Partial<Onb>) => setFlag(key, { ...o, ...p })
  const setHr = (v: DetailsBack | undefined) => { if (linked) setFlag(HR_DETAILS, v) }
  /** Back to where this login begins, on Funke's side too. */
  const start = account?.seed?.[key] as Partial<Onb> | undefined
  const restart = () => { setFlag(key, start); setHr(undefined); if (linked) setFlag(HR_CHECKS, undefined) }
  const moved = o.sent !== start?.sent || (!o.sent && o.done > 0)
  return { o, save, hr, setHr, restart, moved }
}

function CareersLayout({ step, children, wide }: { step?: number; children: ReactNode; wide?: boolean }) {
  const { restart, moved } = useOnb()
  const { toast } = useApp()
  const nav = useNavigate()
  return (
    <div className="onb">
      <header className="onb-head"><span className="mini-logo" style={{ width: 28, height: 28, fontSize: 14, color: '#fff' }}>M</span><span className="label">McGeorge Consulting Ltd</span></header>
      <div className={cx('onb-body', !step && 'single', wide && 'wide')}>
        {step && (
          <ol className="onb-steps only-desktop" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className={cx(i + 1 === step && 'on', i + 1 < step && 'done')} aria-current={i + 1 === step ? 'step' : undefined}>
                <span className="n">{i + 1 < step ? <CheckIcon size={14} weight="bold" /> : i + 1}</span><span>{s}</span>
              </li>
            ))}
          </ol>
        )}
        <main className="onb-main">
          {step && (
            <div className="stack gsm only-mobile">
              <span className="small c2">Step {step} of 8 · {STEPS[step - 1]}</span>
              <Progress value={(step / 8) * 100} label={`Step ${step} of 8`} />
            </div>
          )}
          {children}
          {!step && moved && <p className="center"><Again onClick={() => { restart(); nav('/onboarding'); window.scrollTo(0, 0); toast('This login is back at its first page.') }} /></p>}
        </main>
      </div>
      <p className="small c2 center" style={{ padding: 'var(--inset-xl) 0' }}>Hiring with WorkMerate HR</p>
    </div>
  )
}

function Head({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="stack gsm"><h1 className="h1">{title}</h1>{children && <p className="body c2">{children}</p>}</div>
}

function Nav({ step, draft, onNext, nextLabel = 'Continue', noLater, disabled }: { step: number; /** what is typed so far, kept by Save and finish later */ draft: Partial<Onb>; onNext: () => void; nextLabel?: string; noLater?: boolean; disabled?: boolean }) {
  const nav = useNavigate()
  const { o, save } = useOnb()
  const { toast, signOut } = useApp()
  return (
    <div className="stack gsm">
      <Btn block onClick={onNext} disabled={disabled}>{nextLabel}</Btn>
      {step > 1 && <Btn block v="secondary" onClick={() => nav(`/onboarding/step/${step - 1}`)}>Back</Btn>}
      {!noLater && <Btn block v="tertiary" onClick={() => { save({ ...draft, done: Math.max(o.done, step - 1) }); toast('Saved. Sign in again to continue.'); signOut(); nav('/sign-in') }}>Save and finish later</Btn>}
    </div>
  )
}

function Attachment({ name, meta, sign, own, onRemove }: { name: string; meta: string; /** the tester's own file: it is never uploaded, so there is nothing to download */ own?: boolean; /** something to read before signing */ sign?: boolean; onRemove?: () => void }) {
  const { toast } = useApp()
  return (
    <div className="file-row">
      <span className="chip"><FileTextIcon /></span>
      <span className="stack g2xs grow" style={{ minWidth: 0 }}><span className="label ellipsis">{name}</span><span className="small c2">{meta}</span></span>
      {!own && <button className="icon-btn" aria-label={`Download ${name}`} onClick={() => (sign ? review : download)('own-file', name)}><DownloadSimpleIcon /></button>}
      {onRemove && <button className="icon-btn" aria-label={`Remove ${name}`} onClick={onRemove}><XIcon /></button>}
    </div>
  )
}

/** /onboarding — welcome, welcome back, sent to HR, or one thing to fix */
export function OnboardingStart() {
  const { o, save, hr, setHr } = useOnb()
  const nav = useNavigate()
  const [contact, setContact] = useState(false)
  const [photo, setPhoto] = useState('')
  const [photoErr, setPhotoErr] = useState('')
  const pick = (file: File) => {
    if (!file.type.startsWith('image/')) { setPhotoErr('Select a photo, such as a JPG or PNG file.'); return }
    setPhoto(file.name); setPhotoErr('')
  }
  if (o.sent === 'returned') {
    return (
      <CareersLayout>
        <Head title="One item needs correcting">Funke Adeyemi in HR checked your details. All other details are correct.</Head>
        <Details variant="stacked-boxed" rows={[['Corrections required', 'Passport photo'], ['Funke’s note', hr?.note ?? PHOTO_NOTE]]} />
        <Attachment name="Passport photo.jpg" meta="Returned on 27/04/2026" />
        {photo && (
          <div className="stack gsm">
            <h2 className="h4">New photo</h2>
            <Attachment name={photo} meta="Ready to send" own onRemove={() => setPhoto('')} />
          </div>
        )}
        <div className="stack gsm">
          {photo
            ? <Btn block onClick={() => { save({ sent: 'resent' }); setHr({ status: 'resent' }); nav('/onboarding/sent') }}>Send to HR</Btn>
            : <PhotoBtn onFile={pick} />}
          {photoErr && <span className="small ce" role="alert">{photoErr}</span>}
          <Btn block v="secondary" onClick={() => setContact(true)}>Contact HR</Btn>
        </div>
        {contact && <ContactHrSheet onClose={() => setContact(false)} />}
      </CareersLayout>
    )
  }
  if (o.sent) return <Navigate to="/onboarding/sent" replace />
  if (o.done > 0) {
    const next = Math.min(o.done + 1, 8)
    return (
      <CareersLayout>
        <div className="stack gsm">
          <span className="small c2">Step {next} of 8 · {STEPS[next - 1]}</span>
          <Progress value={(o.done / 8) * 100} />
        </div>
        <Head title="Welcome back, Aisha">You have done {o.done} of 8 steps. Continue where you stopped.</Head>
        <Details variant="card" rows={STEPS.map((s, i) => [`${i + 1} · ${s}`, i < o.done ? <span className="cs">Done</span> : i === o.done ? <b>Next</b> : <span className="c2">To do</span>])} />
        <Btn block to={`/onboarding/step/${next}`}>Continue: {STEPS[next - 1]}</Btn>
        <p className="small c2 center">Please finish by Thu 30/04/2026 so we can pay you from your first month.</p>
      </CareersLayout>
    )
  }
  return (
    <CareersLayout>
      <div className="hero" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
        <span className="ring success"><CheckCircleIcon /></span>
        <h1 className="h1">Welcome to McGeorge, Aisha</h1>
        <p className="body c2">You start as a sales officer in Kano on Mon 04/05/2026. Before then, complete a few details so we can pay you from your first month. It takes about 15 minutes, and you can stop and continue later.</p>
      </div>
      <div className="stack gsm">
        <h2 className="h4">Information required</h2>
        <Details variant="stacked" className="card" rows={[
          ['Bank Verification Number (BVN) and National Identification Number (NIN)', 'For payroll and tax'],
          ['Your bank account number', 'Where we pay your salary'],
          ['RSA PIN (Retirement Savings Account number), if you have one', 'Your pension account'],
          ['Passport photo', 'A clear photo with a plain background'],
          ['Guarantor forms and medical certificate', 'You can add these later, before your first day'],
        ]} />
      </div>
      <Btn block to="/onboarding/step/1">Start</Btn>
      <p className="small c2 center">Only McGeorge HR and payroll see your details.</p>
    </CareersLayout>
  )
}

const RELS = ['Father', 'Mother', 'Spouse', 'Brother', 'Sister', 'Child', 'Other'].map((v) => ({ value: v, label: v }))
const PFAS = ['ARM Pension Managers', 'Leadway Pensure', 'Stanbic IBTC Pension Managers', 'Premium Pension', 'Access Pensions'].map((v) => ({ value: v, label: v }))
const BANKS = ['Access Bank', 'First Bank', 'GTBank', 'UBA', 'Zenith Bank', 'Fidelity Bank'].map((v) => ({ value: v, label: v }))
const HOSPITALS = ['Kano Clinic, Zoo Road', 'Aminu Kano Teaching Hospital', 'Nassarawa Specialist Clinic'].map((v) => ({ value: v, label: v }))

export function OnboardingStep() {
  const { n } = useParams()
  const step = Math.min(8, Math.max(1, Number(n) || 1))
  const { o, save, setHr } = useOnb()
  const nav = useNavigate()
  const [f, setF] = useState(o.f)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [later, setLater] = useState(o.later)
  const [agree, setAgree] = useState(o.agree)
  const [bvnChecked, setBvnChecked] = useState(o.f.bvn === '22198743561' ? 'ok' : '')
  const [files, setFiles] = useState<string[]>([])
  useEffect(() => { setErrs({}) }, [step])
  const u = (k: string) => (v: string) => { setF({ ...f, [k]: v }); setErrs({ ...errs, [k]: '' }) }
  const go = (extra?: Partial<Onb>) => { save({ f, later, agree, done: Math.max(o.done, step), ...extra }); nav(step === 8 ? '/onboarding/sent' : `/onboarding/step/${step + 1}`) }
  const draft = { f, later, agree }
  const need = (keys: string[]) => {
    const e: Record<string, string> = {}
    keys.forEach((k) => { if (!f[k]?.trim()) e[k] = 'This is needed.' })
    setErrs(e)
    return Object.keys(e).length === 0
  }

  if (step === 1) return (
    <CareersLayout step={1}>
      <Head title="About you">These details were taken from your application. Please check them and add any missing information.</Head>
      <div className="form-grid">
        <Field label="Full name" required value={f.name} onChange={u('name')} error={errs.name} />
        <DateField dob max={new Date(2026, 11, 4)} label="Date of birth" required value={f.dob} onChange={u('dob')} error={errs.dob} />
        <Field label="Phone" required type="tel" value={f.phone} onChange={u('phone')} error={errs.phone} />
        <Field label="Personal email" required type="email" value={f.email} onChange={u('email')} error={errs.email} />
        <p className="full body c2">Home address</p>
        <Field className="full" label="Street address" required value={f.street} onChange={u('street')} error={errs.street} />
        <Select label="State" required value={f.state} onChange={(v) => { setF({ ...f, state: v, lga: v === f.state ? f.lga : '' }); setErrs({ ...errs, state: '' }) }} options={STATE_OPTIONS} title="State" help="Your income tax goes to the state you live in" />
        <Select label="Local Government Area (LGA)" required value={f.lga} onChange={u('lga')} options={lgaOptions(f.state)} title={`Local Government Area (LGA) in ${f.state}`} error={errs.lga} />
        <p className="full body c2">Next of kin</p>
        <Field label="Name" required value={f.kin} onChange={u('kin')} error={errs.kin} />
        <Field label="Email" required type="email" value={f.kinEmail} onChange={u('kinEmail')} error={errs.kinEmail} />
        <Select label="Relationship" required value={f.kinRel} onChange={u('kinRel')} options={RELS} />
        <Field label="Phone" required type="tel" value={f.kinPhone} onChange={u('kinPhone')} error={errs.kinPhone} />
      </div>
      <Nav draft={draft} step={1} onNext={() => need(['name', 'dob', 'phone', 'email', 'street', 'lga', 'kin', 'kinEmail', 'kinPhone']) && go()} />
    </CareersLayout>
  )

  if (step === 2) {
    const mismatch = bvnChecked === 'mismatch'
    return (
      <CareersLayout step={2}>
        <Head title="IDs for payroll">We check these with the official records, so your name must match.</Head>
        <div className="stack glg">
          <Field label="Bank Verification Number (BVN)" required inputMode="numeric" maxLength={11} value={f.bvn}
            onChange={(v) => { u('bvn')(v.replace(/\D/g, '')); setBvnChecked('') }}
            error={errs.bvn || (mismatch ? 'This BVN is in the name Aishat Lawal, not Aisha Lawal.' : undefined)}
            help={bvnChecked === 'ok' ? <span className="cs">Checked: matches Aisha Lawal</span> : 'Enter the 11 digits'} />
          <Field label="National Identification Number (NIN)" required inputMode="numeric" maxLength={11} value={f.nin} onChange={(v) => u('nin')(v.replace(/\D/g, ''))}
            error={errs.nin} help={f.nin.length === 11 ? <span className="cs">Checked: matches Aisha Lawal</span> : 'Enter the 11 digits'} />
          <Field label="Tax ID (TIN)" optional value={f.tin} onChange={u('tin')} help="If you do not have one, leave this blank. HR will obtain it using your NIN." />
          {mismatch && (
            <div className="stack gsm">
              <span className="label">Is Aishat Lawal your correct name?</span>
              <RadioCards name="bvnc" value={f.bvnChoice} onChange={(v) => { u('bvnChoice')(v); if (v === 'typo') setF({ ...f, bvnChoice: v, bvn: '' }) }} options={[
                { value: 'me', label: 'Yes, this is my name', sub: 'HR will request a letter from your bank or a sworn statement to match the names' },
                { value: 'typo', label: 'No, I entered it incorrectly', sub: 'Check the 11 digits and enter them again' },
              ]} />
              {errs.bvnChoice && <span className="small ce">{errs.bvnChoice}</span>}
            </div>
          )}
        </div>
        <Nav draft={draft} step={2} onNext={() => {
          const e: Record<string, string> = {}
          if (f.bvn.length !== 11) e.bvn = 'Enter the 11-digit BVN.'
          if (f.nin.length !== 11) e.nin = 'Enter the 11-digit NIN.'
          if (Object.keys(e).length) { setErrs(e); return }
          if (f.bvn !== '22198743561' && !mismatch) { setBvnChecked('mismatch'); return }
          if (mismatch && f.bvnChoice !== 'me') { setErrs({ bvnChoice: 'Choose an answer to continue.' }); return }
          if (bvnChecked !== 'ok' && !mismatch) setBvnChecked('ok')
          go()
        }} />
        <p className="small c3 center">Prototype: change the BVN to any other 11 digits to see a name that does not match.</p>
      </CareersLayout>
    )
  }

  if (step === 3) return (
    <CareersLayout step={3}>
      <Head title="Pension">Each month 8% of your pay and McGeorge’s 10% go into your pension account (RSA).</Head>
      <RadioCards name="rsa" value={f.rsa} onChange={u('rsa')} options={[
        { value: 'yes', label: 'I have an RSA PIN (Retirement Savings Account number)', sub: 'From a previous job or your NYSC year' },
        { value: 'no', label: 'I do not have one yet', sub: 'HR helps you open one with the PFA you choose' },
      ]} />
      <div className="form-grid">
        {f.rsa === 'yes' && <Field label="RSA PIN" required value={f.pin} onChange={(v) => u('pin')(v.toUpperCase())} error={errs.pin} help="PEN followed by 12 digits" />}
        <Select label="Pension fund administrator (PFA)" required value={f.pfa} onChange={u('pfa')} options={PFAS} />
      </div>
      <Nav draft={draft} step={3} onNext={() => {
        if (f.rsa === 'yes' && !/^PEN\d{12}$/.test(f.pin)) { setErrs({ pin: 'Enter the 15-character RSA PIN, like PEN100938274651.' }); return }
        go()
      }} />
    </CareersLayout>
  )

  if (step === 4) return (
    <CareersLayout step={4}>
      <Head title="Bank account">The account for your salary, paid on the 25th of each month. It must be in your name.</Head>
      <div className="form-grid">
        <Select label="Bank" required value={f.bank} onChange={u('bank')} options={BANKS} />
        <Field label="Account number" required inputMode="numeric" maxLength={10} value={f.acct} onChange={(v) => u('acct')(v.replace(/\D/g, ''))}
          error={errs.acct} help={f.acct.length === 10 ? <span className="cs">Account name: AISHA LAWAL</span> : 'Enter the 10-digit account number'} />
      </div>
      <Alert tone="info">We checked the name with your bank. If it is wrong, check the number or choose another bank.</Alert>
      <Nav draft={draft} step={4} onNext={() => { if (f.acct.length !== 10) { setErrs({ acct: 'Enter the 10-digit account number.' }); return } go() }} />
    </CareersLayout>
  )

  if (step === 5) return (
    <CareersLayout step={5}>
      <Head title="Documents">Your certificates came with your application. Add your passport photo, then the rest now or later.</Head>
      <div className="stack gsm">
        <h2 className="h4">Added</h2>
        <Attachment name="Passport photo.jpg" meta="JPG · uploaded 24/04/2026" />
        <Attachment name="BSc Marketing certificate.pdf" meta="From your application" />
        <Attachment name="NYSC certificate.pdf" meta="From your application" />
        {files.map((x) => <Attachment key={x} name={x} meta="Just added" own onRemove={() => setFiles(files.filter((y) => y !== x))} />)}
      </div>
      <div className="card stack gmd">
        <h2 className="h4">Guarantor forms (2)</h2>
        <p className="body c2">These must be signed by two people who know you: a civil servant of Grade 10 or above, and a business owner or professional.</p>
        <div className="btn-row stack-mobile">
          <DownloadBtn label="Download guarantor form (PDF)" />
          <UploadBtn label="Upload signed forms" onFile={(x) => { setFiles([...files, x]); setLater({ ...later, guarantor: false }) }} />
        </div>
        <Check checked={later.guarantor} onChange={(v) => setLater({ ...later, guarantor: v })}>I will add these later, by Fri 01/05/2026</Check>
      </div>
      <div className="card stack gmd">
        <h2 className="h4">Medical fitness certificate</h2>
        <p className="body c2">From any government hospital, dated in the last 3 months. Only the HR staff McGeorge names can see it.</p>
        <div className="btn-row stack-mobile"><UploadBtn label="Upload certificate" onFile={(x) => { setFiles([...files, x]); setLater({ ...later, medical: false }) }} /></div>
        <Check checked={later.medical} onChange={(v) => setLater({ ...later, medical: v })}>I will add this later, by Fri 01/05/2026</Check>
      </div>
      {o.sent
        ? <Btn block onClick={() => { save(draft); nav('/onboarding/sent') }}>Send to HR</Btn>
        : <Nav draft={draft} step={5} onNext={() => go()} />}
    </CareersLayout>
  )

  if (step === 6) return (
    <CareersLayout step={6}>
      <Head title="Your choices">Health insurance starts on your first day. National Housing Fund (NHF) is optional.</Head>
      <div className="stack gmd">
        <h2 className="h4">Health insurance (HMO)</h2>
        <Details variant="stacked-boxed" rows={[['Plan', 'Hygeia HMO · Silver · paid by McGeorge']]} />
        <Select label="Your hospital" required value={f.hospital} onChange={u('hospital')} options={HOSPITALS} help="Select one near your home. You can change it once a year." />
      </div>
      <div className="stack gmd">
        <h2 className="h4">National Housing Fund (NHF)</h2>
        <p className="body c2">A savings fund that can help you receive a home loan later. It takes 2.5% of your basic pay each month.</p>
        <RadioCards name="nhf" value={f.nhf} onChange={u('nhf')} options={[
          { value: 'yes', label: 'Yes, join NHF', sub: 'You can stop at any time in Me › NHF' },
          { value: 'no', label: 'No, not at this time', sub: 'You can join later' },
        ]} />
      </div>
      <Nav draft={draft} step={6} onNext={() => go()} />
    </CareersLayout>
  )

  if (step === 7) return (
    <CareersLayout step={7}>
      <Head title="Read and sign">Open each document before you sign. You receive a copy by email.</Head>
      <div className="stack gsm">
        <Attachment sign name="Employment contract.pdf" meta="PDF · 7 pages" />
        <Attachment sign name="Non-disclosure agreement.pdf" meta="PDF · 2 pages" />
        <Attachment sign name="Staff handbook.pdf" meta="PDF · 24 pages" />
      </div>
      <div className="card stack gmd">
        <h2 className="h4">Your signature</h2>
        <p className="body c2">I have read my employment contract, the non-disclosure agreement (NDA) and the staff handbook, and I agree to them. My typed name is my signature.</p>
        <Check checked={agree} onChange={setAgree}>I have read these documents and agree to be bound by them</Check>
        {errs.agree && <span className="small ce">{errs.agree}</span>}
      </div>
      <Field label="Enter your full name to sign" required value={f.sign} onChange={u('sign')} error={errs.sign}
        help={f.sign.trim().toLowerCase() === f.name.trim().toLowerCase() ? 'Signed 24/04/2026, 10:12' : undefined} />
      <Nav draft={draft} step={7} disabled={!agree} onNext={() => {
        const e: Record<string, string> = {}
        if (!agree) e.agree = 'Select “I agree” to sign.'
        if (f.sign.trim().toLowerCase() !== f.name.trim().toLowerCase()) e.sign = `Enter your full name exactly: ${f.name}.`
        if (Object.keys(e).length) { setErrs(e); return }
        go()
      }} />
    </CareersLayout>
  )

  // step 8
  const sec = (title: string, s: number, rows: [ReactNode, ReactNode][]) => (
    <div className="stack gsm">
      <div className="row"><h2 className="h4 grow">{title}</h2><TextLink to={`/onboarding/step/${s}`}>Edit</TextLink></div>
      <Details variant="stacked-boxed" rows={rows} />
    </div>
  )
  return (
    <CareersLayout step={8}>
      <Head title="Check and send">Please confirm that all details are correct. You can change anything until HR checks it.</Head>
      {sec('About you', 1, [['You', `${f.name} · ${f.dob} · ${f.phone}`], ['Home', `${f.street}, ${f.lga}, ${f.state} State`], ['Next of kin', `${f.kin} (${f.kinRel.toLowerCase()}) · ${f.kinPhone}`]])}
      {sec('IDs for payroll', 2, [['Bank Verification Number (BVN) and National Identification Number (NIN)', f.bvnChoice === 'me' ? 'NIN checked · BVN name to confirm with HR' : 'Both checked'], ['Tax ID', f.tin || 'HR will obtain it']])}
      {sec('Pension', 3, [['Retirement Savings Account (RSA)', f.rsa === 'yes' ? `${f.pfa.replace(' Pension Managers', '')} · PEN••••${f.pin.slice(-4)}` : `HR will open one with ${f.pfa}`]])}
      {sec('Bank account', 4, [['Salary paid into', `${f.bank} ••••${f.acct.slice(-4)} · AISHA LAWAL`]])}
      {sec('Documents', 5, [['Added', files.length ? `Passport photo, 2 certificates, ${files.length} more` : 'Passport photo, 2 certificates'], ['Later', later.guarantor || later.medical ? [later.guarantor && 'Guarantor forms', later.medical && 'medical certificate'].filter(Boolean).join(' and ') + ' by 01/05/2026' : 'Nothing']])}
      {sec('Your choices', 6, [['HMO (health insurance)', `Hygeia Silver · ${f.hospital}`], ['National Housing Fund (NHF)', f.nhf === 'yes' ? 'Joining' : 'Not contributing']])}
      {sec('Signed', 7, [['Documents', 'Contract, non-disclosure agreement (NDA), staff handbook · 24/04/2026']])}
      <Nav draft={draft} step={8} nextLabel="Send to HR" noLater onNext={() => { setHr(undefined); go({ sent: 'sent', sentAt: Date.now() }) }} />
    </CareersLayout>
  )
}

function DownloadBtn({ label }: { label: string }) {
  const { toast } = useApp()
  return <Btn v="secondary" icon={<DownloadSimpleIcon />} onClick={() => download('guarantor-form')}>{label}</Btn>
}
function PhotoBtn({ onFile }: { onFile: (f: File) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <Btn block onClick={() => ref.current?.click()}>Upload a new photo</Btn>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ''; if (x) onFile(x) }} />
    </>
  )
}
function UploadBtn({ label, onFile }: { label: string; onFile: (n: string) => void }) {
  const id = 'up-' + label.replace(/\W/g, '')
  return (
    <>
      <label htmlFor={id} className="btn secondary" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') document.getElementById(id)?.click() }}>{label}</label>
      <input id={id} type="file" hidden onChange={(e) => { const n = e.target.files?.[0]?.name; if (n) onFile(n) }} />
    </>
  )
}

export function OnboardingSent() {
  const { o, save, hr, setHr } = useOnb()
  const accepted = hr?.status === 'accepted'
  const present = usePresence()
  const known = usePresenceKnown()
  const { toast } = useApp()
  const nav = useNavigate()
  // stands in for HR: the first time, HR sends the passport photo back after about 20 seconds
  useEffect(() => {
    // Funke signed in on another device sends it back herself (H19 · 01 – 03).
    if (o.sent !== 'sent' || accepted || !known || present.some((p) => p.persona === 'funke')) return
    const t = setTimeout(() => { save({ sent: 'returned' }); setHr({ status: 'returned', note: PHOTO_NOTE }); toast({ text: 'HR has returned one item for correction: your passport photo.', action: { label: 'View', onClick: () => nav('/onboarding') } }) }, 20000)
    return () => clearTimeout(t)
  })
  if (!o.sent || o.sent === 'returned') return <Navigate to="/onboarding" replace />
  return (
    <CareersLayout>
      <div className="hero" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
        <span className="ring success"><CheckCircleIcon /></span>
        <h1 className="h1">Sent to HR</h1>
        <p className="body c2">Funke Adeyemi in HR checks your details within 2 working days. We will email and text you when they are done.</p>
      </div>
      <div className="stack gsm">
        <h2 className="h4">Your first day</h2>
        <Details variant="stacked-boxed" rows={[['Date', 'Mon 04/05/2026, 08:00'], ['Where', 'McGeorge office, 12 Bompai Road, Kano'], ['Report to', 'HR at reception'], ['Bring', 'Your original certificates and a valid ID']]} />
      </div>
      {(o.later.guarantor || o.later.medical) && (
        <div className="stack gsm">
          <h2 className="h4">Still to add</h2>
          <Details variant="stacked-boxed" rows={[o.later.guarantor && ['Guarantor forms', 'By Fri 01/05/2026'], o.later.medical && ['Medical fitness certificate', 'By Fri 01/05/2026']]} />
          <Btn v="secondary" block to="/onboarding/step/5">Add them now</Btn>
        </div>
      )}
      <Btn v="tertiary" block to="/">Go to my portal</Btn>
      {accepted && <Alert tone="success">Funke Adeyemi in HR has accepted all your details.</Alert>}
      {o.sent === 'sent' && !accepted && !present.some((p) => p.persona === 'funke') && <Alert tone="info" icon={<InfoIcon />}>Prototype: in about 20 seconds HR returns one item, so you can see that screen.</Alert>}
    </CareersLayout>
  )
}
