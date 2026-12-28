// HR manager · Employee relations, added in Figma 17/12 (Role · HR manager · 6):
// Halima's question about circular MCG/ADM/2026/208 and Funke's reply (H18 · 01 – 03),
// Aminat Yusuf's workload grievance and Funke's reply (H18 · 04 – 06).
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Check, Details, Field } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { useHr } from './state'
import { CIRC_Q, CIRC_REPLY, circQuestion, circRequest } from '../memos/Circular'

const P = '/hr/relations'
const ABOUT = 'Circular MCG/ADM/2026/208 · New closing time for the Kano branch from 04/01/2027'

/** Halima's question: her own request if she asked on her device, else the story's question (sent 04/12, 14:20). */
export function useCircQuestion() {
  const h = useHr()
  const r = circQuestion(h.s.requests)
  return { r, q: String(r?.data?.q ?? CIRC_Q), sent: String(r?.data?.sentAt ?? '04/12/2026, 14:20'), replied: r?.status === 'done' ? r : undefined }
}

/* H18 · 01 Question about a circular */
export function CircQuestionPage() {
  const nav = useNavigate()
  const mobile = useIsMobile()
  const c = useCircQuestion()
  if (c.replied) return <CircReplySent />
  return (
    <Page title="Question" dTitle="Halima Bello’s question" back={`${P}?tab=circulars`} backLabel="Circulars" width="narrow"
      bar={mobile ? <Btn block onClick={() => nav(`${P}/circular/question/reply`)}>Reply</Btn> : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['From', 'Halima Bello · Customer service officer · Operations, Kano'],
        ['About', ABOUT],
        ['Sent', <span className="num">{c.sent}</span>],
        ['Her question', c.q],
      ]} />
      <Alert tone="info">She has not confirmed the circular yet. Her manager, Bala Usman, is copied on your reply.</Alert>
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}><Btn onClick={() => nav(`${P}/circular/question/reply`)}>Reply</Btn></div>}
    </Page>
  )
}

/* H18 · 02 Reply to the question */
export function CircReplyPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const c = useCircQuestion()
  const [text, setText] = useState(CIRC_REPLY)
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!text.trim()) return
    const data = { q: c.q, sentAt: c.sent, reply: text.trim(), repliedAt: '04/12/2026, 16:05', autoDecide: undefined, decideAt: undefined }
    if (c.r) h.updateRequest(c.r.id, { status: 'done', decidedAt: '04/12/2026', data: { ...c.r.data, ...data } })
    else h.addRequest(circRequest(c.q, { ...data, sentAt: '04/12/2026, 14:20' }, 'done'))
    h.toast({ text: 'Reply sent to Halima. Bala Usman is copied.', tone: 'success' })
    nav(`${P}/circular/question`, { replace: true })
  }
  const btn = <Btn block={mobile} disabled={!h.s.online} onClick={send}>Send reply</Btn>
  return (
    <Page title="Reply" dTitle="Reply to Halima Bello" back={`${P}/circular/question`} backLabel="Halima Bello’s question" width="form" bar={mobile ? btn : undefined}>
      <section className="card pad-xl stack gmd">
        <Details variant="stacked" rows={[['To', 'Halima Bello'], ['Copied', 'Bala Usman, Head of Operations'], ['Her question', c.q]]} />
        <Field label="Your reply" required multiline maxLength={400} count value={text} onChange={setText} error={tried && !text.trim() ? 'Enter your reply.' : undefined} />
        <p className="small c2">It goes to her memos and is filed with the circular.</p>
        {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
      </section>
    </Page>
  )
}

/* H18 · 03 Reply sent */
function CircReplySent() {
  return (
    <Page title="Reply sent" back={`${P}?tab=circulars`} backLabel="Circulars" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Reply sent to Halima">It is in her memos. Bala Usman is copied. She can now confirm the circular.</ResultHead>
      <Details variant="stacked-boxed" rows={[['To', 'Halima Bello'], ['Copied', 'Bala Usman (Head of Operations)'], ['Sent', <span className="num">04/12/2026, 16:05</span>], ['About', 'Circular MCG/ADM/2026/208']]} />
      <Btn block to={`${P}?tab=circulars`}>Back to Circulars</Btn>
    </Page>
  )
}

