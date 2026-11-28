import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import type { ShoppingItem, ShoppingItemInput } from '../types'
import { CategorySelect } from './CategorySelect'

export interface EditItemModalProps {
  item: ShoppingItem | null
  onClose: () => void
  onSubmit: (id: string, input: ShoppingItemInput) => Promise<unknown>
}

/** Editar nombre, cantidad o pasillo de un artículo. */
export function EditItemModal({ item, onClose, onSubmit }: EditItemModalProps) {
  return (
    <Modal open={item !== null} onClose={onClose} title="Editar artículo" className="max-w-md">
      {item && <EditForm item={item} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  )
}

function EditForm({ item, onClose, onSubmit }: EditItemModalProps & { item: ShoppingItem }) {
  const ids = useId()
  const [name, setName] = useState(item.name)
  const [quantity, setQuantity] = useState(item.quantity ?? '')
  const [category, setCategory] = useState(item.category ?? '')
  const [nameError, setNameError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    const error = !trimmed ? 'Escribe el nombre del artículo.' : trimmed.length > 120 ? 'Máximo 120 caracteres.' : null
    setNameError(error)
    if (error) return
    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit(item.id, { name: trimmed, quantity: quantity.trim() || null, category: category || null })
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Artículo" htmlFor={`${ids}-name`} error={nameError ?? undefined}>
        <TextInput id={`${ids}-name`} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} aria-invalid={!!nameError} autoFocus />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cantidad" htmlFor={`${ids}-qty`} optional>
          <TextInput id={`${ids}-qty`} value={quantity} onChange={(e) => setQuantity(e.target.value)} maxLength={40} placeholder="Ej. 2 kg" />
        </Field>
        <Field label="Categoría" htmlFor={`${ids}-cat`}>
          <CategorySelect id={`${ids}-cat`} value={category} onChange={(e) => setCategory(e.target.value)} />
        </Field>
      </div>
      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
