# Supabase setup (about 15 minutes, free)

This connects the website to its own database: books, print rates, logins and uploads.

## 1. Create the project
1. Go to **supabase.com** → sign in → **New project**.
2. Name: `berille` · Region: **eu-central (Frankfurt)** or **eu-west** (closest to Kenya).
3. Set a strong **database password** and save it in your password manager. You won't need it for the site, but you will for backups.

## 2. Build the database (2 clicks each)
1. Left menu → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this repo, copy **all** of it, paste, click **Run**. You should see *Success*.
3. New query again → paste all of `supabase/seed.sql` → **Run**. This loads the **18 books** (9 live) and the **54 print rates**.
4. Check: left menu → **Table Editor** → `books` should list 18 rows.

Both files are safe to run again. Re-running updates rows instead of duplicating them.

## 3. Connect the website
1. Left menu → **Project Settings → API**.
2. Copy **Project URL** and the **anon public** key. (Never the `service_role` key — that one stays secret.)
3. In the project folder on your laptop, copy `.env.example` to a new file named **`.env.local`** and paste the two values:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
4. Stop and restart `npm run dev`. The bookstore and price list now show real data.

## 4. Login settings
**Authentication → URL Configuration**
- Site URL: `http://localhost:5173` (change to `https://berillepublishers.com` at launch)
- Redirect URLs: add `http://localhost:5173/**` (and later `https://berillepublishers.com/**`)

**Authentication → Email Templates → Confirm signup**: the website's sign-up screen asks for a
6-digit code. Make sure the email shows it by including this line in the template:
```
Your Berille verification code is: {{ .Token }}
```

**Google sign-in (optional, later):** Authentication → Providers → Google. It needs a Google Cloud OAuth
client. Email + password works without it.

## 5. Make yourself admin
1. Sign up on the website with your email.
2. SQL Editor → run (with your email):
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
Admins can see draft books, all quotes, ISBN requests, orders and submissions.

## Good to know
- Free projects **pause after 7 days with no activity**. A live site with visitors stays awake; during quiet weeks, open the dashboard once a week.
- The 9 **draft** books (Nairobi Nights, Small Money Big Plans, …) are Base44 sample titles with made-up authors. They stay hidden from visitors. Delete them or replace them with real authors' books.
