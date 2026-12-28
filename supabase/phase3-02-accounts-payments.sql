-- =====================================================================
-- Phase 3 · 02 · Accounts, payments, merch prices, events, dashboard
-- Run once in Supabase → SQL Editor (after phase3-01-lockdown.sql). Safe to run again.
-- =====================================================================

-- 1. Customer profiles --------------------------------------------------
-- Every visitor who signs up picks a profile (reader, author or print) and tells us
-- who and where they are, so the Berille team understands its customers.
alter table public.profiles add column if not exists account_type text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists county text;
alter table public.profiles add column if not exists town text;
alter table public.profiles add column if not exists interests text[] not null default '{}';
alter table public.profiles add column if not exists heard_from text;
alter table public.profiles add column if not exists marketing_ok boolean not null default true;
alter table public.profiles add column if not exists onboarded_at timestamptz;
alter table public.profiles add column if not exists last_seen_at timestamptz;

alter table public.profiles drop constraint if exists profiles_account_type_check;
alter table public.profiles add constraint profiles_account_type_check
  check (account_type is null or account_type in ('reader', 'author', 'print'));

-- New sign-ups: keep the profile they picked on the sign-up page.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text := new.raw_user_meta_data ->> 'account_type';
begin
  insert into public.profiles (id, email, full_name, account_type)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
          case when t in ('reader', 'author', 'print') then t end)
  on conflict (id) do nothing;
  return new;
end $$;

-- People may edit their own profile, but never their role (role changes go through admin_set_role).
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, account_type, county, town, interests, heard_from, marketing_ok, onboarded_at, last_seen_at)
  on public.profiles to authenticated;
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Admins promote or demote team members from the dashboard.
create or replace function public.admin_set_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only admins can change roles'; end if;
  if new_role not in ('user', 'admin') then raise exception 'Unknown role'; end if;
  if target = auth.uid() and new_role <> 'admin' then raise exception 'You cannot remove your own admin access'; end if;
  update public.profiles set role = new_role where id = target;
end $$;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- 2. Orders and payments ---------------------------------------------------
-- Orders are created only by the server (checkoutInit) and marked paid only after
-- Paystack confirms the payment (webhook or verify). Buyers read their own; admins manage all.
alter table public.orders add column if not exists reference text;
alter table public.orders add column if not exists buyer_email text;
alter table public.orders add column if not exists delivery_address text;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists paystack_channel text;
alter table public.orders add column if not exists fulfilment_status text not null default 'pending';
alter table public.orders add column if not exists customer_notified_at timestamptz;
alter table public.orders add column if not exists note text;
create unique index if not exists orders_reference_key on public.orders (reference);
alter table public.orders drop constraint if exists orders_fulfilment_check;
alter table public.orders add constraint orders_fulfilment_check
  check (fulfilment_status in ('pending', 'processing', 'ready', 'collected', 'delivered', 'cancelled'));

alter table public.reading_licences add column if not exists order_id text;

-- Print quote requests made while signed in are linked to the account.
alter table public.quote_requests add column if not exists created_by_id uuid default auth.uid();
drop policy if exists "quote_requests: read own" on public.quote_requests;
create policy "quote_requests: read own" on public.quote_requests
  for select using (created_by_id = auth.uid() or public.is_admin());

-- 3. Merch prices (set by the Berille team in the dashboard) ---------------
create table if not exists public.merch_products (
  id           text primary key,
  price        numeric check (price is null or price >= 0),
  sizes        text[] not null default '{}',
  active       boolean not null default true,
  updated_date timestamptz not null default now()
);
insert into public.merch_products (id, sizes) values
  ('hoodie', '{S,M,L,XL,XXL}'), ('polo', '{S,M,L,XL,XXL}'), ('backpack', '{}'), ('tote', '{}'),
  ('giftbag', '{}'), ('umbrella', '{}'), ('bottle', '{}'), ('notebook', '{}'), ('pen', '{}'), ('bookmark', '{}')
