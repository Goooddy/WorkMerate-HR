// The candidate's side of a talent pool invitation: read it, apply with the usual form, decline it, or have their details
// deleted. No sign-in. No Figma frame yet (RESERVATIONS #441). A link works on its own: if nobody has sent the invitation,
// the page shows a sample one, and acting on it records it for the recruiter too.
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon, LockIcon, TrashIcon } from '@phosphor-icons/react'
import { Alert, Btn, Details, Hero, RadioCards, Sheet, TextLink } from '../../components/ui'
import { inviteText, POOL_FACTS, POOL_JOBS, type PoolJob } from '../../data/pool'
import { CareersApply } from './Apply'
import { Again, CareersShell, Head } from './Careers'
import { DeleteDetails, Track, type Step } from './Status'
import { inviteKey, nameOf, poolPeople, type Answers, type PoolInvite } from './pool'
import { useRec } from './state'

function useInvite() {
  const { job: j, id = '' } = useParams()
  const r = useRec()
  const job = (j === '093' ? '093' : '029') as PoolJob
  const facts = POOL_FACTS[id]
  const inv: PoolInvite = r.get<PoolInvite>(inviteKey(job, id)) ?? { at: `${r.day}/2026, 10:05`, text: inviteText(job), status: 'sent' }
  const ad = job === '029' ? r.get<{ about?: string; need?: string }>('posted029') : undefined
  const closes = (job === '029' ? r.get<string>('date029') ?? r.get<{ closes?: string }>('posted029')?.closes : undefined) ?? POOL_JOBS[job].closes
  const removed = r.get('pool:' + id) === 'removed'
  const entry = poolPeople(r.s.flags).find((p) => p.id === id)
  /** Record an answer. The job must be live for the recruiter to see it, so a cold link also posts the job. */
  const save = (w: Record<string, unknown>) => r.act('09/12', { ...(job === '029' && !r.posted029 ? { posted029: { at: '09/12/2026, 09:30', closes } } : {}), ...w })
  const put = (x: Partial<PoolInvite>, more: Record<string, unknown> = {}) => save({ [inviteKey(job, id)]: { ...inv, on: `${Number(r.day.slice(0, 2)) < 9 ? '09/12' : r.day}/2026`, ...x }, ...more })
  const again = () => save({ [inviteKey(job, id)]: { at: inv.at, text: inv.text, status: 'sent' } satisfies PoolInvite, [`rej:${id}-${job}`]: undefined, ['pool:' + id]: undefined })
  return { r, ad, job, id, facts, inv, closes, removed, entry, put, again, j: POOL_JOBS[job], shut: job === '093' && !!r.get('closed093') && inv.status === 'sent' }
}

