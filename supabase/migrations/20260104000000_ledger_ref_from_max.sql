-- Fix: transaction references must not depend on how many rows exist.
-- Safe to run more than once: paste and run the WHOLE file.
--
-- ledger_before_insert() built the next reference as "row count + 1". After rows were deleted by hand
-- (the one-off vacation cleanup), the count fell below the highest reference, so the next insert reused an
-- existing one and failed with "duplicate" (unique (user_id, ref)). That broke every edit and every new row.
-- Now the naext reference is the highest existing number + 1. Gaps in the sequence are fine; clashes are not.
--
-- Everything else is exactly as in 20260103000000_leave_taken.sql (including the allow_negative exception).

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
