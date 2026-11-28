/*
 * Fechas del módulo de tareas. `due_date` es un `date` sin zona horaria,
 * así que todo se maneja en hora LOCAL como "YYYY-MM-DD".
 */

/** Date -> "YYYY-MM-DD" (local). */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((parseISODate(toISO).getTime() - parseISODate(fromISO).getTime()) / 86_400_000)
}

const shortDate = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' })

export type DueStatus = 'overdue' | 'today' | 'upcoming'

/** Estado y texto de la fecha límite respecto a hoy: "Hoy", "Mañana", "Venció ayer", "vie, 4 dic"... */
export function describeDueDate(dueDate: string, today: string): { status: DueStatus; label: string } {
  const diff = daysBetween(today, dueDate)
  if (diff === 0) return { status: 'today', label: 'Hoy' }
  if (diff === 1) return { status: 'upcoming', label: 'Mañana' }
  if (diff === -1) return { status: 'overdue', label: 'Venció ayer' }
  const formatted = shortDate.format(parseISODate(dueDate))
  return diff < 0 ? { status: 'overdue', label: `Venció el ${formatted}` } : { status: 'upcoming', label: formatted }
}
