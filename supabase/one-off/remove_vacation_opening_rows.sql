-- ONE-OFF cleanup (not a migration): remove the "Opening Balance" rows that older vacations created.
--
-- Before 20260103000000_leave_taken.sql a vacation was saved as "opening +N" followed by "used -N".
-- This script finds leave types whose ENTIRE history is exactly that pair and turns it into the single
-- "used -N" row that leave_taken_create() writes today. Types with any other row (added balance,
-- adjustments, reversals) are left alone.
--
-- NOTE: deleting ledger rows made the old reference counter reuse existing references (edits failed with
-- "duplicate"). Apply migrations/20260104000000_ledger_ref_from_max.sql first or afterwards: it fixes that.
--
-- Run it in the Supabase SQL editor (it bypasses RLS, so it sees every user's rows; add
-- "and user_id = '<your user id>'" to both statements if more than one person uses this project).
-- Step 1 is a preview. Run it first, check the rows, then run step 2.

-- STEP 1: preview. Each row listed here will be cleaned up.
select o.ref as opening_ref, u.ref as used_ref, o.leave_type_name, o.amount as opening, u.amount as used, u.date as taken_on
from public.transactions o
join public.transactions u
  on u.leave_type_id = o.leave_type_id and u.type = 'leave_used' and u.amount = -o.amount
where o.type = 'opening_balance'
  and o.leave_type_id is not null
  and (select count(*) from public.transactions t where t.leave_type_id = o.leave_type_id) = 2;

-- STEP 2: apply (everything below runs as one transaction).
begin;

create temporary table _vacation_pairs on commit drop as
select o.id as opening_id, u.id as used_id, u.amount as used_amount
from public.transactions o
join public.transactions u
  on u.leave_type_id = o.leave_type_id and u.type = 'leave_used' and u.amount = -o.amount
where o.type = 'opening_balance'
  and o.leave_type_id is not null
  and (select count(*) from public.transactions t where t.leave_type_id = o.leave_type_id) = 2;

-- the remaining "used" row now starts from 0, like a vacation saved today
update public.transactions t
   set balance_before = 0, balance_after = p.used_amount
  from _vacation_pairs p
 where t.id = p.used_id;

delete from public.transactions t using _vacation_pairs p where t.id = p.opening_id;

commit;
