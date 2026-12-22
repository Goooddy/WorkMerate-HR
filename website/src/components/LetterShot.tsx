import qrcode from 'qrcode-generator'
import { VERIFY_URL } from '@/config'
import { COMPANY } from '@/content/demo-data'

function Qr({ text }: { text: string }) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const n = qr.getModuleCount()
  let d = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
  // Two clear modules on each side, on top of the grey panel's padding, so phones can read it.
  return <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" className="size-24 shrink-0 bg-white"><path fill="#121212" d={d} /></svg>
}

/** The QR code is real: scanning it opens the check page in config.ts. */
export function LetterShot() {
  return (
    <div role="img" aria-label="A sample employment letter from McGeorge Consulting Ltd confirming that Halima Bello is a customer service officer, signed by the HR manager, with a QR code to scan." className="w-full rounded-lg border border-line bg-white p-6 text-left shadow-shot sm:w-[350px] sm:shrink-0">
      <div aria-hidden className="t-table grid gap-3.5">
        <p className="text-sm font-semibold text-green">{COMPANY}</p>
        <div><p className="text-base leading-6 font-semibold sm:text-lg">Employment letter</p><p className="t-small text-muted">MCG/HR/2026/0145 · 20/11/2026</p></div>
        <p>To whom it may concern,</p>
        <p>This letter confirms that Halima Bello is employed by {COMPANY}, Kano, as a customer service officer.</p>
        <p>Signed by Funke Adeyemi, HR manager</p>
        <div className="flex items-center gap-3.5 rounded-lg bg-stone p-2.5"><Qr text={VERIFY_URL} /><p className="font-medium">Scan to verify this letter</p></div>
      </div>
    </div>
  )
}
