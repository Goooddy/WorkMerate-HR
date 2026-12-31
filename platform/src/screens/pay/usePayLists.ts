// The staff directory and its reports load only on the pages that show them.
import { useEffect, useState } from 'react'
type Mod = typeof import('../../data/payLists')
let mod: Mod | undefined
export function usePayLists(): Mod | undefined {
  const [m, setM] = useState(mod)
  useEffect(() => {
    if (mod) return
    let on = true
    import('../../data/payLists').then((x) => { mod = x; if (on) setM(x) }).catch(() => undefined)
    return () => { on = false }
  }, [])
  return m
}
