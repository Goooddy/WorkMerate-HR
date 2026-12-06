// Read and confirm a circular (E10 · 05, E10 · 09) and ask HR about it instead (E10 · 11, E10 · 12).
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, MegaphoneIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Field } from '../../components/ui'
import { useApp } from '../../store/app'
import { fmtDate, TODAY } from '../../data/dates'

export const CIRCULAR = {
  id: 'MCG-ADM-2026-208',
  ref: 'MCG/ADM/2026/208',
  title: 'New closing time for the Kano branch from 04/01/2027',
  from: 'From Adebayo Okafor (MD) · 01/12/2026 · circular MCG/ADM/2026/208',
  body: 'From Monday 04/01/2027 the Kano branch will close at 17:30 instead of 17:00, Monday to Friday. Shift times change to 08:30 – 17:30. Your pay doesn’t change. Speak to your head of department if this causes a problem for you.',
  due: '11/12/2026',
}

export function CircularPage() {
  const { pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const { id } = useParams()
  const confirmed = pflag<string>('circularConfirmed')
  const [read, setRead] = useState(!!confirmed)
  const [err, setErr] = useState(false)
  if (id !== CIRCULAR.id) return <Page title="Memo" back="/memos" backLabel="Memos"><Alert tone="info">This memo isn’t in the prototype yet.</Alert><Btn to="/memos">Back to memos</Btn></Page>
  const confirm = () => {
    if (!read) { setErr(true); return }
    setPflag('circularConfirmed', fmtDate(TODAY))
    toast({ text: 'Thanks. HR can see you’ve read it.', tone: 'success' })
  }
  return (
    <Page title="Circular" back="/memos" backLabel="Memos" width="narrow" noHeading>
      <div className="stack gsm">
        {confirmed ? <Badge tone="success" icon={<CheckCircleIcon weight="fill" />}>Confirmed on {confirmed}</Badge> : <Badge tone="warning">Please confirm by {CIRCULAR.due}</Badge>}
      </div>
      <div className="doc stack gsm">
        <div className="stack g2xs"><h1 className="h3">{CIRCULAR.title}</h1><p className="small c2 num">{CIRCULAR.from}</p></div>
        <p className="body">{CIRCULAR.body}</p>
      </div>
      {confirmed ? (
        <>
          <Check checked onChange={() => {}}>I confirm I have read and understood this circular</Check>
          <Btn block to="/memos">Back to memos</Btn>
        </>
      ) : (
        <>
          <div className="stack gxs">
            <Check checked={read} onChange={(v) => { setRead(v); setErr(false) }}>I confirm I have read and understood this circular</Check>
            {err && <span className="small ce">Tick the box to confirm.</span>}
          </div>
          <p className="small c2">Confirming means you’ve read it, not that you agree. If something worries you, ask HR first — you can confirm after.</p>
          <div className="stack gsm">
            <Btn block onClick={confirm} disabled={!read}>Confirm</Btn>
            <Btn block v="secondary" onClick={() => nav(`/memos/${CIRCULAR.id}/ask`)}>Ask HR a question</Btn>
          </div>
        </>
      )}
    </Page>
  )
}

export function CircularAsk() {
  const { setPflag, toast } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')
  const send = () => {
    if (!q.trim()) { setErr('Write your question.'); return }
    setPflag('circularQuestion', q)
    toast('Sent to Funke Adeyemi (HR). Her reply comes to your memos.')
    nav(`/memos/${CIRCULAR.id}`, { replace: true })
  }
  return (
    <Page title="Ask HR" back={`/memos/${CIRCULAR.id}`} backLabel="Circular" width="narrow" bar={<Btn block onClick={send}>Send to HR</Btn>}>
      <Badge tone="warning">About circular {CIRCULAR.ref}</Badge>
      <div className="doc stack g2xs"><h2 className="h3">{CIRCULAR.title}</h2><p className="small c2 num">{CIRCULAR.from}</p></div>
      <Field label="Your question" required multiline maxLength={200} count value={q} onChange={(v) => { setQ(v); setErr('') }} error={err}
        placeholder="I collect my son from school at 17:15. Can I start at 07:30 instead so I can still leave at 17:00?" />
    </Page>
  )
}
