/* Fechas del módulo (hora LOCAL, "YYYY-MM-DD"; semana de lunes a domingo). */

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

export function addDaysISO(iso: string, days: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

/** Lunes de la semana que contiene la fecha. */
export function startOfIsoWeekISO(iso: string): string {
  const d = parseISODate(iso)
  return addDaysISO(iso, 1 - (d.getDay() || 7))
}

/** Día ISO 1 = lunes ... 7 = domingo. */
export function isoWeekday(iso: string): number {
  return parseISODate(iso).getDay() || 7
}

const weekdayFmt = new Intl.DateTimeFormat('es', { weekday: 'long' })
const longFmt = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' })
const dayMonthFmt = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const dayMonthYearFmt = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })

/** "martes" */
export function weekdayName(iso: string): string {
  return weekdayFmt.format(parseISODate(iso))
}

/** "Martes 1 dic" */
export function formatDayTitle(iso: string): string {
  const t = longFmt.format(parseISODate(iso)).replace(',', '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** "30 nov – 6 dic 2026" */
export function formatWeekRange(mondayISO: string): string {
  const monday = parseISODate(mondayISO)
  const sunday = parseISODate(addDaysISO(mondayISO, 6))
  if (monday.getMonth() === sunday.getMonth()) return `${monday.getDate()} – ${dayMonthYearFmt.format(sunday)}`
  if (monday.getFullYear() === sunday.getFullYear()) return `${dayMonthFmt.format(monday)} – ${dayMonthYearFmt.format(sunday)}`
  return `${dayMonthYearFmt.format(monday)} – ${dayMonthYearFmt.format(sunday)}`
}
