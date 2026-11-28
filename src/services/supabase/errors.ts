import type { PostgrestError } from '@supabase/supabase-js'

/**
 * Error uniforme para la capa de servicios. Los componentes solo necesitan
 * manejar este tipo, sin conocer los detalles de Supabase.
 */
export class ServiceError extends Error {
  readonly code?: string
  readonly details?: string
  readonly hint?: string

  constructor(message: string, options?: { code?: string; details?: string; hint?: string; cause?: unknown }) {
    super(message, { cause: options?.cause })
    this.name = 'ServiceError'
    this.code = options?.code
    this.details = options?.details
    this.hint = options?.hint
  }

  static fromPostgrest(error: PostgrestError): ServiceError {
    return new ServiceError(error.message, {
      code: error.code,
      details: error.details,
      hint: error.hint,
      cause: error,
    })
  }
}

/**
 * Convierte la respuesta `{ data, error }` de Supabase en un valor o una excepción.
 *
 * Ejemplo en un servicio:
 *   const tasks = unwrap(await supabase.from('tasks').select('*'))
 */
export function unwrap<T>(result: { data: T; error: PostgrestError | null }): NonNullable<T> {
  if (result.error) throw ServiceError.fromPostgrest(result.error)
  if (result.data === null || result.data === undefined) {
    throw new ServiceError('La consulta no devolvió datos.')
  }
  return result.data
}