/* ---------------- Aminat Yusuf's grievance (H18 · 04 – 06) ---------------- */
export const AMINAT_WORDS = 'I have covered the walk-in desk and the phone line on my own since October. I cannot take my breaks and I am often still there after closing.'
const AMINAT_REPLY = 'Thank you for raising this. Two temporary staff join the Kano desk on 14/12 for December. I will meet you and Bala Usman on 08/12 at 11:00, by video, to agree who covers the phone line from January.'
interface Griev { text: string; bala: boolean }

/* H18 · 04 */
export function GrievancePage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const g = h.get<Griev>('griev:aminat')
  if (g) return <GrievanceSent g={g} />
  const go = () => nav(`${P}/grievance/aminat/reply`)
  return (
    <Page title="Grievance" dTitle="Aminat Yusuf · grievance" back={`${P}?tab=grievances`} backLabel="Grievances and reports" width="narrow" bar={mobile ? <Btn block onClick={go}>Reply</Btn> : undefined}>
      <Details variant="stacked-boxed" rows={[
        ['From', 'Aminat Yusuf · Customer service · Operations, Kano'],
        ['Description', 'Grievance · workload'],
        ['Sent', <span className="num">27/11/2026, 18:10</span>],
        ['In her words', AMINAT_WORDS],
        ['Her manager', 'Bala Usman · not copied; she asked HR first'],
      ]} />
      <Alert tone="info">Only HR sees a grievance until you share it. Every reply is filed in her staff file.</Alert>
      {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}><Btn onClick={go}>Reply</Btn></div>}
    </Page>
  )
}

/* H18 · 05 */
export function GrievanceReplyPage() {
  const h = useHr()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [text, setText] = useState(AMINAT_REPLY)
  const [bala, setBala] = useState(true)
  const [tried, setTried] = useState(false)
  const send = () => {
    setTried(true)
    if (!text.trim()) return
    h.put('griev:aminat', { text: text.trim(), bala })
    h.toast({ text: 'Reply sent to Aminat.', tone: 'success' })
    nav(`${P}/grievance/aminat`, { replace: true })
  }
  const btn = <Btn block={mobile} disabled={!h.s.online} onClick={send}>Send reply</Btn>
  return (
    <Page title="Reply" dTitle="Reply to Aminat Yusuf" back={`${P}/grievance/aminat`} backLabel="Aminat Yusuf · grievance" width="form" bar={mobile ? btn : undefined}>
      <section className="card pad-xl stack gmd">
        <Details variant="stacked" rows={[['To', 'Aminat Yusuf'], ['About', <span className="num">Grievance · workload · 27/11/2026</span>]]} />
        <Field label="Your reply (Aminat sees this)" required multiline maxLength={400} count value={text} onChange={setText} error={tried && !text.trim() ? 'Enter your reply.' : undefined} />
        <Check checked={bala} onChange={setBala} sub="He needs to be at the meeting">Copy Bala Usman</Check>
        <p className="small c2">The grievance stays open until you close it after the meeting.</p>
        {!mobile && <div className="row gsm" style={{ justifyContent: 'flex-end' }}>{btn}</div>}
      </section>
    </Page>
  )
}

/* H18 · 06 */
function GrievanceSent({ g }: { g: Griev }) {
  return (
    <Page title="Reply sent" back={`${P}?tab=grievances`} backLabel="Grievances and reports" width="narrow" noHeading>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Reply sent to Aminat">It is in her memos and filed in her staff file.{g.bala ? ' Bala Usman is copied.' : ''} The grievance stays open.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Sent', <span className="num">07/12/2026, 10:40</span>],
        ['Next', <span className="num">Meeting with Aminat and Bala Usman · 08/12/2026, 11:00 · video</span>],
        ['Status', 'Open · in progress'],
      ]} />
      <Btn block to={`${P}?tab=grievances`}>Back to Grievances and reports</Btn>
    </Page>
  )
}
