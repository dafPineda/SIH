/*
 * Manejo de dinero en pesos mexicanos (MXN).
 *
 * La base guarda numeric(12,2) y la API lo devuelve como número JSON.
 * Para evitar errores de punto flotante (0.1 + 0.2 = 0.30000000000000004),
 * todos los cálculos se hacen en CENTAVOS enteros y solo se convierten a
 * pesos para mostrar o guardar.
 */

/** Monto máximo que admite numeric(12,2): 9,999,999,999.99 */
export const MAX_AMOUNT_CENTS = 999_999_999_999

/** Pesos (número de la API) -> centavos enteros. */
export function toCents(pesos: number): number {
  return Math.round(pesos * 100)
}

/** Centavos -> pesos con 2 decimales exactos (para enviar a la API). */
export function fromCents(cents: number): number {
  return Number((cents / 100).toFixed(2))
}

const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 })

/** Centavos -> "$1,234.50" */
export function formatMXN(cents: number): string {
  return mxn.format(cents / 100)
}

/**
 * Texto escrito por el usuario -> centavos, o null si no es válido.
 * Acepta "1234", "1,234.5", "$ 1,234.50". Máximo 2 decimales.
 */
export function parseMXN(text: string): number | null {
  const clean = text.replace(/[$\s]/g, '').replace(/,/g, '')
  if (!/^\d{1,10}(\.\d{0,2})?$/.test(clean)) return null
  const [int, dec = ''] = clean.split('.')
  const cents = Number(int) * 100 + Number(dec.padEnd(2, '0'))
  return cents <= MAX_AMOUNT_CENTS ? cents : null
}

/** Centavos -> texto para un campo editable: "1234.50" */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2)
}

const percent = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 0 })

export function formatPercent(ratio: number): string {
  return percent.format(ratio)
}

export interface BudgetSummary {
  budgetCents: number
  spentCents: number
  /** Puede ser negativo si se excedió el presupuesto. */
  availableCents: number
  /** Proporción usada (0.45 = 45 %). Puede ser > 1. Es 0 si el presupuesto es 0 y no hay gastos. */
  usedRatio: number
}

/** Totales de la semana a partir del presupuesto y sus gastos. */
export function summarize(weeklyAmount: number, expenses: { amount: number }[]): BudgetSummary {
  const budgetCents = toCents(weeklyAmount)
  const spentCents = expenses.reduce((sum, e) => sum + toCents(e.amount), 0)
  const usedRatio = budgetCents > 0 ? spentCents / budgetCents : spentCents > 0 ? Infinity : 0
  return { budgetCents, spentCents, availableCents: budgetCents - spentCents, usedRatio }
}
