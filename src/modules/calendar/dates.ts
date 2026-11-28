import type { IsoWeekday } from '@/types/database'
import { WEEKDAYS } from './constants'

/*
 * Utilidades de fecha del calendario. Todo se maneja en hora LOCAL:
 * `event_date` es un `date` sin zona horaria y `*_time` son `time`.
 */

/** Date -> "YYYY-MM-DD" (local, sin desfase por zona horaria). */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** "YYYY-MM-DD" -> Date local a medianoche. */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Día ISO: 1 = lunes ... 7 = domingo. */
export function isoWeekday(date: Date): IsoWeekday {
  return (date.getDay() || 7) as IsoWeekday
}

/** Lunes de la semana que contiene `date`, a medianoche. */
export function startOfIsoWeek(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return addDays(monday, 1 - isoWeekday(monday))
}

/** Los 7 días (lunes a domingo) a partir del lunes indicado. */
export function weekDays(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** "14:00:00" o "14:00" -> "HH:MM" (valor para <input type="time">). */
export function toInputTime(value: string | null): string {
  return value ? value.slice(0, 5) : ''
}

const timeFormat = new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit', hour12: true })

/** "14:00:00" -> "2:00 p. m." */
export function formatTime(value: string): string {
  const [h, m] = value.split(':').map(Number)
  return timeFormat.format(new Date(2000, 0, 1, h, m))
}

/** Rango de horas: "10:30 a. m. – 12:00 p. m." o solo la de inicio. */
export function formatTimeRange(start: string | null, end: string | null): string {
  if (!start) return 'Todo el día'
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start)
}

const dayMonth = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' })
const dayMonthYear = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })

/** "23 – 29 nov 2026" o "30 nov – 6 dic 2026" */
export function formatWeekRange(monday: Date): string {
  const sunday = addDays(monday, 6)
  if (monday.getMonth() === sunday.getMonth()) {
    return `${monday.getDate()} – ${dayMonthYear.format(sunday)}`
  }
  if (monday.getFullYear() === sunday.getFullYear()) {
    return `${dayMonth.format(monday)} – ${dayMonthYear.format(sunday)}`
  }
  return `${dayMonthYear.format(monday)} – ${dayMonthYear.format(sunday)}`
}

const longDate = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })

/** "lunes 23 de noviembre" */
export function formatLongDay(date: Date): string {
  return longDate.format(date)
}

/** "Lunes a viernes", "Todos los días", "Lun, Mié, Vie" */
export function formatRepeatDays(days: number[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b)
  if (sorted.length === 0) return 'Sin días'
  if (sorted.length === 7) return 'Todos los días'
  if (sorted.join() === '1,2,3,4,5') return 'Lunes a viernes'
  if (sorted.join() === '6,7') return 'Fines de semana'
  return sorted.map((d) => WEEKDAYS[d - 1].short).join(', ')
}

/** Compara horas "HH:MM[:SS]" (sirve para ordenar y validar inicio < fin). */
export function compareTimes(a: string, b: string): number {
  return toInputTime(a).localeCompare(toInputTime(b))
}
