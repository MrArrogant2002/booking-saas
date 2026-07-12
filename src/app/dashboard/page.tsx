import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarClock, Clock, LayoutGrid } from "lucide-react";
import { getCurrentUser } from "@/lib/appwrite/server";
import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard" };

const nextUp = [
  { icon: LayoutGrid, label: "Your business profile & public page" },
  { icon: CalendarClock, label: "Services with durations and prices" },
  { icon: Clock, label: "Weekly availability & time-off" },
];

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-brand">Dashboard</p>
          <h1 className="mt-3 font-display text-3xl font-semibold">
            Welcome, {user.name || user.email}
          </h1>
          <p className="mt-2 text-ink-soft">
            You&apos;re signed in. Business setup is the next thing we&apos;ll build.
          </p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </div>

      <div className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold">Coming up next</h2>
        <ul className="mt-5 flex flex-col gap-3">
          {nextUp.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm text-ink-soft">
              <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                <Icon className="size-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
