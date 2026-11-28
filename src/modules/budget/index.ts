// Módulo 3: Presupuesto semanal.
// El resto de la app solo debe importar desde aquí.
export { BudgetPage } from './BudgetPage'

// API pública de solo lectura (la usa el Dashboard; evita duplicar consultas).
export { getBudgetForWeek, listExpenses } from './services'
export { formatMXN, formatPercent, summarize, type BudgetSummary } from './money'
