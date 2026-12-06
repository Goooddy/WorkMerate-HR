// Employee routes added batch by batch. Unbuilt paths fall through to "Coming in the next batch".
import type { ReactNode } from 'react'
import { OnboardingStart, OnboardingStep, OnboardingSent } from './screens/onboarding/Onboarding'

export const employeeRoutes: { path: string; element: ReactNode }[] = [
  { path: '/onboarding', element: <OnboardingStart /> },
  { path: '/onboarding/step/:n', element: <OnboardingStep /> },
  { path: '/onboarding/sent', element: <OnboardingSent /> },
]
