// What runs behind every page once someone is in: stand-in approvers, live notes, workspace routing and the
// inactivity check. It needs most of the story data, so it loads after sign-in has shown.
import { ContractDriver } from '../screens/hr/Contracts'
import { HodRouting } from '../screens/hod/HodRouting'
import { MemoDriver } from '../screens/memos/MemoDriver'
import { PayDriver } from '../screens/pay/Driver'
import { RecDriver } from '../screens/rec/Driver'
import { FakeApprovers, FakeSeniors, LiveNotes } from '../screens/StandIns'
import { InactivityGuard } from '../screens/auth/FirstRun'

export default function Background() {
  return (
    <>
      <FakeApprovers />
      <FakeSeniors />
      <LiveNotes />
      <ContractDriver />
      <RecDriver />
      <PayDriver />
      <MemoDriver />
      <HodRouting />
      <InactivityGuard />
    </>
  )
}
