import { Plus } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { IconButton, InlineAlert, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import type { ShoppingItemInput } from '../types'
import { CategorySelect } from './CategorySelect'

export interface QuickAddFormProps {
  onAdd: (input: ShoppingItemInput) => Promise<unknown>
  /** Devuelve true si ya hay un artículo pendiente con ese nombre. */
  isDuplicate: (name: string) => boolean
}

/** Anotar rápido algo que falta: nombre (obligatorio), cantidad y pasillo opcionales. */
export function QuickAddForm({ onAdd, isDuplicate }: QuickAddFormProps) {
  const ids = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('')
  const [category, setCategory] = useState('')
  const [message, setMessage] = useState<{ tone: 'error' | 'warning'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setMessage({ tone: 'warning', text: 'Escribe qué necesitas comprar.' })
    if (trimmed.length > 120) return setMessage({ tone: 'warning', text: 'Máximo 120 caracteres.' })
    if (isDuplicate(trimmed)) return setMessage({ tone: 'warning', text: `«${trimmed}» ya está en tu lista.` })

    setSaving(true)
    setMessage(null)
    try {
      await onAdd({ name: trimmed, quantity: quantity.trim().slice(0, 40) || null, category: category || null })
      setName('')
      setQuantity('')
      // Se conserva la categoría: suele anotarse varias cosas del mismo pasillo seguidas.
      nameRef.current?.focus()
    } catch (err) {
      setMessage({ tone: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-2">
      <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_7.5rem_11rem_auto]">
        <label htmlFor={`${ids}-name`} className="sr-only">
          Artículo
        </label>
        <TextInput
          ref={nameRef}
          id={`${ids}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Fresas, leche de avena…"
          maxLength={120}
          autoComplete="off"
          className="col-span-2 sm:col-span-1"
        />
        <label htmlFor={`${ids}-qty`} className="sr-only">
          Cantidad (opcional)
        </label>
        <TextInput
          id={`${ids}-qty`}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Cantidad"
          maxLength={40}
          autoComplete="off"
          className="col-start-1 row-start-2 sm:col-start-auto sm:row-start-auto"
        />
        <label htmlFor={`${ids}-cat`} className="sr-only">
          Categoría
        </label>
        <div className="col-span-2 row-start-3 sm:col-span-1 sm:row-start-auto">
          <CategorySelect id={`${ids}-cat`} value={category} onChange={(e) => setCategory(e.target.value)} />
        </div>
        <IconButton label="Añadir a la lista" variant="mint" type="submit" disabled={saving} className="col-start-2 row-start-2 sm:col-start-auto sm:row-start-auto">
          <Plus />
        </IconButton>
      </div>
      {message && <InlineAlert tone={message.tone}>{message.text}</InlineAlert>}
    </form>
  )
}
