import { Pencil, Trash2 } from 'lucide-react'
import { Badge, Checkbox, IconButton } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { ShoppingItem } from '../types'

export interface ShoppingItemRowProps {
  item: ShoppingItem
  onToggle: (item: ShoppingItem, purchased: boolean) => void
  onEdit: (item: ShoppingItem) => void
  onDelete: (item: ShoppingItem) => void
}

/** Artículo de la lista: casilla "comprado", cantidad y acciones. */
export function ShoppingItemRow({ item, onToggle, onEdit, onDelete }: ShoppingItemRowProps) {
  return (
    <li className={cn('flex items-center gap-2 rounded-item px-2 py-1.5', item.is_purchased ? 'bg-canvas' : 'hover:bg-canvas')}>
      <Checkbox className="flex-1 py-1" label={item.name} checked={item.is_purchased} onChange={(e) => onToggle(item, e.target.checked)} />
      {item.quantity && (
        <Badge tone="neutral" className="max-w-28 truncate" title={item.quantity}>
          {item.quantity}
        </Badge>
      )}
      <div className="flex shrink-0 items-center">
        <IconButton label={`Editar «${item.name}»`} variant="ghost" size="sm" onClick={() => onEdit(item)}>
          <Pencil />
        </IconButton>
        <IconButton label={`Eliminar «${item.name}»`} variant="ghost" size="sm" className="hover:bg-coral-soft hover:text-coral-ink" onClick={() => onDelete(item)}>
          <Trash2 />
        </IconButton>
      </div>
    </li>
  )
}
