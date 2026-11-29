import type { Tables } from '@/types/database'

/** Fila de la tabla `tasks`. */
export type Task = Tables<'tasks'>

/** Datos editables de una tarea (lo que envía el formulario). */
export interface TaskInput {
  title: string
  description: string | null
  category: string
  /** "YYYY-MM-DD" o null si no tiene fecha límite. */
  due_date: string | null
  /**
   * Modo comunidad: solo se envían si la persona está en un grupo
   * (así la app sigue funcionando aunque no se haya ejecutado groups.sql).
   */
  group_id?: string | null
  /** Responsable; null = sin responsable. */
  assigned_to?: string | null
}

export type TaskFilter = 'pending' | 'completed'
