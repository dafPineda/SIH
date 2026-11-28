-- =============================================================================
-- Tabla meal_plans: plan semanal de comidas (Módulo 4: SI Recomendadora)
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql, en: SQL Editor -> New query -> Run.
-- Idempotente: se puede ejecutar varias veces sin duplicar nada.
--
-- Cada fila es una comida aceptada para un día: receta + número de personas.
-- Un solo plan por usuario, día y tipo de comida (comida / cena / desayuno).
-- estimated_cost guarda el costo ESTIMADO al momento de aceptar (no es un gasto
-- real; los gastos reales se registran en "expenses").
-- =============================================================================

create table if not exists public.meal_plans (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  recipe_id       uuid not null references public.recipes (id) on delete cascade,
  plan_date       date not null,
  meal_type       text not null check (meal_type in ('desayuno', 'comida', 'cena')),
  servings        integer not null check (servings between 1 and 50),
  estimated_cost  numeric(12, 2) not null default 0 check (estimated_cost >= 0),
  -- Explicación breve de por qué la SI recomendó esta comida.
  reason          text check (reason is null or char_length(reason) <= 500),
  created_at      timestamptz not null default now(),
  constraint meal_plans_user_day_meal_key unique (user_id, plan_date, meal_type)
);

create index if not exists meal_plans_user_date_idx
  on public.meal_plans (user_id, plan_date);

create index if not exists meal_plans_recipe_idx
  on public.meal_plans (recipe_id);

-- Permisos de la Data API (RLS decide las filas).
revoke all on public.meal_plans from anon;
grant select, insert, update, delete on public.meal_plans to authenticated;

-- Row Level Security: cada usuario solo ve y modifica su propio plan.
alter table public.meal_plans enable row level security;

drop policy if exists "meal_plans_select_own" on public.meal_plans;
create policy "meal_plans_select_own" on public.meal_plans
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "meal_plans_insert_own" on public.meal_plans;
create policy "meal_plans_insert_own" on public.meal_plans
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "meal_plans_update_own" on public.meal_plans;
create policy "meal_plans_update_own" on public.meal_plans
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "meal_plans_delete_own" on public.meal_plans;
create policy "meal_plans_delete_own" on public.meal_plans
  for delete to authenticated
  using ((select auth.uid()) = user_id);
