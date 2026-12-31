// Shared pieces for the MD screens: the minute trail, the generic second-approval page (Figma M9–M22, M31),
// the decision dialog and the result page.
import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  NotePencilIcon, CheckCircleIcon, ChatTextIcon, MoneyIcon, UserMinusIcon, StackIcon, HandCoinsIcon, WalletIcon, BankIcon,
  FilePlusIcon, HandPalmIcon, UsersIcon, FileTextIcon, CalendarBlankIcon, GavelIcon, UserGearIcon, CertificateIcon, InfoIcon, SignatureIcon, PaperPlaneTiltIcon,
} from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Badge, Btn, Details, Field, Sheet, TextLink, cx } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultPage } from '../pay/parts'
import type { AppState } from '../../store/app'
import { liveOfferRows } from '../../data/rec'
import { offerOf } from '../rec/state'
import type { Minute, MdDialog, MdItem, MdChoice } from '../../data/md'
import { ForwardDialog, MemoSide, MinuteDialog, useMemo087 } from '../memos/Memo087'
import { itemOf, reqItem, isMine, memo087Signed, useMd, isWaiting, type MdDec } from './state'

/** The icon for an item in the waiting and done lists (Figma M1 · 06). */
export function itemIcon(key: string): ReactNode {
  if (key === 'run') return <MoneyIcon />
  if (key === 'settle') return <UserMinusIcon />
  if (key === 'grade' || key.startsWith('rule-')) return <StackIcon />
  if (/^(slip|once)-/.test(key)) return <MoneyIcon />
  if (key === 'loan') return <HandCoinsIcon />
  if (key === 'emeka') return <WalletIcon />
  if (key === 'bank') return <BankIcon />
  if (key === 'sup' || key === 'req029') return <FilePlusIcon />
  if (key === 'offer') return <CertificateIcon />
  if (key === 'fatima' || key === 'halima-tf') return <UsersIcon />
  if (key === 'memo087' || key === 'apr') return <FileTextIcon />
  if (key === 'appeal') return <GavelIcon />
  if (['hauwa', 'yetunde', 'oluwaseun'].includes(key) || key.startsWith('inv-')) return <UserGearIcon />
  if (key.startsWith('lv-CN-')) return <HandPalmIcon />
  if (key.endsWith('leave') || key.startsWith('lv-') || key === 'leave') return <CalendarBlankIcon />
  return <FileTextIcon />
}

