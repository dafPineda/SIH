import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import type { Contact, ContactInput } from '../types'
import { isValidEmail, isValidPhone } from '../utils'

export type ContactFormTarget = { mode: 'create' } | { mode: 'edit'; contact: Contact }

export interface ContactFormModalProps {
  target: ContactFormTarget | null
  onClose: () => void
  onSubmit: (input: ContactInput, target: ContactFormTarget) => Promise<unknown>
}

/** Añadir o editar un contacto. Nombre y teléfono obligatorios. */
export function ContactFormModal({ target, onClose, onSubmit }: ContactFormModalProps) {
  return (
    <Modal open={target !== null} onClose={onClose} title={target?.mode === 'edit' ? 'Editar contacto' : 'Añadir contacto'} className="max-w-md">
      {target && <ContactForm target={target} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  )
}

type Errors = Partial<Record<'name' | 'phone' | 'email', string>>

function ContactForm({ target, onClose, onSubmit }: ContactFormModalProps & { target: ContactFormTarget }) {
  const ids = useId()
  const initial = target.mode === 'edit' ? target.contact : null
  const [name, setName] = useState(initial?.name ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [relationship, setRelationship] = useState(initial?.relationship ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (!name.trim()) next.name = 'Escribe el nombre.'
    if (!phone.trim()) next.phone = 'Escribe el teléfono.'
    else if (!isValidPhone(phone.trim())) next.phone = 'Escribe un teléfono válido (de 7 a 15 dígitos).'
    if (email.trim() && !isValidEmail(email.trim())) next.email = 'Escribe un correo válido o déjalo vacío.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit({ name: name.trim(), phone: phone.trim(), relationship: relationship.trim() || null, email: email.trim() || null }, target)
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Nombre" htmlFor={`${ids}-name`} error={errors.name}>
        <TextInput id={`${ids}-name`} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Ej. Dra. Ana Torres" aria-invalid={!!errors.name} autoFocus />
      </Field>
      <Field label="Teléfono" htmlFor={`${ids}-phone`} error={errors.phone}>
        <TextInput id={`${ids}-phone`} type="tel" inputMode="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="+52 55 1234 5678" aria-invalid={!!errors.phone} />
      </Field>
      <Field label="Relación" htmlFor={`${ids}-relationship`} optional hint="Ej. Pareja, Hija, Pediatra, Maestro, Contacto de emergencia.">
        <TextInput id={`${ids}-relationship`} autoComplete="off" value={relationship} onChange={(e) => setRelationship(e.target.value)} maxLength={60} />
      </Field>
      <Field label="Correo" htmlFor={`${ids}-email`} optional error={errors.email}>
        <TextInput id={`${ids}-email`} type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} aria-invalid={!!errors.email} />
      </Field>
      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : target.mode === 'edit' ? 'Guardar cambios' : 'Añadir contacto'}
        </Button>
      </div>
    </form>
  )
}
