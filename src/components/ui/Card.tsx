import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { IconTile } from './IconTile'
import type { Tone } from './tones'

/** Contenedor blanco con borde fino, esquinas de 16px y sombra suave. */
export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('rounded-card border border-line bg-surface p-5 shadow-card', className)} {...props} />
}

export interface CardHeaderProps {
  title: string
  subtitle?: string
  icon?: ReactNode
  iconTone?: Tone
  /** Contenido a la derecha: contador, botón, etc. */
  aside?: ReactNode
  className?: string
}

/** Cabecera de tarjeta: icono + título serif + subtítulo + elemento a la derecha. */
export function CardHeader({ title, subtitle, icon, iconTone = 'teal', aside, className }: CardHeaderProps) {
  return (
    <header className={cn('mb-4 flex items-start gap-3', className)}>
      {icon && <IconTile tone={iconTone}>{icon}</IconTile>}
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg leading-tight font-semibold text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </header>
  )
}
