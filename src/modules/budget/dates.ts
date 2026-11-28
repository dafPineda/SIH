/*
 * Fechas del módulo de presupuesto (hora LOCAL, formato "YYYY-MM-DD").
 * La semana va de lunes a domingo; `week_start` es el lunes.
 */

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Lunes de la semana que contiene `date`. */
export function startOfIsoWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return addDays(d, 1 - (d.getDay() || 7))
}

const dayMonth = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const dayMonthYear = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })

/** "23 – 29 nov 2026" */
export function formatWeekRange(monday: Date): string {
  const sunday = addDays(monday, 6)
  if (monday.getMonth() === sunday.getMonth()) return `${monday.getDate()} – ${dayMonthYear.format(sunday)}`
  if (monday.getFullYear() === sunday.getFullYear()) return `${dayMonth.format(monday)} – ${dayMonthYear.format(sunday)}`
  return `${dayMonthYear.format(monday)} – ${dayMonthYear.format(sunday)}`
}

const dayLabel = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' })

/** "Lunes 23 nov" */
export function formatDayLabel(iso: string): string {
  const text = dayLabel.format(parseISODate(iso)).replace(',', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
