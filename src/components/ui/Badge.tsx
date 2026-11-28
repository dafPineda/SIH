import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { toneSoft, type Tone } from './tones'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
  icon?: ReactNode
  /** pill = contador redondeado ("4 eventos"); tag = etiqueta de integrante ("Sofía"). */
  shape?: 'tag' | 'pill'
}

/** Etiqueta pequeña: integrante, contador, origen ("Super Inteligencia · Hoy"). */
export function Badge({ tone = 'neutral', icon, shape = 'tag', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-2xs font-semibold whitespace-nowrap [&_svg]:size-3',
        shape === 'pill' ? 'rounded-full' : 'rounded-md',
        toneSoft[tone],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </span>
  )
}
