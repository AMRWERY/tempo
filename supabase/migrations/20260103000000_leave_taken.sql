-- Taking a vacation: one "leave used" row, no opening-balance row.
-- Safe to run more than once: paste and run the WHOLE file.
--
-- Until now a vacation was saved as an opening balance (+N) followed by a leave-used row (-N), only because
-- the ledger refuses a balance below zero. This adds a function that records the vacation as a single
-- leave-used row, and teaches the ledger trigger to allow that one case.

-- Same trigger as before, plus one escape hatch: `tempo.allow_negative` is a transaction-local setting that only
-- leave_taken_create() turns on (and it is gone when the transaction ends). Every other insert is unchanged.
create or replace function public.ledger_before_insert() returns trigger
language plpgsql set search_path = public as $$
declare
  bal numeric(12, 3);
  n integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select coalesce(sum(amount), 0) into bal
    from public.transactions where user_id = new.user_id and balance_key = new.balance_key;
  select coalesce(max(substring(ref from '^TX-(\d+)$')::integer), 0) into n
    from public.transactions where user_id = new.user_id;
  new.balance_before := bal;
  new.balance_after := bal + new.amount;
  new.ref := 'TX-' || lpad((n + 1)::text, 5, '0');
  if new.balance_after < 0 and coalesce(current_setting('tempo.allow_negative', true), '') <> 'on' then
    raise exception 'insufficient_balance' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- Create a leave type (in days) for a vacation you took, and record its working days as used, in one step.
create or replace function public.leave_taken_create(
  p_name text, p_description text, p_color text, p_start date, p_end date, p_days numeric
) returns public.leave_types
language plpgsql set search_path = public as $$
declare t public.leave_types;
begin
  if p_days is null or p_days <= 0 or p_start is null or p_end is null or p_end < p_start
     or p_days > (p_end - p_start + 1) then
    raise exception 'invalid' using errcode = 'P0001';
  end if;

  insert into public.leave_types (name, unit, description, color)
    values (btrim(p_name), 'days', p_description, p_color) returning * into t;

  perform set_config('tempo.allow_negative', 'on', true);
  insert into public.transactions (date, type, balance_key, amount, unit, leave_type_id, leave_type_name, source, note)
    values (p_start, 'leave_used', 'leave:' || t.id::text, -p_days, 'days', t.id, t.name, 'leave_balances',
            p_start::text || ' → ' || p_end::text);
  perform set_config('tempo.allow_negative', 'off', true);

  return t;
end $$;

grant execute on function public.leave_taken_create(text, text, text, date, date, numeric) to authenticated;
