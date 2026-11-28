import { Contact as ContactIcon, Plus, Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { Button, ConfirmDialog, EmptyState, InlineAlert, Spinner, TextInput } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { ContactCard } from './components/ContactCard'
import { ContactFormModal, type ContactFormTarget } from './components/ContactFormModal'
import { useContacts } from './hooks/useContacts'
import type { Contact } from './types'
import { searchable } from './utils'

/** Contactos: datos de personas importantes a la mano. Ruta: /contactos */
export function ContactsPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'
  const { contacts, load, reload, create, update, remove } = useContacts(signedIn)

  const [query, setQuery] = useState('')
  const [formTarget, setFormTarget] = useState<ContactFormTarget | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const visible = useMemo(() => {
    const q = searchable(query.trim())
    if (!q) return contacts
    // También busca por teléfono si se escriben al menos 3 dígitos ("5512" encuentra "+52 55 1234…").
    const digits = q.replace(/\D/g, '')
    return contacts.filter(
      (c) => searchable(`${c.name} ${c.relationship ?? ''}`).includes(q) || (digits.length >= 3 && c.phone.replace(/\D/g, '').includes(digits)),
    )
  }, [contacts, query])

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await remove(pendingDelete.id)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const missingTable = load.status === 'error' && /contacts/.test(load.message)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <ContactIcon aria-hidden />
            Contactos
          </>
        }
        title="Contactos importantes"
        description="Los datos de las personas importantes, a la mano y sin olvidarlos."
        actions={
          <Button variant="accent" icon={<Plus aria-hidden />} disabled={!signedIn || load.status !== 'ready'} onClick={() => setFormTarget({ mode: 'create' })}>
            Añadir contacto
          </Button>
        }
      />

      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="los contactos" />}
      {signedIn && load.status === 'loading' && <Spinner label="Cargando contactos…" />}
      {signedIn && load.status === 'error' && (
        <InlineAlert
          tone="error"
          title={missingTable ? 'Falta crear la tabla de contactos' : 'No se pudieron cargar los contactos'}
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              Reintentar
            </Button>
          }
        >
          {missingTable ? 'Ejecuta supabase/contacts.sql en el SQL Editor de Supabase (ver SUPABASE_SETUP.md).' : load.message}
        </InlineAlert>
      )}

      {signedIn && load.status === 'ready' && (
        <>
          {contacts.length > 0 && (
            <div className="relative mb-5 max-w-sm">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <label htmlFor="contact-search" className="sr-only">
                Buscar contacto
              </label>
              <TextInput id="contact-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nombre, relación o teléfono" className="bg-surface pl-9" />
            </div>
          )}

          {contacts.length === 0 ? (
            <EmptyState
              icon={<ContactIcon />}
              title="Aún no tienes contactos"
              description="Guarda el teléfono del pediatra, la escuela, un contacto de emergencia… para tenerlos siempre a la mano."
              action={
                <Button variant="secondary" size="sm" onClick={() => setFormTarget({ mode: 'create' })}>
                  Añadir contacto
                </Button>
              }
              className="py-12"
            />
          ) : visible.length === 0 ? (
            <EmptyState icon={<SearchX />} title="Sin resultados" description={`Ningún contacto coincide con «${query.trim()}».`} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((c) => (
                <ContactCard
                  key={c.id}
                  contact={c}
                  onEdit={() => setFormTarget({ mode: 'edit', contact: c })}
                  onDelete={() => {
                    setDeleteError(null)
                    setPendingDelete(c)
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ContactFormModal
        target={formTarget}
        onClose={() => setFormTarget(null)}
        onSubmit={(input, t) => (t.mode === 'edit' ? update(t.contact.id, input) : create(input))}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar contacto"
        message={pendingDelete ? `${pendingDelete.name} se eliminará de tus contactos.` : ''}
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
