# Setting up the database (Supabase)

**Status (7 Dec 2026):** the `haven` project exists (US East, free plan) with every table, rule and the photo bucket in place (`0001` to `0005`). The 40 role checks pass on it, and Supabase's security advisor shows only one minor note (the `citext` extension sits in the public schema, which is harmless here). Sign-ups are off (done 7 Dec). Still to do: the URL settings in step 3 once the site has an address, step 4 and step 5.

About 15 minutes. You need a Supabase account; the free plan is enough to start.

## 1. Create the project
1. Sign in at supabase.com and choose **New project**.
2. Name it `haven`. Pick the region closest to most members (for East Africa, Europe (Frankfurt) or South Africa usually gives the best speed).
3. Choose a strong database password and keep it in your password manager. The site never needs it.
4. Wait about two minutes while it starts.

## 2. Create the tables and the rules
1. Open **SQL Editor → New query**.
2. Paste the whole of `supabase/setup.sql` and press **Run**. It should finish with "Success. No rows returned".
   It creates every table, the role rules (organization, owner, staff, volunteer), the activity log and the photo storage bucket.
3. Run it only once. To change things later we add a new numbered file in `supabase/migrations/`.

## 3. Lock down sign-in
1. **Authentication → Sign In / Providers → Email:** keep Email on, turn **off** "Allow new users to sign up". Only people you invite get accounts.
2. **Authentication → URL Configuration:** set **Site URL** to the platform address (for now the address your host gives you, later `https://yourdomain`). Under **Redirect URLs** add `https://yourdomain/auth/confirm` (and `http://localhost:3000/auth/confirm` for testing).
3. **Authentication → Emails → Magic Link:** nothing to do for now. Supabase only lets you edit email templates once custom SMTP (Resend) is on, and the site already accepts the default template's link. After Resend is set up you can change the link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`, which also works when someone opens the email on a different device.
4. Later, once Resend is set up: **Authentication → Emails → SMTP Settings**, turn on custom SMTP with Resend's details. Supabase's built-in email only sends a few messages an hour.

## 4. Make yourself the owner
1. **Authentication → Users → Add user → Send invitation** (or Create new user) with your own email.
2. In **SQL Editor**, run (with your name and email):
   ```sql
   insert into admins (user_id, role, name, email)
   select id, 'owner', 'Your name', email from auth.users where email = 'you@example.org';
   ```
   Everyone else you add from the site, on **Team & activity**.

## 5. Connect the website
In **Project Settings → API Keys** copy:
- the **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- the **publishable key** (`sb_publishable_…`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- a **secret key** (`sb_secret_…`) → `SUPABASE_SECRET_KEY`

Put them in your hosting provider's environment variables (or `.env.local` on your own computer). Never paste the secret key into a chat, an email or browser code: it bypasses every rule above.
As soon as the URL and publishable key are set, the site leaves demo mode and uses the real database.

## How the rules were tested
`supabase/tests/` runs the setup on plain Postgres with small stand-ins for Supabase's sign-in and storage, then checks 40 cases. `remote_check.sql` runs the same 40 checks on the real project inside a transaction that is always rolled back, so it leaves no data behind (for example: a volunteer sees only assigned applications and never donations, staff can approve only what the owner delegated, a member can't publish their own site, an application can't arrive already approved). All 40 pass.

## 0006: people, recovery and payout hold (8 Dec 2026)

- Each organization can have up to 5 sign-ins, each with a title. One is the main contact, who adds and removes the others from **Dashboard → People**. Everyone is emailed when people change.
- Account recovery: in **Admin → the organization → Account recovery**, staff can freeze the organization (it can look but not change anything) and replace a lost or hacked email after checking who the person is. The old email is signed out.
- Payout details can't be changed directly by members. A request waits 48 hours, everyone at the organization and Givehall's owners and staff are emailed, and anyone at the organization can cancel it. An hourly `pg_cron` job applies due changes. Staff can cancel or apply early.
- New accounts are created already confirmed, so the sign-in page works for them even with public sign-ups off.
- Local checks: 54 in `supabase/tests/test.py`.
