import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/hod.css'
import './styles/hr.css'
import './styles/rec.css'
import './styles/pay.css'
import './styles/md.css'
import './portal/portal.css'
import App from './App'
import { firstPage, warmUp } from './pages'
import { versionSaved, watchForUpdates } from './pages/update'
import { registerSW } from 'virtual:pwa-register'

// Pick up a new deploy without a manual hard refresh (see pages/update.ts).
// The copy for offline use is several megabytes, so it is saved once the page and what follows it are in.
const startSaving = () => registerSW({
  immediate: true,
  onNeedReload: () => { void versionSaved() },
  onRegisteredSW(_url, reg) {
    if (!reg) return
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
    setInterval(check, 10 * 60 * 1000)
  },
})
if (import.meta.env.PROD) watchForUpdates()
window.addEventListener('load', () => { void warmUp().then(startSaving) }, { once: true })

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  ;(window as unknown as { __installPrompt?: Event }).__installPrompt = e
})

// Open straight onto the page when it arrives quickly. On a slow connection, show that it is loading.
void Promise.race([firstPage, new Promise((r) => setTimeout(r, 700))]).then(() => {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
})
