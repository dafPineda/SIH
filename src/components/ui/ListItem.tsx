import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { toneBorderLeft, type Tone } from './tones'

export interface ListItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Borde izquierdo de color (eventos por integrante). */
  accent?: Tone
  /** Fondo gris suave en lugar de blanco (eventos, comidas). */
  muted?: boolean
}

/** Fila dentro de una tarjeta: evento, tarea, comida, artículo de compra. */
export function ListItem({ accent, muted = false, className, ...props }: ListItemProps) {
  return (
    <div
      className={cn(
        'rounded-item border border-line px-3 py-2.5',
        muted ? 'bg-canvas' : 'bg-surface',
        accent && cn('border-l-[3px]', toneBorderLeft[accent]),
        className,
      )}
      {...props}
    />
  )
}
