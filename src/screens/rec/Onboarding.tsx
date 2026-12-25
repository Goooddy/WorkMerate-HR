// Recruitment · hand-over to onboarding (R12 · 01 – 02). Khadija's details move to Funke's onboarding list with nothing retyped.
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CheckCircleIcon } from '@phosphor-icons/react'
import { Page } from '../../components/Shell'
import { Alert, Btn, Details, Row } from '../../components/ui'
import { useIsMobile } from '../../components/useIsMobile'
import { ResultHead } from '../common'
import { payFor } from '../../data/rec'
import { RecLocked } from './Jobs'
import { useRec } from './state'

export function StartOnboarding() {
  const { who } = useParams()
  const r = useRec()
  const mobile = useIsMobile()
  const o = r.offer('khadija')
  if (r.locked) return <RecLocked title="Offers" />
  if (who !== 'khadija' || o?.stage !== 'accepted') return <Navigate to={who === 'aminu' ? '/rec/offers/aminu' : '/rec/offers'} replace />
  if (r.get('onb:khadija')) return <OnboardingStarted />
  const [d, t] = (o.t.accepted ?? '11/12/2026, 08:45').split(', ')
  const start = () => { r.put('onb:khadija', { at: '11/12/2026, 08:50' }); r.toast('Khadija Umar is on Funke Adeyemi’s onboarding list.') }
  const btn = <Btn block onClick={start}>Start onboarding</Btn>
  return (
    <Page title="Khadija Umar" dTitle="Start onboarding · Khadija Umar" back="/rec/offers" backLabel="Offers" width="form" bar={mobile ? btn : undefined}>
      <div className={mobile ? 'stack glg' : 'card pad-xl stack glg'}>
        <p className="small c2 num">Khadija Umar accepted on {d} at {t} · starts Monday {o.terms.start}</p>
        <div className="stack gsm">
          <h2 className="body c2">What moves to onboarding (nothing is retyped)</h2>
          <Details variant="stacked-boxed" rows={[
            ['From her application', 'Name, phone, email, address (Tarauni Local Government Area, Kano), certificates already checked'],
            ['From the offer', <span className="num">Sales officer · Sales · Kano · {o.terms.grade} · ₦{payFor(o.terms.grade).gross.toLocaleString('en-NG')}.00 a month · reports to {o.terms.reportsTo.split(' · ')[0]} · probation {o.terms.probation}</span>],
            ['Still to collect', 'Bank, Bank Verification Number (BVN), National Identification Number (NIN), tax ID, pension, 2 guarantors, medical report'],
          ]} />
        </div>
        <Row leadPlain lead={<CheckCircleIcon weight="fill" className="cs" />} title="Credential checks · 3 of 3 confirmed" sub="They go into her staff file" to="/rec/candidates/khadija" />
        <Alert tone="info">Funke Adeyemi’s onboarding list receives Khadija. She receives a link to set up her account and do her new starter steps in the app.</Alert>
        {!mobile && btn}
      </div>
    </Page>
  )
}

function OnboardingStarted() {
  const mobile = useIsMobile()
  const nav = useNavigate()
  const btns = <><Btn block={mobile} onClick={() => nav('/rec/offers')}>Back to Offers</Btn><Btn block={mobile} v="secondary" onClick={() => nav('/rec/jobs/021')}>Open the pipeline</Btn></>
  return (
    <Page title="Onboarding started" back="/rec/offers" backLabel="Offers" width="narrow" noHeading bar={mobile ? btns : undefined}>
      <ResultHead tone="success" icon={<CheckCircleIcon weight="fill" />} title="Khadija is on Funke’s onboarding list">Her account link has gone out. The job is filled once Aminu’s place is too.</ResultHead>
      <Details variant="stacked-boxed" rows={[
        ['Account invitation', <span className="num">Sent 11/12/2026, 08:50 · khadija.umar@gmail.com and +234 806 ••• 3318</span>],
        ['New starter steps', <span className="num">Due by 28/12/2026 · she does them in the app</span>],
        ['Staff ID', <span className="num">MCG-0253 (given on her first day)</span>],
        ['Referral reward', <span className="num">₦50,000 to Yusuf Garba once Khadija passes probation (04/07/2027)</span>],
        ['Pipeline', <span className="num">Sales officer · Kano: 1 of 2 places filled</span>],
      ]} />
      {!mobile && <div className="row gsm">{btns}</div>}
    </Page>
  )
}
