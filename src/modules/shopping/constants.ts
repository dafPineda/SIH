import type { Tone } from '@/components/ui'

export interface ShoppingCategory {
  value: string
  label: string
  tone: Tone
}

/** Pasillos del súper. Se guarda `value` en la columna `category`; null = sin categoría. */
export const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  { value: 'frutas-verduras', label: 'Frutas y verduras', tone: 'sage' },
  { value: 'carnes', label: 'Carnes y pescado', tone: 'coral' },
  { value: 'lacteos', label: 'Lácteos y huevo', tone: 'blush' },
  { value: 'panaderia', label: 'Panadería y tortillas', tone: 'blush' },
  { value: 'despensa', label: 'Despensa', tone: 'teal' },
  { value: 'bebidas', label: 'Bebidas', tone: 'teal' },
  { value: 'limpieza', label: 'Limpieza', tone: 'mint' },
  { value: 'higiene', label: 'Higiene personal', tone: 'mint' },
]

const NO_CATEGORY: ShoppingCategory = { value: '', label: 'Otros', tone: 'neutral' }

export function getShoppingCategory(value: string | null): ShoppingCategory {
  if (!value) return NO_CATEGORY
  return SHOPPING_CATEGORIES.find((c) => c.value === value) ?? { value, label: value, tone: 'neutral' }
}

/** Orden de los grupos: el de la lista y al final "Otros". */
export function categoryOrder(value: string | null): number {
  const i = SHOPPING_CATEGORIES.findIndex((c) => c.value === value)
  return i === -1 ? SHOPPING_CATEGORIES.length : i
}
