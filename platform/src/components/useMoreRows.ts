// The rest of the long lists loads only on the pages that show them.
import { useEffect, useState } from 'react'
type Mod = typeof import('../data/moreRows')
let mod: Mod | undefined
export function useMoreRows(): Mod | undefined {
  const [m, setM] = useState(mod)
  useEffect(() => {
    if (mod) return
    let on = true
    import('../data/moreRows').then((x) => { mod = x; if (on) setM(x) }).catch(() => undefined)
    return () => { on = false }
  }, [])
  return m
}