on conflict (id) do nothing;
alter table public.merch_products enable row level security;
drop policy if exists "merch: public reads" on public.merch_products;
create policy "merch: public reads" on public.merch_products for select using (true);
drop policy if exists "merch: admin writes" on public.merch_products;
create policy "merch: admin writes" on public.merch_products for all using (public.is_admin()) with check (public.is_admin());
drop trigger if exists merch_touch on public.merch_products;
create trigger merch_touch before update on public.merch_products for each row execute function public.touch_updated_date();

-- 4. Events (added and edited by the team in the dashboard) ---------------
create table if not exists public.events (
  id           text primary key default public.new_id(),
  title        text not null,
  starts_at    timestamptz not null,
  venue        text,
  description  text,
  link         text,
  published    boolean not null default true,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "events: public reads published" on public.events;
create policy "events: public reads published" on public.events for select using (published or public.is_admin());
drop policy if exists "events: admin writes" on public.events;
create policy "events: admin writes" on public.events for all using (public.is_admin()) with check (public.is_admin());
drop trigger if exists events_touch on public.events;
create trigger events_touch before update on public.events for each row execute function public.touch_updated_date();

-- 5. Newsletter subscribers (footer sign-up) -----------------------------
create table if not exists public.subscribers (
  email        text primary key,
  created_date timestamptz not null default now()
);
alter table public.subscribers enable row level security;
drop policy if exists "subscribers: anyone joins" on public.subscribers;
create policy "subscribers: anyone joins" on public.subscribers for insert with check (true);
drop policy if exists "subscribers: admin reads" on public.subscribers;
create policy "subscribers: admin reads" on public.subscribers for select using (public.is_admin());

-- API access for the new tables (newer Supabase projects need this; the rules above still decide which rows).
grant select on public.merch_products, public.events to anon, authenticated;
grant insert, update, delete on public.merch_products, public.events to authenticated;
grant insert on public.subscribers to anon, authenticated;
grant select on public.subscribers to authenticated;

-- Hardening flagged by Supabase's security check.
alter function public.new_id() set search_path = public;
alter function public.touch_updated_date() set search_path = public;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;

-- 6. Make yourself the first admin -----------------------------------------
-- Replace the email with the one you sign in with, then run this line on its own.
-- update public.profiles set role = 'admin' where email = 'you@example.com';

-- Check: new columns and tables exist.
select
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'account_type') as profiles_ready,
  (select count(*) from public.merch_products) as merch_rows,
  to_regclass('public.events') is not null as events_ready,
  to_regclass('public.subscribers') is not null as subscribers_ready;

-- 7. Profile pictures ---------------------------------------------------------
-- Anyone can see a picture; people can only add, change or remove their own (folder = their user id).
alter table public.profiles add column if not exists avatar_url text;
grant update (avatar_url) on public.profiles to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "avatars: public read" on storage.objects;
create policy "avatars: public read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars: upload own" on storage.objects;
create policy "avatars: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars: change own" on storage.objects;
create policy "avatars: change own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars: delete own" on storage.objects;
create policy "avatars: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 8. Security hardening (from the security tests) --------------------------------
-- New manuscripts always start as "submitted": authors can't mark their own work approved or live.
drop policy if exists "submissions: author creates" on public.submissions;
create policy "submissions: author creates" on public.submissions
  for insert to authenticated with check (created_by_id = auth.uid() and coalesce(status, 'submitted') = 'submitted');

-- Junk can't be planted by going around the website: real emails, sensible sizes and totals.
-- (NOT VALID: checks every new row without failing on anything already saved.)
alter table public.subscribers drop constraint if exists subscribers_email_ok;
alter table public.subscribers add constraint subscribers_email_ok
  check (length(email) <= 160 and email ~ '^[^[:space:]@<>"]+@[^[:space:]@<>"]+\.[^[:space:]@<>"]+$') not valid;
