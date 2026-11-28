import type { ReactNode } from 'react'

export interface PageHeaderProps {
  title: string
  description?: string
  /** Línea pequeña sobre el título (p. ej. la fecha). */
  eyebrow?: ReactNode
  /** Controles a la derecha (toggle Hoy/Semana, botón Agregar). */
  actions?: ReactNode
}

/** Encabezado de página: eyebrow + título serif + descripción + acciones, con divisor inferior. */
export function PageHeader({ title, description, eyebrow, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-teal-ink [&_svg]:size-3.5">{eyebrow}</p>
        )}
        <h1 className="font-display text-[1.75rem] leading-tight font-bold text-ink sm:text-display">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
