import type { PostgrestError } from '@supabase/supabase-js'
import { ServiceError, supabase, unwrap } from '@/services/supabase'
import type { GroupRole, MyGroup } from './types'

/*
 * Acceso a datos del modo comunidad. Leer es directo (RLS solo deja ver el
 * grupo propio); entrar, salir y cambiar roles pasa por funciones RPC de
 * supabase/groups.sql, que validan quién puede hacer qué.
 */

/** Para RPC que no devuelven nada: unwrap() fallaría con data = null. */
function check({ error }: { error: PostgrestError | null }): void {
  if (error) throw ServiceError.fromPostgrest(error)
}

/** Grupo al que pertenece la persona, o null si no está en ninguno. */
export async function getMyGroup(): Promise<MyGroup | null> {
  const { data: group, error } = await supabase.from('groups').select('*').maybeSingle()
  if (error) throw ServiceError.fromPostgrest(error)
  if (!group) return null
  const members = unwrap(await supabase.from('group_members').select('*').eq('group_id', group.id).order('joined_at', { ascending: true }))
  return { group, members }
}

export async function createGroup(name: string, displayName: string): Promise<void> {
  check(await supabase.rpc('create_group', { p_name: name, p_display_name: displayName }))
}

export async function joinGroup(code: string, displayName: string): Promise<void> {
  check(await supabase.rpc('join_group', { p_code: code, p_display_name: displayName }))
}

export async function setMemberRole(userId: string, role: GroupRole): Promise<void> {
  check(await supabase.rpc('set_member_role', { p_user: userId, p_role: role }))
}

export async function removeGroupMember(userId: string): Promise<void> {
  check(await supabase.rpc('remove_group_member', { p_user: userId }))
}

export async function leaveGroup(): Promise<void> {
  check(await supabase.rpc('leave_group'))
}

export async function deleteGroup(): Promise<void> {
  check(await supabase.rpc('delete_group'))
}

/** La tabla aún no existe (falta ejecutar supabase/groups.sql). */
export function isMissingTable(err: unknown): boolean {
  return err instanceof ServiceError && (err.code === 'PGRST205' || err.code === '42P01')
}
