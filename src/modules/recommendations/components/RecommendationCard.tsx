import { Check, RefreshCw, Sparkles } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import type { RecommendationOption } from '../engine'
import { IngredientsDisclosure } from './IngredientsDisclosure'
import { RecipeMeta } from './RecipeMeta'

export interface RecommendationCardProps {
  mealLabel: string
  option: RecommendationOption
  people: number
  /** Posición de la opción mostrada (1 de N). */
  index: number
  total: number
  pending: boolean
  onAccept: () => void
  onNext: () => void
}

/** Recomendación de la SI para un hueco del plan, con su explicación. */
export function RecommendationCard({ mealLabel, option, people, index, total, pending, onAccept, onNext }: RecommendationCardProps) {
  const { recipe } = option
  return (
    <div className="rounded-item border border-teal/25 bg-teal-soft/35 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{mealLabel}</span>
        <Badge tone="teal" icon={<Sparkles aria-hidden />}>
          Recomendación SI
        </Badge>
        {total > 1 && <span className="text-2xs text-muted">Opción {index + 1} de {total}</span>}
      </div>
      <p className="mt-1.5 font-display text-base leading-snug font-semibold">{recipe.name}</p>
      <RecipeMeta prepMinutes={recipe.prepMinutes} people={people} costCents={option.costCents} />

      <ul className="mt-2 space-y-1" aria-label="Por qué se recomienda">
        {option.reasons.map((reason) => (
          <li key={reason} className="flex gap-1.5 text-xs text-ink">
            <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-teal-dark" />
            {reason}
          </li>
        ))}
      </ul>

      <IngredientsDisclosure recipe={recipe} people={people} />

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" icon={<Check aria-hidden />} onClick={onAccept} disabled={pending}>
          {pending ? 'Guardando…' : 'Aceptar'}
        </Button>
        <Button variant="outline" size="sm" icon={<RefreshCw aria-hidden />} onClick={onNext} disabled={pending || total < 2}>
          Otra opción
        </Button>
      </div>
    </div>
  )
}
