/**
 * Non-secret Appwrite configuration, safe to import anywhere (server or client).
 *
 * Endpoint + project ID are public by design (they ship in the browser bundle
 * via `NEXT_PUBLIC_*`). The server API key is NOT here — it lives only in
 * `server.ts`, which is marked `server-only`.
 */
export const APPWRITE_ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "";
export const APPWRITE_PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "";

/** httpOnly cookie that stores the Appwrite session secret on our own domain. */
export const SESSION_COOKIE = "slotly_session";

/** Database + table IDs — must match `scripts/schema.mjs`. */
export const DB_ID = "booking";

export const TABLE = {
  businesses: "businesses",
  services: "services",
  availability: "availability",
  timeoff: "timeoff",
  bookings: "bookings",
} as const;

export type TableId = (typeof TABLE)[keyof typeof TABLE];
