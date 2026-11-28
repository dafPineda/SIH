-- =============================================================================
-- Menú semanal: platillos propios en meal_plans
-- =============================================================================
-- Ejecutar DESPUÉS de meal_plans.sql, en: SQL Editor -> New query -> Run.
-- Idempotente y NO borra datos: las comidas ya guardadas se conservan.
--
-- Permite que una comida del plan sea:
--   * una receta del catálogo  -> recipe_id con valor (como hasta ahora), o
--   * un platillo propio       -> recipe_id vacío + custom_name (+ prep_minutes)
-- =============================================================================

alter table public.meal_plans alter column recipe_id drop not null;

alter table public.meal_plans add column if not exists custom_name text;
alter table public.meal_plans add column if not exists prep_minutes integer;

alter table public.meal_plans drop constraint if exists meal_plans_custom_name_chk;
alter table public.meal_plans add constraint meal_plans_custom_name_chk
  check (custom_name is null or char_length(custom_name) between 1 and 120);

-- Tiempo de preparación en minutos (de 1 min a 24 h).
alter table public.meal_plans drop constraint if exists meal_plans_prep_minutes_chk;
alter table public.meal_plans add constraint meal_plans_prep_minutes_chk
  check (prep_minutes is null or prep_minutes between 1 and 1440);

-- Cada comida debe ser una receta o un platillo propio.
alter table public.meal_plans drop constraint if exists meal_plans_recipe_or_custom_chk;
alter table public.meal_plans add constraint meal_plans_recipe_or_custom_chk
  check (recipe_id is not null or custom_name is not null);
