import type { IsoWeekday, Tables } from '@/types/database'

/** Fila de la tabla `events`. */
export type CalendarEvent = Tables<'events'>

/** Fila de la tabla `reminders`. Su `repeat_days` es la regla de repetición (días ISO). */
export type Reminder = Tables<'reminders'>

/** Datos editables de un evento (lo que envía el formulario). */
export interface EventInput {
  title: string
  description: string | null
  /** "YYYY-MM-DD" */
  event_date: string
  /** "HH:MM" */
  start_time: string
  end_time: string | null
  category: string
}

/** Datos editables de un recordatorio. */
export interface ReminderInput {
  title: string
  description: string | null
  /** "HH:MM" */
  reminder_time: string
  repeat_days: IsoWeekday[]
  is_active: boolean
}
