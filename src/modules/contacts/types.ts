import type { Tables } from '@/types/database'

/** Fila de la tabla `contacts`. */
export type Contact = Tables<'contacts'>

/** Datos editables: nombre y teléfono obligatorios; relación y correo opcionales. */
export interface ContactInput {
  name: string
  phone: string
  relationship: string | null
  email: string | null
}
