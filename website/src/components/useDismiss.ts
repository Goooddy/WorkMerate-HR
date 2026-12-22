'use client'
import { useEffect, useRef } from 'react'

/** Closes a menu on Escape (focus goes back to its button), on an outside click, or when focus leaves it. */
export function useDismiss<T extends HTMLElement>(open: boolean, close: () => void) {
  const box = useRef<T>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => { if (e.target instanceof Node && !box.current?.contains(e.target)) close() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); button.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open, close])
  return { box, button }
}
