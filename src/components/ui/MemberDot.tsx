import { cn } from '@/utils/cn'
import { toneSolidBg, type Tone } from './tones'

/** Punto de color que identifica a un integrante. `outline` = sin relleno (como Carlos en la referencia). */
export function MemberDot({ tone, outline = false, className }: { tone: Tone; outline?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-3 shrink-0 rounded-full',
        outline ? 'border-2 border-current bg-transparent' : toneSolidBg[tone],
        className,
      )}
    />
  )
}
