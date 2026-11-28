import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost'
type Size = 'sm' | 'md'

const variants: Record<Variant, string> = {
  /** Acción principal neutra (verde azulado). */
  primary: 'bg-teal-dark text-white hover:bg-teal-darker',
  /** Llamado a la acción destacado (coral), p. ej. "Agregar". Usar uno por pantalla. */
  accent: 'bg-coral-dark text-white hover:bg-coral-darker',
  /** Acción secundaria con fondo suave, p. ej. "Ver en Instagram". */
  secondary: 'bg-teal-soft text-teal-ink hover:bg-teal-soft/70',
  outline: 'border border-line bg-surface text-ink hover:bg-canvas',
  ghost: 'text-muted hover:bg-canvas hover:text-ink',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  /** Icono a la izquierda del texto (p. ej. <Plus />). */
  icon?: ReactNode
}

export function Button({ variant = 'primary', size = 'md', icon, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control font-semibold whitespace-nowrap transition-colors',
        'disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
