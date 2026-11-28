import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

const tones = {
  error: { box: 'border-coral/40 bg-coral-soft text-coral-ink', icon: CircleAlert },
  warning: { box: 'border-blush bg-blush-soft text-blush-ink', icon: TriangleAlert },
  success: { box: 'border-mint/40 bg-mint-soft text-mint-ink', icon: CircleCheck },
  info: { box: 'border-teal/30 bg-teal-soft text-teal-ink', icon: Info },
} as const

export interface InlineAlertProps {
  tone?: keyof typeof tones
  title?: string
  children?: ReactNode
  /** Botón u otra acción (p. ej. "Reintentar"). */
  action?: ReactNode
  className?: string
}

/** Mensaje en línea para errores, avisos y confirmaciones. */
export function InlineAlert({ tone = 'info', title, children, action, className }: InlineAlertProps) {
  const { box, icon: Icon } = tones[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-item border p-3.5 text-sm', box, className)}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-1')}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}
