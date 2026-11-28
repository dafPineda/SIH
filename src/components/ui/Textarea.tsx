import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export function Textarea({ className, rows = 3, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={cn(
        'w-full min-w-0 resize-y rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-subtle',
        'focus:border-teal focus:bg-surface focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}
