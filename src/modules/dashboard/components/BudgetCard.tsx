import { Wallet } from 'lucide-react'
import { Card, CardHeader, EmptyState } from '@/components/ui'
import { formatMXN, formatPercent, type BudgetSummary } from '@/modules/budget'
import { cn } from '@/utils/cn'
import type { Section } from '../hooks/useDashboardData'
import { ModuleLink } from './ModuleLink'
import { SectionBody } from './SectionBody'

/** Resumen del presupuesto de la semana actual. */
export function BudgetCard({ section, onRetry }: { section: Section<BudgetSummary | null>; onRetry: () => void }) {
  return (
    <Card>
      <CardHeader title="Presupuesto semanal" subtitle="Semana actual" icon={<Wallet />} iconTone="sage" />
      <SectionBody section={section} onRetry={onRetry}>
        {(s) => {
          if (!s) return <EmptyState icon={<Wallet />} title="Sin presupuesto esta semana" description="Define cuánto quieres gastar para ver tu saldo aquí." className="py-6" />
          const exceeded = s.availableCents < 0
          const finite = Number.isFinite(s.usedRatio)
          return (
            <>
              <dl className="grid grid-cols-3 gap-2 text-center">
                <Stat label="Total" value={formatMXN(s.budgetCents)} />
                <Stat label="Gastado" value={formatMXN(s.spentCents)} />
                <Stat label={exceeded ? 'Excedido' : 'Disponible'} value={formatMXN(Math.abs(s.availableCents))} tone={exceeded ? 'coral' : 'teal'} />
              </dl>
              <div
                role="progressbar"
                aria-label="Presupuesto utilizado"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={finite ? Math.round(s.usedRatio * 100) : 100}
                className="mt-4 h-2 overflow-hidden rounded-full bg-line"
              >
                <div
                  className={cn('h-full rounded-full', exceeded ? 'bg-coral-dark' : s.usedRatio >= 0.8 ? 'bg-coral' : 'bg-teal-dark')}
                  style={{ width: `${Math.min(finite ? s.usedRatio : 1, 1) * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted">{finite ? formatPercent(s.usedRatio) : '—'} utilizado</p>
            </>
          )
        }}
      </SectionBody>
      <ModuleLink to="/presupuesto">Ir a presupuesto</ModuleLink>
    </Card>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'teal' | 'coral' }) {
  return (
    <div className={cn('rounded-item px-2 py-2', tone === 'teal' ? 'bg-teal-soft/60' : tone === 'coral' ? 'bg-coral-soft' : 'bg-canvas')}>
      <dt className="text-2xs text-muted">{label}</dt>
      <dd className={cn('mt-0.5 text-sm font-semibold tabular-nums', tone === 'teal' && 'text-teal-ink', tone === 'coral' && 'text-coral-ink')}>{value}</dd>
    </div>
  )
}
