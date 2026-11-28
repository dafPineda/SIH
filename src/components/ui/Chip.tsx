import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { toneSoft, type Tone } from './tones'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  tone?: Tone
}

/** Filtro seleccionable (Todos / Sofía / Carlos...). El seleccionado se muestra oscuro. */
export function Chip({ selected = false, tone = 'neutral', className, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex h-7 items-center rounded-md px-2.5 text-2xs font-semibold whitespace-nowrap transition-colors',
        selected ? 'bg-ink text-white' : cn(toneSoft[tone], 'hover:brightness-95'),
        className,
      )}
      {...props}
    />
  )
}
