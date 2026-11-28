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

/**
 * Agrega varios artículos de una vez (p. ej. desde la SI Recomendadora).
 * Omite los que ya están pendientes en la lista (mismo nombre, sin importar
 * mayúsculas) y los repetidos dentro del mismo lote.
 */
export async function addManyShoppingItems(inputs: ShoppingItemInput[]): Promise<{ added: ShoppingItem[]; skipped: string[] }> {
  const pending = unwrap(await supabase.from('shopping_items').select('name').eq('is_purchased', false))
  const seen = new Set(pending.map((p) => p.name.trim().toLowerCase()))
  const toInsert: ShoppingItemInput[] = []
  const skipped: string[] = []
  for (const input of inputs) {
    const key = input.name.trim().toLowerCase()
    if (!key || seen.has(key)) {
      skipped.push(input.name)
      continue
    }
    seen.add(key)
    toInsert.push({ ...input, name: input.name.trim().slice(0, 120), quantity: input.quantity?.slice(0, 40) ?? null })
  }
  if (toInsert.length === 0) return { added: [], skipped }
  const user_id = await getCurrentUserId()
  const added = unwrap(await supabase.from('shopping_items').insert(toInsert.map((i) => ({ ...i, user_id }))).select())
  return { added, skipped }
}
