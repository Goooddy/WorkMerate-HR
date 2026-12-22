import { ChevronDown } from 'lucide-react'
import { cx } from './ui'

export function Select({ className, children, ...rest }: React.ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select className={cx('w-full appearance-none truncate pr-11', className)} {...rest}>{children}</select>
      <ChevronDown aria-hidden size={20} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
    </span>
  )
}
