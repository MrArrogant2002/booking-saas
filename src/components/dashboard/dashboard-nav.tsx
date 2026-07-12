"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  LayoutGrid,
  Store,
  Tags,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/dashboard/services", label: "Services", icon: Tags },
  { href: "/dashboard/availability", label: "Availability", icon: Clock },
  { href: "/dashboard/business", label: "Business", icon: Store },
];

export function DashboardNav({ slug }: { slug: string | null }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "bg-brand-soft font-medium text-brand"
                : "text-ink-soft hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}

      {slug && (
        <a
          href={`/b/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-canvas hover:text-ink"
        >
          <ExternalLink className="size-4" />
          View public page
        </a>
      )}
    </nav>
  );
}
