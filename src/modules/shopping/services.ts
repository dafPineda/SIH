import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { ShoppingItem, ShoppingItemInput } from './types'

/*
 * Acceso a datos de la lista de compras. Los componentes usan estas funciones
 * a través de useShoppingList. RLS: cada usuario solo ve su propia lista.
 */

export async function listShoppingItems(): Promise<ShoppingItem[]> {
  return unwrap(await supabase.from('shopping_items').select('*').order('created_at', { ascending: true }))
}

export async function createShoppingItem(input: ShoppingItemInput): Promise<ShoppingItem> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('shopping_items').insert({ ...input, user_id }).select().single())
}

export async function updateShoppingItem(id: string, input: ShoppingItemInput): Promise<ShoppingItem> {
  return unwrap(await supabase.from('shopping_items').update(input).eq('id', id).select().single())
}

export async function setItemPurchased(id: string, isPurchased: boolean): Promise<ShoppingItem> {
  return unwrap(await supabase.from('shopping_items').update({ is_purchased: isPurchased }).eq('id', id).select().single())
}

export async function deleteShoppingItem(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('shopping_items').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró el artículo. Puede que ya haya sido eliminado.')
}

/** Elimina todos los artículos marcados como comprados. Devuelve cuántos se borraron. */
export async function clearPurchased(): Promise<number> {
  return unwrap(await supabase.from('shopping_items').delete().eq('is_purchased', true).select('id')).length
}
