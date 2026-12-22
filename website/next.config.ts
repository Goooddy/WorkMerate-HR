import path from 'node:path'
import type { NextConfig } from 'next'

const config: NextConfig = {
  // The repo root holds the app prototype with its own lockfile, so pin the root here.
  turbopack: { root: path.resolve(__dirname) },
  // "/" belongs to the parent site. On this host it opens the product.
  redirects: async () => [{ source: '/', destination: '/products/hr', permanent: false }],
}
export default config
