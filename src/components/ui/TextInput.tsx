import type { InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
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
