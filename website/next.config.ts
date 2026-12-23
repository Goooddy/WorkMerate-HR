import path from 'node:path'
import type { NextConfig } from 'next'
import { DEMO } from './src/config'

const config: NextConfig = {
  // The repo root holds the app prototype with its own lockfile, so pin the root here.
  turbopack: { root: path.resolve(__dirname) },
  // "/" belongs to the parent site. In the demo it is a copy of that homepage; otherwise it opens the product.
  redirects: async () => DEMO ? [] : [{ source: '/', destination: '/products/hr', permanent: false }],
}
export default config
