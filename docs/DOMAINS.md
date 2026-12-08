# Domains: how member websites get their web address

## How it works in the code

| Address | What opens | Where in the code |
| --- | --- | --- |
| `givehall.example`, `www.givehall.example` | Givehall's own site | `app/(platform)/` |
| `tumaini.givehall.example` | Tumaini's website | `proxy.ts` rewrites to `app/sites/[slug]` |
| `nkabomfund.example` (the org's own domain, once `status: "active"`) | Nkabom's website | same |
| an unknown `something.givehall.example` | "We couldn't find that page" | `app/not-found.tsx` |

- Each organization in `data/organizations.ts` has a `subdomain` (free address) and an optional `customDomain` (`pending` until it is connected, then `active`).
- `lib/domains.ts` holds the root domain, the reserved names nobody can take (`www`, `admin`, `api`, ...) and the rules for valid addresses.
- The Apply form asks for a preferred address and whether the organization already owns a domain.
- `givehall.example` is a placeholder. Set `NEXT_PUBLIC_ROOT_DOMAIN` to the real domain.

**Try it locally:** run with `NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000 npm run dev`, then open `http://tumaini.localhost:3000`. You can also open any site directly at `/sites/<slug>`.

## What you need to set up for real addresses

1. **Buy the platform domain** once the name is final, for example at Cloudflare Registrar, and keep its DNS on Cloudflare.
2. **Point the domain at the app.** In Cloudflare DNS, add records for the root (`@`) and a wildcard (`*`) that point to wherever the app is hosted, with the proxy (orange cloud) on. Then every `name.yourdomain` reaches the app with no per-organization setup.
3. **HTTPS is automatic.** Cloudflare's free Universal SSL covers the root domain and first-level subdomains like `tumaini.yourdomain`. Avoid deeper names like `a.b.yourdomain`, which it doesn't cover.
4. **Tell the host to accept every subdomain.** The hosting service (Azure, Vercel or similar) must accept `*.yourdomain` as a custom domain so requests reach the app. `proxy.ts` then picks the right organization.
5. **Organizations' own domains (later).** Use Cloudflare for SaaS (custom hostnames). The organization adds one CNAME record at its domain provider pointing to an address you give them, and Cloudflare issues the certificate. The Free, Pro and Business plans include 100 custom hostnames, then $0.10 each per month. When it's verified, set that organization's `customDomain.status` to `active`.
6. **When Supabase is connected:** the `subdomain` and `custom_domain` columns on `organizations` are unique. Change `orgForHostname` in `lib/domains.ts` to look them up (cached) instead of reading the local file.

Sources: [Cloudflare for SaaS plans](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans/), [Universal SSL limitations](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations).
