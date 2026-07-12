# Slotly — Booking SaaS

A multi-tenant appointment-booking platform (portfolio / client-pitch piece by
**Rapolu Eswara Balu**). A business owner sets up services and weekly
availability; customers book real-time slots on a public page; the owner manages
everything from a dashboard.

**Stack:** Next.js 16 (App Router) · TypeScript · **Appwrite** (Auth + TablesDB +
Realtime) · Tailwind. Frontend on Vercel, backend on Appwrite Cloud (both free).

> This repo currently contains the **backend schema tooling**. The Next.js app is
> added on top of this same folder next.

---

## Data model

```
businesses ─┬─< services       what can be booked (name, duration, price, buffer)
            ├─< availability    recurring weekly working hours
            ├─< timeoff         one-off blackout windows (holidays, vacation)
            └─< bookings        customer appointments (+ status, cancel token)
```

Foreign keys are indexed string IDs (`businessId`, `serviceId`), not Appwrite
relationship columns — queries stay explicit and portable. Full definition lives
in [`scripts/schema.mjs`](scripts/schema.mjs).

### Security model

- **All writes go through the Next.js server** using a server-side Appwrite API
  key, which runs authorization + validation (e.g. slot-overlap checks) before
  touching the database. Clients never write directly.
- Table-level **read** is public only where it must be — `businesses`,
  `services`, `availability`, `timeoff` (needed to render public booking pages).
- **`bookings` holds customer PII** and has *no* table-level access. It is
  reachable only via the server API key, plus per-row read grants to the owner
  set at creation time (row security), so the owner dashboard can read its own
  rows. PII columns can be switched to `encrypt: true` in `schema.mjs` if desired.

---

## Build the schema

### 1. Create the Appwrite project
1. Sign up at [cloud.appwrite.io](https://cloud.appwrite.io) (or self-host).
2. Create a project. Note its **Project ID** and the **API endpoint** shown in
   the SDK/Settings panel (region-scoped, e.g. `https://nyc.cloud.appwrite.io/v1`).

### 2. Create a server API key
Console → your project → **Overview → API keys → Create API key**. Grant these
scopes (used to build the schema):

```
databases.read  databases.write
tables.read     tables.write
columns.read    columns.write
indexes.read    indexes.write
```

### 3. Configure and run
```bash
cp .env.example .env      # then paste your endpoint / project id / API key into .env
npm install
npm run setup:appwrite
```

The script is **idempotent** — re-running prints `= (exists)` for anything
already there, so it's also a verifier. It creates one database (`booking`) with
five tables, all columns, and all indexes, waiting for each column to finish
provisioning before it builds indexes on it.

`npm run setup:appwrite:check` syntax-checks the scripts without hitting Appwrite.

---

_Designed & built by Rapolu Eswara Balu — available for hire._
