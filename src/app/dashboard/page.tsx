import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Store,
  Tags,
} from "lucide-react";
import { currentBusiness } from "@/lib/session";
import { listAvailability, listBookings, listServices } from "@/lib/data";
import { formatInstant } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function DashboardOverview() {
  const { user, business } = await currentBusiness();

  if (!business) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
          <Store className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold">
          Welcome, {user?.name || "there"} 👋
        </h1>
        <p className="mx-auto mt-2 max-w-md text-ink-soft">
          Let&apos;s create your business so you get a public booking page. It only
          takes a minute.
        </p>
        <Link
          href="/dashboard/business"
          className={cn(buttonVariants({ size: "lg" }), "mt-6")}
        >
          Set up your business
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  const nowISO = new Date().toISOString();
  const [services, availability, upcoming] = await Promise.all([
    listServices(business.$id),
    listAvailability(business.$id),
    listBookings(business.$id, { from: nowISO, limit: 6 }),
  ]);
  const upcomingActive = upcoming.filter((b) => b.status !== "cancelled");

  const steps = [
    { done: true, label: "Create your business", href: "/dashboard/business" },
    { done: services.length > 0, label: "Add your services", href: "/dashboard/services" },
    { done: availability.length > 0, label: "Set your weekly hours", href: "/dashboard/availability" },
    { done: business.published, label: "Share your public page", href: `/b/${business.slug}` },
  ];
  const remaining = steps.filter((s) => !s.done).length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-ink-soft">
          Your public page:{" "}
          <Link href={`/b/${business.slug}`} className="font-medium text-brand hover:underline">
            /b/{business.slug}
          </Link>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Tags} label="Services" value={services.length} href="/dashboard/services" />
        <StatCard icon={Clock} label="Open days / week" value={new Set(availability.map((a) => a.dayOfWeek)).size} href="/dashboard/availability" />
        <StatCard icon={CalendarDays} label="Upcoming bookings" value={upcomingActive.length} href="/dashboard/bookings" />
      </div>

      {remaining > 0 && (
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-semibold">Finish setting up</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {steps.map((step) => (
              <li key={step.label}>
                <Link
                  href={step.href}
                  className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-canvas"
                >
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full border",
                      step.done ? "border-accent bg-accent text-white" : "border-line text-transparent",
                    )}
                  >
                    <Check className="size-3" />
                  </span>
                  <span className={step.done ? "text-ink-soft line-through" : ""}>{step.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Next bookings</h2>
          <Link href="/dashboard/bookings" className="text-sm text-brand hover:underline">
            View all
          </Link>
        </div>
        {upcomingActive.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">No upcoming bookings yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {upcomingActive.map((b) => (
              <li key={b.$id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{b.customerName}</p>
                  <p className="text-sm text-ink-soft">{b.serviceName}</p>
                </div>
                <p className="text-sm text-ink-soft">
                  {formatInstant(b.startAt, business.timezone)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-[0_16px_36px_-28px_rgba(80,60,200,0.5)]"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
        <Icon className="size-4" />
      </span>
      <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
      <p className="text-sm text-ink-soft">{label}</p>
    </Link>
  );
}
