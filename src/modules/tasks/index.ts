// Módulo 2: Lista de tareas (To-do list).
// El resto de la app solo debe importar desde aquí.
export { TasksPage } from './TasksPage'

// API pública de solo lectura (la usa el Dashboard; evita duplicar consultas).
export { listTasks } from './services'
export { describeDueDate } from './dates'
export { getTaskCategory } from './constants'
export { belongsTo } from './permissions'
export type { Task } from './types'
