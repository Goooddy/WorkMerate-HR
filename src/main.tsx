import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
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
import { registerSW } from 'virtual:pwa-register'

// Pick up a new deploy without a manual hard refresh: check when the tab comes back into view, and every 10 minutes.
// With autoUpdate the page reloads onto the new version once it's installed.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
    setInterval(check, 10 * 60 * 1000)
  },
})

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  ;(window as unknown as { __installPrompt?: Event }).__installPrompt = e
})

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
