# Louisa — Template 9

**Live demo:** https://louisa-nine.vercel.app

Multi-tenant Next.js storefront for South African comfort-food businesses (vetkoek, chicken, pap takeaway, etc.). Connects to **django-crm** via the e-commerce API.

- **Plan:** `PLAN-09-LOUISA.md` in the monorepo (or copy into this repo for reference).
- **Dev:** `npm install` then `npm run dev` — default port **3010**.
- **Env:** copy `env-template.txt` to `.env.local` and set `NEXT_PUBLIC_COMPANY_SLUG=louisa` (or your tenant slug).

## Themes

Runtime themes (no reload): **Lavender** (default), **Midnight**, **Sage** — cookie `site_theme` (internal IDs unchanged).

## Pickup + delivery

When `SiteSetting` `pickup_enabled` is true, cart and checkout show a **pickup vs delivery** choice. Pickup uses cart/order `delivery_method: collect` and skips courier shipping. Optional: `pickup_lead_time_minutes`, `pickup_window_minutes`, `pickup_time_label`, `fulfilment_pickup_label`, `fulfilment_delivery_label`.

## Licence

Private / use per your deployment policy.

## Deployment and CI

- Deployed on Vercel (https://louisa-nine.vercel.app). `vercel.json` sets the build command to `npm run lint && npm run test && npm run build`, so lint and unit tests must pass for a deploy to succeed.
- GitHub Actions (`.github/workflows/test.yml`) runs `npm ci`, `npm run lint` and `npm run test` on pushes and pull requests to `main`.
- Cypress end-to-end specs live in `cypress/e2e` (`npm run test:e2e`, needs the backend running); see `TESTING.md`.

## Environment

Copy `env-template.txt` or `.env.example` to `.env.local`. Real `.env*` files are git-ignored; only the example files are committed. `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_COMPANY_SLUG` are the settings that matter for a normal run.
