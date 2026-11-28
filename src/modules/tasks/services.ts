import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { Task, TaskInput } from './types'

/*
 * Acceso a datos del módulo de tareas. Los componentes NO llaman a Supabase
 * directamente: usan estas funciones a través del hook useTasks.
 *
 * RLS garantiza que cada usuario solo lee y modifica sus propias tareas;
 * por eso las consultas no filtran por user_id.
 */

/** Todas las tareas del usuario (pendientes y completadas). */
export async function listTasks(): Promise<Task[]> {
  return unwrap(
    await supabase
      .from('tasks')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true }),
  )
}

export async function createTask(input: TaskInput): Promise<Task> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('tasks').insert({ ...input, user_id }).select().single())
}

export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  return unwrap(await supabase.from('tasks').update(input).eq('id', id).select().single())
}

export async function setTaskCompleted(id: string, isCompleted: boolean): Promise<Task> {
  return unwrap(await supabase.from('tasks').update({ is_completed: isCompleted }).eq('id', id).select().single())
}

export async function deleteTask(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('tasks').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró la tarea. Puede que ya haya sido eliminada.')
}
