import { useEffect, useRef, useState } from 'react'
import { CopyIcon } from '@phosphor-icons/react'
import { useApp } from '../store/app'
import { logAccountView, maskedAccount, PAY_TO, type PayTo, type PayToId } from '../data/payTo'

/** The account a payment goes to. The person who makes the transfer can show and copy the full number for 60 seconds. */
export function AccountToPay({ id, note }: { id: PayToId | PayTo; note?: string }) {
  const { s, person, setFlag, toast } = useApp()
  const a: PayTo = typeof id === 'string' ? PAY_TO[id] : id
  const [shown, setShown] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const hide = () => { clearTimeout(timer.current); setShown(false) }
  const show = () => {
    setShown(true)
    logAccountView(s, setFlag, a, `${person.first} ${person.last}`)
    toast('Logged: you viewed the full account number. It hides again in 60 seconds.')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setShown(false), 60000)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(a.number); toast('Account number copied.') } catch { toast('The number could not be copied. Select it and copy it instead.') }
  }
  return (
    <span className="acct">
      <span className="num">{shown ? `${a.bank} · ${a.number}` : maskedAccount(a)}</span>
      <span className="small c2">Account name: {a.name}{note ? ` · ${note}` : ''}</span>
      {person.id === a.payer && (
        <span className="acct-acts">
          {shown && <button type="button" className="link" onClick={copy}><CopyIcon />Copy account number</button>}
          <button type="button" className="link" onClick={shown ? hide : show}>{shown ? 'Hide' : 'Show account number'}</button>
        </span>
      )}
    </span>
  )
}
