import { Clock, Users, Wallet } from 'lucide-react'
import { formatMXN } from '../money'

/** Tiempo, personas y costo estimado de una receta. */
export function RecipeMeta({ prepMinutes, people, costCents }: { prepMinutes: number | null; people: number; costCents: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-muted [&_svg]:size-3">
      {prepMinutes !== null && (
        <span className="inline-flex items-center gap-1">
          <Clock aria-hidden />
          {prepMinutes} min
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <Users aria-hidden />
        {people} {people === 1 ? 'persona' : 'personas'}
      </span>
      <span className="inline-flex items-center gap-1">
        <Wallet aria-hidden />~{formatMXN(costCents)} <span className="italic">estimado</span>
      </span>
    </p>
  )
}
