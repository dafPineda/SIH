import { Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, SegmentedControl, Select, TextInput } from '@/components/ui'
import type { RecipeRow } from '@/modules/recommendations'
import { getErrorMessage } from '@/services/supabase'
import { MEAL_LABELS, type MealChoice, type MealType, type MenuMeal } from '../types'
import { formatLongDay, formatMinutes } from '../utils'

export interface MealTarget {
  date: string
  mealType: MealType
  meal: MenuMeal | undefined
}

export interface MealFormModalProps {
  target: MealTarget | null
  recipes: RecipeRow[]
  onClose: () => void
  onSubmit: (target: MealTarget, choice: MealChoice) => Promise<unknown>
  onRequestRemove: (meal: MenuMeal) => void
}

/** Elegir qué se cocina: una receta del recetario o un platillo propio con su tiempo. */
export function MealFormModal({ target, recipes, onClose, onSubmit, onRequestRemove }: MealFormModalProps) {
  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={target ? `${MEAL_LABELS[target.mealType]} · ${formatLongDay(target.date)}` : ''}
      description={target?.meal ? 'Cambia el platillo, las personas o el tiempo.' : '¿Qué se va a preparar?'}
    >
      {target && <MealForm target={target} recipes={recipes} onClose={onClose} onSubmit={onSubmit} onRequestRemove={onRequestRemove} />}
    </Modal>
  )
}

function MealForm({ target, recipes, onClose, onSubmit, onRequestRemove }: MealFormModalProps & { target: MealTarget }) {
  const ids = useId()
  const current = target.meal
  const sorted = [...recipes].sort((a, b) => a.name.localeCompare(b.name, 'es'))

  const [kind, setKind] = useState<'recipe' | 'custom'>(current && !current.recipe ? 'custom' : 'recipe')
  const [recipeId, setRecipeId] = useState(current?.recipe?.id ?? '')
  const [name, setName] = useState(current && !current.recipe ? current.name : '')
  const [minutes, setMinutes] = useState(current && !current.recipe && current.minutes !== null ? String(current.minutes) : '')
  const [servings, setServings] = useState(String(current?.row.servings ?? 4))

  const [errors, setErrors] = useState<Partial<Record<'recipe' | 'name' | 'minutes' | 'servings', string>>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const selected = recipes.find((r) => r.id === recipeId)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    const people = Number(servings)
    if (!Number.isInteger(people) || people < 1 || people > 50) next.servings = 'Entre 1 y 50 personas.'
    if (kind === 'recipe' && !recipeId) next.recipe = 'Elige una receta.'
    const mins = Number(minutes)
    if (kind === 'custom') {
      if (!name.trim()) next.name = 'Escribe el nombre del platillo.'
      else if (name.trim().length > 120) next.name = 'Máximo 120 caracteres.'
      if (!minutes.trim() || !Number.isInteger(mins) || mins < 1 || mins > 1440) next.minutes = 'Escribe los minutos (de 1 a 1440).'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit(
        target,
        kind === 'recipe' ? { kind, recipeId, servings: people } : { kind, name: name.trim(), minutes: mins, servings: people },
      )
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <SegmentedControl
        label="Tipo de platillo"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'recipe', label: 'Del recetario' },
          { value: 'custom', label: 'Platillo propio' },
        ]}
      />

      {kind === 'recipe' ? (
        <Field
          label="Receta"
          htmlFor={`${ids}-recipe`}
          error={errors.recipe}
          hint={selected ? `${selected.preparation_time ? formatMinutes(selected.preparation_time) : 'Sin tiempo indicado'} · rinde ${selected.servings ?? '?'} porciones` : undefined}
        >
          <Select id={`${ids}-recipe`} value={recipeId} onChange={(e) => setRecipeId(e.target.value)} aria-invalid={!!errors.recipe}>
            <option value="">Elige una receta…</option>
            {sorted.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.preparation_time ? ` · ${formatMinutes(r.preparation_time)}` : ''}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
          <Field label="Platillo" htmlFor={`${ids}-name`} error={errors.name}>
            <TextInput
              id={`${ids}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              placeholder="Ej. Tacos de la abuela"
              aria-invalid={!!errors.name}
              autoFocus
            />
          </Field>
          <Field label="Tiempo (min)" htmlFor={`${ids}-minutes`} error={errors.minutes}>
            <TextInput
              id={`${ids}-minutes`}
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              placeholder="40"
              aria-invalid={!!errors.minutes}
            />
          </Field>
        </div>
      )}

      <Field label="Personas" htmlFor={`${ids}-servings`} error={errors.servings} className="sm:max-w-40">
        <TextInput
          id={`${ids}-servings`}
          type="number"
          inputMode="numeric"
          min={1}
          max={50}
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          aria-invalid={!!errors.servings}
        />
      </Field>

      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center">
        {current && (
          <Button
            variant="ghost"
            icon={<Trash2 aria-hidden />}
            onClick={() => onRequestRemove(current)}
            disabled={saving}
            className="text-coral-ink hover:bg-coral-soft hover:text-coral-ink sm:mr-auto"
          >
            Quitar del menú
          </Button>
        )}
        <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : current ? 'Guardar cambios' : 'Agregar al menú'}
          </Button>
        </div>
      </div>
    </form>
  )
}
