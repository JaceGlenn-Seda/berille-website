-- =====================================================================
-- Berille: full database setup for a NEW Supabase project (practice or fresh).
-- Paste the whole file into SQL Editor and click Run, once. It runs, in order:
-- schema.sql, seed.sql, new-books.sql, cleanup-ratings.sql, phase3-01-lockdown.sql,
-- phase3-02-accounts-payments.sql.
-- =====================================================================

-- >>>>>>>>>> schema.sql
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

-- >>>>>>>>>> seed.sql
-- Generated by scripts/make-seed.py from the Base44 exports. Safe to re-run.
begin;

-- 18 books (9 live, the rest draft)
insert into public.books (id, title, slug, author, category, blurb, author_bio, quote, cover_image, cover_colour, pages, trim_size, binding, isbn, price_paperback, price_hardcover, readable_online, rating, review_count, featured, demo, is_sample, status, created_date, updated_date) values
  ('6b13097fcbbbeffccbe59230', 'In His Steps', 'in-his-steps', 'Charles Sheldon', 'Faith', 'What would Jesus do? A pastor''s question becomes a pledge that turns a whole congregation inside out. The novel that gave the world its most quoted question.', 'Charles Monroe Sheldon (1857–1946) was a Kansas pastor and novelist whose book sold millions of copies worldwide.', 'What would Jesus do?', null, '#2A3A2F', 264, '5 × 8 in', 'Paperback', null, 850, null, true, 4.4, 67, false, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922f', 'The Practice of the Presence of God', 'practice-of-the-presence-of-god', 'Brother Lawrence', 'Faith', 'Conversations and letters from a seventeenth-century monastery cook who found God in the kitchen as surely as in the chapel. The shortest classic on constant prayer.', 'Brother Lawrence of the Resurrection (c. 1614–1691) spent most of his life as a cook in a Carmelite monastery in Paris.', 'The time of business does not differ with me from the time of prayer.', null, '#3D3527', 112, '4.5 × 7 in', 'Paperback', null, 850, null, true, 4.8, 143, true, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922e', 'Power Through Prayer', 'power-through-prayer', 'E. M. Bounds', 'Faith', 'Bounds argues that the pulpit and the pew are shaped by prayer, not technique. Brief, urgent chapters for pastors, teachers and anyone who wants to pray with power.', 'Edward McKendree Bounds (1835–1913) was a Methodist minister who wrote nine books, all of them on prayer.', 'The Church is looking for better methods; God is looking for better men.', null, '#1F3340', 128, '4.5 × 7 in', 'Paperback', null, 850, null, true, 4.5, 52, false, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922d', 'All of Grace', 'all-of-grace', 'C. H. Spurgeon', 'Faith', 'Spurgeon''s plain-spoken invitation to the anxious: salvation is by grace alone, received by faith alone. Written for the ordinary reader, with the preacher''s warmth on every page.', 'Charles Haddon Spurgeon (1834–1892) preached to thousands each week at the Metropolitan Tabernacle in London.', 'It is not how much you do, but how much you believe.', null, '#4A2A2A', 152, '4.5 × 7 in', 'Paperback', null, 850, null, true, 4.7, 88, false, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922c', 'With Christ in the School of Prayer', 'with-christ-in-the-school-of-prayer', 'Andrew Murray', 'Faith', 'A course of lessons on prayer drawn from the disciples'' request, ''Lord, teach us to pray.'' Murray moves from adoration to intercession with unusual warmth and clarity.', 'Andrew Murray (1828–1917) wrote more than 200 books, many of them grown out of his own prayer life and pastoral ministry.', 'Prayer is the power by which the believer rules the world.', null, '#2B2F45', 208, '5 × 8 in', 'Paperback', null, 850, null, true, 4.6, 61, false, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922b', 'Abide in Christ', 'abide-in-christ', 'Andrew Murray', 'Faith', 'Thirty-one meditations on John 15, inviting the reader to live each day in conscious union with Christ. A devotional classic of the Keswick tradition, one chapter for each day of the month.', 'Andrew Murray (1828–1917) was a South African pastor and revival writer whose books on prayer and surrender are still widely read.', 'Abide in me — let these words be the law of your life.', null, '#233B33', 176, '5 × 8 in', 'Paperback', null, 850, null, true, 4.6, 74, false, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe5922a', 'The Imitation of Christ', 'imitation-of-christ', 'Thomas à Kempis', 'Faith', 'A fifteenth-century guide to the interior life, written for monks and read ever since by anyone who wants to follow Christ closely. Short chapters on humility, obedience and the love of God.', 'Thomas à Kempis (c. 1380–1471) was a German-Dutch canon regular whose devotional writing shaped Western spirituality.', 'It is vanity to desire a long life and to care little about a good life.', null, '#3A2E28', 240, '5 × 7.75 in', 'Paperback', null, 850, null, true, 4.7, 98, true, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.385000'),
  ('6b13097fcbbbeffccbe59229', 'The Pilgrim''s Progress', 'pilgrims-progress', 'John Bunyan', 'Faith', 'Christian flees the City of Destruction with a burden on his back, and the road to the Celestial City runs through the Slough of Despond and Vanity Fair. Bunyan''s allegory has been read aloud in homes for three centuries.', 'John Bunyan (1628–1688) was an English preacher and writer who wrote The Pilgrim''s Progress while imprisoned for his faith in Bedford.', 'He that is down needs fear no fall.', null, '#1B2A41', 328, '5.5 × 8.5 in', 'Paperback', null, 850, null, true, 4.8, 126, true, true, false, 'live', '2026-12-04T18:42:07.934000', '2026-12-04T18:43:47.554000'),
  ('6ade812f2f03fe7c9a1f59a2', 'KCSE Chemistry Made Simple', 'kcse-chemistry-made-simple', 'Peter Mwangi', 'Education', 'Clear notes, worked examples and past-paper practice for Form 3 and Form 4 chemistry students.', 'Peter Mwangi has taught KCSE chemistry for 15 years.', 'Chemistry is just cooking with consequences.', null, '#4A6B2F', 340, 'A4', 'Paperback', '978-9966-000-10-3', 1250, 2100, true, 4.6, 52, false, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f59a1', 'Morning Psalms for Busy People', 'morning-psalms', 'Ruth Njeri', 'Faith', 'Ninety short morning reflections for people with long to-do lists and a deep need for stillness.', 'Ruth Njeri is a devotional writer and church volunteer.', 'Be still, and let the day come to you.', null, '#2F6F8F', 180, 'Pocket', 'Paperback', '978-9966-000-09-7', 900, 1600, true, 4.8, 110, false, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f59a0', 'Nairobi Nights', 'nairobi-nights', 'Otieno Ouma', 'Thriller', 'A missing journalist, a city that never quite sleeps, and a trail that leads from Westlands to the Eastlands underworld.', 'Otieno Ouma is a former crime reporter turned novelist.', 'The city keeps secrets better than people do.', null, '#1A1A1A', 310, 'A5', 'Paperback', '978-9966-000-08-0', 1350, 2200, true, 4.4, 73, false, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599f', 'A Brand Is Ideology', 'a-brand-is-ideology', 'Daniel Mutua', 'Business', 'How to turn belief into identity: a strategist''s handbook for African founders building brands that last generations.', 'Daniel Mutua is a brand strategist based in Nairobi.', 'A brand is ideology made visible.', null, '#003366', 200, 'US Trade', 'Hardcover', '978-9966-000-07-3', 1800, 2800, true, 4.7, 58, true, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599e', 'Little Twiga Learns to Count', 'little-twiga-learns-to-count', 'Faith Achieng', 'Children''s', 'Twiga the giraffe counts acacia trees, zebras and sunsets in this colourful picture book for ages 3 to 6.', 'Faith Achieng is a nursery teacher and illustrator.', 'One, two, three... and a giraffe makes four!', null, '#C5A059', 32, 'Square', 'Hardcover', '978-9966-000-06-6', 1200, 1900, true, 4.9, 97, true, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599d', 'Lessons from Kirinyaga Road', 'lessons-from-kirinyaga-road', 'Brian Kiprotich', 'Memoir', 'From a street-side stall to a printing house of his own: one man''s honest account of grit, mistakes and ink.', 'Brian Kiprotich runs a printing business in Nairobi CBD.', 'The press does not care who you were yesterday.', null, '#7A2E2E', 260, 'A5', 'Paperback', '978-9966-000-05-9', 1500, 2400, false, 4.5, 41, false, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599c', 'Under the Jacaranda', 'under-the-jacaranda', 'Wanjiru Kamau', 'Poetry', 'Seventy poems on love, loss and the purple season that paints Nairobi each October.', 'Wanjiru Kamau is a poet and spoken-word performer.', 'We bloom loudest where we were told to be quiet.', null, '#5B3A8C', 120, 'Pocket', 'Paperback', '978-9966-000-04-2', 950, 1700, true, 4.9, 64, false, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599b', 'Small Money, Big Plans', 'small-money-big-plans', 'Grace Mwende', 'Business', 'A practical guide to building wealth in Kenya from chama contributions to your first unit trust, written for people starting with very little.', 'Grace Mwende is a financial coach and former banker.', 'Start where you are. Use what you have.', null, '#1F4E3D', 240, 'US Trade', 'Paperback', '978-9966-000-03-5', 1650, 2600, true, 4.7, 142, true, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f599a', 'The Matatu Diaries', 'the-matatu-diaries', 'Kevin Otieno', 'Humour', 'Forty-two routes, a thousand characters and one very loud sound system. A laugh-out-loud tour of Nairobi through its most beloved chaos.', 'Kevin Otieno is a Nairobi stand-up comedian and columnist.', 'Every journey is a story. Some also have a Wi-Fi password.', null, '#B7791F', 220, 'A5', 'Paperback', '978-9966-000-02-8', 1100, 1900, true, 4.6, 88, true, false, false, 'draft', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:22.185000'),
  ('6ade812f2f03fe7c9a1f5999', 'Salt & Sunrise', 'salt-and-sunrise', 'Amina Wekesa', 'Fiction', 'On the Kenyan coast, a young fisherwoman inherits her grandfather''s dhow and a secret that could change the village forever. A tender, sun-soaked novel about tides, family and the courage to begin again.', 'Amina Wekesa grew up in Lamu and writes about coastal life, memory and women who hold their communities together.', 'The sea keeps every promise we forget to make.', null, '#0B3C5D', 284, 'A5', 'Paperback', '978-9966-000-01-1', 1450, 2400, true, 4.8, 126, true, true, false, 'live', '2026-10-25T22:22:39.240000', '2026-12-04T18:43:47.385000')
on conflict (id) do update set title = excluded.title, slug = excluded.slug, author = excluded.author, category = excluded.category, blurb = excluded.blurb, author_bio = excluded.author_bio, quote = excluded.quote, cover_image = excluded.cover_image, cover_colour = excluded.cover_colour, pages = excluded.pages, trim_size = excluded.trim_size, binding = excluded.binding, isbn = excluded.isbn, price_paperback = excluded.price_paperback, price_hardcover = excluded.price_hardcover, readable_online = excluded.readable_online, rating = excluded.rating, review_count = excluded.review_count, featured = excluded.featured, demo = excluded.demo, is_sample = excluded.is_sample, status = excluded.status, created_date = excluded.created_date, updated_date = excluded.updated_date;

-- 54 print rates (from Warren's rate sheet)
insert into public.print_rates (id, category, item, option, price_kes, sort_order, created_date, updated_date) values
  ('6b13097c059642b9713efe36', 'Paper printing', 'Bond 70gsm', 'Single-sided', 20, 1, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe37', 'Paper printing', 'Bond 70gsm', 'Double-sided', 30, 2, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe38', 'Paper printing', 'Bond 80gsm', 'Single-sided', 20, 3, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe39', 'Paper printing', 'Bond 80gsm', 'Double-sided', 30, 4, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3a', 'Paper printing', 'Bond 100gsm', 'Single-sided', null, 5, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3b', 'Paper printing', 'Bond 100gsm', 'Double-sided', null, 6, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3c', 'Paper printing', 'Art Paper 130gsm', 'Single-sided', 25, 7, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3d', 'Paper printing', 'Art Paper 130gsm', 'Double-sided', 35, 8, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3e', 'Paper printing', 'Art Paper 150gsm', 'Single-sided', 25, 9, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe3f', 'Paper printing', 'Art Paper 150gsm', 'Double-sided', 40, 10, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe40', 'Paper printing', 'Art Paper 170gsm', 'Single-sided', 30, 11, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe41', 'Paper printing', 'Art Paper 170gsm', 'Double-sided', 40, 12, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe42', 'Paper printing', 'Tic Tac', 'Single-sided', 40, 13, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe43', 'Paper printing', 'Tic Tac', 'Double-sided', 40, 14, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe44', 'Paper printing', 'Art Board 250gsm', 'Single-sided', 30, 15, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe45', 'Paper printing', 'Art Board 250gsm', 'Double-sided', 40, 16, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe46', 'Paper printing', 'Art Board 300gsm', 'Single-sided', 35, 17, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe47', 'Paper printing', 'Art Board 300gsm', 'Double-sided', 50, 18, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe48', 'Paper printing', 'Gold Coin', 'Single-sided', 35, 19, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe49', 'Paper printing', 'Gold Coin', 'Double-sided', 50, 20, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe4a', 'Stickers', 'Frost', 'Per piece', 1015, 100, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe4b', 'Stickers', 'Gloss', 'Per piece', 955, 101, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe4c', 'Stickers', 'Matte', 'Per piece', 955, 102, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe4d', 'Stickers', 'Clear', 'Per piece', 1015, 103, '2026-12-04T18:42:04.240000', '2026-12-04T18:42:04.240000'),
  ('6b13097c059642b9713efe4e', 'Stickers', 'Reflective gloss', 'Per piece', 1275, 104, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe4f', 'Stickers', 'Reflective honeycomb', 'Per piece', 1200, 105, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe50', 'Banners', 'PVC 1.07', 'Per piece', 1015, 200, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe51', 'Banners', 'PVC 1.27', 'Per piece', 1080, 201, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe52', 'Banners', 'PVC 1.6', 'Per piece', 1160, 202, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe53', 'Banners', 'PVC 3.2', 'Per piece', 1605, 203, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe54', 'Banners', 'Backlit 2.6', 'Per piece', 1645, 204, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe55', 'Banners', 'Backlit 1.3', 'Per piece', 1180, 205, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe56', 'Banners', 'Satin', 'Per piece', 1030, 206, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe57', 'Lamination', 'Matte', 'Add-on', 15, 300, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe58', 'Lamination', 'Gloss', 'Add-on', 15, 301, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe59', 'Lamination', 'Frost', 'Add-on', 30, 302, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5a', 'Lamination', 'Soft touch', 'Add-on', 25, 303, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5b', 'Lamination', 'Holographic/3D', 'Add-on', 20, 304, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5c', 'Foil', 'Gold', 'Add-on', 90, 400, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5d', 'Foil', 'Silver', 'Add-on', 90, 401, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5e', 'Foil', 'Matte copper', 'Add-on', 100, 402, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe5f', 'Foil', 'Matte silver', 'Add-on', 100, 403, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe60', 'Foil', 'Rose gold', 'Add-on', 100, 404, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe61', 'Foil', 'Matte rose gold', 'Add-on', 100, 405, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe62', 'Foil', 'Gold platinum', 'Add-on', 110, 406, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe63', 'Foil', 'Silver platinum', 'Add-on', 110, 407, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe64', 'Foil', 'Gold quicksand', 'Add-on', 110, 408, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe65', 'Foil', 'Silver quicksand', 'Add-on', 110, 409, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe66', 'Foil', 'Skyblue beam', 'Add-on', 110, 410, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe67', 'Foil', 'Sapphire blue beam', 'Add-on', 110, 411, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe68', 'Foil', 'Silver beam', 'Add-on', 110, 412, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe69', 'Foil', 'Laser silver', 'Add-on', 110, 413, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe6a', 'Foil', 'Silver wavy', 'Add-on', 110, 414, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000'),
  ('6b13097c059642b9713efe6b', 'Foil', 'Laser gold', 'Add-on', 110, 415, '2026-12-04T18:42:04.241000', '2026-12-04T18:42:04.241000')
on conflict (id) do update set category = excluded.category, item = excluded.item, option = excluded.option, price_kes = excluded.price_kes, sort_order = excluded.sort_order, created_date = excluded.created_date, updated_date = excluded.updated_date;

commit;

-- >>>>>>>>>> new-books.sql
-- Ten public-domain classics as Berille demo editions (approved by Warren before running).
-- Paste the whole file into Supabase → SQL Editor → Run. Safe to run again: it updates by slug.
-- When copying from PowerShell use: Get-Content supabase\new-books.sql -Raw -Encoding UTF8 | Set-Clipboard
begin;
insert into public.books (title, slug, author, category, blurb, author_bio, quote, cover_colour, pages, trim_size, binding, price_paperback, readable_online, rating, review_count, featured, demo, is_sample, status) values
  ('Confessions', 'confessions', 'St. Augustine', 'Memoir', 'Written as one long prayer, Augustine''s Confessions follows a brilliant, restless young man from North Africa through ambition, pleasure and philosophy to the garden in Milan where his life turned around. Honest about failure and alive with longing for God, it reads as freshly today as it did sixteen centuries ago.', 'Augustine of Hippo (354–430) was born in Thagaste in North Africa, in present-day Algeria, and became bishop of Hippo. He is one of the most influential thinkers in Christian history.', 'You have made us for yourself, and our heart is restless until it rests in you.', '#5A3A22', 320, '5.5 × 8.5 in', 'Paperback', 950, true, null, 0, true, true, false, 'live'),
  ('The Christian''s Secret of a Happy Life', 'christians-secret-of-a-happy-life', 'Hannah Whitall Smith', 'Faith', 'A warm, practical book about trusting God with everyday life. Smith writes like a wise friend, gently showing how worry gives way to rest when we stop striving and start surrendering. Short chapters make it ideal for a chapter a day.', 'Hannah Whitall Smith (1832–1911) was an American writer and speaker whose books on the life of faith have been read by generations of believers.', null, '#2F4A3A', 240, '5 × 7.75 in', 'Paperback', 850, true, null, 0, false, true, false, 'live'),
  ('Holiness', 'holiness', 'J. C. Ryle', 'Faith', 'Plain, bold and searching, Holiness asks what it really means to grow in Christ. Ryle writes for ordinary believers, not scholars, covering sin, sanctification, spiritual battle and the cost of following Jesus with a pastor''s clarity and urgency.', 'John Charles Ryle (1816–1900) was the first Anglican Bishop of Liverpool, known for his clear, direct preaching and writing.', null, '#003366', 400, '5.5 × 8.5 in', 'Paperback', 950, true, null, 0, false, true, false, 'live'),
  ('Morning and Evening', 'morning-and-evening', 'C. H. Spurgeon', 'Faith', 'A short reading for every morning and every evening of the year, each built on a single verse of Scripture. Spurgeon''s devotions are rich, encouraging and easy to pick up, perfect for a few quiet minutes at the start and end of the day.', 'Charles Haddon Spurgeon (1834–1892) preached to thousands each week at the Metropolitan Tabernacle in London and remains one of the most read preachers in history.', null, '#1E2A44', 740, '5.5 × 8.5 in', 'Paperback', 1200, true, null, 0, true, true, false, 'live'),
  ('Orthodoxy', 'orthodoxy', 'G. K. Chesterton', 'Faith', 'Witty, surprising and joyful, Orthodoxy is Chesterton''s account of how he came to believe that the Christian faith makes sense of the world. Full of paradox and humour, it is a book for thinkers, sceptics and anyone who enjoys a good argument.', 'Gilbert Keith Chesterton (1874–1936) was an English writer, journalist and critic, famous for his wit and for the Father Brown detective stories.', 'Angels can fly because they can take themselves lightly.', '#6B2D2D', 180, '5 × 7.75 in', 'Paperback', 850, true, null, 0, false, true, false, 'live'),
  ('The Story of the Other Wise Man', 'story-of-the-other-wise-man', 'Henry van Dyke', 'Fiction', 'A fourth wise man, Artaban, sets out with three precious jewels for the newborn King, but every time he stops to help someone in need he falls further behind. A short, moving Christmas story about what it truly means to seek Jesus.', 'Henry van Dyke (1852–1933) was an American pastor, author and Princeton professor.', null, '#3B2F5C', 80, '4.5 × 7 in', 'Paperback', 450, true, null, 0, true, true, false, 'live'),
  ('A Serious Call to a Devout and Holy Life', 'serious-call-to-a-devout-and-holy-life', 'William Law', 'Faith', 'Law asks a simple, uncomfortable question: if we say we follow Christ, why do our days look like everyone else''s? Through memorable character sketches, he calls readers to bring prayer, work, money and time under God''s rule.', 'William Law (1686–1761) was an English priest and writer whose devotional books shaped the spiritual revival of the eighteenth century.', null, '#2D3B36', 300, '5.5 × 8.5 in', 'Paperback', 850, true, null, 0, false, true, false, 'live'),
  ('The Kneeling Christian', 'kneeling-christian', 'An Unknown Christian', 'Faith', 'A short, stirring book on prayer that asks why so many believers pray so little, and what changes when they do. Packed with stories of answered prayer, it is an invitation to make prayer the centre of the Christian life.', 'Published anonymously in 1924, the author chose to remain unknown so that readers would focus on prayer rather than on the writer.', null, '#4A3B2A', 130, '4.5 × 7 in', 'Paperback', 650, true, null, 0, false, true, false, 'live'),
  ('Quiet Talks on Prayer', 'quiet-talks-on-prayer', 'S. D. Gordon', 'Faith', 'Gentle, conversational chapters on what prayer is, why it matters and how to pray when it feels hard. Gordon writes the way he spoke, as a friend sitting beside you, and makes prayer feel both serious and possible.', 'Samuel Dickey Gordon (1858–1936) was an American lay preacher and writer, best known for his popular "Quiet Talks" series.', 'You can do more than pray after you have prayed, but you cannot do more than pray until you have prayed.', '#2C4B5A', 250, '5 × 7.75 in', 'Paperback', 850, true, null, 0, false, true, false, 'live'),
  ('The Life of God in the Soul of Man', 'life-of-god-in-the-soul-of-man', 'Henry Scougal', 'Faith', 'Written as a letter to a friend, this short book explains that true faith is not rules or feelings but the very life of God growing inside a person. Clear, tender and deep, it can be read in an evening and remembered for a lifetime.', 'Henry Scougal (1650–1678) was a Scottish minister and professor at the University of Aberdeen. He died at just 27.', 'The worth and excellency of a soul is to be measured by the object of its love.', '#50443A', 100, '4.5 × 7 in', 'Paperback', 550, true, null, 0, false, true, false, 'live')
on conflict (slug) do update set
  title = excluded.title, author = excluded.author, category = excluded.category, blurb = excluded.blurb,
  author_bio = excluded.author_bio, quote = excluded.quote, cover_colour = excluded.cover_colour,
  pages = excluded.pages, trim_size = excluded.trim_size, price_paperback = excluded.price_paperback,
  readable_online = excluded.readable_online, featured = excluded.featured, demo = excluded.demo,
  status = excluded.status, updated_date = now();
commit;

-- >>>>>>>>>> cleanup-ratings.sql
-- Remove the made-up ratings that came over from Base44. Real reviews will fill these later.
update public.books set rating = null, review_count = 0;

-- >>>>>>>>>> phase3-01-lockdown.sql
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

-- >>>>>>>>>> phase3-02-accounts-payments.sql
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
