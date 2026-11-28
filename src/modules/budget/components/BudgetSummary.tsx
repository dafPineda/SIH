import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/utils/cn'
import { formatMXN, formatPercent, type BudgetSummary as Summary } from '../money'

/** Presupuesto, gastado, disponible y barra de porcentaje usado. */
export function BudgetSummary({ summary, onEdit }: { summary: Summary; onEdit: () => void }) {
  const { budgetCents, spentCents, availableCents, usedRatio } = summary
  const exceeded = availableCents < 0
  const finite = Number.isFinite(usedRatio)
  const barTone = exceeded ? 'bg-coral-dark' : usedRatio >= 0.8 ? 'bg-coral' : 'bg-teal-dark'
  const percentText = finite ? formatPercent(usedRatio) : '—'

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Presupuesto" value={formatMXN(budgetCents)} />
        <Stat label="Gastado" value={formatMXN(spentCents)} />
        <Stat
          label={exceeded ? 'Excedido por' : 'Disponible'}
          value={formatMXN(Math.abs(availableCents))}
          valueClassName={exceeded ? 'text-coral-ink' : 'text-teal-ink'}
          highlight={exceeded ? 'coral' : 'teal'}
        />
      </dl>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-ink">{percentText} del presupuesto utilizado</span>
          {exceeded ? (
            <span className="font-semibold text-coral-ink">Presupuesto excedido</span>
          ) : (
            usedRatio >= 0.8 && <span className="font-semibold text-coral-ink">Cerca del límite</span>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Presupuesto utilizado"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={finite ? Math.round(usedRatio * 100) : 100}
          aria-valuetext={`${percentText} utilizado`}
          className="h-2.5 overflow-hidden rounded-full bg-line"
        >
          <div className={cn('h-full rounded-full transition-[width] duration-300', barTone)} style={{ width: `${Math.min(finite ? usedRatio : 1, 1) * 100}%` }} />
        </div>
      </div>

      <Button variant="outline" size="sm" icon={<Pencil aria-hidden />} onClick={onEdit}>
        Editar presupuesto
      </Button>
    </div>
  )
}

function Stat({
  label,
  value,
  valueClassName,
  highlight,
}: {
  label: string
  value: string
  valueClassName?: string
  highlight?: 'teal' | 'coral'
}) {
  return (
    <div
      className={cn(
        'rounded-item border px-4 py-3',
        highlight === 'teal' ? 'border-teal/30 bg-teal-soft/60' : highlight === 'coral' ? 'border-coral/40 bg-coral-soft' : 'border-line bg-canvas',
      )}
    >
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className={cn('mt-1 font-display text-2xl font-semibold tabular-nums', valueClassName)}>{value}</dd>
    </div>
  )
}
