import { LoaderCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Indicador de carga con texto accesible. */
export function Spinner({ label = 'Cargando…', className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn('flex items-center justify-center gap-2 py-8 text-sm text-muted', className)}>
      <LoaderCircle aria-hidden className="size-4 animate-spin text-teal-dark" />
      {label}
    </div>
  )
}
