-- Tempo: personal overtime & leave tracker.
-- Safe to run more than once: paste and run the WHOLE file (not a single statement).
-- Every table is private to its owner (Row Level Security). The ledger is append-only:
-- there is no update/delete policy on `transactions`, and balances are computed here, not by the client.

create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  unit text not null check (unit in ('days', 'hours')),
  description text not null default '' check (char_length(description) <= 80),
  color text not null default 'none' check (color in ('none', 'primary', 'positive', 'warning', 'danger', 'info')),
  created_at timestamptz not null default now()
);

create unique index if not exists leave_types_user_name_key on public.leave_types (user_id, lower(btrim(name)));

create table if not exists public.overtime_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  method text not null check (method in ('range', 'manual')),
  start_time time,
  end_time time,
  overnight boolean not null default false,
  break_min integer not null default 0 check (break_min >= 0),
  duration integer not null check (duration > 0),
  notes text not null default '' check (char_length(notes) <= 300),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists overtime_entries_user_date_idx on public.overtime_entries (user_id, date desc);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ref text not null,
  created_at timestamptz not null default now(),
  date date not null,
  type text not null check (type in (
    'overtime_earned', 'overtime_used', 'overtime_adjustment',
    'leave_added', 'leave_used', 'leave_adjustment', 'opening_balance', 'reversal')),
  balance_key text not null,
  amount numeric(12, 3) not null check (amount <> 0),
  balance_before numeric(12, 3) not null,
  balance_after numeric(12, 3) not null,
  unit text not null check (unit in ('minutes', 'days', 'hours')),
  leave_type_id uuid references public.leave_types (id),
  leave_type_name text,
  source text check (source in ('overtime_registration', 'overtime_movement', 'leave_balances', 'correction')),
  entry_id uuid references public.overtime_entries (id),
  note text check (char_length(note) <= 300),
  reversal_of uuid references public.transactions (id),
  unique (user_id, ref)
);

create index if not exists transactions_user_created_idx on public.transactions (user_id, created_at);

create index if not exists transactions_user_key_idx on public.transactions (user_id, balance_key);

-- a transaction can be corrected only once
create unique index if not exists transactions_one_reversal_key on public.transactions (reversal_of) where reversal_of is not null;

-- Balances and references are assigned here so they can never be forged or raced.
create or replace function public.ledger_before_insert() returns trigger
language plpgsql set search_path = public as $$
declare
  bal numeric(12, 3);
  n integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select coalesce(sum(amount), 0) into bal
    from public.transactions where user_id = new.user_id and balance_key = new.balance_key;
  select count(*) into n from public.transactions where user_id = new.user_id;
  new.balance_before := bal;
  new.balance_after := bal + new.amount;
  new.ref := 'TX-' || lpad((n + 1)::text, 5, '0');
  if new.balance_after < 0 then
    raise exception 'insufficient_balance' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists transactions_before_insert on public.transactions;
create trigger transactions_before_insert
  before insert on public.transactions
  for each row execute function public.ledger_before_insert();

-- ---------- Row Level Security ----------
alter table public.leave_types enable row level security;
alter table public.overtime_entries enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "leave_types: own select" on public.leave_types;
create policy "leave_types: own select" on public.leave_types for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "leave_types: own insert" on public.leave_types;
create policy "leave_types: own insert" on public.leave_types for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "leave_types: own update" on public.leave_types;
create policy "leave_types: own update" on public.leave_types for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "overtime_entries: own select" on public.overtime_entries;
create policy "overtime_entries: own select" on public.overtime_entries for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "overtime_entries: own insert" on public.overtime_entries;
create policy "overtime_entries: own insert" on public.overtime_entries for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "overtime_entries: own update" on public.overtime_entries;
create policy "overtime_entries: own update" on public.overtime_entries for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- append-only: select + insert, nothing else
drop policy if exists "transactions: own select" on public.transactions;
create policy "transactions: own select" on public.transactions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "transactions: own insert" on public.transactions;
create policy "transactions: own insert" on public.transactions for insert to authenticated with check ((select auth.uid()) = user_id);

-- ---------- Multi-row operations (atomic; run as the caller, so RLS still applies) ----------
create or replace function public.overtime_add(
  p_date date, p_method text, p_start time, p_end time, p_overnight boolean,
  p_break integer, p_duration integer, p_notes text
) returns public.overtime_entries
language plpgsql set search_path = public as $$
declare e public.overtime_entries;
begin
  insert into public.overtime_entries (date, method, start_time, end_time, overnight, break_min, duration, notes)
    values (p_date, p_method, p_start, p_end, p_overnight, p_break, p_duration, p_notes)
    returning * into e;
  insert into public.transactions (date, type, balance_key, amount, unit, source, entry_id, note)
    values (e.date, 'overtime_earned', 'overtime', e.duration, 'minutes', 'overtime_registration', e.id, nullif(e.notes, ''));
  return e;
