import type { Tone } from '@/components/ui'
import type { IsoWeekday } from '@/types/database'

export interface EventCategory {
  value: string
  label: string
  tone: Tone
}

/**
 * Categorías de evento. Se guarda `value` en la columna `category` (text).
 * El color reutiliza los tonos del sistema de diseño.
 */
export const EVENT_CATEGORIES: EventCategory[] = [
  { value: 'personal', label: 'Personal', tone: 'teal' },
  { value: 'cita', label: 'Cita', tone: 'coral' },
  { value: 'escuela', label: 'Escuela', tone: 'mint' },
  { value: 'trabajo', label: 'Trabajo', tone: 'blush' },
  { value: 'hogar', label: 'Hogar', tone: 'sage' },
  { value: 'otro', label: 'Otro', tone: 'neutral' },
]

export const DEFAULT_CATEGORY = 'personal'

/** Categoría a partir del valor guardado (con respaldo si no es conocido). */
export function getCategory(value: string | null): EventCategory {
  return (
    EVENT_CATEGORIES.find((c) => c.value === value) ?? {
      value: value ?? 'otro',
      label: value || 'Sin categoría',
      tone: 'neutral',
    }
  )
}

export interface WeekdayOption {
  value: IsoWeekday
  /** Inicial para los selectores: L, M, X, J, V, S, D */
  initial: string
  short: string
  label: string
}

/** Días de la semana en formato ISO (1 = lunes ... 7 = domingo), igual que en la base de datos. */
export const WEEKDAYS: WeekdayOption[] = [
  { value: 1, initial: 'L', short: 'Lun', label: 'Lunes' },
  { value: 2, initial: 'M', short: 'Mar', label: 'Martes' },
  { value: 3, initial: 'X', short: 'Mié', label: 'Miércoles' },
  { value: 4, initial: 'J', short: 'Jue', label: 'Jueves' },
  { value: 5, initial: 'V', short: 'Vie', label: 'Viernes' },
  { value: 6, initial: 'S', short: 'Sáb', label: 'Sábado' },
  { value: 7, initial: 'D', short: 'Dom', label: 'Domingo' },
]
