import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import type { Plugin } from 'vite'
import { handleSync } from './api/sync'

/** In `npm run dev`, serve /api/sync from the same code Vercel runs (kept in memory locally). */
const devSync = (): Plugin => ({
  name: 'dev-sync',
  configureServer(server) {
    server.middlewares.use('/api/sync', (req, res) => {
      let raw = ''
      req.on('data', (c) => { raw += c })
      req.on('end', async () => {
        const out = await handleSync(JSON.parse(raw || '{}'))
        res.statusCode = out.status
        res.setHeader('content-type', 'application/json')
        res.end(await out.text())
      })
    })
  },
})

export default defineConfig({
  plugins: [
    devSync(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'icon-maskable-512.png'],
      manifest: {
        name: 'WorkMerate HR',
        short_name: 'WorkMerate HR',
        description: 'WorkMerate HR employee portal (prototype)',
        theme_color: '#4A6117',
        background_color: '#F6F7F3',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,ttf,mjs}'], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // Opening or refreshing a page asks the site first, so it is always the latest version. The saved copy answers
        // when offline, or after 4 seconds without a reply.
        navigateFallback: null, directoryIndex: null,
        runtimeCaching: [{
          urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === 'navigate' && !url.pathname.startsWith('/api/'),
          handler: async ({ request }) => {
            const saved = () => caches.match('/index.html', { ignoreSearch: true })
            const live = fetch(request)
            const late = new Promise<undefined>((r) => setTimeout(() => r(undefined), 4000))
            const res = await Promise.race([live, late]).catch(() => undefined)
            if (res && res.status < 500) return res
            return (await saved()) ?? live
          },
        }],
      },
    }),
  ],
})
