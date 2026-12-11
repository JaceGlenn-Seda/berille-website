-- Phase 3 · 01 · Lock down orders and reading passes
-- Run once in Supabase → SQL Editor. Safe to run again.
--
-- Before: any visitor could insert an order (marked as paid), and any signed-in
-- user could create their own reading pass, i.e. unlock a book for free.
-- After: only admins (and the server, which uses the service key and bypasses
-- these rules) can create orders or reading passes. Buyers can still read
-- their own; admins still manage everything.

drop policy if exists "orders: create (demo checkout)" on public.orders;
drop policy if exists "reading_licences: signed-in create (demo)" on public.reading_licences;

drop policy if exists "orders: admin creates" on public.orders;
create policy "orders: admin creates" on public.orders
  for insert with check (public.is_admin());

drop policy if exists "reading_licences: admin creates" on public.reading_licences;
create policy "reading_licences: admin creates" on public.reading_licences
  for insert with check (public.is_admin());

-- Check: should list only admin insert policies for these two tables.
select tablename, policyname, cmd
from pg_policies
where schemaname = 'public' and tablename in ('orders', 'reading_licences')
order by tablename, cmd;
