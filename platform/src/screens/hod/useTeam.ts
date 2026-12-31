// The whole team loads after the first people, only on the pages that list it.
import { useEffect, useState } from 'react'
type Mod = typeof import('../../data/hodRoster')
let mod: Mod | undefined
export function useTeam(): Mod | undefined {
  const [m, setM] = useState(mod)
  useEffect(() => {
    if (mod) return
    let on = true
    import('../../data/hodRoster').then((x) => { mod = x; if (on) setM(x) }).catch(() => undefined)
    return () => { on = false }
  }, [])
  return m
}