end $$;

-- Editing never rewrites history: reverse the old amount, then earn the new one.
create or replace function public.overtime_update(
  p_id uuid, p_date date, p_method text, p_start time, p_end time, p_overnight boolean,
  p_break integer, p_duration integer, p_notes text
) returns public.overtime_entries
language plpgsql set search_path = public as $$
declare old public.overtime_entries; e public.overtime_entries;
begin
  select * into old from public.overtime_entries where id = p_id and deleted_at is null for update;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  insert into public.transactions (date, type, balance_key, amount, unit, source, entry_id, note)
    values (p_date, 'reversal', 'overtime', -old.duration, 'minutes', 'overtime_registration', p_id, 'edit:' || old.date::text);
  update public.overtime_entries
    set date = p_date, method = p_method, start_time = p_start, end_time = p_end, overnight = p_overnight,
        break_min = p_break, duration = p_duration, notes = p_notes
    where id = p_id returning * into e;
  insert into public.transactions (date, type, balance_key, amount, unit, source, entry_id, note)
    values (e.date, 'overtime_earned', 'overtime', e.duration, 'minutes', 'overtime_registration', e.id, nullif(e.notes, ''));
  return e;
end $$;

create or replace function public.overtime_remove(p_id uuid) returns void
language plpgsql set search_path = public as $$
declare old public.overtime_entries;
begin
  select * into old from public.overtime_entries where id = p_id and deleted_at is null for update;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  insert into public.transactions (date, type, balance_key, amount, unit, source, entry_id, note)
    values (current_date, 'reversal', 'overtime', -old.duration, 'minutes', 'overtime_registration', p_id, 'delete:' || old.date::text);
  update public.overtime_entries set deleted_at = now() where id = p_id;
end $$;

create or replace function public.leave_type_create(
  p_name text, p_unit text, p_description text, p_color text, p_opening numeric
) returns public.leave_types
language plpgsql set search_path = public as $$
declare t public.leave_types;
begin
  insert into public.leave_types (name, unit, description, color)
    values (btrim(p_name), p_unit, p_description, p_color) returning * into t;
  if p_opening > 0 then
    insert into public.transactions (date, type, balance_key, amount, unit, leave_type_id, leave_type_name, source)
      values (current_date, 'opening_balance', 'leave:' || t.id::text, p_opening, t.unit, t.id, t.name, 'leave_balances');
  end if;
  return t;
end $$;

-- Correct a transaction by appending a linked reversal (never by editing history).
create or replace function public.correct_transaction(p_id uuid) returns public.transactions
language plpgsql set search_path = public as $$
declare tx public.transactions; en public.overtime_entries; r public.transactions;
begin
  select * into tx from public.transactions where id = p_id;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  if tx.type in ('reversal', 'opening_balance') then raise exception 'invalid' using errcode = 'P0001'; end if;
  if tx.entry_id is not null and tx.type = 'overtime_earned' then
    select * into en from public.overtime_entries where id = tx.entry_id and deleted_at is null for update;
    if found and en.duration = tx.amount then
      update public.overtime_entries set deleted_at = now() where id = en.id; -- keep the list in step with the ledger
    end if;
  end if;
  insert into public.transactions
    (date, type, balance_key, amount, unit, leave_type_id, leave_type_name, source, entry_id, reversal_of, note)
    values (current_date, 'reversal', tx.balance_key, -tx.amount, tx.unit, tx.leave_type_id, tx.leave_type_name,
            'correction', tx.entry_id, tx.id, 'correct:' || tx.ref)
    returning * into r;
  return r;
end $$;

grant execute on function
  public.overtime_add(date, text, time, time, boolean, integer, integer, text),
  public.overtime_update(uuid, date, text, time, time, boolean, integer, integer, text),
  public.overtime_remove(uuid),
  public.leave_type_create(text, text, text, text, numeric),
  public.correct_transaction(uuid)
  to authenticated;

-- Check: this should list all five functions and three tables.
-- select proname from pg_proc where pronamespace = 'public'::regnamespace
--   and proname in ('overtime_add','overtime_update','overtime_remove','leave_type_create','correct_transaction');
-- select tablename from pg_tables where schemaname = 'public' and tablename in ('leave_types','overtime_entries','transactions');
