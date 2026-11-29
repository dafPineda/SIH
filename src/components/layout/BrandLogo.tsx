import logoUrl from '@/assets/hestia-logo.png'
import { APP_NAME } from '@/config/app'
import { cn } from '@/utils/cn'

/**
 * Logo de la app. `tile` lo pone sobre un cuadro blanco para que se distinga
 * sobre el fondo verde azulado (barra lateral y panel de acceso).
 */
export function BrandLogo({ tile = false, className }: { tile?: boolean; className?: string }) {
  const img = <img src={logoUrl} alt={tile ? '' : `Logo de ${APP_NAME}`} className={cn('size-full object-contain', !tile && className)} />
  if (!tile) return img
  return <span className={cn('inline-flex shrink-0 items-center justify-center rounded-control bg-white p-1', className)}>{img}</span>
}
