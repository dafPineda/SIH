/*
 * =============================================================================
 * Motor de recomendaciones de la SI (MVP basado en reglas)
 * =============================================================================
 * Funciones PURAS: reciben datos ya consultados de Supabase y devuelven
 * recomendaciones con su explicación. No llaman a la red ni a React, así que
 * se pueden probar de forma aislada y recalcular al instante cuando cambian
 * los datos o las preferencias.
 *
 * Reglas principales (todas ajustables con las constantes de abajo):
 *   1. Presupuesto: del saldo disponible de la semana se reserva FOOD_SHARE para
 *      comida; se le restan las comidas ya planeadas y el resto se reparte entre
 *      las comidas que faltan por planear.
 *   2. Día ocupado: BUSY_ACTIVITIES o más actividades (eventos + recordatorios +
 *      tareas con fecha ese día) o BUSY_MINUTES de eventos -> solo recetas rápidas.
 *   3. Preparar con anticipación: para un día ocupado se sugiere cocinar una
 *      receta que rinde mucho en un día anterior más tranquilo.
 *   4. Variedad: se penaliza repetir recetas en la misma semana.
 *   5. Costos: SIEMPRE son estimaciones (recipes.estimated_cost), no precios reales.
 * =============================================================================
 */

export const FOOD_SHARE = 0.6
export const BUSY_ACTIVITIES = 3
export const BUSY_MINUTES = 240
export const QUICK_MINUTES = 20
/** Una receta "rinde mucho" si alcanza para el doble de personas. */
export const BATCH_FACTOR = 2
export const OPTIONS_PER_SLOT = 5

export type MealType = 'comida' | 'cena'
export const MEAL_TYPES: MealType[] = ['comida', 'cena']
export const MEAL_LABELS: Record<MealType, string> = { comida: 'Comida', cena: 'Cena' }

// ---------------------------------------------------------------------------
// Tipos de entrada
// ---------------------------------------------------------------------------

export interface Ingredient {
  name: string
  quantity: number | null
  unit: string | null
}

export interface RecipeInfo {
  id: string
  name: string
  description: string | null
  ingredients: Ingredient[]
  /** Costo total estimado de la receta (para `servings` porciones). */
  costCents: number
  costPerServingCents: number
  prepMinutes: number | null
  servings: number
}

export interface Preferences {
  /** Número de personas que comen. */
  people: number
  /** Tiempo máximo de preparación en minutos; null = sin límite. */
  maxPrepMinutes: number | null
}

export interface PlannedMeal {
  id: string
  date: string
  mealType: string
  /** null cuando es un platillo propio del Menú semanal. */
  recipeId: string | null
  /** Nombre del platillo propio (sin receta del catálogo). */
  customName: string | null
  /** Minutos de preparación de un platillo propio. */
  prepMinutes: number | null
  servings: number
  costCents: number
  reason: string | null
}

export interface WeekContext {
  /** 7 fechas "YYYY-MM-DD" (lunes a domingo). */
  days: string[]
  /** Primer día que se puede planear (hoy, o el lunes si es una semana futura). */
  firstPlannableDay: string
  /** null si no hay presupuesto registrado para la semana. */
  budget: { budgetCents: number; spentCents: number } | null
  events: { date: string; title: string; start: string | null; end: string | null }[]
  /** Solo recordatorios activos. repeatDays en formato ISO (1 = lunes). */
  reminders: { title: string; repeatDays: number[] }[]
  /** Solo tareas pendientes con fecha límite dentro de la semana. */
  tasks: { title: string; dueDate: string }[]
  planned: PlannedMeal[]
}

// ---------------------------------------------------------------------------
// Normalización de recetas (la columna ingredients es JSON libre)
// ---------------------------------------------------------------------------

export function parseIngredients(value: unknown): Ingredient[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || typeof (item as { name?: unknown }).name !== 'string') return []
    const { name, quantity, unit } = item as { name: string; quantity?: unknown; unit?: unknown }
    return [{
      name: name.trim(),
      quantity: typeof quantity === 'number' && quantity > 0 ? quantity : null,
      unit: typeof unit === 'string' && unit.trim() ? unit.trim() : null,
    }]
  })
}

