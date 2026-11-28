-- =============================================================================
-- Tabla contacts: datos de contacto de personas importantes
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql, en: SQL Editor -> New query -> Run.
-- Idempotente: se puede ejecutar varias veces sin duplicar nada.
--
-- Obligatorios: nombre y teléfono. Opcionales: relación ("Pediatra", "Hija"...) y correo.
-- =============================================================================

create table if not exists public.contacts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 120),
  phone         text not null check (char_length(phone) between 1 and 30),
  relationship  text check (relationship is null or char_length(relationship) <= 60),
  email         text check (email is null or (char_length(email) <= 254 and email like '%_@_%')),
  created_at    timestamptz not null default now()
);

create index if not exists contacts_user_name_idx
  on public.contacts (user_id, name);

-- Permisos de la Data API (RLS decide las filas).
revoke all on public.contacts from anon;
grant select, insert, update, delete on public.contacts to authenticated;

-- Row Level Security: cada usuario solo ve y modifica sus propios contactos.
alter table public.contacts enable row level security;

drop policy if exists "contacts_select_own" on public.contacts;
create policy "contacts_select_own" on public.contacts
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "contacts_insert_own" on public.contacts;
create policy "contacts_insert_own" on public.contacts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "contacts_update_own" on public.contacts;
create policy "contacts_update_own" on public.contacts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "contacts_delete_own" on public.contacts;
create policy "contacts_delete_own" on public.contacts
  for delete to authenticated
  using ((select auth.uid()) = user_id);
