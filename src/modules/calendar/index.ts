// Módulo 1: Calendario y recordatorios.
// El resto de la app solo debe importar desde aquí.
export { CalendarPage } from './CalendarPage'

// API pública de solo lectura (la usa el Dashboard; evita duplicar consultas).
export { listEventsBetween, listReminders } from './services'
export { formatRepeatDays, formatTime, formatTimeRange } from './dates'
export { getCategory as getEventCategory } from './constants'
export type { CalendarEvent, Reminder } from './types'
