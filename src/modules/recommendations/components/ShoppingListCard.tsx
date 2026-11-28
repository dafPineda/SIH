import { Check, Copy, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CardHeader, EmptyState } from '@/components/ui'
import { formatMXN } from '../money'
import { formatQuantity, shoppingListToText, type ShoppingItem } from '../shopping'

/** Lista de compras calculada a partir del plan aceptado (no se guarda). */
export function ShoppingListCard({ items, totalCents, meals }: { items: ShoppingItem[]; totalCents: number; meals: number }) {
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null)
  const totalLabel = `Costo estimado: ${formatMXN(totalCents)} (estimación, no precios reales)`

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
          <Button variant="outline" size="sm" className="mt-3" icon={copied === 'ok' ? <Check aria-hidden /> : <Copy aria-hidden />} onClick={copy}>
            {copied === 'ok' ? 'Copiada' : copied === 'error' ? 'No se pudo copiar' : 'Copiar lista'}
          </Button>
        </>
      )}
    </Card>
  )
}
