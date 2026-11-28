import type { Tone } from '@/components/ui'

export interface TaskCategory {
  value: string
  label: string
  tone: Tone
}

/**
 * Categorías de tarea. Se guarda `value` en la columna `category` (text).
 * El color reutiliza los tonos del sistema de diseño.
 */
export const TASK_CATEGORIES: TaskCategory[] = [
  { value: 'personal', label: 'Personal', tone: 'teal' },
  { value: 'familiar', label: 'Familiar', tone: 'coral' },
  { value: 'trabajo', label: 'Trabajo', tone: 'blush' },
  { value: 'hogar', label: 'Hogar', tone: 'sage' },
  { value: 'escuela', label: 'Escuela', tone: 'mint' },
  { value: 'otro', label: 'Otro', tone: 'neutral' },
]

export const DEFAULT_TASK_CATEGORY = 'personal'

/** Categoría a partir del valor guardado (con respaldo si no es conocido). */
export function getTaskCategory(value: string | null): TaskCategory {
  return (
    TASK_CATEGORIES.find((c) => c.value === value) ?? {
      value: value ?? 'otro',
      label: value || 'Sin categoría',
      tone: 'neutral',
    }
  )
}
