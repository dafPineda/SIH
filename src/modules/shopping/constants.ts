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

/*
 * Pasillo sugerido a partir del nombre (para artículos que llegan desde la SI).
 * Reglas por palabra clave. El orden importa: primero lo más específico, para que
 * "pasta dental" no caiga en Despensa ni "tortilla de harina" en Despensa.
 */
const KEYWORDS: [string, string[]][] = [
  ['higiene', ['papel higienico', 'shampoo', 'pasta dental', 'cepillo', 'desodorante', 'toalla femenina']],
  ['limpieza', ['jabon', 'cloro', 'detergente', 'suavizante', 'fibra', 'escoba', 'trapeador']],
  ['panaderia', ['tortilla', 'bolillo', 'pan', 'tostada', 'telera']],
  ['carnes', ['salchicha', 'chorizo', 'pechuga', 'carne', 'res', 'cerdo', 'jamon', 'pescado']],
  ['despensa', ['lata', 'refrito', 'arroz', 'frijol', 'lenteja', 'pasta', 'fideo', 'avena', 'aceite', 'consome', 'mayonesa', 'sal', 'azucar', 'harina', 'chipotle', 'atun', 'galleta', 'cereal']],
  ['carnes', ['pollo']],
  ['lacteos', ['leche', 'queso', 'crema', 'huevo', 'yogur', 'mantequilla']],
  ['frutas-verduras', ['jitomate', 'tomate', 'cebolla', 'chile', 'papa', 'calabacita', 'zanahoria', 'lechuga', 'limon', 'platano', 'aguacate', 'epazote', 'chicharo', 'verdura', 'fruta', 'manzana', 'naranja', 'cilantro', 'ajo', 'elote']],
  ['bebidas', ['agua', 'jugo', 'refresco', 'cafe']],
]

/** Quita acentos: "Jabón" -> "jabon". */
function simplify(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function guessShoppingCategory(name: string): string | null {
  const text = simplify(name)
  for (const [category, words] of KEYWORDS) {
    // Palabras cortas (sal, res, pan, ajo) solo completas; las largas aceptan plural ("frijoles").
    if (words.some((w) => new RegExp(w.length <= 3 ? `\\b${w}\\b` : `\\b${w}`).test(text))) return category
  }
  return null
}