export function InvitePage() {
  const { r, ad, job, id, facts, inv, closes, removed, entry, put, again, j, shut } = useInvite()
  const [no, setNo] = useState(false)
  const [del, setDel] = useState(false)
  const [keep, setKeep] = useState('keep')
  const sub = `${j.title} · McGeorge Consulting Ltd, Kano · ${j.ref}`
  if (!facts || (!removed && inv.status === 'sent' && !entry)) return <CareersShell page><Head title="This invitation is not available" /><Hero tone="neutral" icon={<LockIcon />} title="We do not have your details">Your details are no longer in our talent pool. You may still apply for any open job on our careers page.</Hero><Btn block to="/careers/jobs/029">View open jobs</Btn></CareersShell>
  if (removed) return <CareersShell page><Head title="Your details are deleted" /><Hero tone="error" icon={<TrashIcon />} title="We have deleted your details">Your CV, certificates and answers have been removed from our talent pool. Thank you for your interest in McGeorge Consulting, {facts.first}.</Hero><Again onClick={again} /></CareersShell>
  const remove = () => { put({ status: 'declined' }, { ['pool:' + id]: 'removed' }); setDel(false) }
  const sheets = del && <DeleteDetails onClose={() => setDel(false)} onDelete={remove} />

  if (inv.status === 'applied') {
    const live = r.cands(job).find((c) => c.id === `${id}-${job}`)?.live ?? 'applied'
    const over = live === 'rejected', screened = live !== 'applied' && !over
    const steps: Step[] = [
      { t: 'Applied', s: inv.on, st: live === 'applied' ? 'now' : 'done', children: live === 'applied' ? <p className="body c2 num">Thank you, {facts.first}. We have received your application. Our recruiters will review it after applications close on {closes}, and will reply by text and email.</p> : undefined },
      ...(over ? [] : [{ t: 'Screened', st: screened ? 'now' : 'todo', children: screened ? <p className="body c2">Your application meets the requirements we checked first. We will contact you about the next step.</p> : undefined }, { t: 'Interview', st: 'todo' }, { t: 'Offer', st: 'todo' }] as Step[]),
      { t: 'Decision', st: over ? 'now' : 'todo', children: over ? <p className="body">Thank you for applying, {facts.first}, and for the time you put in. This was a difficult decision, and we will not be going further with your application for this job.</p> : undefined },
    ]
    return (
      <CareersShell page>
        <Head title="Your application" sub={sub} />
        {live === 'applied' && <Alert tone="success">Application sent. We have emailed and texted you a link to check its progress.</Alert>}
        <Track items={steps} />
        <Details variant="stacked-boxed" rows={[['Your details', inv.answers?.keep === false ? 'Used for this job only' : <span className="num">Kept until {entry?.untilDate}, as you agreed</span>]]} />
        <Again onClick={again} />
      </CareersShell>
    )
  }
  if (inv.status === 'declined') return (
    <CareersShell page>
      <Head title="Invitation declined" sub={sub} />
      <Hero tone="success" icon={<CheckCircleIcon weight="fill" />} title="Thank you for letting us know"><span className="num">Your details stay in our talent pool until {entry?.untilDate}, only so our recruiters can contact you about other jobs. You can delete them at any time from this page.</span></Hero>
      <Btn block v="secondary" onClick={() => setDel(true)}>Delete my details</Btn>
      <Again onClick={again} />
      {sheets}
    </CareersShell>
  )
  if (shut) return <CareersShell page><Head title="Applications have closed" sub={sub} /><Alert>This job is no longer open to applications. Your details stay in our talent pool until {entry?.untilDate}, and we will contact you about other jobs that match your experience.</Alert><Btn block v="secondary" onClick={() => setDel(true)}>Delete my details</Btn>{sheets}</CareersShell>
  return (
    <CareersShell page bar={<><Btn block to={`/careers/invite/${job}/${id}/apply`}>Apply for this job</Btn><Btn block v="secondary" onClick={() => setNo(true)}>Decline the invitation</Btn></>}>
      <Head title="You are invited to apply" sub={sub} />
      <section className="card stack gmd">
        <p className="body">Dear {facts.first},</p>
        <p className="body pool-text">{inv.text}</p>
        <p className="body">Tolulope Ade, HR officer (recruitment)<br />McGeorge Consulting Ltd</p>
      </section>
      <section className="stack gxs">
        <h2 className="h4">The job</h2>
        <p className="body c2">{ad?.about || j.about}</p>
        <Details variant="stacked-boxed" rows={[['Location', 'Kano'], ['Type', 'Full-time'], ['Pay', <span className="num">{j.pay}</span>], ['Applications close', <span className="num">{closes}</span>]]} />
      </section>
      <section className="stack gxs"><h2 className="h4">What you need</h2>{ad?.need ? <p className="body c2 pool-text">{ad.need}</p> : <ul className="careers-list body c2">{j.need.map((x) => <li key={x}>{x}</li>)}</ul>}</section>
      <section className="stack gxs">
        <h2 className="h4">Why you received this</h2>
        <p className="body c2 num">You applied to McGeorge Consulting before and agreed that we may keep your details until {entry?.untilDate} to contact you about other jobs. Declining does not affect future applications.</p>
        <TextLink onClick={() => setDel(true)}>Delete my details</TextLink>
      </section>
      {no && (
        <Sheet title="Decline the invitation?" onClose={() => setNo(false)}>
          <RadioCards name="keep" value={keep} onChange={setKeep} options={[
            { value: 'keep', label: 'Keep my details for other jobs', sub: `Until ${entry?.untilDate}, as you agreed` }, { value: 'delete', label: 'Delete my details', sub: 'They cannot be recovered' },
          ]} />
          <Btn block v={keep === 'delete' ? 'danger' : 'primary'} onClick={() => { setNo(false); keep === 'delete' ? remove() : put({ status: 'declined' }) }}>{keep === 'delete' ? 'Decline and delete my details' : 'Decline the invitation'}</Btn>
          <Btn block v="tertiary" onClick={() => setNo(false)}>Cancel</Btn>
        </Sheet>
      )}
      {sheets}
    </CareersShell>
  )
}

/** The usual application form, with the details we already hold filled in. */
export function InviteApply() {
  const { job, id, facts, inv, removed, entry, closes, put, shut } = useInvite()
  const nav = useNavigate()
  const back = `/careers/invite/${job}/${id}`
  if (!facts || removed || !entry || shut || inv.status !== 'sent') return <InvitePage />
  return <CareersApply job={job} invited={{ name: nameOf(id), email: facts.email, phone: facts.phone, lga: facts.lga, back, closes, onSend: (answers: Answers) => { put({ status: 'applied', answers }); nav(back, { replace: true }) } }} />
}
