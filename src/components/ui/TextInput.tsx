import type { ComponentProps } from 'react'
import { cn } from '@/utils/cn'

/** Acepta `ref` (React 19) para poder enfocar el campo desde fuera. */
export function TextInput({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-10 w-full min-w-0 rounded-control border border-line bg-canvas px-3 text-sm text-ink placeholder:text-subtle',
        'focus:border-teal focus:bg-surface focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}
