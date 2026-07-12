/**
 * Server-side Appwrite clients. NEVER import this from a client component — the
 * `server-only` guard will throw at build time if you do.
 *
 * Two flavours:
 *   • createAdminClient()   — authenticated with the secret API key. Bypasses
 *     table permissions, so it is the ONLY place privileged writes happen
 *     (creating businesses/services/bookings with the right row permissions,
 *     validating slot overlap, etc.). Never expose this to the browser.
 *   • createSessionClient() — acts AS the currently logged-in user, using the
 *     session secret stored in our httpOnly cookie. Respects permissions.
 */
import "server-only";

import { cache } from "react";
import { Account, Client, TablesDB, Users } from "node-appwrite";
import { cookies } from "next/headers";

import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, SESSION_COOKIE } from "./config";

function requireEnv(name: string, value: string): string {
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

function baseClient(): Client {
  return new Client()
    .setEndpoint(requireEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT", APPWRITE_ENDPOINT))
    .setProject(requireEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID", APPWRITE_PROJECT_ID));
}

/** Privileged client (API key). Server actions / route handlers only. */
export function createAdminClient() {
  const client = baseClient().setKey(
    requireEnv("APPWRITE_API_KEY", process.env.APPWRITE_API_KEY ?? ""),
  );

  return {
    get account() {
      return new Account(client);
    },
    get tablesDB() {
      return new TablesDB(client);
    },
    get users() {
      return new Users(client);
    },
  };
}

/** Client scoped to the logged-in user via the session cookie, or `null` if signed out. */
export async function createSessionClient() {
  const session = (await cookies()).get(SESSION_COOKIE);
  if (!session?.value) return null;

  const client = baseClient().setSession(session.value);

  return {
    get account() {
      return new Account(client);
    },
    get tablesDB() {
      return new TablesDB(client);
    },
  };
}

/**
 * The current user account, or `null` when signed out / session invalid.
 * Wrapped in React `cache()` so multiple callers in one request (e.g. the header
 * and the page) share a single Appwrite round-trip.
 */
export const getCurrentUser = cache(async () => {
  try {
    const session = await createSessionClient();
    if (!session) return null;
    return await session.account.get();
  } catch {
    return null;
  }
});
