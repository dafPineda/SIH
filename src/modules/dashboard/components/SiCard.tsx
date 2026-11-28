import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Card } from '@/components/ui'
import type { Section, TodayMeal } from '../hooks/useDashboardData'

const MEAL_LABEL: Record<string, string> = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena' }

/** Acceso a la SI Recomendadora, con las comidas planeadas para hoy si las hay. */
export function SiCard({ meals }: { meals: Section<TodayMeal[] | 'unavailable'> }) {
  const planned = meals.status === 'ready' && meals.data !== 'unavailable' ? meals.data : []
  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div aria-hidden className="flex h-24 w-full shrink-0 items-center justify-center rounded-item bg-cream text-coral-dark sm:h-16 sm:w-20">
        <Sparkles className="size-7" />
      </div>
      <div className="min-w-0 flex-1">
        <Badge tone="teal" icon={<Sparkles aria-hidden />}>
          Super Inteligencia · Hoy
        </Badge>
        {planned.length > 0 ? (
          <>
            <p className="mt-2 font-display text-lg leading-tight font-semibold">
              {planned.map((m) => `${MEAL_LABEL[m.mealType] ?? m.mealType}: ${m.recipeName}`).join(' · ')}
            </p>
            <p className="mt-1 text-xs text-muted">Tu plan de hoy. Revisa la semana y la lista de compras en la SI Recomendadora.</p>
          </>
        ) : (
          <>
            <p className="mt-2 font-display text-lg leading-tight font-semibold">¿Qué comer hoy?</p>
            <p className="mt-1 text-xs text-muted">
              {meals.status === 'loading'
                ? 'Revisando tu plan…'
                : 'La SI sugiere comidas según tu presupuesto disponible, tu agenda y cuántas personas comen.'}
            </p>
          </>
        )}
      </div>
      <Link
        to="/recomendaciones"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control bg-teal-dark px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-darker [&_svg]:size-4"
      >
        <Sparkles aria-hidden />
        Ver recomendaciones
      </Link>
    </Card>
  )
}
