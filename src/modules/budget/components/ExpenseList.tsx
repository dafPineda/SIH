import { Pencil, ReceiptText, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { Badge, Chip, EmptyState, IconButton } from '@/components/ui'
import { EXPENSE_CATEGORIES, getExpenseCategory } from '../constants'
import { formatDayLabel } from '../dates'
import { formatMXN, toCents } from '../money'
import type { Expense } from '../types'

export interface ExpenseListProps {
  expenses: Expense[]
  /** Valor de categoría seleccionado, o null para "Todas". */
  category: string | null
  onCategoryChange: (category: string | null) => void
  onEdit: (expense: Expense) => void
  onDelete: (expense: Expense) => void
}

/** Historial de gastos de la semana, agrupado por día, con filtro por categoría. */
export function ExpenseList({ expenses, category: selected, onCategoryChange, onEdit, onDelete }: ExpenseListProps) {
  // Solo se ofrecen como filtro las categorías que tienen gastos esta semana.
  const usedCategories = useMemo(() => {
    const used = new Set(expenses.map((e) => e.category ?? 'otro'))
    const known = EXPENSE_CATEGORIES.filter((c) => used.has(c.value))
    const unknown = [...used].filter((v) => !EXPENSE_CATEGORIES.some((c) => c.value === v)).map((v) => getExpenseCategory(v))
    return [...known, ...unknown]
  }, [expenses])

  // Si se eliminó el último gasto de la categoría elegida, se vuelve a "Todas".
  const category = selected && usedCategories.some((c) => c.value === selected) ? selected : null
  const filtered = category ? expenses.filter((e) => (e.category ?? 'otro') === category) : expenses
  const filteredCents = filtered.reduce((sum, e) => sum + toCents(e.amount), 0)

  const byDay = useMemo(() => {
    const groups = new Map<string, Expense[]>()
    for (const e of filtered) groups.set(e.expense_date, [...(groups.get(e.expense_date) ?? []), e])
    return [...groups.entries()]
  }, [filtered])

  if (expenses.length === 0) {
    return <EmptyState icon={<ReceiptText />} title="Sin gastos esta semana" description="Registra tus gastos para ver cuánto te queda disponible." />
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        <Chip selected={category === null} onClick={() => onCategoryChange(null)}>
          Todas
        </Chip>
        {usedCategories.map((c) => (
          <Chip key={c.value} tone={c.tone} selected={category === c.value} onClick={() => onCategoryChange(c.value)}>
            {c.label}
          </Chip>
        ))}
      </div>

      <p className="text-xs text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'gasto' : 'gastos'}
        {category && ` en ${getExpenseCategory(category).label}`} · Total{' '}
        <span className="font-semibold text-ink tabular-nums">{formatMXN(filteredCents)}</span>
      </p>

      {byDay.length === 0 ? (
        <EmptyState title="Sin gastos en esta categoría" description="Elige otra categoría o «Todas»." className="py-6" />
      ) : (
        <div className="space-y-4">
          {byDay.map(([day, items]) => (
            <section key={day} aria-label={formatDayLabel(day)}>
              <header className="mb-2 flex items-baseline justify-between gap-2 px-1">
                <h3 className="text-xs font-bold text-muted">{formatDayLabel(day)}</h3>
                <span className="text-xs text-muted tabular-nums">{formatMXN(items.reduce((s, e) => s + toCents(e.amount), 0))}</span>
              </header>
              <ul className="space-y-2">
                {items.map((expense) => {
                  const cat = getExpenseCategory(expense.category)
                  return (
                    <li key={expense.id} className="flex items-center gap-3 rounded-item border border-line bg-surface px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold" title={expense.title}>
                          {expense.title}
                        </p>
                        <Badge tone={cat.tone} className="mt-1">
                          {cat.label}
                        </Badge>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">{formatMXN(toCents(expense.amount))}</span>
                      <div className="flex shrink-0 items-center">
                        <IconButton label={`Editar «${expense.title}»`} variant="ghost" size="sm" onClick={() => onEdit(expense)}>
                          <Pencil />
                        </IconButton>
                        <IconButton
                          label={`Eliminar «${expense.title}»`}
                          variant="ghost"
                          size="sm"
                          className="hover:bg-coral-soft hover:text-coral-ink"
                          onClick={() => onDelete(expense)}
                        >
                          <Trash2 />
                        </IconButton>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
