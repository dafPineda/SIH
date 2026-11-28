import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { IconTile } from './IconTile'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

/** Estado vacío: cuando una lista todavía no tiene elementos. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center rounded-item border border-dashed border-line px-4 py-8 text-center', className)}>
      {icon && <IconTile className="mb-3">{icon}</IconTile>}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
