import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface FieldProps {
  label: string
  /** id del control asociado (input, select, textarea). */
  htmlFor?: string
  optional?: boolean
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}

/** Etiqueta + control + ayuda/error de un campo de formulario. */
export function Field({ label, htmlFor, optional, hint, error, children, className }: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(opcional)</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-coral-ink">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}
