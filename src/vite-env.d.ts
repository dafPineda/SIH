/// <reference types="vite/client" />

// Tipado de las variables de entorno disponibles en import.meta.env.
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Solo desarrollo: usuario de prueba para iniciar sesión automáticamente. */
  readonly VITE_DEV_USER_EMAIL?: string
  readonly VITE_DEV_USER_PASSWORD?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
