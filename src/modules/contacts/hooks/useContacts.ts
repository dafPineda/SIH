import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { createContact, deleteContact, listContacts, updateContact } from '../services'
import type { Contact, ContactInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

const byName = (a: Contact, b: Contact) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })

/** Contactos del usuario, ordenados por nombre. */
export function useContacts(enabled: boolean) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState<{ key: number; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    listContacts()
      .then((rows) => {
        if (cancelled) return
        setContacts([...rows].sort(byName))
        setResult({ key: reloadKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: reloadKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [enabled, reloadKey])

  const load: LoadState =
    result?.key !== reloadKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const create = useCallback(async (input: ContactInput) => {
    const created = await createContact(input)
    setContacts((prev) => [...prev, created].sort(byName))
  }, [])

  const update = useCallback(async (id: string, input: ContactInput) => {
    const updated = await updateContact(id, input)
    setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)).sort(byName))
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteContact(id)
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { contacts, load, reload, create, update, remove }
}
