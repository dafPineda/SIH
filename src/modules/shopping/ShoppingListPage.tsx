import { CircleCheckBig, ShoppingBasket, ShoppingCart, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, InlineAlert, Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { EditItemModal } from './components/EditItemModal'
import { QuickAddForm } from './components/QuickAddForm'
import { ShoppingItemRow } from './components/ShoppingItemRow'
import { categoryOrder, getShoppingCategory } from './constants'
import { useShoppingList } from './hooks/useShoppingList'
import type { ShoppingItem } from './types'

type PendingDelete = { kind: 'item'; item: ShoppingItem } | { kind: 'purchased'; count: number }

/** Lista de compras: lo que falta para el próximo mandado. Ruta: /compras */
export function ShoppingListPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'
  const { items, load, reload, add, update, setPurchased, remove, removePurchased } = useShoppingList(signedIn)

  const [editing, setEditing] = useState<ShoppingItem | null>(null)
  const [toggleError, setToggleError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const pending = useMemo(() => items.filter((i) => !i.is_purchased), [items])
  const purchased = useMemo(() => items.filter((i) => i.is_purchased), [items])

  /** Pendientes agrupados por pasillo, en el orden del súper. */
  const groups = useMemo(() => {
    const map = new Map<string, ShoppingItem[]>()
    for (const item of [...pending].sort((a, b) => categoryOrder(a.category) - categoryOrder(b.category))) {
      const key = getShoppingCategory(item.category).value
      map.set(key, [...(map.get(key) ?? []), item])
    }
    return [...map.entries()].map(([key, list]) => ({ category: getShoppingCategory(key || null), items: list }))
  }, [pending])

  const isDuplicate = (name: string) => pending.some((i) => i.name.trim().toLowerCase() === name.toLowerCase())

  async function toggle(item: ShoppingItem, isPurchased: boolean) {
    setToggleError(null)
    try {
      await setPurchased(item, isPurchased)
    } catch (err) {
      setToggleError(`No se pudo actualizar «${item.name}»: ${getErrorMessage(err)}`)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      if (pendingDelete.kind === 'item') await remove(pendingDelete.item.id)
      else await removePurchased()
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const rowHandlers = {
    onToggle: toggle,
    onEdit: setEditing,
    onDelete: (item: ShoppingItem) => {
      setDeleteError(null)
      setPendingDelete({ kind: 'item', item })
    },
  }
  const missingTable = load.status === 'error' && /shopping_items/.test(load.message)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <ShoppingBasket aria-hidden />
            Lista de compras
          </>
        }
        title="Para el próximo mandado"
        description="Anota lo que falta en casa y márcalo cuando ya esté en el carrito."
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="la lista de compras" />}
      {signedIn && load.status === 'loading' && <Spinner label="Cargando tu lista…" />}
      {signedIn && load.status === 'error' && (
        <InlineAlert
          tone="error"
          title={missingTable ? 'Falta crear la tabla de la lista de compras' : 'No se pudo cargar la lista'}
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              Reintentar
            </Button>
          }
        >
          {missingTable ? 'Ejecuta supabase/shopping_items.sql en el SQL Editor de Supabase (ver SUPABASE_SETUP.md).' : load.message}
        </InlineAlert>
      )}

      {signedIn && load.status === 'ready' && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Por comprar"
              subtitle="Agrupado por pasillo"
              icon={<ShoppingBasket />}
              iconTone="coral"
              aside={
                pending.length > 0 ? (
                  <Badge tone="coral" shape="pill">
                    {pending.length} {pending.length === 1 ? 'pendiente' : 'pendientes'}
                  </Badge>
                ) : undefined
              }
            />
            <QuickAddForm onAdd={add} isDuplicate={isDuplicate} />
            {toggleError && (
              <InlineAlert tone="error" className="mt-3">
                {toggleError}
              </InlineAlert>
            )}

            <div className="mt-5">
              {pending.length === 0 ? (
                <EmptyState
                  icon={<CircleCheckBig />}
                  title={items.length === 0 ? 'Tu lista está vacía' : '¡Ya tienes todo!'}
                  description={items.length === 0 ? 'Anota arriba lo que haga falta en casa.' : 'No queda nada pendiente por comprar.'}
                />
              ) : (
                <div className="space-y-4">
                  {groups.map((g) => (
                    <section key={g.category.value || 'otros'} aria-label={g.category.label}>
                      <h3 className="mb-1 flex items-center gap-2 px-2 text-xs font-bold text-muted">
                        <Badge tone={g.category.tone}>{g.category.label}</Badge>
                        <span>{g.items.length}</span>
                      </h3>
                      <ul aria-label={`Por comprar: ${g.category.label}`}>
                        {g.items.map((item) => (
                          <ShoppingItemRow key={item.id} item={item} {...rowHandlers} />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="En el carrito" subtitle="Lo que ya compraste" icon={<ShoppingCart />} />
            {purchased.length === 0 ? (
              <EmptyState title="Nada marcado todavía" description="Marca cada artículo al echarlo al carrito." className="py-6" />
            ) : (
              <>
                <ul aria-label="Comprados">
                  {purchased.map((item) => (
                    <ShoppingItemRow key={item.id} item={item} {...rowHandlers} />
                  ))}
                </ul>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 aria-hidden />}
                  className="mt-3 text-coral-ink hover:bg-coral-soft hover:text-coral-ink"
                  onClick={() => {
                    setDeleteError(null)
                    setPendingDelete({ kind: 'purchased', count: purchased.length })
                  }}
                >
                  Quitar comprados
                </Button>
              </>
            )}
          </Card>
        </div>
      )}

      <EditItemModal item={editing} onClose={() => setEditing(null)} onSubmit={update} />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.kind === 'purchased' ? 'Quitar comprados' : 'Eliminar artículo'}
        message={
          pendingDelete?.kind === 'purchased'
            ? `Se eliminarán de la lista ${pendingDelete.count} ${pendingDelete.count === 1 ? 'artículo comprado' : 'artículos comprados'}.`
            : pendingDelete
              ? `«${pendingDelete.item.name}» se eliminará de tu lista.`
              : ''
        }
        confirmLabel={pendingDelete?.kind === 'purchased' ? 'Quitar' : 'Eliminar'}
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