/** "Minutes" / "Replies" / "Minute trail": who did what, with their words. */
export function Trail({ title = 'Minutes', items }: { title?: string; items: Minute[] }) {
  return (
    <section className="card stack gmd" aria-label={title}>
      <h2 className="label">{title}</h2>
      <ol className="trail">
        {items.map((t, i) => (
          <li key={i} className="trail-item">
            <span className="trail-dot">{t.badge === 'Created' ? <NotePencilIcon /> : t.badge === 'Approved' ? <CheckCircleIcon /> : <ChatTextIcon />}</span>
            <div className="stack g2xs grow" style={{ minWidth: 0 }}>
              <div className="row gxs wrap-row"><span className="label">{t.who}</span><span className="small c2">{t.role}</span><Badge tone={t.badge === 'Approved' ? 'success' : undefined}>{t.badge}</Badge></div>
              <span className="small c2 num">{t.when}</span>
              {t.text && <p className="body trail-note">{t.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The decision dialog: a minute or a reason, then the button (Figma M9 · 04, M9 · 08 …). */
export function DecideSheet({ d, onClose, onDone, danger }: { d: MdDialog; onClose: () => void; onDone: (text: string) => void; danger?: boolean }) {
  const [t, setT] = useState(d.value ?? '')
  const [tried, setTried] = useState(false)
  const missing = !!d.required && !t.trim()
  return (
    <Sheet title={d.title} onClose={onClose}>
      <p className="body c2 num">{d.text}</p>
      {d.label && <Field label={d.label.replace(/ \((optional|needed)\)$/, '')} optional={!d.required} required={d.required} multiline value={t} onChange={setT} maxLength={500}
        error={tried && missing ? 'Enter this before you continue.' : undefined} />}
      <div className="row gsm sheet-btns">
        <Btn v={danger ? 'danger' : 'primary'} onClick={() => { setTried(true); if (!missing) onDone(t.trim()) }}>{d.button}</Btn>
        <Btn v="secondary" onClick={onClose}>Cancel</Btn>
      </div>
    </Sheet>
  )
}

/** The item for a key: a story item, or a request someone sent from their own login. */
export function itemFor(s: AppState, key: string): MdItem | undefined {
  const it = itemOf(key, s.flags)
  if (it) return it
  if (key.startsWith('lv-')) { const r = s.requests.find((x) => x.id === key.slice(3)); return r ? reqItem(r) : undefined }
  return undefined
}
export const backFor = (it: Pick<MdItem, 'section'>) => it.section === 'Memos' ? ['/md/memos', 'Memos'] : it.section === 'Admin users' ? ['/md/admin-users/waiting', 'Admin accounts'] : ['/md/approvals', 'Approvals']
const fill = (x: string, d: { text?: string; at: string }) => x.replace('{text}', d.text || 'No minute').replace('{at}', d.at)

/** A second approval waiting for the MD (Figma M9 · 02, M11 · 02, M12 · 02 …). */
export function ItemPage({ k }: { k: string }) {
  const md = useMd()
  const nav = useNavigate()
  const mobile = useIsMobile()
  const [open, setOpen] = useState<MdChoice | null>(null)
  const [replying, setReplying] = useState(false)
  const [side, setSide] = useState<'forward' | 'minute' | null>(null)
  const m087 = useMemo087()
  const memo087 = k === 'memo087'
  const it = itemFor(md.s, k)
  if (!it) return <Navigate to="/md/approvals" replace />
  const req = k.startsWith('lv-') ? md.s.requests.find((x) => x.id === k.slice(3)) : undefined
  const waiting = req ? isMine(md.s, req) : isWaiting(md.s, it)
  if (!waiting) return <Navigate to={memo087 ? '/md/memos/087' : `/md/done/${k}`} replace />
  const [back, backLabel] = backFor(it)
  const offline = !md.s.online
  const go = (status: MdChoice, text: string) => {
    if (memo087) {
      m087.act('md', status === 'approved' ? 'approved' : 'returned', { text: text || undefined })
      md.decide({ ...it, at: m087.timeFor('md', status === 'approved' ? 'approved' : 'returned') }, status, text)
    } else md.decide(it, status, text, req)
    setOpen(null)
    nav(`/md/done/${k}`, { replace: true, state: { fresh: true } })
  }
  const softReject = it.reject.tone !== 'error'
  const btns = it.reply ? (
    <>
      <Btn block={mobile} disabled={offline} onClick={() => setReplying(true)}>{it.reply.button}</Btn>
      <Btn block={mobile} v="secondary" disabled={offline} onClick={() => setOpen('approved')}>{it.approve.button}</Btn>
    </>
  ) : (
    <>
      <Btn block={mobile} icon={/sign/i.test(it.approve.button) ? <SignatureIcon /> : undefined} disabled={offline} onClick={() => setOpen('approved')}>{it.approve.button}</Btn>
      {it.back && <Btn block={mobile} v="secondary" disabled={offline} onClick={() => setOpen('returned')}>{it.back.button}</Btn>}
      <Btn block={mobile} v={softReject ? 'secondary' : 'danger'} disabled={offline} onClick={() => setOpen('rejected')}>{it.reject.button}</Btn>
      {memo087 && <Btn block={mobile} v="secondary" icon={<PaperPlaneTiltIcon />} disabled={offline} onClick={() => setSide('forward')}>Forward</Btn>}
      {memo087 && <Btn block={mobile} v="secondary" icon={<ChatTextIcon />} disabled={offline} onClick={() => setSide('minute')}>Add minute</Btn>}
    </>
  )
  return (
    <Page title={it.section === 'Admin users' ? it.title.replace('Admin account · ', '') : it.title} back={back} backLabel={backLabel} sub={it.sub} bar={mobile ? <div className="stack gsm">{btns}</div> : undefined}>
      <div className="stack glg md-item">
        {it.alert && <Alert tone={it.alert.tone ?? 'info'} title={it.alert.title}>{it.alert.text}</Alert>}
        {it.head && (
          <section className="card stack gsm">
            <h2 className="label">{it.head.label}</h2>
            <Details rows={it.head.rows.map(([a, b]) => [a, <span className="num">{b}</span>])} />
          </section>
        )}
        {it.rows && <section className="card"><Details variant="stacked" rows={(it.key === 'offer' ? liveOfferRows(it.rows, offerOf(md.s.flags, 'khadija')?.terms) : it.rows).map(([a, b]) => [a, <span className="num">{b}</span>])} /></section>}
        {it.extra && (
          <section className="card stack gsm">
            <h2 className="label">{it.extra.label}</h2>
            <Details rows={it.extra.rows.map(([a, b], i) => [i === it.extra!.rows.length - 1 ? <b>{a}</b> : a, <span className={cx('num', i === it.extra!.rows.length - 1 && 'label')}>{b}</span>])} />
          </section>
        )}
        {it.checks && (
          <section className="card stack gsm" aria-label="Checks">
            <h2 className="label">Checks</h2>
            <ul className="stack gsm md-checks">
              {it.checks.map((c) => (
                <li key={c.title} className="row gsm" style={{ alignItems: 'flex-start' }}>
                  <span className="ring sm success"><CheckCircleIcon weight="fill" /></span>
                  <span className="stack g2xs" style={{ minWidth: 0 }}><span className="body">{c.title}</span>{c.sub && <span className="small c2 num">{c.sub}</span>}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {memo087 ? <section className="card pad-xl"><MemoSide log={m087.log} /></section> : it.minutes && <Trail title={it.minutesTitle} items={it.minutes} />}
        {it.note && <Alert tone="info" icon={<InfoIcon />}>{it.note}</Alert>}
        {offline && <Alert tone="warning">You are offline. You can read this, but deciding needs a connection.</Alert>}
        {!mobile && <div className="row gsm">{btns}</div>}
      </div>
      {open && <DecideSheet d={open === 'approved' ? it.approve : open === 'returned' ? it.back! : it.reject} danger={open === 'rejected' && !softReject}
        onClose={() => setOpen(null)} onDone={(t) => go(open, t)} />}
      {replying && it.reply && req && <DecideSheet d={it.reply} onClose={() => setReplying(false)} onDone={(t) => { md.reply(req, t); setReplying(false); md.toast(`Reply sent. ${it.title.split(' · ').pop()} has been notified.`) }} />}
      {side === 'forward' && <ForwardDialog who="md" onClose={() => setSide(null)} />}
      {side === 'minute' && <MinuteDialog who="md" onClose={() => setSide(null)} />}
    </Page>
  )
}

/** The result of a decision, and the record of one made earlier (Figma M9 · 06, M9 · 10, M1 · 09 rows). */
export function ItemOutcome({ k }: { k: string }) {
  const md = useMd()
  const it = itemFor(md.s, k)
  if (!it) return <Navigate to="/md/approvals?tab=done" replace />
  const live = md.dec(k)
  // It came round again after this decision: decide it afresh.
  const again = k.startsWith('lv-') ? md.s.requests.find((x) => x.id === k.slice(3)) : undefined
  // Memo 087 only counts as signed when it is; otherwise its own page says who has it.
  if (k === 'memo087' && (!live || !live.at) && !memo087Signed(md.s)) return <Navigate to="/md/memos/087" replace />
  const d: MdDec | undefined = live ?? (it.base ? { status: it.base, text: it.approve.value, at: it.at, t: 0, by: 'adebayo' } : undefined)
  if (!d || (again && isMine(md.s, again))) return <Navigate to={`/md/approvals/${k}`} replace />
  const dlg = d.status === 'approved' ? it.approve : d.status === 'returned' ? it.back ?? it.reject : it.reject
  const [back, backLabel] = backFor(it)
  const by = d.by === 'olumide' ? 'Olumide Bankole (Executive Director)' : undefined
  const rows: [ReactNode, ReactNode][] = dlg.rows.map(([a, b]) => [a, fill(b, d)])
  if (by) rows.push(['Decided by', by])
  if (k === 'memo087') rows.push(['Memo', <TextLink to="/md/memos/087">View the {d.status === 'approved' ? 'signed memo' : 'memo'}</TextLink>])
  return <ResultPage title={dlg.head} tone={dlg.tone ?? 'success'} head={dlg.head} text={dlg.result} rows={rows}
    back={it.section === 'Approvals' ? '/md/approvals' : back} backLabel={backLabel} button={it.section === 'Memos' ? 'Back to memos' : it.section === 'Admin users' ? 'Back to admin users' : 'Back to approvals'} buttonTo={it.section === 'Admin users' ? '/md/admin-users' : back} />
}

/** A card with a heading and boxed rows. */
export function KV({ title, rows, children }: { title?: ReactNode; rows: [ReactNode, ReactNode][]; children?: ReactNode }) {
  return (
    <section className="card stack gsm">
      {title && <h2 className="label">{title}</h2>}
      <Details variant="stacked" rows={rows.map(([a, b]) => [a, <span className="num">{b}</span>])} />
      {children}
    </section>
  )
}
