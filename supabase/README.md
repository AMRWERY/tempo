# Tempo database

1. Create a Supabase project and copy its URL and anon/publishable key into `.env` (see `.env.example`).
2. Apply `migrations/20260101000000_tempo_init.sql`: in the SQL editor paste and run the whole file (it is safe to re-run), or use `supabase db push` with the CLI.
3. Create your user under Authentication → Users.

Row Level Security makes every table private to its owner. The ledger (`transactions`) is append-only: it has no
update or delete policy, balances and references are assigned by a trigger, and a balance can never go below zero (the one exception is `leave_taken_create`, which records a vacation you already took as a single "leave used" row).
