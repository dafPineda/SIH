import { ChefHat } from 'lucide-react'
import { Button, Card, CardHeader } from '@/components/ui'
import type { MakeAheadSuggestion } from '../engine'

/** Sugerencias para cocinar antes de los días ocupados. */
export function MakeAheadCard({
  suggestions,
  pendingKey,
  onAccept,
}: {
  suggestions: MakeAheadSuggestion[]
  pendingKey: string | null
  onAccept: (s: MakeAheadSuggestion) => void
}) {
  return (
    <Card>
      <CardHeader title="Preparar con anticipación" subtitle="Para tus días más ocupados" icon={<ChefHat />} iconTone="coral" />
      <ul className="space-y-3">
        {suggestions.map((s) => {
          const key = `ahead|${s.cookDate}|${s.forDate}`
          return (
            <li key={key} className="rounded-item border border-line bg-canvas p-3">
              <p className="font-display text-base font-semibold">{s.recipe.name}</p>
              <p className="mt-1 text-xs text-ink">{s.reason}</p>
              <Button size="sm" variant="secondary" className="mt-2" onClick={() => onAccept(s)} disabled={pendingKey === key}>
                {pendingKey === key ? 'Guardando…' : 'Agregar al plan (2 días)'}
              </Button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
