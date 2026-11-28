-- =============================================================================
-- Esquema inicial de la base de datos
-- =============================================================================
-- Ejecutar completo en: Supabase Dashboard -> SQL Editor -> New query -> Run.
--
-- Es idempotente: puede ejecutarse varias veces sin duplicar tablas, índices,
-- políticas ni triggers (usa IF NOT EXISTS / DROP ... IF EXISTS / OR REPLACE).
--
-- OJO: "CREATE TABLE IF NOT EXISTS" NO modifica una tabla que ya existe.
-- Si cambias una columna aquí después de haberlo ejecutado, tendrás que
-- escribir un ALTER TABLE (o borrar la tabla en un entorno de pruebas).
--
-- Convenciones:
--   * Identificadores UUID generados con gen_random_uuid() (incluido en PG 13+).
--   * Montos en numeric(12,2): exactos, sin errores de redondeo de float.
--   * Fechas sin hora -> date; horas del día -> time; instantes -> timestamptz.
--   * Días de la semana en formato ISO: 1 = lunes ... 7 = domingo.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- profiles: datos públicos del usuario, 1:1 con auth.users
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (full_name is null or char_length(full_name) <= 120),
  created_at  timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- events: eventos del calendario
-- -----------------------------------------------------------------------------
create table if not exists public.events (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  description  text,
  event_date   date not null,
  start_time   time,
  end_time     time,
  category     text,
  created_at   timestamptz not null default now(),
  -- Si hay ambas horas, la de fin debe ser posterior a la de inicio.
  constraint events_time_range_chk
    check (start_time is null or end_time is null or end_time > start_time)
);

create index if not exists events_user_date_idx
  on public.events (user_id, event_date);


-- -----------------------------------------------------------------------------
-- reminders: recordatorios con recurrencia semanal
-- -----------------------------------------------------------------------------
-- repeat_days es un arreglo de días ISO (1 = lunes ... 7 = domingo).
--   '{1,3,5}' -> lunes, miércoles y viernes
--   '{}'      -> sin días seleccionados (el módulo definirá su comportamiento)
create table if not exists public.reminders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 200),
  description    text,
  reminder_time  time not null,
  repeat_days    smallint[] not null default '{}',
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  constraint reminders_repeat_days_chk
    check (repeat_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[])
);

create index if not exists reminders_user_idx
  on public.reminders (user_id);

-- Índice parcial: la consulta más frecuente será "recordatorios activos del usuario".
create index if not exists reminders_user_active_idx
  on public.reminders (user_id, reminder_time)
  where is_active;


-- -----------------------------------------------------------------------------
-- tasks: lista de pendientes
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  description   text,
  category      text,
  due_date      date,
  is_completed  boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists tasks_user_status_due_idx
  on public.tasks (user_id, is_completed, due_date);


-- -----------------------------------------------------------------------------
-- budgets: presupuesto semanal
-- -----------------------------------------------------------------------------
create table if not exists public.budgets (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  weekly_amount  numeric(12, 2) not null check (weekly_amount >= 0),
  week_start     date not null,
  created_at     timestamptz not null default now(),
  -- Un solo presupuesto por usuario y semana (también sirve de índice de búsqueda).
  constraint budgets_user_week_key unique (user_id, week_start)
);


-- -----------------------------------------------------------------------------
-- expenses: gastos asociados a un presupuesto
-- -----------------------------------------------------------------------------
create table if not exists public.expenses (
  id            uuid primary key default gen_random_uuid(),
  budget_id     uuid not null references public.budgets (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  amount        numeric(12, 2) not null check (amount >= 0),
  category      text,
  expense_date  date not null default current_date,
  created_at    timestamptz not null default now()
);

create index if not exists expenses_budget_idx
  on public.expenses (budget_id);

create index if not exists expenses_user_date_idx
  on public.expenses (user_id, expense_date);


-- -----------------------------------------------------------------------------
-- recipes: catálogo compartido (lectura pública, sin dueño)
-- -----------------------------------------------------------------------------
-- ingredients es un arreglo JSON, p. ej.:
--   [{"name": "Arroz", "quantity": 200, "unit": "g"}, {"name": "Huevo", "quantity": 2}]
-- preparation_time está en minutos.
create table if not exists public.recipes (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (char_length(name) between 1 and 200),
  description       text,
  ingredients       jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(ingredients) = 'array'),
  estimated_cost    numeric(12, 2) check (estimated_cost is null or estimated_cost >= 0),
  preparation_time  integer check (preparation_time is null or preparation_time > 0),
  servings          integer check (servings is null or servings > 0),
  created_at        timestamptz not null default now()
);

