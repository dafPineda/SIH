-- =============================================================================
-- Tabla shopping_items: lista de compras (cosas que faltan para el próximo mandado)
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql, en: SQL Editor -> New query -> Run.
-- Idempotente: se puede ejecutar varias veces sin duplicar nada.
-- =============================================================================

create table if not exists public.shopping_items (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 120),
  -- Texto libre: "2 kg", "1 paquete", "3 pzas"...
  quantity      text check (quantity is null or char_length(quantity) <= 40),
  category      text,
  is_purchased  boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists shopping_items_user_status_idx
  on public.shopping_items (user_id, is_purchased);

-- Permisos de la Data API (RLS decide las filas).
revoke all on public.shopping_items from anon;
grant select, insert, update, delete on public.shopping_items to authenticated;

-- Row Level Security: cada usuario solo ve y modifica su propia lista.
alter table public.shopping_items enable row level security;

drop policy if exists "shopping_items_select_own" on public.shopping_items;
create policy "shopping_items_select_own" on public.shopping_items
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "shopping_items_insert_own" on public.shopping_items;
create policy "shopping_items_insert_own" on public.shopping_items
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "shopping_items_update_own" on public.shopping_items;
create policy "shopping_items_update_own" on public.shopping_items
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "shopping_items_delete_own" on public.shopping_items;
create policy "shopping_items_delete_own" on public.shopping_items
  for delete to authenticated
  using ((select auth.uid()) = user_id);
