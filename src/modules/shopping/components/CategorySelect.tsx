import type { SelectHTMLAttributes } from 'react'
import { Select } from '@/components/ui'
import { getShoppingCategory, SHOPPING_CATEGORIES } from '../constants'

/** Selector de pasillo; "" = sin categoría. Conserva una categoría guardada desconocida. */
export function CategorySelect({ value, ...props }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value'> & { value: string }) {
  const unknown = value !== '' && !SHOPPING_CATEGORIES.some((c) => c.value === value)
  return (
    <Select value={value} {...props}>
      <option value="">Sin categoría</option>
      {SHOPPING_CATEGORIES.map((c) => (
        <option key={c.value} value={c.value}>
          {c.label}
        </option>
      ))}
      {unknown && <option value={value}>{getShoppingCategory(value).label}</option>}
    </Select>
  )
}
