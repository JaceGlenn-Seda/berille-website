-- =====================================================================
-- Berille Publishers — database setup (Supabase / Postgres)
-- Run this ONCE in Supabase: SQL Editor → New query → paste → Run.
-- Then run seed.sql to load the books and print rates.
--
-- Mirrors the original Base44 entities in base44/entities/*.jsonc.
-- Field names are kept identical so the website code works unchanged.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------

-- Base44-style ids: 24 lowercase hex characters (existing book ids are kept).
create or replace function public.new_id() returns text
language sql volatile as $$ select substr(replace(gen_random_uuid()::text, '-', ''), 1, 24) $$;

-- Keep updated_date fresh on every change.
create or replace function public.touch_updated_date() returns trigger
language plpgsql as $$ begin new.updated_date := now(); return new; end $$;

-- ---------------------------------------------------------------------
-- Profiles (one row per signed-up user; holds the admin/user role)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  full_name    text,
  role         text not null default 'user' check (role in ('user', 'admin')),
  created_date timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True when the signed-in user is an admin.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles enable row level security;
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: admin manages" on public.profiles;
create policy "profiles: admin manages" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());
-- (No self-update policy: a user can never promote themselves to admin.)

-- ---------------------------------------------------------------------
-- Columns every record has (same as Base44):
--   id, created_date, updated_date, created_by_id, created_by
-- ---------------------------------------------------------------------

-- Books -----------------------------------------------------------------
create table if not exists public.books (
  id              text primary key default public.new_id(),
  title           text not null,
  slug            text not null unique,
  author          text not null,
  category        text,
  blurb           text,
  author_bio      text,
  quote           text,
  cover_image     text,
  cover_colour    text,
  pages           integer,
  trim_size       text,
  binding         text,
  isbn            text,
  price_paperback numeric,
  price_hardcover numeric,
  readable_online boolean not null default false,
  rating          numeric,
  review_count    integer,
  featured        boolean not null default false,
  demo            boolean not null default false,
  is_sample       boolean not null default false,
  status          text not null default 'draft' check (status in ('draft', 'in_review', 'live')),
  created_date    timestamptz not null default now(),
  updated_date    timestamptz not null default now(),
  created_by_id   uuid default auth.uid(),
  created_by      text default (auth.jwt() ->> 'email')
);

-- Print rates ----------------------------------------------------------
create table if not exists public.print_rates (
  id            text primary key default public.new_id(),
  category      text not null check (category in ('Paper printing', 'Stickers', 'Banners', 'Lamination', 'Foil')),
  item          text not null,
  option        text,
  price_kes     numeric,            -- empty = price on request
  sort_order    integer,
  is_sample     boolean not null default false,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now(),
  created_by_id uuid default auth.uid(),
  created_by    text default (auth.jwt() ->> 'email')
);

-- Quote requests (print calculator) -------------------------------------
create table if not exists public.quote_requests (
  id            text primary key default public.new_id(),
  name          text not null,
  email         text not null,
  phone         text,
  service       text,
  material      text,
  sides         text,
  quantity      numeric,
  lamination    text,
  foil          text,
  total_kes     numeric not null,
  status        text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now(),
  created_by_id uuid default auth.uid(),
  created_by    text default (auth.jwt() ->> 'email')
);

-- ISBN requests ---------------------------------------------------------
create table if not exists public.isbn_requests (
  id            text primary key default public.new_id(),
  name          text not null,
  email         text not null,
  phone         text,
  book_title    text not null,
  pages         integer,
  description   text,
  status        text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now(),
  created_by_id uuid default auth.uid(),
  created_by    text default (auth.jwt() ->> 'email')
);

-- Orders ----------------------------------------------------------------
create table if not exists public.orders (
  id              text primary key default public.new_id(),
  items           jsonb not null default '[]'::jsonb,
  buyer_name      text,
  buyer_phone     text,
  delivery_method text,
  delivery_fee    numeric,
  payment_method  text,
  amount          numeric not null,
  status          text,
  mpesa_receipt   text,
  created_date    timestamptz not null default now(),
  updated_date    timestamptz not null default now(),
  created_by_id   uuid default auth.uid(),
  created_by      text default (auth.jwt() ->> 'email')
);

-- Reading licences (online reading passes) --------------------------------
create table if not exists public.reading_licences (
  id            text primary key default public.new_id(),
  book_id       text,
  book_slug     text not null,
  pass_type     text not null check (pass_type in ('30_day', 'lifetime')),
  expires_at    timestamptz,        -- empty for lifetime
  licence_id    text,
  reader_name   text,
  reader_phone  text,
  created_date  timestamptz not null default now(),
  updated_date  timestamptz not null default now(),
  created_by_id uuid default auth.uid(),
  created_by    text default (auth.jwt() ->> 'email')
);

-- Author submissions (publish wizard) -------------------------------------
create table if not exists public.submissions (
  id              text primary key default public.new_id(),
  reference       text,
  title           text not null,
  subtitle        text,
  author_name     text,
  category        text,
  description     text,
  isbn_requested  boolean not null default false,
  product_type    text,
  specs           jsonb,
  manuscript_file text,
  cover_file      text,
  cover_help      boolean not null default false,
  retail_price    numeric,
  channels        jsonb,
  status          text not null default 'submitted' check (status in ('submitted', 'in_review', 'approved', 'live')),
  created_date    timestamptz not null default now(),
  updated_date    timestamptz not null default now(),
  created_by_id   uuid default auth.uid(),
  created_by      text default (auth.jwt() ->> 'email')
);

-- updated_date triggers
do $$
declare t text;
begin
  foreach t in array array['books','print_rates','quote_requests','isbn_requests','orders','reading_licences','submissions'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_date()', t);
    execute format('alter table public.%1$s enable row level security', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Security rules (Row Level Security)
-- The browser can only do what these allow — even a hacker with the
-- public key cannot get around them.
-- ---------------------------------------------------------------------

-- Books: the public sees LIVE books only; admins see and edit everything.
drop policy if exists "books: public reads live" on public.books;
create policy "books: public reads live" on public.books
  for select using (status = 'live' or public.is_admin());
drop policy if exists "books: admin writes" on public.books;
create policy "books: admin writes" on public.books
  for all using (public.is_admin()) with check (public.is_admin());

-- Print rates: everyone reads; admins edit.
drop policy if exists "print_rates: public reads" on public.print_rates;
create policy "print_rates: public reads" on public.print_rates
  for select using (true);
drop policy if exists "print_rates: admin writes" on public.print_rates;
create policy "print_rates: admin writes" on public.print_rates
  for all using (public.is_admin()) with check (public.is_admin());

-- Quote & ISBN requests: anyone may submit; only admins read/manage.
-- (Server functions also write these with the service key.)
drop policy if exists "quote_requests: anyone submits" on public.quote_requests;
create policy "quote_requests: anyone submits" on public.quote_requests
  for insert with check (status = 'new');
drop policy if exists "quote_requests: admin manages" on public.quote_requests;
create policy "quote_requests: admin manages" on public.quote_requests
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "isbn_requests: anyone submits" on public.isbn_requests;
create policy "isbn_requests: anyone submits" on public.isbn_requests
  for insert with check (status = 'new');
drop policy if exists "isbn_requests: admin manages" on public.isbn_requests;
create policy "isbn_requests: admin manages" on public.isbn_requests
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders: buyers see their own; admins see all.
-- Orders are created only by the server after a confirmed payment (or by an admin).
drop policy if exists "orders: create (demo checkout)" on public.orders;
drop policy if exists "orders: admin creates" on public.orders;
create policy "orders: admin creates" on public.orders
  for insert with check (public.is_admin());
drop policy if exists "orders: read own or admin" on public.orders;
create policy "orders: read own or admin" on public.orders
  for select using (created_by_id = auth.uid() or public.is_admin());
drop policy if exists "orders: admin manages" on public.orders;
create policy "orders: admin manages" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "orders: admin deletes" on public.orders;
create policy "orders: admin deletes" on public.orders
  for delete using (public.is_admin());

-- Reading licences: owners read their own; admins manage.
-- Passes are created only by the server after a confirmed payment (or by an admin).
drop policy if exists "reading_licences: signed-in create (demo)" on public.reading_licences;
drop policy if exists "reading_licences: admin creates" on public.reading_licences;
create policy "reading_licences: admin creates" on public.reading_licences
  for insert with check (public.is_admin());
drop policy if exists "reading_licences: read own or admin" on public.reading_licences;
create policy "reading_licences: read own or admin" on public.reading_licences
  for select using (created_by_id = auth.uid() or public.is_admin());
drop policy if exists "reading_licences: admin manages" on public.reading_licences;
create policy "reading_licences: admin manages" on public.reading_licences
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reading_licences: admin deletes" on public.reading_licences;
create policy "reading_licences: admin deletes" on public.reading_licences
  for delete using (public.is_admin());

-- Submissions: signed-in authors create and read their own; admins manage.
drop policy if exists "submissions: author creates" on public.submissions;
create policy "submissions: author creates" on public.submissions
  for insert to authenticated with check (created_by_id = auth.uid());
drop policy if exists "submissions: read own or admin" on public.submissions;
create policy "submissions: read own or admin" on public.submissions
  for select using (created_by_id = auth.uid() or public.is_admin());
drop policy if exists "submissions: admin manages" on public.submissions;
create policy "submissions: admin manages" on public.submissions
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "submissions: admin deletes" on public.submissions;
create policy "submissions: admin deletes" on public.submissions
  for delete using (public.is_admin());

-- ---------------------------------------------------------------------
-- File storage
--   covers       public  (book covers, shown on the site)
--   manuscripts  private (author uploads; owner + admins only)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('covers', 'covers', true),
  ('manuscripts', 'manuscripts', false)
on conflict (id) do nothing;

drop policy if exists "covers: public read" on storage.objects;
create policy "covers: public read" on storage.objects
  for select using (bucket_id = 'covers');
drop policy if exists "covers: admin upload" on storage.objects;
create policy "covers: admin upload" on storage.objects
  for insert with check (bucket_id = 'covers' and public.is_admin());

drop policy if exists "manuscripts: upload to own folder" on storage.objects;
create policy "manuscripts: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'manuscripts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "manuscripts: read own or admin" on storage.objects;
create policy "manuscripts: read own or admin" on storage.objects
  for select using (bucket_id = 'manuscripts'
                    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ---------------------------------------------------------------------
-- After you sign up on the website, make yourself admin (change the email):
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- API access. Newer Supabase projects may not expose new tables to the API
-- automatically, so grant it explicitly. Row-level security above still decides
-- which rows each visitor can read or change.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
