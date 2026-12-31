// Recruitment · Home (R4 · 01), Me (R15 · 01, 05, 06), My space Home (R15 · 07, 12) and Memos.
import { recMemoCount, recPath } from '../../data/memos'
import { docRows } from '../memos/HrDocs'
import { lastPay } from '../../data/myPay'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserFocusIcon, TrayIcon, BriefcaseIcon, FilePlusIcon, BookmarkSimpleIcon, FileTextIcon, UserCircleIcon, ReceiptIcon, CalendarBlankIcon, CertificateIcon,
  ArrowsLeftRightIcon, BellIcon, GearIcon, SignOutIcon, MoneyIcon, ClipboardTextIcon, LockIcon,
} from '@phosphor-icons/react'
import { Page, useSwitchSpace } from '../../components/Shell'
import { Alert, Avatar, Badge, Btn, Kpi, Row, Skeleton, useLoading } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { MOVES, REC_MY } from '../../data/rec'
import { greeting } from '../home/Home'
import { useRec } from './state'

interface Item { key: string; title: string; sub: string; age: string; to: string }

/** What is waiting on Tolulope, worked out from the story so far. */
export function useWaiting(): Item[] {
  const r = useRec()
  const d = Number(r.day.slice(0, 2))
  const out: Item[] = []
  if (!r.shortlist) out.push({ key: 'short', title: 'Propose the Kano shortlist', sub: 'Sales officer · Kano (MCG/SAL/2026/021) · 8 in Screened', age: 'Today', to: '/rec/interviews/shortlist' })
  if (r.shortlistDec && !r.invited) out.push({ key: 'sched', title: 'Schedule the Kano interviews', sub: `Ngozi Eze agreed the shortlist on ${r.shortlistDec.at.split(', ')[0]}`, age: 'Today', to: '/rec/interviews/schedule' })
  if (d >= 9 && !r.posted029) out.push({ key: 'post', title: 'Post the Kano sales officer job', sub: 'Requisition MCG/SAL/2026/029 · approved 08/12', age: '1 day', to: '/rec/requisitions/029' })
  if (d >= 9 && !r.get('chk:khadija:ref')) out.push({ key: 'ref', title: 'Record Khadija Umar’s reference', sub: 'Nigerian Bottling Company replied 08/12', age: '1 day', to: '/rec/candidates/khadija' })
  for (const who of ['khadija', 'joy'] as const) if (r.move(who).st === 'asked') out.push({ key: who, title: `${MOVES[who].name} asked to move her interview`, sub: r.move(who).short, age: 'Today', to: `/rec/interviews/${who}` })
  if (r.invited && !r.hire && (r.get<number>('scoresIn') ?? 0) >= 15) out.push({ key: 'hire', title: 'Send the hire choice to Ngozi', sub: 'Sales officer · Kano · after the panel scores are in', age: 'Today', to: '/rec/interviews/scorecards' })
  if (r.hireDec?.status === 'changes') out.push({ key: 'hire2', title: 'Ngozi requested changes to the hire choice', sub: r.hireDec.text ?? '', age: 'Today', to: '/rec/interviews/hire/sent' })
  const k = r.offer('khadija')
  if (r.hireDec?.status === 'agreed' && !k) out.push({ key: 'offer', title: 'Make Khadija Umar’s offer', sub: 'Hire choice agreed by Ngozi Eze on 09/12', age: 'Today', to: '/rec/offers/khadija/new' })
  if (k && (k.stage === 'back-ngozi' || k.stage === 'back-funke')) out.push({ key: 'back', title: 'Change Khadija Umar’s offer', sub: `Returned by ${k.stage === 'back-ngozi' ? 'Ngozi Eze' : 'Funke Adeyemi (HR)'}`, age: 'Today', to: '/rec/offers/khadija' })
  if (k?.stage === 'accepted' && !r.get('onb:khadija')) out.push({ key: 'onb', title: 'Start Khadija Umar’s onboarding', sub: 'She accepted on 11/12/2026 at 08:45', age: 'Today', to: '/rec/onboarding/khadija' })
  for (const m of docRows(r.s, 'tolulope')) if (m.act) out.push({ key: m.id, title: `Read and confirm: ${m.title}`, sub: `Internal Memo from Funke Adeyemi (HR) · ${m.status.toLowerCase()}`, age: m.date.slice(0, 5), to: recPath(m.to) })
  return out
}

