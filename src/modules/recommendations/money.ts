/* Pesos mexicanos: cálculos en centavos enteros para evitar errores de punto flotante. */

export const toCents = (pesos: number) => Math.round(pesos * 100)
export const fromCents = (cents: number) => Number((cents / 100).toFixed(2))

const mxnWhole = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
const mxnCents = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 })

/** Centavos -> "$85" (pesos exactos) o "$85.50" (siempre 2 decimales si hay centavos) */
export function formatMXN(cents: number): string {
  return cents % 100 === 0 ? mxnWhole.format(cents / 100) : mxnCents.format(cents / 100)
}
