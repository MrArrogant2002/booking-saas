# Slotly — Booking SaaS

A multi-tenant appointment-booking platform (portfolio / client-pitch piece by
**Rapolu Eswara Balu**). A business owner sets up services and weekly hours;
customers self-book open slots 24/7 on a public page; a timezone-correct engine
prevents double-bookings.

**Live demo:** **<https://booking-saas-phi.vercel.app/>**

**Stack:** Next.js 16 (App Router · RSC · Server Actions) · TypeScript · Tailwind
v4 · **Appwrite** (Auth + TablesDB) · Luxon. Deploys free on Vercel + Appwrite Cloud.

---

## Features

- **Email/password auth** — SSR sessions in an httpOnly cookie (no client-side keys).
- **Owner dashboard** — business profile, services CRUD, a weekly availability
  editor + one-off time-off, and booking management (confirm / complete / no-show / cancel).
- **Public booking page** (`/b/[slug]`) — pick a service → date → live open slot → book,
  with an instant confirmation and a self-service cancel link.
- **Timezone-correct slot engine** — bookable slots are computed from weekly hours
  minus time-off minus buffer-padded existing bookings, DST-safe via Luxon, and
  **re-validated server-side** at booking time (you can't book an arbitrary instant).
- **Secure by design** — every DB write goes through a server action using the
  Appwrite admin key; the browser never writes directly. The `bookings` table
  (customer PII) has no public access at all.

## Routes

| Route | Who | What |
| ----- | --- | ---- |
| `/` | public | Marketing landing + pitch |
| `/signup`, `/login` | public | Auth |
| `/dashboard` | owner | Overview + setup checklist |
| `/dashboard/business` | owner | Create / edit business |
| `/dashboard/services` | owner | Services CRUD |
| `/dashboard/availability` | owner | Weekly hours + time-off |
| `/dashboard/bookings` | owner | Manage appointments |
| `/b/[slug]` | public | Customer booking page |
| `/booking/[id]?token=…` | guest | View / cancel a booking |

## Data model

`businesses ─┬─< services · availability · timeoff · bookings`. Foreign keys are
indexed string IDs. Full definition: [`scripts/schema.mjs`](scripts/schema.mjs).

---

## Getting started

1. **Appwrite project** — create one at [cloud.appwrite.io](https://cloud.appwrite.io);
   note the API endpoint (region-scoped) and Project ID.
2. **API key** with scopes: `databases.*`, `tables.*`, `columns.*`, `indexes.*`
   (schema build) **plus** `rows.read`, `rows.write` (app runtime).
3. **Configure** — `cp .env.example .env`, then fill
   `NEXT_PUBLIC_APPWRITE_ENDPOINT`, `NEXT_PUBLIC_APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`.
4. **Install & build the schema**
   ```bash
   npm install
   npm run setup:appwrite   # idempotent; creates DB, tables, columns, indexes
   npm run dev              # http://localhost:3000
   ```

## Deploy (Vercel)

Import the repo, add the three env vars above, deploy. The backend already lives
on Appwrite Cloud — no other services required.

---

_Designed & built by Rapolu Eswara Balu — available for hire._