alter table public.quote_requests drop constraint if exists quote_requests_sane;
alter table public.quote_requests add constraint quote_requests_sane
  check (quantity between 1 and 100000 and total_kes >= 0 and total_kes < 100000000
         and length(name) <= 120 and length(email) <= 160 and coalesce(length(phone), 0) <= 40) not valid;
alter table public.isbn_requests drop constraint if exists isbn_requests_sane;
alter table public.isbn_requests add constraint isbn_requests_sane
  check (length(name) <= 120 and length(email) <= 160 and length(book_title) <= 200) not valid;

-- 9. Server key access (older projects don't grant this by default) --------------
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- 10. Second hardening round (28 Dec 2026) ---------------------------------------
-- Deploy the website code that goes with this FIRST: from here on only the server saves quotes, ISBN requests and subscribers.
drop policy if exists "quote_requests: anyone submits" on public.quote_requests;
drop policy if exists "isbn_requests: anyone submits" on public.isbn_requests;
drop policy if exists "subscribers: anyone joins" on public.subscribers;

-- Nobody but the server ever needs these table-wide powers (TRUNCATE ignores row rules).
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate, references, trigger on tables from anon, authenticated;

-- Pictures still open by their link, but nobody can list the folders (folder names are account ids).
drop policy if exists "avatars: public read" on storage.objects;
drop policy if exists "avatars: list own" on storage.objects;
create policy "avatars: list own" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "covers: public read" on storage.objects;
drop policy if exists "covers: admin lists" on storage.objects;
create policy "covers: admin lists" on storage.objects for select using (bucket_id = 'covers' and public.is_admin());

-- Manuscripts: the file types the publish form accepts, up to 50 MB.
update storage.buckets set file_size_limit = 52428800, allowed_mime_types = array[
  'application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg','image/png','application/octet-stream'] where id = 'manuscripts';

-- Sensible sizes, and a profile picture must be the person's own uploaded file (no outside tracking links).
alter table public.profiles drop constraint if exists profiles_sane;
alter table public.profiles add constraint profiles_sane check (
  coalesce(length(full_name), 0) <= 200 and coalesce(length(phone), 0) <= 40 and coalesce(length(county), 0) <= 120
  and coalesce(length(town), 0) <= 120 and coalesce(length(heard_from), 0) <= 200
  and coalesce(cardinality(interests), 0) <= 30 and coalesce(length(interests::text), 0) <= 2000
  and (avatar_url is null or avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/' || id::text || '/[A-Za-z0-9._-]{1,120}$'))) not valid;
alter table public.submissions drop constraint if exists submissions_sane;
alter table public.submissions add constraint submissions_sane check (
  (reference is null or reference ~ '^BER-[A-Z0-9]{4,12}$') and length(title) <= 300 and coalesce(length(subtitle), 0) <= 300
  and coalesce(length(author_name), 0) <= 200 and coalesce(length(category), 0) <= 120 and coalesce(length(description), 0) <= 10000
  and coalesce(length(product_type), 0) <= 120 and coalesce(length(specs::text), 0) <= 20000 and coalesce(length(channels::text), 0) <= 2000
  and coalesce(retail_price, 0) between 0 and 1000000
  and (coalesce(manuscript_file, '') = '' or (length(manuscript_file) <= 500 and manuscript_file like 'manuscripts/' || created_by_id::text || '/%'))
  and (coalesce(cover_file, '') = '' or (length(cover_file) <= 500 and cover_file like 'manuscripts/' || created_by_id::text || '/%'))) not valid;

-- A very long name at sign-up is shortened instead of blocking the account.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text := new.raw_user_meta_data ->> 'account_type';
begin
  insert into public.profiles (id, email, full_name, account_type)
  values (new.id, new.email,
          left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 200),
          case when t in ('reader', 'author', 'print') then t end)
  on conflict (id) do nothing;
  return new;
end $$;
