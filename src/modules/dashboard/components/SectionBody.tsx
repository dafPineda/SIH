import type { ReactNode } from 'react'
import { Button, InlineAlert, Spinner } from '@/components/ui'
import type { Section } from '../hooks/useDashboardData'

/** Estados comunes de cada tarjeta del Dashboard: cargando, error (con reintento) y datos. */
export function SectionBody<T>({ section, onRetry, children }: { section: Section<T>; onRetry: () => void; children: (data: T) => ReactNode }) {
  if (section.status === 'loading') return <Spinner className="py-6" />
  if (section.status === 'error') {
    return (
      <InlineAlert
        tone="error"
        title="No se pudo cargar"
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        }
      >
        {section.message}
      </InlineAlert>
    )
  }
  return <>{children(section.data)}</>
}
