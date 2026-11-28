import type { Tables } from '@/types/database'

/** Fila de la tabla `budgets` (un presupuesto por usuario y semana). */
export type Budget = Tables<'budgets'>

/** Fila de la tabla `expenses`. */
export type Expense = Tables<'expenses'>

/** Datos editables de un gasto. `amount` en pesos (máx. 2 decimales). */
export interface ExpenseInput {
  title: string
  amount: number
  category: string
  /** "YYYY-MM-DD", dentro de la semana del presupuesto. */
  expense_date: string
}
