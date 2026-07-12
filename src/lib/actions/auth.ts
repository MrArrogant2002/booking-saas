"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ID, AppwriteException } from "node-appwrite";

import { createAdminClient, createSessionClient } from "@/lib/appwrite/server";
import { SESSION_COOKIE } from "@/lib/appwrite/config";
import { validateEmail, validateName, validatePassword } from "@/lib/validation";

export type AuthState = { error?: string };

/** Cookie options for the session secret. `expire` is an ISO 8601 string. */
function sessionCookieOptions(expire: string) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: new Date(expire),
  };
}

/** Map Appwrite errors to friendly, non-leaky messages. */
function humanize(error: unknown, fallback: string): string {
  if (error instanceof AppwriteException) {
    switch (error.type) {
      case "user_already_exists":
        return "An account with this email already exists.";
      case "user_invalid_credentials":
        return "That email or password is incorrect.";
      case "password_personal_data":
      case "user_password_recently_used":
        return "Please choose a stronger, less common password.";
      case "general_rate_limit_exceeded":
        return "Too many attempts. Please wait a moment and try again.";
    }
  }
  return fallback;
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const invalid =
    validateName(name) ?? validateEmail(email) ?? validatePassword(password);
  if (invalid) return { error: invalid };

  try {
    const { account } = createAdminClient();
    await account.create({ userId: ID.unique(), email, password, name });
    const session = await account.createEmailPasswordSession({ email, password });
    (await cookies()).set(SESSION_COOKIE, session.secret, sessionCookieOptions(session.expire));
  } catch (error) {
    return { error: humanize(error, "Could not create your account. Please try again.") };
  }

  redirect("/dashboard");
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const invalid = validateEmail(email) ?? (password ? null : "Please enter your password.");
  if (invalid) return { error: invalid };

  try {
    const { account } = createAdminClient();
    const session = await account.createEmailPasswordSession({ email, password });
    (await cookies()).set(SESSION_COOKIE, session.secret, sessionCookieOptions(session.expire));
  } catch (error) {
    return { error: humanize(error, "That email or password is incorrect.") };
  }

  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  try {
    const session = await createSessionClient();
    if (session) await session.account.deleteSession({ sessionId: "current" });
  } catch {
    // Session already gone / invalid — clearing the cookie is enough.
  }
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
