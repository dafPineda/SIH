// Módulo 4: SI Recomendadora.
// El resto de la app solo debe importar desde aquí.
export { RecommendationsPage } from './RecommendationsPage'

// API pública de solo lectura (la usa el Dashboard; evita duplicar consultas).
export { listMealPlans, listRecipes } from './services'
