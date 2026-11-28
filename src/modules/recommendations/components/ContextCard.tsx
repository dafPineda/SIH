import { Brain } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Card, CardHeader } from '@/components/ui'
import { FOOD_SHARE, type DayLoad, type FoodBudget } from '../engine'
import { formatMXN } from '../money'
import { weekdayName } from '../dates'

export interface ContextCardProps {
  food: FoodBudget
  loads: DayLoad[]
  counts: { events: number; reminders: number; tasks: number }
  refreshing: boolean
}

/** Explica con qué datos de Supabase trabajó la SI. */
export function ContextCard({ food, loads, counts, refreshing }: ContextCardProps) {
  const busy = loads.filter((l) => l.level === 'busy')
  return (
    <Card>
      <CardHeader title="Lo que la SI consideró" subtitle={refreshing ? 'Actualizando datos…' : 'Datos de esta semana'} icon={<Brain />} />
      <dl className="space-y-2.5 text-sm">
        {food.hasBudget ? (
          <>
            <Row label="Saldo disponible" value={formatMXN(food.availableCents)} tone={food.availableCents < 0 ? 'coral' : undefined} />
            <Row label={`Para comida (${Math.round(FOOD_SHARE * 100)}% del saldo)`} value={formatMXN(Math.max(0, Math.floor(Math.max(0, food.availableCents) * FOOD_SHARE)))} />
            <Row label="Ya planeado (estimado)" value={`− ${formatMXN(food.committedCents)}`} />
            <Row
              label={`Por comida (${food.openSlots} por planear)`}
              value={food.openSlots ? `~${formatMXN(food.perMealCents)}` : '—'}
              strong
            />
          </>
        ) : (
          <p className="rounded-item bg-blush-soft px-3 py-2 text-xs text-blush-ink">
            No hay presupuesto registrado para esta semana; se recomiendan las opciones más económicas.{' '}
            <Link to="/presupuesto" className="font-semibold underline">
              Definir presupuesto
            </Link>
          </p>
        )}
        <Row label="Eventos en el calendario" value={String(counts.events)} />
        <Row label="Recordatorios activos" value={String(counts.reminders)} />
        <Row label="Tareas pendientes con fecha" value={String(counts.tasks)} />
      </dl>
      <div className="mt-3">
        <p className="text-xs font-semibold">Días ocupados</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {busy.length ? (
            busy.map((l) => (
              <Badge key={l.date} tone="coral">
                {weekdayName(l.date)} · {l.total}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted">Ninguno esta semana</span>
          )}
        </div>
      </div>
      <p className="mt-4 border-t border-line pt-3 text-2xs text-muted">
        Los costos son <strong>estimaciones</strong> basadas en las recetas de ejemplo, no precios reales de supermercado.
      </p>
    </Card>
  )
}

function Row({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: 'coral' }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`tabular-nums ${strong ? 'font-semibold text-teal-ink' : ''} ${tone === 'coral' ? 'font-semibold text-coral-ink' : ''}`}>{value}</dd>
    </div>
  )
}
