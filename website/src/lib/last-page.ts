/** Remembers, in memory only, which page a visitor was on before the form, for its source_page field. */
let current = ''
let previous = ''
export function rememberPage(path: string) {
  if (path === current) return
  previous = current
  current = path
}
export function sourcePage() {
  if (previous) return previous
  if (typeof document === 'undefined' || !document.referrer) return 'direct'
  const { origin, pathname } = new URL(document.referrer)
  return origin === location.origin ? pathname : origin + pathname
}
