import { ChevronLeft, ChevronRight, RefreshCw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { Button, Card, CardHeader, EmptyState, IconButton, InlineAlert, Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { addManyShoppingItems, guessShoppingCategory } from '@/modules/shopping'
import { getErrorMessage } from '@/services/supabase'
import { ContextCard } from './components/ContextCard'
import { DayPlanCard } from './components/DayPlanCard'
import { MakeAheadCard } from './components/MakeAheadCard'
import { PlannedMealCard } from './components/PlannedMealCard'
import { RecommendationCard } from './components/RecommendationCard'
import { ShoppingListCard } from './components/ShoppingListCard'
import { PreferencesCard } from './components/PreferencesCard'
import { addDaysISO, formatWeekRange, startOfIsoWeekISO, toISODate, weekdayName } from './dates'
import {
  analyzeDays,
  computeFoodBudget,
  MEAL_LABELS,
  MEAL_TYPES,
  normalizeRecipes,
  recommendWeek,
  suggestMakeAhead,
  type MakeAheadSuggestion,
  type RecommendationOption,
  type WeekContext,
} from './engine'
import { fromCents, toCents } from './money'
import { buildShoppingList, formatQuantity } from './shopping'
import { usePreferences } from './hooks/usePreferences'
import { useRecommendationData } from './hooks/useRecommendationData'

/** Módulo 4: SI Recomendadora (reglas, sin IA externa). Ruta: /recomendaciones */
export function RecommendationsPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'

  const [today] = useState(() => toISODate(new Date()))
  const currentMonday = startOfIsoWeekISO(today)
  const nextMonday = addDaysISO(currentMonday, 7)
  const [weekStart, setWeekStart] = useState(currentMonday)
  const [prefs, setPrefs] = usePreferences()

  const { data, load, refreshing, reload, accept, remove } = useRecommendationData(weekStart, signedIn)

  const [optionIndex, setOptionIndex] = useState<Record<string, number>>({})
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  // ---- Cálculo de la SI (se recalcula cuando cambian datos o preferencias) ----
  const model = useMemo(() => {
    if (!data) return null
    const recipes = normalizeRecipes(data.recipes)
    const recipesById = new Map(recipes.map((r) => [r.id, r]))
    const days = Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i))
    const ctx: WeekContext = {
      days,
      firstPlannableDay: today > weekStart ? today : weekStart,
      budget: data.budget ? { budgetCents: toCents(data.budget.weeklyAmount), spentCents: toCents(data.budget.spent) } : null,
      events: data.events.map((e) => ({ date: e.event_date, title: e.title, start: e.start_time, end: e.end_time })),
      reminders: data.reminders.map((r) => ({ title: r.title, repeatDays: r.repeat_days })),
      tasks: data.tasks.flatMap((t) => (t.due_date ? [{ title: t.title, dueDate: t.due_date }] : [])),
      planned: data.plans.map((p) => ({
        id: p.id,
        date: p.plan_date,
        mealType: p.meal_type,
        recipeId: p.recipe_id,
        customName: p.custom_name,
        prepMinutes: p.prep_minutes,
        servings: p.servings,
        costCents: toCents(p.estimated_cost),
        reason: p.reason,
      })),
    }
    const upcomingPlan = ctx.planned.filter((p) => p.date >= ctx.firstPlannableDay)
    return {
      ctx,
      recipes,
      recipesById,
      loads: analyzeDays(ctx).filter((l) => l.date >= ctx.firstPlannableDay),
      food: computeFoodBudget(ctx),
      slots: recommendWeek(recipes, ctx, prefs),
      ahead: suggestMakeAhead(recipes, ctx, prefs, weekdayName),
      shopping: buildShoppingList(upcomingPlan, recipesById),
      upcomingMeals: upcomingPlan.length,
    }
  }, [data, prefs, today, weekStart])

  async function run(key: string, action: () => Promise<unknown>) {
    setPendingKey(key)
    setActionError(null)
    try {
      await action()
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setPendingKey(null)
    }
  }

  const acceptOption = (date: string, mealType: string, option: RecommendationOption) =>
    run(`${date}|${mealType}`, () =>
      accept([
        {
          recipe_id: option.recipe.id,
          custom_name: null,
          prep_minutes: null,
          plan_date: date,
          meal_type: mealType as 'comida' | 'cena',
          servings: prefs.people,
          estimated_cost: fromCents(option.costCents),
          reason: option.reasons.join(' ').slice(0, 500),
        },
      ]),
    )

  const acceptAhead = (s: MakeAheadSuggestion) =>
    run(`ahead|${s.cookDate}|${s.forDate}`, () =>
      accept([
        { recipe_id: s.recipe.id, custom_name: null, prep_minutes: null, plan_date: s.cookDate, meal_type: s.cookMealType, servings: prefs.people, estimated_cost: fromCents(s.costCents), reason: s.reason.slice(0, 500) },
        {
          recipe_id: s.recipe.id,
          custom_name: null,
          prep_minutes: null,
          plan_date: s.forDate,
          meal_type: s.forMealType,
          servings: prefs.people,
          estimated_cost: 0,
          reason: `Preparada con anticipación el ${weekdayName(s.cookDate)} (su costo se contó ese día).`,
        },
      ]),
    )

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Sparkles aria-hidden />
            SI Recomendadora
          </>
        }
        title="Recomendaciones para tu semana"
        description="Comidas sugeridas según tu presupuesto, tu calendario y tus tareas."
        actions={
          <Button variant="outline" icon={<RefreshCw aria-hidden className={refreshing ? 'animate-spin' : undefined} />} onClick={reload} disabled={!signedIn || refreshing}>
            Actualizar
          </Button>
        }
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="la SI Recomendadora" />}
      {signedIn && load.status === 'loading' && <Spinner label="Analizando tu semana…" />}
      {signedIn && load.status === 'error' && (
        <InlineAlert
          tone="error"
          title={load.missingTable ? 'Falta crear la tabla del plan semanal' : 'No se pudieron cargar los datos'}
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              Reintentar
            </Button>
          }
        >
          {load.missingTable ? 'Ejecuta supabase/meal_plans.sql en el SQL Editor de Supabase (ver SUPABASE_SETUP.md).' : load.message}
        </InlineAlert>
      )}

      {signedIn && load.status === 'ready' && model && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:order-last">
            <PreferencesCard prefs={prefs} onChange={setPrefs} />
            <ContextCard
              food={model.food}
              loads={model.loads}
              counts={{ events: model.ctx.events.length, reminders: model.ctx.reminders.length, tasks: model.ctx.tasks.length }}
              refreshing={refreshing}
            />
          </div>

          <div className="space-y-5 lg:col-span-2">
            {actionError && <InlineAlert tone="error">{actionError}</InlineAlert>}

            <Card>
              <CardHeader
                title={formatWeekRange(weekStart)}
                subtitle={weekStart === currentMonday ? 'Semana actual · desde hoy' : 'Próxima semana'}
                icon={<Sparkles />}
                aside={
                  <div className="flex items-center gap-1">
                    <IconButton label="Semana actual" size="sm" onClick={() => setWeekStart(currentMonday)} disabled={weekStart === currentMonday}>
                      <ChevronLeft />
                    </IconButton>
                    <IconButton label="Próxima semana" size="sm" onClick={() => setWeekStart(nextMonday)} disabled={weekStart === nextMonday}>
                      <ChevronRight />
                    </IconButton>
                  </div>
                }
              />

              {model.recipes.length === 0 ? (
                <EmptyState
                  icon={<Sparkles />}
                  title="No hay recetas para recomendar"
                  description="Ejecuta supabase/seed_recipes.sql en el SQL Editor para cargar las recetas de ejemplo."
                />
              ) : (
                <div className="space-y-4">
                  {model.loads.map((load) => (
                    <DayPlanCard key={load.date} load={load} isToday={load.date === today}>
                      {MEAL_TYPES.map((mealType) => {
                        const key = `${load.date}|${mealType}`
                        const planned = model.ctx.planned.find((p) => p.date === load.date && p.mealType === mealType)
                        if (planned) {
                          return (
                            <PlannedMealCard
                              key={key}
                              mealLabel={MEAL_LABELS[mealType]}
                              meal={planned}
                              recipe={planned.recipeId ? model.recipesById.get(planned.recipeId) : undefined}
                              pending={pendingKey === key}
                              onRemove={() => run(key, () => remove(planned.id))}
                            />
                          )
                        }
                        const slot = model.slots.find((s) => s.date === load.date && s.mealType === mealType)
                        if (!slot || slot.options.length === 0) {
                          return (
                            <EmptyState
                              key={key}
                              title={`${MEAL_LABELS[mealType]}: sin opciones`}
                              description="Ninguna receta cumple el tiempo máximo elegido. Prueba con un límite mayor."
                              className="py-5"
                            />
                          )
                        }
                        const index = (optionIndex[key] ?? 0) % slot.options.length
                        return (
                          <RecommendationCard
                            key={key}
                            mealLabel={MEAL_LABELS[mealType]}
                            option={slot.options[index]}
                            people={prefs.people}
                            index={index}
                            total={slot.options.length}
                            pending={pendingKey === key}
                            onAccept={() => acceptOption(load.date, mealType, slot.options[index])}
                            onNext={() => setOptionIndex((prev) => ({ ...prev, [key]: index + 1 }))}
                          />
                        )
                      })}
                    </DayPlanCard>
                  ))}
                </div>
              )}
            </Card>

            {model.ahead.length > 0 && <MakeAheadCard suggestions={model.ahead} pendingKey={pendingKey} onAccept={acceptAhead} />}

            <ShoppingListCard
              items={model.shopping.items}
              totalCents={model.shopping.totalCents}
              meals={model.upcomingMeals}
              onAddToList={async () => {
                const { added, skipped } = await addManyShoppingItems(
                  model.shopping.items.map((i) => ({
                    name: i.name,
                    quantity: i.quantity !== null ? formatQuantity(i.quantity, i.unit) : null,
                    category: guessShoppingCategory(i.name),
                  })),
                )
                return { added: added.length, skipped: skipped.length }
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
