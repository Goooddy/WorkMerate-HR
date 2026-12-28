import path from 'node:path'
import type { NextConfig } from 'next'
import { DEMO } from './src/config'

const config: NextConfig = {
  // Styles travel inside the page, so it can show after one trip to the server instead of two.
  experimental: { inlineCss: true },
  // Packages are installed at the repo root (npm workspaces), so the root is one level up.
  turbopack: { root: path.resolve(__dirname, '..') },
  // "/" belongs to the parent site. In the demo it is a copy of that homepage; otherwise it opens the product.
  redirects: async () => DEMO ? [] : [{ source: '/', destination: '/products/hr', permanent: false }],
  // Pictures and logos keep the same name when they change, so browsers hold them for a day, then check in the background.
  headers: async () => [{
    source: '/:path*.(webp|svg|png)',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }],
  }],
}
export default config
