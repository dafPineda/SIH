import type { Task } from './types'

/**
 * De quién es una tarea para el filtro por persona y el Dashboard:
 * de su responsable o, si no tiene, de quien la creó.
 */
export function belongsTo(task: Task, userId: string): boolean {
  return task.assigned_to ? task.assigned_to === userId : task.user_id === userId
}

/**
 * Puede editar y borrar: quien la creó, o quien administra las tareas del grupo
 * si la tarea está compartida. Los demás solo pueden marcarla como hecha.
 * (Refleja las reglas de supabase/groups.sql; la base las vuelve a validar.)
 */
export function canManageTask(task: Task, userId: string | null, isGroupAdmin: boolean): boolean {
  return task.user_id === userId || (task.group_id !== null && isGroupAdmin)
}
