// Lista de compras: lo que falta para el próximo mandado.
// El resto de la app solo debe importar desde aquí.
export { ShoppingListPage } from './ShoppingListPage'

// API pública (la usan el Dashboard y la SI Recomendadora).
export { addManyShoppingItems, listShoppingItems } from './services'
export { getShoppingCategory, guessShoppingCategory } from './constants'
export type { ShoppingItem as ShoppingListItem, ShoppingItemInput } from './types'