/** Convierte filas de `recipes` en RecipeInfo. Descarta las que no tienen costo o porciones. */
export function normalizeRecipes(
  rows: { id: string; name: string; description: string | null; ingredients: unknown; estimated_cost: number | null; preparation_time: number | null; servings: number | null }[],
): RecipeInfo[] {
  return rows.flatMap((r) => {
    if (r.estimated_cost === null || !r.servings || r.servings <= 0) return []
    const costCents = Math.round(r.estimated_cost * 100)
    return [{
      id: r.id,
      name: r.name,
      description: r.description,
      ingredients: parseIngredients(r.ingredients),
      costCents,
      costPerServingCents: costCents / r.servings,
      prepMinutes: r.preparation_time,
      servings: r.servings,
    }]
  })
}

/** Costo estimado de una receta para N personas (en centavos, redondeado hacia arriba). */
export function costForPeople(recipe: RecipeInfo, people: number): number {
  return Math.ceil(recipe.costPerServingCents * people)
}

// ---------------------------------------------------------------------------
// 1. Carga de actividades por día
// ---------------------------------------------------------------------------

export type DayLevel = 'light' | 'normal' | 'busy'

export interface DayLoad {
  date: string
  events: number
  reminders: number
  tasks: number
  total: number
  /** Minutos ocupados por eventos con hora de inicio y fin. */
  busyMinutes: number
  level: DayLevel
  /** Títulos de las actividades (para mostrar). */
  titles: string[]
}

function minutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function weekdayOf(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getDay() || 7
}

export function analyzeDays(ctx: WeekContext): DayLoad[] {
  return ctx.days.map((date) => {
    const events = ctx.events.filter((e) => e.date === date)
    const reminders = ctx.reminders.filter((r) => r.repeatDays.includes(weekdayOf(date)))
    const tasks = ctx.tasks.filter((t) => t.dueDate === date)
    const busyMinutes = events.reduce((sum, e) => (e.start && e.end ? sum + Math.max(0, minutes(e.end) - minutes(e.start)) : sum), 0)
    const total = events.length + reminders.length + tasks.length
    const level: DayLevel = total >= BUSY_ACTIVITIES || busyMinutes >= BUSY_MINUTES ? 'busy' : total <= 1 ? 'light' : 'normal'
    return {
      date,
      events: events.length,
      reminders: reminders.length,
      tasks: tasks.length,
      total,
      busyMinutes,
      level,
      titles: [...events.map((e) => e.title), ...reminders.map((r) => r.title), ...tasks.map((t) => t.title)],
    }
  })
}

// ---------------------------------------------------------------------------
// 2. Presupuesto para comida
// ---------------------------------------------------------------------------

export interface FoodBudget {
  hasBudget: boolean
  /** Saldo disponible de la semana (presupuesto - gastos). Puede ser negativo. */
  availableCents: number
  /** Costo estimado de las comidas ya planeadas desde hoy. */
  committedCents: number
  /** Lo que queda para las comidas por planear: disponible × FOOD_SHARE − planeadas (mín. 0). */
  allowanceCents: number
  /** Comidas por planear desde hoy. */
  openSlots: number
  /** allowance / openSlots (0 si no hay huecos). */
  perMealCents: number
}

export function computeFoodBudget(ctx: WeekContext): FoodBudget {
  const committedCents = ctx.planned.filter((p) => p.date >= ctx.firstPlannableDay).reduce((s, p) => s + p.costCents, 0)
  const openSlots = openSlotsOf(ctx).length
  if (!ctx.budget) {
    return { hasBudget: false, availableCents: 0, committedCents, allowanceCents: 0, openSlots, perMealCents: 0 }
  }
  const availableCents = ctx.budget.budgetCents - ctx.budget.spentCents
  const allowanceCents = Math.max(0, Math.floor(Math.max(0, availableCents) * FOOD_SHARE) - committedCents)
  return { hasBudget: true, availableCents, committedCents, allowanceCents, openSlots, perMealCents: openSlots ? Math.floor(allowanceCents / openSlots) : 0 }
}

/** Huecos (día + comida) sin plan, desde el primer día planeable. */
export function openSlotsOf(ctx: WeekContext): { date: string; mealType: MealType }[] {
  return ctx.days
    .filter((d) => d >= ctx.firstPlannableDay)
    .flatMap((date) => MEAL_TYPES.map((mealType) => ({ date, mealType })))
    .filter((s) => !ctx.planned.some((p) => p.date === s.date && p.mealType === s.mealType))
}

// ---------------------------------------------------------------------------
// 3. Recomendaciones por día y comida
// ---------------------------------------------------------------------------

export interface RecommendationOption {
  recipe: RecipeInfo
  costCents: number
  score: number
  reasons: string[]
}

