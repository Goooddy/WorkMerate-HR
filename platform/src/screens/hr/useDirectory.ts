// The staff directory and its reports load only on the pages that show them.
import { useEffect, useState } from 'react'
type Mod = typeof import('../../data/directory')
let mod: Mod | undefined
export function useDirectory(): Mod | undefined {
  const [m, setM] = useState(mod)
  useEffect(() => {
    if (mod) return
    let on = true
    import('../../data/directory').then((x) => { mod = x; if (on) setM(x) }).catch(() => undefined)
    return () => { on = false }
  }, [])
  return m
}
