import type { Tables } from '@/types/database'

/** Fila de la tabla `groups`. */
export type Group = Tables<'groups'>

/** Fila de la tabla `group_members`. */
export type GroupMember = Tables<'group_members'>

export type GroupRole = GroupMember['role']

export interface MyGroup {
  group: Group
  /** Ordenados por fecha de ingreso (quien creó el grupo primero). */
  members: GroupMember[]
}

/**
 * unavailable: aún no se ejecutó supabase/groups.sql. La app funciona igual
 * que antes (todo privado) y la página del grupo explica qué hacer.
 */
export type GroupLoadState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: MyGroup | null }

/** Filtro por persona: 'all' o el id de un integrante. */
export type PersonFilterValue = 'all' | (string & {})
