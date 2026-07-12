/**
 * Declarative schema for the Slotly booking SaaS (Appwrite TablesDB).
 *
 * This file is pure data + Appwrite permission/enum helpers — no side effects.
 * `setup-appwrite.mjs` reads it and builds the database, tables, columns and
 * indexes idempotently.
 *
 * Data model (multi-tenant appointment booking):
 *   businesses  ─┬─< services       (what can be booked)
 *                ├─< availability    (recurring weekly working hours)
 *                ├─< timeoff         (one-off blackout windows)
 *                └─< bookings        (customer appointments)
 *
 * Foreign keys are modelled as indexed string IDs (e.g. `businessId`) rather
 * than Appwrite relationship columns. This keeps queries explicit and portable,
 * avoids cascade surprises, and matches how the Next.js server will join data.
 *
 * Column `type` values understood by the runner:
 *   string | email | url | integer | float | boolean | enum | datetime
 */
import { Permission, Role, TablesDBIndexType } from "node-appwrite";

export const DATABASE = { id: "booking", name: "Booking" };

/**
 * Permission presets (table-level).
 *
 * Security model: ALL writes flow through the Next.js server using a
 * server-side Appwrite API key (which bypasses table permissions and can run
 * authorization + validation first). Clients never write directly. We therefore
 * only grant table-level READ where a resource is genuinely public.
 */
const PUBLIC_READ = [
  // Public booking pages read a business and its services/availability/timeoff.
  Permission.read(Role.any()),
];
const PRIVATE = [
  // Bookings hold customer PII: no table-level access at all. Reachable only via
  // the server API key, plus per-row grants to the owner set at creation time
  // (rowSecurity), so an authenticated owner dashboard can read its own rows.
];

export const TABLES = [
  {
    id: "businesses",
    name: "Businesses",
    permissions: PUBLIC_READ,
    rowSecurity: true,
    columns: [
      { type: "string", key: "ownerId", size: 64, required: true },
      { type: "string", key: "name", size: 128, required: true },
      { type: "string", key: "slug", size: 64, required: true },
      { type: "string", key: "description", size: 2000, required: false },
      { type: "string", key: "timezone", size: 64, required: true },
      { type: "string", key: "currency", size: 8, required: false, default: "USD" },
      { type: "integer", key: "slotInterval", required: false, min: 5, max: 240, default: 30 },
      { type: "boolean", key: "published", required: false, default: true },
      { type: "url", key: "logoUrl", required: false },
      { type: "url", key: "coverUrl", required: false },
      { type: "string", key: "phone", size: 32, required: false },
      { type: "email", key: "email", required: false },
      { type: "string", key: "address", size: 256, required: false },
    ],
    indexes: [
      { key: "idx_slug", type: TablesDBIndexType.Unique, columns: ["slug"] },
      { key: "idx_owner", type: TablesDBIndexType.Key, columns: ["ownerId"] },
    ],
  },

  {
    id: "services",
    name: "Services",
    permissions: PUBLIC_READ,
    rowSecurity: true,
    columns: [
      { type: "string", key: "businessId", size: 64, required: true },
      { type: "string", key: "name", size: 128, required: true },
      { type: "string", key: "description", size: 1000, required: false },
      { type: "integer", key: "durationMin", required: true, min: 1, max: 1440 },
      { type: "float", key: "price", required: true, min: 0 },
      { type: "string", key: "currency", size: 8, required: false, default: "USD" },
      { type: "integer", key: "bufferMin", required: false, min: 0, max: 1440, default: 0 },
      { type: "string", key: "color", size: 16, required: false },
      { type: "boolean", key: "active", required: false, default: true },
      { type: "integer", key: "position", required: false, min: 0, default: 0 },
    ],
    indexes: [
      { key: "idx_business", type: TablesDBIndexType.Key, columns: ["businessId"] },
      { key: "idx_business_active", type: TablesDBIndexType.Key, columns: ["businessId", "active"] },
    ],
  },

  {
    id: "availability",
    name: "Availability",
    permissions: PUBLIC_READ,
    rowSecurity: true,
    columns: [
      { type: "string", key: "businessId", size: 64, required: true },
      // 0 = Sunday … 6 = Saturday
      { type: "integer", key: "dayOfWeek", required: true, min: 0, max: 6 },
      // minutes from midnight in the business's local timezone (0–1440)
      { type: "integer", key: "startMinutes", required: true, min: 0, max: 1439 },
      { type: "integer", key: "endMinutes", required: true, min: 1, max: 1440 },
    ],
    indexes: [
      { key: "idx_business", type: TablesDBIndexType.Key, columns: ["businessId"] },
    ],
  },

  {
    id: "timeoff",
    name: "Time Off",
    permissions: PUBLIC_READ,
    rowSecurity: true,
    columns: [
      { type: "string", key: "businessId", size: 64, required: true },
      { type: "datetime", key: "startAt", required: true },
      { type: "datetime", key: "endAt", required: true },
      { type: "string", key: "reason", size: 256, required: false },
    ],
    indexes: [
      { key: "idx_business", type: TablesDBIndexType.Key, columns: ["businessId"] },
      { key: "idx_start", type: TablesDBIndexType.Key, columns: ["startAt"] },
    ],
  },

  {
    id: "bookings",
    name: "Bookings",
    permissions: PRIVATE,
    rowSecurity: true,
    columns: [
      { type: "string", key: "businessId", size: 64, required: true },
      { type: "string", key: "serviceId", size: 64, required: true },
      // denormalised snapshots so a booking stays readable if a service is edited/deleted
      { type: "string", key: "serviceName", size: 128, required: true },
      { type: "string", key: "customerName", size: 128, required: true },
      { type: "email", key: "customerEmail", required: true },
      { type: "string", key: "customerPhone", size: 32, required: false },
      { type: "datetime", key: "startAt", required: true },
      { type: "datetime", key: "endAt", required: true },
      {
        type: "enum",
        key: "status",
        elements: ["pending", "confirmed", "cancelled", "completed", "no_show"],
        required: false,
        default: "pending",
      },
      { type: "float", key: "priceAtBooking", required: false, min: 0 },
      { type: "string", key: "currency", size: 8, required: false, default: "USD" },
      { type: "string", key: "notes", size: 1000, required: false },
      { type: "string", key: "createdByUserId", size: 64, required: false },
      // random token that lets a guest cancel their own booking via emailed link
      { type: "string", key: "cancelToken", size: 64, required: false },
    ],
    indexes: [
      { key: "idx_business", type: TablesDBIndexType.Key, columns: ["businessId"] },
      { key: "idx_service", type: TablesDBIndexType.Key, columns: ["serviceId"] },
      { key: "idx_status", type: TablesDBIndexType.Key, columns: ["status"] },
      // primary calendar/overlap query: bookings for a business ordered by time
      { key: "idx_business_start", type: TablesDBIndexType.Key, columns: ["businessId", "startAt"] },
      { key: "idx_start", type: TablesDBIndexType.Key, columns: ["startAt"] },
      { key: "idx_cancel", type: TablesDBIndexType.Key, columns: ["cancelToken"] },
    ],
  },
];