-- Para futuras recomendaciones por presupuesto.
create index if not exists recipes_estimated_cost_idx
  on public.recipes (estimated_cost);


-- =============================================================================
-- Perfil automático al registrarse
-- =============================================================================
-- Crea la fila en public.profiles cuando se inserta un usuario en auth.users.
-- Toma full_name de los metadatos del registro si viene, p. ej.:
--   supabase.auth.signUp({ email, password, options: { data: { full_name: 'Ana' } } })
-- SECURITY DEFINER es necesario porque el usuario aún no tiene permisos al
-- momento del registro; search_path vacío evita secuestro de esquema.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- =============================================================================
-- Permisos de la Data API
-- =============================================================================
-- RLS decide QUÉ filas se ven; GRANT decide si el rol puede tocar la tabla.
-- Se declaran explícitamente para no depender de los permisos por defecto.
--   anon          -> visitante sin sesión
--   authenticated -> usuario con sesión iniciada
revoke all on public.profiles, public.events, public.reminders, public.tasks,
              public.budgets, public.expenses
  from anon;

grant select, insert, update, delete
  on public.profiles, public.events, public.reminders, public.tasks,
     public.budgets, public.expenses
  to authenticated;

revoke insert, update, delete on public.recipes from anon, authenticated;
grant select on public.recipes to anon, authenticated;


-- =============================================================================
-- Row Level Security
-- =============================================================================
-- Con RLS activo, una tabla sin políticas no devuelve NADA. Cada política abre
-- un acceso concreto. Se usa (select auth.uid()) en vez de auth.uid() para que
-- Postgres lo evalúe una sola vez por consulta (recomendación de Supabase).

alter table public.profiles  enable row level security;
alter table public.events    enable row level security;
alter table public.reminders enable row level security;
alter table public.tasks     enable row level security;
alter table public.budgets   enable row level security;
alter table public.expenses  enable row level security;
alter table public.recipes   enable row level security;


-- profiles: cada quien ve y edita solo su perfil. El INSERT lo hace el trigger;
-- la política de insert queda por si se necesita crear el perfil desde el cliente.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = id);


-- events
drop policy if exists "events_select_own" on public.events;
create policy "events_select_own" on public.events
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "events_insert_own" on public.events;
create policy "events_insert_own" on public.events
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "events_update_own" on public.events;
create policy "events_update_own" on public.events
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "events_delete_own" on public.events;
create policy "events_delete_own" on public.events
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- reminders
drop policy if exists "reminders_select_own" on public.reminders;
create policy "reminders_select_own" on public.reminders
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "reminders_insert_own" on public.reminders;
create policy "reminders_insert_own" on public.reminders
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "reminders_update_own" on public.reminders;
create policy "reminders_update_own" on public.reminders
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "reminders_delete_own" on public.reminders;
create policy "reminders_delete_own" on public.reminders
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- tasks
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own" on public.tasks
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own" on public.tasks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own" on public.tasks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own" on public.tasks
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- budgets
drop policy if exists "budgets_select_own" on public.budgets;
create policy "budgets_select_own" on public.budgets
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "budgets_insert_own" on public.budgets;
create policy "budgets_insert_own" on public.budgets
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "budgets_update_own" on public.budgets;
create policy "budgets_update_own" on public.budgets
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "budgets_delete_own" on public.budgets;
create policy "budgets_delete_own" on public.budgets
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- expenses: además de ser dueño del gasto, el presupuesto referenciado debe ser
-- del mismo usuario (evita colgar gastos en el presupuesto de otra persona).
drop policy if exists "expenses_select_own" on public.expenses;
create policy "expenses_select_own" on public.expenses
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "expenses_insert_own" on public.expenses;
create policy "expenses_insert_own" on public.expenses
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "expenses_update_own" on public.expenses;
create policy "expenses_update_own" on public.expenses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.budgets b
      where b.id = budget_id and b.user_id = (select auth.uid())
    )
  );

drop policy if exists "expenses_delete_own" on public.expenses;
create policy "expenses_delete_own" on public.expenses
  for delete to authenticated
  using ((select auth.uid()) = user_id);


-- recipes: lectura para todos (con o sin sesión). No hay políticas de escritura,
-- así que desde el cliente nadie puede insertar/editar/borrar. Las recetas se
-- cargan desde el SQL Editor o el Table Editor del dashboard.
drop policy if exists "recipes_select_all" on public.recipes;
create policy "recipes_select_all" on public.recipes
  for select to anon, authenticated
  using (true);
