import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { Contact, ContactInput } from './types'

/*
 * Acceso a datos de contactos. Los componentes usan estas funciones a través
 * de useContacts. RLS: cada usuario solo ve sus propios contactos.
 */

export async function listContacts(): Promise<Contact[]> {
  return unwrap(await supabase.from('contacts').select('*').order('name', { ascending: true }))
}

export async function createContact(input: ContactInput): Promise<Contact> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('contacts').insert({ ...input, user_id }).select().single())
}

export async function updateContact(id: string, input: ContactInput): Promise<Contact> {
  return unwrap(await supabase.from('contacts').update(input).eq('id', id).select().single())
}

export async function deleteContact(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('contacts').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró el contacto. Puede que ya haya sido eliminado.')
}
