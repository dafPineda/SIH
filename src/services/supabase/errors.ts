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
/**
 * Mensaje legible para mostrar al usuario a partir de cualquier error.
 * Traduce los códigos más comunes de Postgres / PostgREST.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ServiceError) {
    switch (error.code) {
      case '23514': // check constraint
        return 'Algún dato no es válido. Revisa el formulario e inténtalo de nuevo.'
      case '23505': // unique
        return 'Ya existe un registro con esos datos.'
      case '42501': // permisos / RLS
        return 'No tienes permiso para realizar esta acción. Verifica que tu sesión esté iniciada.'
      case 'PGRST116': // .single() sin filas
        return 'No se encontró el registro. Puede que haya sido eliminado.'
    }
    return error.message
  }
  if (error instanceof TypeError && /fetch/i.test(error.message)) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.'
  }
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado.'
}

export function unwrap<T>(result: { data: T; error: PostgrestError | null }): NonNullable<T> {
  if (result.error) throw ServiceError.fromPostgrest(result.error)
  if (result.data === null || result.data === undefined) {
    throw new ServiceError('La consulta no devolvió datos.')
  }
  return result.data
}