export interface SlotRecommendation {
  date: string
  mealType: MealType
  /** Ordenadas de mejor a peor; la primera es la recomendación principal. Vacío si ninguna receta cumple los filtros. */
  options: RecommendationOption[]
  /** Límite por comida usado al evaluar este hueco (null sin presupuesto). */
  capCents: number | null
}

/** "$25" o "$37.50" (mismo criterio que la interfaz). */
const fmt = (cents: number) => {
  const c = Math.round(cents)
  return `$${(c / 100).toLocaleString('es-MX', c % 100 === 0 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function recommendWeek(recipes: RecipeInfo[], ctx: WeekContext, prefs: Preferences): SlotRecommendation[] {
  const loads = new Map(analyzeDays(ctx).map((l) => [l.date, l]))
  const food = computeFoodBudget(ctx)
  const slots = openSlotsOf(ctx)

  // Conteo de uso para variedad: planeadas + recomendadas en esta pasada.
  const used = new Map<string, number>()
  for (const p of ctx.planned) if (p.recipeId) used.set(p.recipeId, (used.get(p.recipeId) ?? 0) + 1)

  let remainingAllowance = food.allowanceCents
  const maxCost = Math.max(1, ...recipes.map((r) => costForPeople(r, prefs.people)))

  return slots.map((slot, index) => {
    const load = loads.get(slot.date)!
    const busy = load.level === 'busy'
    const slotsLeft = slots.length - index
    const cap = food.hasBudget ? Math.floor(remainingAllowance / slotsLeft) : null

    // Filtro por tiempo: límite del usuario y, en días ocupados, solo rápidas.
    const withinPref = recipes.filter((r) => prefs.maxPrepMinutes === null || (r.prepMinutes !== null && r.prepMinutes <= prefs.maxPrepMinutes))
    const quick = withinPref.filter((r) => r.prepMinutes !== null && r.prepMinutes <= QUICK_MINUTES)
    const relaxedBusy = busy && quick.length === 0
    const candidates = busy && quick.length > 0 ? quick : withinPref

    const options = candidates
      .map((recipe) => scoreRecipe(recipe, { prefs, cap, busy, load, uses: used.get(recipe.id) ?? 0, maxCost, budgetExhausted: food.hasBudget && remainingAllowance <= 0, relaxedBusy }))
      .sort((a, b) => b.score - a.score || a.costCents - b.costCents || a.recipe.name.localeCompare(b.recipe.name))
      .slice(0, OPTIONS_PER_SLOT)

    const best = options[0]
    if (best) {
      used.set(best.recipe.id, (used.get(best.recipe.id) ?? 0) + 1)
      remainingAllowance = Math.max(0, remainingAllowance - best.costCents)
    }
    return { ...slot, options, capCents: cap }
  })
}

interface ScoreInput {
  prefs: Preferences
  cap: number | null
  busy: boolean
  load: DayLoad
  uses: number
  maxCost: number
  budgetExhausted: boolean
  relaxedBusy: boolean
}

function scoreRecipe(recipe: RecipeInfo, s: ScoreInput): RecommendationOption {
  const cost = costForPeople(recipe, s.prefs.people)
  const reasons: string[] = []
  let score = 0
  const people = `${s.prefs.people} ${s.prefs.people === 1 ? 'persona' : 'personas'}`

  // Presupuesto
  if (s.cap === null) {
    score += 40 * (1 - cost / s.maxCost)
    reasons.push(`Aún no registras presupuesto esta semana; es una opción económica (~${fmt(cost)} para ${people}).`)
  } else if (s.budgetExhausted) {
    score += 40 * (1 - cost / s.maxCost)
    reasons.push(`Tu presupuesto para comida está agotado; priorizamos lo más barato (~${fmt(cost)} para ${people}).`)
  } else if (cost <= s.cap) {
    score += 50 + 30 * (1 - cost / Math.max(1, s.cap))
    reasons.push(`Cuesta ~${fmt(cost)} para ${people}, dentro de los ~${fmt(s.cap)} que te quedan por comida.`)
  } else {
    score -= 40 + 40 * Math.min((cost - s.cap) / Math.max(1, s.cap), 2)
    reasons.push(`Cuesta ~${fmt(cost)} para ${people}; supera los ~${fmt(s.cap)} por comida que te quedan.`)
  }

  // Tiempo y carga del día
  const prep = recipe.prepMinutes
  if (s.busy && prep !== null && prep <= QUICK_MINUTES) {
    score += 25
    reasons.push(`Lista en ${prep} min: ese día tienes ${s.load.total} ${s.load.total === 1 ? 'actividad' : 'actividades'}.`)
  } else if (s.busy && s.relaxedBusy) {
    reasons.push('Día ocupado, pero ninguna receta rápida cumple tus filtros.')
  } else {
    if (prep !== null) score += 5 * (1 - Math.min(prep, 120) / 120)
    if (s.prefs.maxPrepMinutes !== null && prep !== null) reasons.push(`Respeta tu límite de ${s.prefs.maxPrepMinutes} min (toma ${prep} min).`)
  }

  // Variedad
  if (s.uses > 0) {
    score -= 35 * s.uses
    reasons.push('Ya aparece en tu semana; se repite porque hay pocas opciones que cumplan tus filtros.')
  }

  return { recipe, costCents: cost, score, reasons }
}

// ---------------------------------------------------------------------------
// 4. Preparar con anticipación
// ---------------------------------------------------------------------------

export interface MakeAheadSuggestion {
  /** Día en que se cocina (más tranquilo). */
  cookDate: string
  cookMealType: MealType
  /** Día ocupado que se cubre con lo preparado. */
  forDate: string
  forMealType: MealType
  recipe: RecipeInfo
  /** Costo estimado de cocinar para ambos días. */
  costCents: number
  busyLoad: DayLoad
  reason: string
}

export function suggestMakeAhead(recipes: RecipeInfo[], ctx: WeekContext, prefs: Preferences, dayName: (iso: string) => string): MakeAheadSuggestion[] {
  const loads = analyzeDays(ctx)
  const open = openSlotsOf(ctx)
  const isOpen = (date: string, meal: MealType) => open.some((s) => s.date === date && s.mealType === meal)
  const food = computeFoodBudget(ctx)
  const servingsNeeded = prefs.people * BATCH_FACTOR

  // Recetas que rinden mucho y se conservan (6+ porciones) y respetan el límite de tiempo.
  const batch = recipes
    .filter((r) => r.servings >= 6)
    .filter((r) => prefs.maxPrepMinutes === null || (r.prepMinutes !== null && r.prepMinutes <= prefs.maxPrepMinutes))
    .sort((a, b) => a.costPerServingCents - b.costPerServingCents)

  const suggestions: MakeAheadSuggestion[] = []
  // Variedad: no sugerir recetas que ya están en el plan de la semana.
  const usedRecipes = new Set<string>(ctx.planned.flatMap((p) => (p.recipeId ? [p.recipeId] : [])))
  const usedCookSlots = new Set<string>()

  for (const busy of loads.filter((l) => l.level === 'busy' && l.date >= ctx.firstPlannableDay)) {
    const forMealType = MEAL_TYPES.find((m) => isOpen(busy.date, m))
    if (!forMealType) continue
    // Día anterior más cercano que no esté ocupado y tenga un hueco libre.
    const cookDay = [...loads]
      .reverse()
      .find((l) => l.date < busy.date && l.date >= ctx.firstPlannableDay && l.level !== 'busy' && MEAL_TYPES.some((m) => isOpen(l.date, m) && !usedCookSlots.has(`${l.date}|${m}`)))
    if (!cookDay) continue
    const cookMealType = (['cena', 'comida'] as MealType[]).find((m) => isOpen(cookDay.date, m) && !usedCookSlots.has(`${cookDay.date}|${m}`))!
    const recipe = batch.find((r) => !usedRecipes.has(r.id))
    if (!recipe) continue

    const costCents = costForPeople(recipe, servingsNeeded)
    const fits = !food.hasBudget || costCents <= food.allowanceCents
    usedRecipes.add(recipe.id)
    usedCookSlots.add(`${cookDay.date}|${cookMealType}`)
    suggestions.push({
      cookDate: cookDay.date,
      cookMealType,
      forDate: busy.date,
      forMealType,
      recipe,
      costCents,
      busyLoad: busy,
      reason:
        `El ${dayName(busy.date)} tienes ${busy.total} actividades. Prepara ${recipe.name} el ${dayName(cookDay.date)} ` +
        `(${cookDay.level === 'light' ? 'día tranquilo' : 'día con menos carga'}): haz ${servingsNeeded} porciones y alcanza para ambos días` +
        (food.hasBudget ? (fits ? ` por ~${fmt(costCents)} en total.` : `; cuesta ~${fmt(costCents)}, más de lo que te queda para comida.`) : ` por ~${fmt(costCents)} en total.`),
    })
  }
  return suggestions
}
