import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/appwrite/server";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Slotly dashboard.",
};

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <section className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:py-24">
      <h1 className="font-display text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 text-ink-soft">Sign in to manage your services and bookings.</p>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <AuthForm mode="login" />
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        New to Slotly?{" "}
        <Link href="/signup" className="font-medium text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </section>
  );
}
