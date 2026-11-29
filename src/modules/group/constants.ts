import type { Tone } from '@/components/ui'
import type { GroupRole } from './types'

export const ROLES: { value: GroupRole; label: string; description: string }[] = [
  { value: 'admin', label: 'Administra tareas', description: 'Asigna tareas a cualquiera del grupo y puede editarlas o borrarlas.' },
  { value: 'member', label: 'Recibe tareas', description: 'Ve lo del grupo, crea sus propias tareas y marca como hechas las que le asignan.' },
]

export const roleLabel = (role: GroupRole) => ROLES.find((r) => r.value === role)?.label ?? role

/** Color de cada integrante por orden de ingreso (sin el neutro, que se usa para "sin responsable"). */
export const MEMBER_TONES: Tone[] = ['teal', 'coral', 'mint', 'blush', 'sage']
