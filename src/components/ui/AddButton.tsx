import { Plus } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

/** Botón punteado a lo ancho al final de una lista ("+ Agendar nuevo evento"). */
export function AddButton({ className, children, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'flex h-10 w-full items-center justify-center gap-1.5 rounded-item border border-dashed border-line text-xs font-medium text-muted transition-colors',
        'hover:border-teal hover:bg-teal-soft/50 hover:text-teal-ink',
        className,
      )}
      {...props}
    >
      <Plus aria-hidden className="size-3.5" />
      {children}
    </button>
  )
}
