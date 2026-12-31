// Read and confirm a circular (E10 · 05, E10 · 09), ask HR about it instead (E10 · 11, E10 · 12)
// and HR's reply in her memos (E17 · 04, Figma 17/12).
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, MegaphoneIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Check, Details, Field } from '../../components/ui'
import { useApp } from '../../store/app'
import { HrDocPage } from './HrDocs'
import { Memo087Page } from './Memo087'
import { fmtDate, TODAY } from '../../data/dates'
import { DECIDE_AFTER, type Req } from '../../data/requests'

export const CIRC_Q = 'I collect my son from school at 17:15. Can I start at 07:30 instead so I can still leave at 17:00?'
export const CIRC_REPLY = 'Yes. From 04/01/2027 you can work 07:30 – 16:30, Monday to Friday. Bala Usman has agreed and your roster will show it.'
export const circQuestion = (rs: Req[]) => rs.find((r) => r.id === 'CQ-0208' && r.persona === 'halima')
/** The request Halima's question lives in, so HR (H18 · 01) can answer it and her memos show the reply. */
export function circRequest(q: string, data: Record<string, unknown>, status: 'waiting' | 'done' = 'waiting') {
  return {
    id: 'CQ-0208', persona: 'halima' as const, type: 'question' as const, title: 'Question about circular MCG/ADM/2026/208',
    sub: `${q.slice(0, 60)} · ${status === 'done' ? 'HR replied' : 'with Funke Adeyemi'}`, status, created: '04/12/2026', waitingOn: 'With HR',
    to: '/memos/MCG-ADM-2026-208/reply', data: { circular: true, stage: 'hr', q, reply: CIRC_REPLY, repliedAt: '04/12/2026, 16:05', ...data },
  }
}

export const CIRCULAR = {
  id: 'MCG-ADM-2026-208',
  ref: 'MCG/ADM/2026/208',
  title: 'New closing time for the Kano branch from 04/01/2027',
  from: 'From Adebayo Okafor (MD) · 01/12/2026 · circular MCG/ADM/2026/208',
  body: 'From Monday 04/01/2027 the Kano branch will close at 17:30 instead of 17:00, Monday to Friday. Shift times change to 08:30 – 17:30. Your pay does not change. Speak to your head of department if this causes a problem for you.',
  due: '11/12/2026',
}

export function CircularPage() {
  const { pflag, setPflag, toast } = useApp()
  const nav = useNavigate()
  const { id } = useParams()
  const confirmed = pflag<string>('circularConfirmed')
  const [read, setRead] = useState(!!confirmed)
  const [err, setErr] = useState(false)
  if (id === '087') return <Memo087Page from="me" />
  if (id?.startsWith('hr-')) return <HrDocPage n={id.slice(3)} back="/memos" />
  if (id !== CIRCULAR.id) return <Page title="Internal Memo" back="/memos" backLabel="Memos"><Alert tone="info">This memo could not be found. It may have been addressed to another person.</Alert><Btn to="/memos">Back to memos</Btn></Page>
  const confirm = () => {
    if (!read) { setErr(true); return }
    setPflag('circularConfirmed', fmtDate(TODAY))
    toast({ text: 'Thank you. HR can see you have read it.', tone: 'success' })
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
            {err && <span className="small ce">Select the box to confirm.</span>}
          </div>
          <p className="small c2">Confirming means you have read it, not that you agree. If you have a concern, contact HR first. You can confirm afterwards.</p>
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
  const { s, setPflag, toast, addRequest, updateRequest } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')
  const send = () => {
    if (!q.trim()) { setErr('Enter your question.'); return }
    setPflag('circularQuestion', q)
    // Funke answers it (H18 · 02) or, with nobody signed in as HR, the story's reply comes about 20 s later.
    const data = { sentAt: '04/12/2026, 14:20', autoDecide: 'done', decideAt: Date.now() + DECIDE_AFTER }
    if (s.persona === 'halima') {
      const old = circQuestion(s.requests)
      if (old) updateRequest(old.id, { status: 'waiting', data: { ...old.data, q: q.trim(), ...data } })
      else addRequest(circRequest(q.trim(), data))
    }
    toast('Sent to Funke Adeyemi (HR). Her reply comes to your memos.')
    nav(`/memos/${CIRCULAR.id}`, { replace: true })
  }
  return (
    <Page title="Contact HR" back={`/memos/${CIRCULAR.id}`} backLabel="Circular" width="narrow" bar={<Btn block onClick={send}>Send to HR</Btn>}>
      <Badge tone="warning">About circular {CIRCULAR.ref}</Badge>
      <div className="doc stack g2xs"><h2 className="h3">{CIRCULAR.title}</h2><p className="small c2 num">{CIRCULAR.from}</p></div>
      <Field label="Your question" required multiline maxLength={200} count value={q} onChange={(v) => { setQ(v); setErr('') }} error={err}
        placeholder="I collect my son from school at 17:15. Can I start at 07:30 instead so I can still leave at 17:00?" />
    </Page>
  )
}

/** E17 · 04 HR's reply, in her memos. */
export function CircularReply() {
  const { s } = useApp()
  const r = circQuestion(s.requests)
  if (!r || r.status !== 'done') return <Navigate to={`/memos/${CIRCULAR.id}`} replace />
  const d = r.data ?? {}
  return (
    <Page title="Internal Memo" dTitle="Reply from HR" back="/memos" backLabel="Memos" width="narrow">
      <Details variant="stacked-boxed" rows={[
        ['From', 'Funke Adeyemi, HR manager'],
        ['To', 'Halima Bello'],
        ['Copied', 'Bala Usman, Head of Operations'],
        ['Sent', <span className="num">{String(d.repliedAt ?? '04/12/2026, 16:05')}</span>],
        ['About', `Circular ${CIRCULAR.ref} · ${CIRCULAR.title}`],
        ['Your question', String(d.q ?? CIRC_Q)],
        ['Reply', String(d.reply ?? CIRC_REPLY)],
      ]} />
      <p className="small c2">You can now confirm the circular. Confirming means you have read it, not that you agree.</p>
      <Btn block to={`/memos/${CIRCULAR.id}`}>Confirm the circular</Btn>
    </Page>
  )
}
