/**
 * Tipos de la base de datos, escritos a mano para reflejar supabase/schema.sql.
 *
 * Siguen el mismo formato que genera la CLI de Supabase, así que pueden
 * reemplazarse por los generados en cuanto el esquema se estabilice:
 *
 *   npx supabase gen types typescript --project-id <ID> > src/types/database.ts
 *
 * Si cambias el esquema SQL, actualiza también este archivo.
 *
 * Notas de mapeo Postgres -> TypeScript:
 *   - uuid, text, date ("YYYY-MM-DD"), time ("HH:MM:SS"), timestamptz -> string
 *   - numeric -> number (supabase-js lo devuelve como number)
 *   - smallint[] -> number[]
 *   - jsonb -> Json
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

/** Día de la semana ISO: 1 = lunes ... 7 = domingo. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface RecipeIngredient {
  name: string
  quantity?: number
  unit?: string
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          created_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          event_date: string
          start_time: string | null
          end_time: string | null
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          event_date: string
          start_time?: string | null
          end_time?: string | null
          category?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          event_date?: string
          start_time?: string | null
          end_time?: string | null
          category?: string | null
          created_at?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          reminder_time: string
          repeat_days: number[]
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          reminder_time: string
          repeat_days?: number[]
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          reminder_time?: string
          repeat_days?: number[]
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          category: string | null
          due_date: string | null
          is_completed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          category?: string | null
          due_date?: string | null
          is_completed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          category?: string | null
          due_date?: string | null
          is_completed?: boolean
          created_at?: string
        }
        Relationships: []
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          weekly_amount: number
          week_start: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          weekly_amount: number
          week_start: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          weekly_amount?: number
          week_start?: string
          created_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          id: string
          budget_id: string
          user_id: string
          title: string
          amount: number
          category: string | null
          expense_date: string
          created_at: string
        }
        Insert: {
          id?: string
          budget_id: string
          user_id: string
          title: string
          amount: number
          category?: string | null
          expense_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          budget_id?: string
          user_id?: string
          title?: string
          amount?: number
          category?: string | null
          expense_date?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'expenses_budget_id_fkey'
            columns: ['budget_id']
            isOneToOne: false
            referencedRelation: 'budgets'
            referencedColumns: ['id']
          },
        ]
      }
      recipes: {
        Row: {
          id: string
          name: string
          description: string | null
          ingredients: Json
          estimated_cost: number | null
          preparation_time: number | null
          servings: number | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          ingredients?: Json
          estimated_cost?: number | null
          preparation_time?: number | null
          servings?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          ingredients?: Json
          estimated_cost?: number | null
          preparation_time?: number | null
          servings?: number | null
          created_at?: string
        }
        Relationships: []
      }
      /** Definida en supabase/contacts.sql */
      contacts: {
        Row: {
          id: string
          user_id: string
          name: string
          phone: string
          relationship: string | null
          email: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          phone: string
          relationship?: string | null
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          phone?: string
          relationship?: string | null
          email?: string | null
          created_at?: string
        }
        Relationships: []
      }
      /** Definida en supabase/shopping_items.sql */
      shopping_items: {
        Row: {
          id: string
          user_id: string
          name: string
          quantity: string | null
          category: string | null
          is_purchased: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          quantity?: string | null
          category?: string | null
          is_purchased?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          quantity?: string | null
          category?: string | null
          is_purchased?: boolean
          created_at?: string
        }
        Relationships: []
      }
      /** Definida en supabase/meal_plans.sql (+ meal_plans_custom.sql: platillos propios) */
      meal_plans: {
        Row: {
          id: string
          user_id: string
          /** null cuando es un platillo propio (custom_name). */
          recipe_id: string | null
          custom_name: string | null
          /** Minutos de preparación de un platillo propio. */
          prep_minutes: number | null
          plan_date: string
          meal_type: 'desayuno' | 'comida' | 'cena'
          servings: number
          estimated_cost: number
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          recipe_id?: string | null
          custom_name?: string | null
          prep_minutes?: number | null
          plan_date: string
          meal_type: 'desayuno' | 'comida' | 'cena'
          servings: number
          estimated_cost?: number
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          recipe_id?: string | null
          custom_name?: string | null
          prep_minutes?: number | null
          plan_date?: string
          meal_type?: 'desayuno' | 'comida' | 'cena'
          servings?: number
          estimated_cost?: number
          reason?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'meal_plans_recipe_id_fkey'
            columns: ['recipe_id']
            isOneToOne: false
            referencedRelation: 'recipes'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type PublicSchema = Database['public']

/** Fila tal como se lee de la tabla. Ej.: `Tables<'tasks'>` */
export type Tables<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Row']

/** Objeto para insertar. Ej.: `TablesInsert<'tasks'>` */
export type TablesInsert<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Insert']

/** Objeto para actualizar (todo opcional). Ej.: `TablesUpdate<'tasks'>` */
export type TablesUpdate<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Update']
