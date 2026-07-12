import { redirect } from "next/navigation";
import { currentBusiness } from "@/lib/session";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, business } = await currentBusiness();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="mb-4 px-3">
            <p className="eyebrow text-ink-soft">Signed in</p>
            <p className="truncate font-medium">
              {business?.name ?? user.name ?? user.email}
            </p>
          </div>
          <DashboardNav slug={business?.published ? (business?.slug ?? null) : null} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
