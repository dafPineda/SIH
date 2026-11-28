import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Texto accesible obligatorio: el botón no tiene texto visible. */
  label: string
  children: ReactNode
  variant?: 'outline' | 'ghost' | 'mint'
  size?: 'sm' | 'md'
}

const variants = {
  outline: 'border border-line bg-surface text-muted hover:bg-canvas hover:text-ink',
  ghost: 'text-muted hover:bg-canvas hover:text-ink',
  /** Botón "+" de la lista de compras. */
  mint: 'bg-mint-dark text-white hover:bg-mint-ink',
}

export function IconButton({ label, children, variant = 'outline', size = 'md', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control transition-colors disabled:opacity-50 [&_svg]:size-4',
        size === 'sm' ? 'size-8' : 'size-10',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
