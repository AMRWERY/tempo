-- Hubstaff connection: one row per user, holding the personal-access-token refresh token.
-- Safe to run more than once: paste and run the WHOLE file.
--
-- Hubstaff returns a NEW refresh token on every exchange and invalidates the old one, so the token has to be
-- stored (and rewritten after each sync); an environment variable would stop working after the first use.
-- The table is private to its owner (Row Level Security), like every other Tempo table.

create table if not exists public.hubstaff_connections (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  refresh_token text not null,
  access_token text,
  access_expires_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.hubstaff_connections enable row level security;

drop policy if exists "hubstaff: own select" on public.hubstaff_connections;
create policy "hubstaff: own select" on public.hubstaff_connections for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "hubstaff: own insert" on public.hubstaff_connections;
create policy "hubstaff: own insert" on public.hubstaff_connections for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "hubstaff: own update" on public.hubstaff_connections;
create policy "hubstaff: own update" on public.hubstaff_connections for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "hubstaff: own delete" on public.hubstaff_connections;
create policy "hubstaff: own delete" on public.hubstaff_connections for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.hubstaff_connections to authenticated;
