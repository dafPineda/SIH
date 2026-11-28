import { Check, Copy, ListPlus, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button, Card, CardHeader, EmptyState, InlineAlert } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { formatMXN } from '../money'
import { formatQuantity, shoppingListToText, type ShoppingItem } from '../shopping'

export interface ShoppingListCardProps {
  items: ShoppingItem[]
  totalCents: number
  meals: number
  /** Pasa los ingredientes a la Lista de compras. Devuelve cuántos se agregaron y cuántos ya estaban. */
  onAddToList: () => Promise<{ added: number; skipped: number }>
}

/** Lista de ingredientes calculada a partir del plan aceptado (no se guarda aquí). */
export function ShoppingListCard({ items, totalCents, meals, onAddToList }: ShoppingListCardProps) {
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState<{ ok: boolean; text: string } | null>(null)
  const totalLabel = `Costo estimado: ${formatMXN(totalCents)} (estimación, no precios reales)`

  async function addToList() {
    setAdding(true)
    setAdded(null)
    try {
      const { added: n, skipped } = await onAddToList()
      const parts = [
        n ? `Se ${n === 1 ? 'agregó 1 artículo' : `agregaron ${n} artículos`} a tu lista de compras.` : 'No se agregó nada nuevo.',
        skipped ? `${skipped} ya ${skipped === 1 ? 'estaba' : 'estaban'} en la lista.` : '',
      ]
      setAdded({ ok: true, text: parts.filter(Boolean).join(' ') })
    } catch (err) {
      setAdded({ ok: false, text: `No se pudo agregar: ${getErrorMessage(err)}` })
    } finally {
      setAdding(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shoppingListToText(items, totalLabel))
      setCopied('ok')
    } catch {
      setCopied('error')
    }
    setTimeout(() => setCopied(null), 2500)
  }

  return (
    <Card>
      <CardHeader
        title="Lista de compras"
        subtitle={meals ? `De ${meals} ${meals === 1 ? 'comida' : 'comidas'} en tu plan` : 'Se genera con tu plan'}
        icon={<ShoppingBasket />}
        iconTone="coral"
      />
      {items.length === 0 ? (
        <EmptyState title="Aún no hay comidas en tu plan" description="Acepta recomendaciones y aquí aparecerán los ingredientes sumados." className="py-6" />
      ) : (
        <>
          <ul className="space-y-1 text-sm" aria-label="Ingredientes a comprar">
            {items.map((i) => (
              <li key={`${i.name}|${i.unit}`} className="flex items-baseline justify-between gap-3 border-b border-line/70 py-1" title={`Para: ${i.recipes.join(', ')}`}>
                <span>{i.name}</span>
                <span className="shrink-0 text-xs text-muted tabular-nums">{formatQuantity(i.quantity, i.unit)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            Costo estimado: <span className="font-semibold tabular-nums">{formatMXN(totalCents)}</span>
          </p>
          <p className="text-2xs text-muted">Estimación aproximada, no son precios reales de supermercado.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={<ListPlus aria-hidden />} onClick={addToList} disabled={adding}>
              {adding ? 'Agregando…' : 'Agregar a mi lista'}
            </Button>
            <Button variant="outline" size="sm" icon={copied === 'ok' ? <Check aria-hidden /> : <Copy aria-hidden />} onClick={copy}>
              {copied === 'ok' ? 'Copiada' : copied === 'error' ? 'No se pudo copiar' : 'Copiar lista'}
            </Button>
          </div>
          {added && (
            <InlineAlert tone={added.ok ? 'success' : 'error'} className="mt-3">
              {added.text}{' '}
              {added.ok && (
                <Link to="/compras" className="font-semibold underline">
                  Ver lista de compras
                </Link>
              )}
            </InlineAlert>
          )}
        </>
      )}
    </Card>
  )
}
