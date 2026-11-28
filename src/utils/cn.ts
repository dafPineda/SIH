import { clsx, type ClassValue } from 'clsx'

/** Combina clases condicionales: cn('a', isActive && 'b', { c: flag }) */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
