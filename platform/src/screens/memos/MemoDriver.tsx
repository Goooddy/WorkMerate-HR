// Stands in for people on a memo who aren't signed in on another device: whoever was asked for a minute, Zainab when
// the memo is sent back, and on the second round the approvers before the person using the prototype.
import { useEffect, useRef } from 'react'
import { useApp, type AppState } from '../../store/app'
import { usePresence, usePresenceKnown } from '../../store/sync'
import { DEFAULT_REPLY, HR_TODAY, MINUTES, event, eventTime, roundOf, stepOf, upTo, type MemoEvent, type MemoQuestion } from '../../data/memos'
import { hrDecision, type HrDecision } from '../hr/state'
import { STAND_IN, queriesOf, replyOf } from '../../data/queries'
import { clearedDecisions, memoEvents } from './Memo087'
import { nowTime } from '../common'

const WAIT = 20000
/** After the stand-in MD sends a memo back, HR gets longer to read his reason before it goes round again. */
const WAIT_MD = 60000

export function MemoDriver() {
  const { s, set, toast } = useApp()
  const present = usePresence()
  const known = usePresenceKnown()
  const st = useRef(s); st.current = s
  const pres = useRef(present); pres.current = present
  const toastRef = useRef(toast); toastRef.current = toast
  useEffect(() => {
    if (!s.signedIn || !known) return
    const tick = () => {
      const cur = st.current
      const f = cur.flags
      const now = Date.now()
      const me = cur.persona
      const here = (...ids: string[]) => ids.includes(me) || pres.current.some((p) => ids.includes(p.persona))
      const put = (flags: AppState['flags'], text?: string) => {
        set((p) => ({ flags: { ...p.flags, ...flags } }))
        if (text && ['zainab', 'bala', 'funke', 'adebayo', 'olumide'].includes(me)) toastRef.current(text)
      }

      // HR's reply to a question about a memo, when Funke isn't signed in.
      for (const k of Object.keys(f)) {
        const q = k.startsWith('memoq:') ? (f[k] as MemoQuestion | undefined) : undefined
        if (q && !q.reply && !here('funke') && now >= q.at + WAIT) return put({ [k]: { ...q, reply: DEFAULT_REPLY, repliedAt: `${HR_TODAY}, ${nowTime()}` } })
      }

      // The reply to a query HR issued, when that person isn't signed in.
      const asked = queriesOf(f).find((x) => !replyOf(f, x.id) && now >= x.t + WAIT && !(x.persona && here(x.persona)))
      if (asked) return put({ [`hr:qreply:${asked.id}`]: { text: STAND_IN, at: `${HR_TODAY}, ${nowTime()}` } })

      if (!f['memo:087'] && !hrDecision(cur, 'memo-087')) return
      const log = memoEvents(f)
      const last = log[log.length - 1]
      if (!last) return
      const save = (next: MemoEvent[], more: AppState['flags'] = {}, text?: string) => put({ 'memo:087': next, ...more }, text)

      // A person asked for a minute adds it. The memo hasn't moved.
      const i = log.findIndex((e, n) => e.k === 'forwarded' && !log.slice(n + 1).some((x) => x.k === 'minute' && x.who === e.to))
      const ask = log[i]
      if (ask?.to && now >= ask.t + WAIT && !(ask.to === 'Funke Adeyemi' && here('funke')) && MINUTES[ask.to]) {
        const { role, text } = MINUTES[ask.to]
        return save([...log, { k: 'minute', by: 'other', who: ask.to, role, at: eventTime(log, 'other', 'minute'), t: now, text }], {}, `${ask.to} added a minute to “Temporary staff for December”.`)
      }

      const step = stepOf(log)
      if (step === 'zainab' && !here('zainab') && now >= last.t + (last.by === 'md' && !here('adebayo', 'olumide') ? WAIT_MD : WAIT)) {
        const next = [...log, event(log, 'zainab', 'resent', { text: 'Updated as requested. The new details are attached.' })]
        return save(next, clearedDecisions(f), 'Zainab Ibrahim corrected the memo and resubmitted it. It is with Bala Usman.')
      }
      if (roundOf(log) < 2 || now < last.t + WAIT) return
      if (step === 'bala' && !here('bala')) return save([...log, event(log, 'bala', 'approved', { text: 'Checked again and approved.' })], {}, 'Bala Usman approved the memo again. It is with Funke Adeyemi (HR).')
      if (step === 'funke' && !here('funke') && me !== 'bala') {
        const base = upTo(log, 'funke')
        const e = event(base, 'funke', 'approved', { text: 'Supported.' })
        const dec: HrDecision = { status: 'approved', text: e.text, at: e.at, mdWait: true, mdDue: now + WAIT, mdOut: 'approved' }
        return save([...base, e], { 'hr:dec:memo-087': dec }, 'Funke Adeyemi (HR) approved the memo again. It is with the MD.')
      }
    }
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [s.signedIn, known, set])
  return null
}
