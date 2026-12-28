// Pieces shared by the head of department screens: check results, rating scales, decision dialogs.
import { useState, type ReactNode } from 'react'
import { CheckCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { Alert, Avatar, Badge, Btn, Details, Field, Sheet, cx } from '../../components/ui'
import type { Block, Dialog } from '../../data/hod'

/** Figma "Check result": green tick when it passes, amber warning when it needs a look. Status in words too. */
export function Checks({ items }: { items: { ok: boolean; title: ReactNode; sub?: ReactNode }[] }) {
  return (
    <ul className="check-list" role="list">
      {items.map((c, i) => (
        <li key={i} className={cx('check-result', c.ok ? 'ok' : 'warn')}>
          {c.ok ? <CheckCircleIcon weight="fill" aria-label="Passed" /> : <WarningIcon aria-label="Requires review" />}
          <span className="stack g2xs"><span className="label">{c.title}</span>{c.sub && <span className="small c2 num">{c.sub}</span>}</span>
        </li>
      ))}
    </ul>
  )
}

/** Figma "Rating scale": 1–5, Poor to Excellent. */
export function Scale({ label, sub, value, onChange }: { label: string; sub: string; value?: number; onChange: (n: number) => void }) {
  return (
    <fieldset className="plain stack gsm">
      <legend className="sr-only">{label}</legend>
      <div className="stack g2xs"><span className="label">{label}</span><span className="small c2">{sub}</span></div>
      <div className="scale" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? 'on' : undefined} onClick={() => onChange(n)}>{n}</button>
        ))}
      </div>
      <div className="row small c2" style={{ justifyContent: 'space-between' }}><span>Poor</span><span>Excellent</span></div>
    </fieldset>
  )
}

/** Name, role and status at the top of a request. */
export function PersonHead({ initials, name, role, status, tone = 'warning' }: { initials: string; name: string; role: ReactNode; status?: string; tone?: string }) {
  return (
    <div className="row gmd person-head">
      <Avatar initials={initials} />
      <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{name}</span><span className="small c2">{role}</span></div>
      {status && <Badge tone={tone}>{status}</Badge>}
    </div>
  )
}

/** Approve, reject or return with a minute or reason (D2 · 02, D2 · 03, D6 · 03 …): a sheet on the phone, a dialog on the computer. */
export function DecideDialog({ d, onClose, onDone, danger, children, extraValid = true }: { d: Dialog; onClose: () => void; onDone: (text: string) => void; danger?: boolean; children?: ReactNode; extraValid?: boolean }) {
  const [text, setText] = useState(d.value ?? '')
  const [tried, setTried] = useState(false)
  const missing = d.required && !text.trim()
  return (
    <Sheet title={d.title} onClose={onClose}>
      <p className="body c2">{d.text}</p>
      <Field label={d.label} multiline required={d.required} optional={!d.required} value={text} onChange={setText} maxLength={500} count
        placeholder={d.placeholder} error={tried && missing ? (/^(reason|minute)/i.test(d.label) ? `Enter a ${d.label.split(' ')[0].toLowerCase()}.` : 'Complete this field to continue.') : undefined} />
      {children}
      <div className="stack gsm">
        <Btn block v={danger ? 'danger' : 'primary'} disabled={!extraValid} onClick={() => { setTried(true); if (missing) return; onDone(text.trim()) }}>{d.button}</Btn>
        <Btn block v="tertiary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/** One block of an approval's detail (see data/hod.ts). */
export function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'leaveHead':
      return (
        <div className="card stack gsm">
          <span className="body c2">{b.kind}</span>
          <span className="h2 num">{b.dates}</span>
          <span className="body c2 num">{b.sub}</span>
          {b.now && (
            <div className="two-tiles">
              <div className="tile"><span className="small c2">Balance now</span><span className="label num">{b.now}</span></div>
              <div className="tile"><span className="small c2">After this</span><span className="label num">{b.after}</span></div>
            </div>
          )}
        </div>
      )
    case 'moneyHead':
      return (
        <div className="card stack gsm">
          <span className="body c2">{b.label}</span>
          <span className="h1 num">{b.amount}</span>
          <span className="body c2 num">{b.sub}</span>
        </div>
      )
    case 'heading':
      return <h2 className="label c2">{b.text}</h2>
    case 'rows':
      return <Details variant="boxed" rows={b.rows.map(([k, v]) => [k, <span className="num">{v}</span>])} />
    case 'checks':
      return <Checks items={b.items} />
    case 'alert':
      return <Alert tone={b.tone} title={b.title}>{b.text}</Alert>
    case 'note':
      return <div className="card subtle stack g2xs"><span className="label">{b.title}</span><span className="small c2 num">{b.text}</span></div>
    case 'receipt':
      return (
        <div className="receipt" aria-label="Receipt">
          <div className="center"><b>SAHEL SUITES</b><br />Plot 14, Wuse 2, Abuja<br />Receipt no. SS-0041287</div>
          <hr />
          <div className="r"><span>Deluxe room × 2 nights</span><span>₦110,000.00</span></div>
          <div className="small">30/11 – 02/12/2026</div>
          <div className="r"><span>VAT 7.5%</span><span>₦8,250.00</span></div>
          <div className="r"><span>Service</span><span>₦1,750.00</span></div>
          <hr />
          <div className="r"><b>TOTAL</b><b>₦120,000.00</b></div>
          <div className="small">Guest: Kunle Adebisi · Paid by card</div>
        </div>
      )
  }
}
