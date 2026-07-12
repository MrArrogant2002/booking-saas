import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/appwrite/server";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Start taking bookings with Slotly — free to get started.",
};

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <section className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:py-24">
      <h1 className="font-display text-3xl font-semibold">Create your account</h1>
      <p className="mt-2 text-ink-soft">
        Set up your booking page in minutes — no card required.
      </p>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <AuthForm mode="signup" />
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </section>
  );
}
