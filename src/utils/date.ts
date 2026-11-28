/** Número de semana ISO 8601 (la semana empieza en lunes). */
export function getIsoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
}

/** "Sábado, 28 de noviembre · Semana 48" */
export function formatLongDate(date: Date): string {
  const text = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} · Semana ${getIsoWeek(date)}`
}

/** Saludo según la hora: Buenos días / Buenas tardes / Buenas noches. */
export function greetingFor(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
