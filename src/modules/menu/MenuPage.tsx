import { ChevronLeft, ChevronRight, Clock, Sparkles, UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { Badge, Button, Card, CardHeader, ConfirmDialog, IconButton, InlineAlert, Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { DayCard } from './components/DayCard'
import { MealFormModal, type MealTarget } from './components/MealFormModal'
import { useWeekMenu } from './hooks/useWeekMenu'
import { MEAL_LABELS, MEAL_TYPES, type MenuMeal } from './types'
import { addDaysISO, formatLongDay, formatMinutes, formatWeekRange, startOfIsoWeekISO, toISODate } from './utils'

/** Menú semanal: desayuno, comida y cena de cada día, con su tiempo de preparación. Ruta: /menu */
export function MenuPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'

  const [today] = useState(() => toISODate(new Date()))
  const currentMonday = startOfIsoWeekISO(today)
  const [weekStart, setWeekStart] = useState(currentMonday)
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i)), [weekStart])

  const { meals, recipes, load, reload, save, remove } = useWeekMenu(weekStart, signedIn)

  const [target, setTarget] = useState<MealTarget | null>(null)
  const [pendingRemove, setPendingRemove] = useState<MenuMeal | null>(null)
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const planned = [...meals.values()]
  const totalMinutes = planned.reduce((s, m) => s + (m.minutes ?? 0), 0)

  async function confirmRemove() {
    if (!pendingRemove) return
    setRemoving(true)
    setRemoveError(null)
    try {
      await remove(pendingRemove.row.id)
      setPendingRemove(null)
    } catch (err) {
      setRemoveError(getErrorMessage(err))
    } finally {
      setRemoving(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <UtensilsCrossed aria-hidden />
            Menú semanal
          </>
        }
        title="¿Qué se cocina esta semana?"
        description="Planea el desayuno, la comida y la cena de cada día, y cuánto tiempo te llevará prepararlos."
        actions={
          <Link
            to="/recomendaciones"
            className="inline-flex h-10 items-center gap-2 rounded-control bg-teal-soft px-4 text-sm font-semibold text-teal-ink transition-colors hover:bg-teal-soft/70 [&_svg]:size-4"
          >
            <Sparkles aria-hidden />
            Ideas de la SI
          </Link>
        }
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="el menú semanal" />}

      {signedIn && (
        <Card>
          <CardHeader
            title={formatWeekRange(weekStart)}
            subtitle={weekStart === currentMonday ? 'Semana actual' : 'Semana seleccionada'}
            icon={<UtensilsCrossed />}
            iconTone="coral"
            aside={
              <div className="flex items-center gap-1">
                <IconButton label="Semana anterior" size="sm" onClick={() => setWeekStart((w) => addDaysISO(w, -7))}>
                  <ChevronLeft />
                </IconButton>
                <Button variant="outline" size="sm" disabled={weekStart === currentMonday} onClick={() => setWeekStart(currentMonday)}>
                  Hoy
                </Button>
                <IconButton label="Semana siguiente" size="sm" onClick={() => setWeekStart((w) => addDaysISO(w, 7))}>
                  <ChevronRight />
                </IconButton>
              </div>
            }
            className="flex-wrap"
          />

          {load.status === 'loading' && <Spinner label="Cargando menú…" />}
          {load.status === 'error' && (
            <InlineAlert
              tone="error"
              title={load.missingColumns ? 'Falta actualizar la base de datos' : 'No se pudo cargar el menú'}
              action={
                <Button variant="outline" size="sm" onClick={reload}>
                  Reintentar
                </Button>
              }
            >
              {load.missingColumns ? 'Ejecuta supabase/meal_plans_custom.sql en el SQL Editor de Supabase (ver SUPABASE_SETUP.md).' : load.message}
            </InlineAlert>
          )}

          {load.status === 'ready' && (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs" aria-live="polite">
                <Badge tone="coral" shape="pill">
                  {planned.length} de {days.length * MEAL_TYPES.length} comidas
                </Badge>
                <Badge tone="teal" shape="pill" icon={<Clock aria-hidden />}>
                  {totalMinutes ? `${formatMinutes(totalMinutes)} de cocina` : 'Sin tiempo de cocina'}
                </Badge>
                <span className="text-muted">Toca una comida para cambiarla o un espacio vacío para agregar.</span>
              </div>
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-7 xl:gap-2">
                {days.map((date) => (
                  <DayCard key={date} date={date} isToday={date === today} meals={meals} onOpenSlot={(d, mealType) => setTarget({ date: d, mealType, meal: meals.get(`${d}|${mealType}`) })} />
                ))}
              </div>
            </>
          )}
        </Card>
      )}

      <MealFormModal
        target={target}
        recipes={recipes}
        onClose={() => setTarget(null)}
        onSubmit={(t, choice) => save(t.date, t.mealType, choice)}
        onRequestRemove={(meal) => {
          setTarget(null)
          setRemoveError(null)
          setPendingRemove(meal)
        }}
      />

      <ConfirmDialog
        open={pendingRemove !== null}
        title="Quitar del menú"
        message={
          pendingRemove
            ? `«${pendingRemove.name}» se quitará del ${MEAL_LABELS[pendingRemove.row.meal_type].toLowerCase()} del ${formatLongDay(pendingRemove.row.plan_date)}.`
            : ''
        }
        confirmLabel="Quitar"
        pending={removing}
        error={removeError}
        onConfirm={confirmRemove}
        onCancel={() => setPendingRemove(null)}
      />
    </>
  )
}
