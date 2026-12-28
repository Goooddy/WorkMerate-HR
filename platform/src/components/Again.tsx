import type { ReactNode } from 'react'

/** Puts a page back to its first step, so the next tester can try it. Not in Figma: prototype only. */
export const Again = ({ onClick, children = 'Start again (prototype)' }: { onClick: () => void; children?: ReactNode }) => (
  <button type="button" className="link center" onClick={onClick}>{children}</button>
)
