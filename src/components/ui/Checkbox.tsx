import { Check } from 'lucide-react'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  /** Tacha el texto cuando está marcado (tareas completadas). */
  strikeWhenChecked?: boolean
}

/** Checkbox nativo (accesible) con el estilo de la referencia. */
export function Checkbox({ label, strikeWhenChecked = true, className, id, ...props }: CheckboxProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <label htmlFor={inputId} className={cn('group flex min-w-0 cursor-pointer items-center gap-3', className)}>
      <span className="relative inline-flex size-[18px] shrink-0">
        <input
          id={inputId}
          type="checkbox"
          className="peer size-full cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-subtle bg-surface transition-colors checked:border-teal-dark checked:bg-teal-dark"
          {...props}
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className={cn('min-w-0 truncate text-sm text-ink', strikeWhenChecked && 'group-has-checked:text-subtle group-has-checked:line-through')}>
        {label}
      </span>
    </label>
  )
}
