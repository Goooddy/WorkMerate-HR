import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter'
import './globals.css'
import { INDEXABLE } from '@/config'

export const metadata: Metadata = {
  icons: { icon: '/icon.svg' },
  robots: INDEXABLE ? undefined : { index: false, follow: false },
}
export const viewport: Viewport = { themeColor: '#EDEFE8' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
