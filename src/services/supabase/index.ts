// Punto de entrada de la capa de servicios de Supabase.
// Los módulos importan desde aquí: import { supabase, unwrap } from '@/services/supabase'
export { supabase, isSupabaseConfigured, missingSupabaseEnv } from './client'
export { ServiceError, unwrap } from './errors'
export { checkSupabaseHealth, type HealthStatus } from './health'
