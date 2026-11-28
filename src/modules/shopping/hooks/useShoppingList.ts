import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { clearPurchased, createShoppingItem, deleteShoppingItem, listShoppingItems, setItemPurchased, updateShoppingItem } from '../services'
import type { ShoppingItem, ShoppingItemInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

/** Lista de compras del usuario. Las acciones lanzan el error para que la interfaz lo muestre. */
export function useShoppingList(enabled: boolean) {
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState<{ key: number; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    listShoppingItems()
      .then((rows) => {
        if (cancelled) return
        setItems(rows)
        setResult({ key: reloadKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: reloadKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [enabled, reloadKey])

  const load: LoadState =
    result?.key !== reloadKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const replace = (row: ShoppingItem) => setItems((prev) => prev.map((i) => (i.id === row.id ? row : i)))

  const add = useCallback(async (input: ShoppingItemInput) => {
    const created = await createShoppingItem(input)
    setItems((prev) => [...prev, created])
    return created
  }, [])

  const update = useCallback(async (id: string, input: ShoppingItemInput) => {
    const updated = await updateShoppingItem(id, input)
    replace(updated)
    return updated
  }, [])

  /** Cambio optimista: la casilla responde al instante y se revierte si falla. */
  const setPurchased = useCallback(async (item: ShoppingItem, isPurchased: boolean) => {
    replace({ ...item, is_purchased: isPurchased })
    try {
      replace(await setItemPurchased(item.id, isPurchased))
    } catch (err) {
      replace(item)
      throw err
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteShoppingItem(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const removePurchased = useCallback(async () => {
    const count = await clearPurchased()
    setItems((prev) => prev.filter((i) => !i.is_purchased))
    return count
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { items, load, reload, add, update, setPurchased, remove, removePurchased }
}
