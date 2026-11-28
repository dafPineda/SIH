/* Fechas y tiempos del Menú semanal (hora LOCAL; semana de lunes a domingo). */

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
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

export function startOfIsoWeekISO(iso: string): string {
  return addDaysISO(iso, 1 - (parseISODate(iso).getDay() || 7))
}

const dayMonth = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const dayMonthYear = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })
const weekdayShort = new Intl.DateTimeFormat('es', { weekday: 'short' })
const longDay = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' })

/** "30 nov – 6 dic 2026" */
export function formatWeekRange(mondayISO: string): string {
  const monday = parseISODate(mondayISO)
  const sunday = parseISODate(addDaysISO(mondayISO, 6))
  if (monday.getMonth() === sunday.getMonth()) return `${monday.getDate()} – ${dayMonthYear.format(sunday)}`
  if (monday.getFullYear() === sunday.getFullYear()) return `${dayMonth.format(monday)} – ${dayMonthYear.format(sunday)}`
  return `${dayMonthYear.format(monday)} – ${dayMonthYear.format(sunday)}`
}

/** "lun" */
export function formatWeekdayShort(iso: string): string {
  return weekdayShort.format(parseISODate(iso)).replace('.', '')
}

/** "Lunes 30 nov" */
export function formatLongDay(iso: string): string {
  const t = longDay.format(parseISODate(iso)).replace(',', '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** 25 -> "25 min", 60 -> "1 h", 85 -> "1 h 25 min" */
export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m ? `${h} h ${m} min` : `${h} h`
}
