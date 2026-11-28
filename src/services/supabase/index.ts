// Punto de entrada de la capa de servicios de Supabase.
// Los módulos importan desde aquí: import { supabase, unwrap } from '@/services/supabase'
export { getCurrentUserId, getOrCreateDevSession, type SessionResult } from './auth'
export { supabase, isSupabaseConfigured, missingSupabaseEnv } from './client'
export { getErrorMessage, ServiceError, unwrap } from './errors'
export { checkSupabaseHealth, type HealthStatus } from './health'
