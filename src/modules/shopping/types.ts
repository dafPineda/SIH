import type { Tables } from '@/types/database'

/** Fila de la tabla `shopping_items`. */
export type ShoppingItem = Tables<'shopping_items'>

/** Datos editables de un artículo. */
export interface ShoppingItemInput {
  name: string
  /** Texto libre: "2 kg", "1 paquete". */
  quantity: string | null
  category: string | null
}
