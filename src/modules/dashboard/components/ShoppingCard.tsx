import { ShoppingBasket } from 'lucide-react'
import { Badge, Card, CardHeader, EmptyState } from '@/components/ui'
import { getShoppingCategory, type ShoppingListItem } from '@/modules/shopping'
import type { Section } from '../hooks/useDashboardData'
import { ModuleLink } from './ModuleLink'
import { SectionBody } from './SectionBody'

const LIMIT = 6

/** Lo que falta para el próximo mandado (artículos pendientes de la lista de compras). */
export function ShoppingCard({ section, onRetry }: { section: Section<ShoppingListItem[] | 'unavailable'>; onRetry: () => void }) {
  const count = section.status === 'ready' && section.data !== 'unavailable' ? section.data.length : 0
  return (
    <Card>
      <CardHeader
        title="Lista de compras"
        subtitle="Para el próximo mandado"
        icon={<ShoppingBasket />}
        iconTone="coral"
        aside={
          count > 0 ? (
            <Badge tone="coral" shape="pill">
              {count} {count === 1 ? 'pendiente' : 'pendientes'}
            </Badge>
          ) : undefined
        }
      />
      <SectionBody section={section} onRetry={onRetry}>
        {(items) => {
          if (items === 'unavailable') {
            return <EmptyState title="Lista no disponible" description="Falta ejecutar supabase/shopping_items.sql en Supabase." className="py-6" />
          }
          if (items.length === 0) {
            return <EmptyState icon={<ShoppingBasket />} title="No falta nada" description="Anota aquí lo que se vaya acabando en casa." className="py-6" />
          }
          return (
            <ul className="space-y-1.5" aria-label="Pendientes por comprar">
              {items.slice(0, LIMIT).map((item) => {
                const cat = getShoppingCategory(item.category)
                return (
                  <li key={item.id} className="flex items-center gap-2 text-sm">
                    <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-coral" />
                    <span className="min-w-0 flex-1 truncate" title={item.name}>
                      {item.name}
                    </span>
                    {item.quantity && <span className="shrink-0 text-2xs text-muted">{item.quantity}</span>}
                    <Badge tone={cat.tone} className="hidden shrink-0 sm:inline-flex">
                      {cat.label}
                    </Badge>
                  </li>
                )
              })}
              {items.length > LIMIT && <li className="pl-3.5 text-xs text-muted">y {items.length - LIMIT} más…</li>}
            </ul>
          )
        }}
      </SectionBody>
      <ModuleLink to="/compras">Ir a la lista de compras</ModuleLink>
    </Card>
  )
}