export function RecHome() {
  const r = useRec()
  const mobile = useIsMobile()
  const loading = useLoading()
  const waiting = useWaiting()
  const today = r.invited && r.day === '09/12'
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {r.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {r.person.first}</h1>
        <p className="small c2 num">{r.dayLabel} · Recruitment · Lagos HQ</p>
      </div>
      {loading ? <Skeleton lines={4} kpis={2} /> : (
        <div className={mobile ? 'stack glg' : 'card pad-xl stack glg rec-home-card'}>
          {r.locked && <Alert tone="info" icon={<LockIcon />} title="Recruitment is on the Growth plan">Jobs, the careers page and the pipeline are locked on Essentials. Requisitions still work.</Alert>}
          <div className="kpi-grid two">
            <Kpi label="Interviews" value={<span className="num">{r.interviewCount}</span>} icon={<UserFocusIcon />} />
            <Kpi label="Awaiting your action" value={<span className="num">{waiting.length}</span>} icon={<TrayIcon />} />
          </div>
          <section className="stack gsm">
            <h2 className="label c2">Awaiting your action</h2>
            {waiting.length === 0 ? <div className="card"><p className="body c2">No items are awaiting your action.</p></div> : (
              <div className="list">
                {waiting.map((w) => <Row key={w.key} title={w.title} sub={<span className="num">{w.sub}</span>} end={<Badge tone="warning">{w.age}</Badge>} to={w.to} />)}
              </div>
            )}
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Today</h2>
            <div className="list">
              {today && <Row lead={<UserFocusIcon />} leadPlain title="Kano interviews · 5 candidates" sub={<span className="num">09:00 – 15:00 · Kano office, Bompai Road · panel: Ngozi Eze, Musa Bello and you</span>} to="/rec/interviews" />}
              <Row lead={<BriefcaseIcon />} leadPlain title="Store keeper · Kano" sub={<span className="num">{r.get('closed093') ? `${r.cands('093').length} applicants · closed 09/12/2026` : `${r.cands('093').length} applicants so far · closes 31/12/2026`}</span>} to="/rec/jobs/093/about" />
            </div>
          </section>
          <section className="stack gsm">
            <h2 className="label c2">Coming up</h2>
            <div className="list">
              <Row lead={<FilePlusIcon />} leadPlain title="Sales supervisor · Lagos HQ" sub={<span className="num">Requisition with the MD since 02/12 · cannot be posted yet</span>} to="/rec/requisitions/supervisor" />
              <Row lead={<BookmarkSimpleIcon />} leadPlain title="Talent Pool" sub="4 people’s consent ends by February 2027" to="/rec/talent-pool" />
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}

/* ---------------- Me (R15 · 01) ---------------- */
export function RecMe() {
  const r = useRec()
  const memos = recMemoCount(r.s.flags)
  const go = useSwitchSpace()
  const nav = useNavigate()
  const work: { icon: ReactNode; title: string; sub: string; to: string }[] = [
    { icon: <UserCircleIcon />, title: 'My Profile', sub: 'Details, bank, next of kin', to: '/me' },
    { icon: <ReceiptIcon />, title: 'Payslips', sub: 'November paid 25/11', to: '/payslips' },
    { icon: <CalendarBlankIcon />, title: 'Leave', sub: `${REC_MY.leave} of annual leave left`, to: '/leave' },
    { icon: <CertificateIcon />, title: 'Letters', sub: 'Request or download', to: '/letters' },
  ]
  return (
    <Page title="Me" dTitle="Your account" tab noHeading>
      <div className="row gmd person-head">
        <Avatar initials={r.person.initials} size="lg" />
        <div className="stack g2xs grow" style={{ minWidth: 0 }}><span className="h3">{r.person.first} {r.person.last}</span><span className="small c2 num">{r.person.title} · {r.person.location} · {r.person.staffId}</span></div>
      </div>
      <section className="stack gsm">
        <h2 className="label c2">Recruitment</h2>
        <div className="list"><Row lead={<FileTextIcon />} title="Internal Memos" sub={memos ? `${memos} ${memos === 1 ? 'item' : 'items'} awaiting your action` : 'Memos and circulars sent to you'} to="/rec/memos" /></div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">My work</h2>
        <div className="list">{work.map((w) => <Row key={w.title} lead={w.icon} title={w.title} sub={w.sub} onClick={() => go('me', w.to)} />)}</div>
      </section>
      <section className="stack gsm">
        <h2 className="label c2">App</h2>
        <div className="list">
          <Row lead={<ArrowsLeftRightIcon />} title="Switch to My Space" sub="View only your own records" onClick={() => go('me')} />
          <Row lead={<BellIcon />} title="Notifications" sub="App, email and SMS" to="/me/notifications" />
          <Row lead={<GearIcon />} title="Your Settings" sub="Appearance, password and devices" to="/me/settings" />
          <Row className="danger" lead={<SignOutIcon />} title="Sign Out" onClick={() => nav('/me/sign-out')} chevron={false} />
        </div>
      </section>
    </Page>
  )
}

/* ---------------- My space Home (R15 · 07) ---------------- */
export function RecMySpaceHome() {
  const r = useRec()
  const last = lastPay(r.s)
  const nav = useNavigate()
  const loading = useLoading()
  const go = useSwitchSpace()
  const open = r.s.requests.filter((x) => x.persona === r.s.persona && x.status === 'waiting')
  return (
    <Page title="Home" tab noHeading>
      <div className="stack g2xs">
        <h1 className="h2 only-mobile">{greeting()}, {r.person.first}</h1>
        <h1 className="h1 only-desktop">{greeting()}, {r.person.first}</h1>
      </div>
      {loading ? <Skeleton lines={3} kpis={3} /> : (
        <>
          <div className="kpi-grid">
            <Kpi label="Leave balance" value={<span className="num">{REC_MY.leave}</span>} meta="Annual leave · resets 01/01/2027" icon={<CalendarBlankIcon />} link="View leave" to="/leave" />
            <Kpi label="Last net pay" value={<span className="num">{last.net}</span>} meta={last.paid} icon={<MoneyIcon />} link="View payslips" to="/payslips" />
            <Kpi label="Requests open" value={<span className="num">{open.length}</span>} meta={open.length ? `${open[0].title} · ${String(open[0].waitingOn ?? 'waiting').replace(/^With /, 'with ')}` : 'No pending items'} icon={<ClipboardTextIcon />} link="View requests" to="/requests" />
          </div>
          <div className="list">
            <Row lead={<CalendarBlankIcon />} title="Request leave" sub="Goes to Funke Adeyemi (HR manager)" onClick={() => nav('/leave/new')} />
            <Row lead={<ArrowsLeftRightIcon />} title="Switch back to Recruitment" sub="Jobs, candidates and offers" onClick={() => go('rec')} />
          </div>
        </>
      )}
    </Page>
  )
}
