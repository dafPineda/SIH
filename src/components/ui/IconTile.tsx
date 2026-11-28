import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { toneSoft, type Tone } from './tones'

/** Cuadrito con fondo suave que contiene un icono (cabeceras de tarjeta). */
export function IconTile({ children, tone = 'teal', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-control [&_svg]:size-[18px]', toneSoft[tone], className)}
    >
      {children}
    </span>
  )
}
