// Stands in for Chidi Nwosu (finance review, second approvals) and the MD when they aren't signed in on another
// device: about 20 seconds after Ibrahim sends something, the next approver decides by the sender's login
// (account.payOut). Everything is written to shared flags, so all devices in the demo room see the same outcome.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../store/app'
import { usePresence, usePresenceKnown } from '../../store/sync'
import { stampOn } from '../../data/dates'
import { storyLoanReq } from '../../data/loans'
import { DECIDE_TEXT, PAY_DECIDE_AFTER, approversOf, flowKeys, liveInfo, decOf, pget, sentOf, standInOutcome, type Dec, type Sent } from './state'

const WORD: Record<string, string> = { run: 'December pay run', corr: 'Bello Sule’s correction', oneoff: 'Musa Danjuma’s arrears', settle: 'Tunde Bakare’s final settlement', emeka: 'Emeka Obi’s advance payout', loan: 'Halima Bello’s loan payout', nhf: 'NHF remittance', society: 'Society payment', expense: 'Kunle Adebisi’s expense transfer', leave: 'Your leave', grade: 'Grade 5 change' }
const TO: Record<string, string> = { run: '/payroll/runs/dec', corr: '/payroll/runs/dec/reverse/sent', oneoff: '/payroll/runs/oneoff/sent', settle: '/payroll/runs/leavers/tunde/sent', emeka: '/payroll/loans/emeka/sent', loan: '/payroll/loans/halima/sent', nhf: '/payroll/statutory/nhf/sent', society: '/payroll/cooperative/pay/sent', expense: '/payroll/expenses/kunle/sent', leave: '/leave', grade: '/payroll/structures/grade5/sent' }

export function PayDriver() {
  const { s, set, toast } = useApp()
  const nav = useNavigate()
  const present = usePresence()
  const known = usePresenceKnown()
  const st = useRef(s); st.current = s
  const pres = useRef(present); pres.current = present
  const ready = useRef(known); ready.current = known
  const [, tick] = useState(0)
  const firstSeen = useRef<Record<string, number>>({})
  const seen = useRef<Set<string>>(new Set())
  const on = s.signedIn

  useEffect(() => {
    if (!on) return
    const run = () => {
      const cur = st.current
      const f = cur.flags
      const now = Date.now()
      const w: Record<string, unknown> = {}
      // The MD's logins start with a sample finance review done. When Chidi is really here, the pay run is his to review.
      const sample = decOf(f, 'run', 'chidi')
      if (cur.persona === 'chidi' && sample && !sample.t && !decOf(f, 'run', 'md')) w['pay:dec:run:chidi'] = undefined
      for (const key of flowKeys(f)) {
        const sent = sentOf(f, key)
        if (!sent) continue
        let prevT = sent.t
        for (const who of approversOf(f, key)) {
          const d = decOf(f, key, who)
          if (d) { if (d.status !== 'approved') break; prevT = d.t; continue }
          // Olumide Bankole decides for the MD too.
          const who2 = who === 'md' ? ['adebayo', 'olumide'] : ['chidi']
          if (!ready.current || who2.includes(cur.persona) || pres.current.some((p) => who2.includes(p.persona))) break
          // Sample items (t: 0) are there for Chidi and the MD to decide. Only Ibrahim, who is waiting for the answer,
          // gets a stand-in for them, 20 seconds after this device first sees them.
          if (!prevT) {
            if (cur.persona !== 'ibrahim') break
            const at = `${key}:${who}:${sent.round}`
            prevT = firstSeen.current[at] ??= now
          }
          if (now < prevT + PAY_DECIDE_AFTER) break
          const out = standInOutcome(sent as Sent, who, key)
          const txt = DECIDE_TEXT[key]?.[who]
          const status: Dec['status'] = out === 'approved' ? 'approved' : key === 'run' && who === 'chidi' ? 'returned' : 'rejected'
          w[`pay:dec:${key}:${who}`] = { status, text: status === 'approved' ? (txt?.[0] || undefined) : txt?.[1] ?? 'Please check this with me before it goes ahead.', at: txt?.[2] ?? stampOn(), round: sent.round, t: now } satisfies Dec
          break
        }
      }
      // Halima's approved loan is paid out by payroll. When Ibrahim isn't signed in, her device sends the payout for him,
      // and Chidi (or his stand-in, above) gives the second approval.
      if (cur.persona === 'halima' && ready.current && storyLoanReq(cur)?.status === 'approved' && !sentOf(f, 'loan') && !pres.current.some((p) => p.persona === 'ibrahim')) {
        if (now >= (firstSeen.current.payout ??= now) + PAY_DECIDE_AFTER) w['pay:sent:loan'] = { round: 1, t: now - PAY_DECIDE_AFTER, at: '09/12/2026, 09:50' } satisfies Sent
      } else delete firstSeen.current.payout
      if (Object.keys(w).length) set((p) => ({ flags: { ...p.flags, ...w } }))
      // Ibrahim's device tells him when something he sent is decided.
      if (cur.persona === 'ibrahim') {
        for (const key of flowKeys(f)) {
          for (const who of approversOf(f, key)) {
            const d = decOf({ ...f, ...w }, key, who)
            if (!d) continue
            const id = `${key}:${who}:${d.round}:${d.status}`
            if (seen.current.has(id)) continue
            seen.current.add(id)
            if (now - d.t > 15000) continue
            const name = who === 'md' ? 'Adebayo Okafor' : 'Chidi Nwosu'
            const word = d.status === 'approved' ? (key === 'run' && who === 'chidi' ? 'finance review done; it is with the MD' : `approved by ${name}`) : d.status === 'returned' ? `returned by ${name}` : `not approved by ${name}`
            const live = liveInfo(f, key)
            toast({ text: `${live?.what ?? WORD[key]}: ${word}.`, tone: d.status === 'approved' ? 'success' : undefined, action: { label: 'View', onClick: () => nav(live?.to ?? TO[key]) } })
          }
        }
      }
      // Re-render while the pre-run checks are running.
      const chk = pget<number>(f, 'checking')
      if (chk && now < chk + 1500) tick((n) => n + 1)
    }
    const id = setInterval(run, 1000)
    return () => clearInterval(id)
  }, [on, set, toast, nav])
  return null
}
