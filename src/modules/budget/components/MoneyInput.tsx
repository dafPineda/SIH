import type { InputHTMLAttributes } from 'react'
import { TextInput } from '@/components/ui'

/** Campo de monto en pesos con prefijo "$" y teclado decimal en móvil. */
export function MoneyInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">
        $
      </span>
      <TextInput type="text" inputMode="decimal" autoComplete="off" placeholder="0.00" {...props} className="pr-14 pl-7 tabular-nums" />
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-muted">
        MXN
      </span>
    </div>
  )
}
