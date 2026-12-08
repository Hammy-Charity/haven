# Givehall: main website

The platform's own public site: Home, About us, Mission & vision, Organizations (with a page per member) and the Apply to join form.
"Givehall" is a placeholder name; change it in `lib/site.ts`.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Where things live

| What | File |
| --- | --- |
| Brand colours (Newsprint & Cardinal) | `app/globals.css` |
| Name, nav, contact email | `lib/site.ts` |
| Member organizations + impact updates | `data/organizations.ts` |
| Apply form | `components/apply-form.tsx` |
| Team & volunteers (placeholders) | `data/team.ts` |
| Givehall pages | `app/(platform)/` |
| Member organization websites | `app/sites/[slug]/page.tsx`, routed by `proxy.ts` |
| Web addresses | `lib/domains.ts` |
| Member dashboard | `app/(member)/dashboard/` |
| Admin area | `app/(admin)/admin/` |
| Database schema + security rules | `supabase/migrations/0001_haven_core.sql` |
| Data access (real or demo) | `lib/store.ts`, sample data in `data/mock.ts` |
| Server actions (forms) | `app/actions/` |

## Applications, member dashboards and admin

Organizations apply, you review and onboard them in `/admin`, and approved members sign in at `/sign-in` to see donations and visitors, post updates and edit their site. It runs in demo mode with sample data until Supabase keys are added. See [docs/ACCOUNTS.md](docs/ACCOUNTS.md).

## Member websites and domains

Every approved organization gets its own website at `<name>.givehall.example` (placeholder domain), and can connect a domain it owns later. See [docs/DOMAINS.md](docs/DOMAINS.md) for how it works and what to set up.

## To do before launch

- Replace the sample organizations in `data/organizations.ts` (the Uganda pilot is a placeholder) and add real photos under `public/`.
- Replace the placeholder names in `data/team.ts` (only list people who agree to it).
- Replace the placeholder email in `lib/site.ts`.
- Set up Supabase and Resend (docs/ACCOUNTS.md). Until then the app runs in demo mode.
- Move organizations to Supabase once the dashboard exists.
