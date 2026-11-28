import type { Tone } from '@/components/ui'

export interface ExpenseCategory {
  value: string
  label: string
  tone: Tone
}

/** Categorías de gasto. Se guarda `value` en la columna `category` (text). */
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { value: 'comida', label: 'Comida y súper', tone: 'sage' },
  { value: 'transporte', label: 'Transporte', tone: 'teal' },
  { value: 'hogar', label: 'Hogar', tone: 'mint' },
  { value: 'servicios', label: 'Servicios', tone: 'blush' },
  { value: 'salud', label: 'Salud', tone: 'coral' },
  { value: 'educacion', label: 'Educación', tone: 'teal' },
  { value: 'entretenimiento', label: 'Entretenimiento', tone: 'blush' },
  { value: 'otro', label: 'Otro', tone: 'neutral' },
]

export const DEFAULT_EXPENSE_CATEGORY = 'comida'

export function getExpenseCategory(value: string | null): ExpenseCategory {
  return (
    EXPENSE_CATEGORIES.find((c) => c.value === value) ?? {
      value: value ?? 'otro',
      label: value || 'Sin categoría',
      tone: 'neutral',
    }
  )
}
