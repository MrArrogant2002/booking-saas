import Link from "next/link";
import { CalendarClock } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-base font-semibold">
            <span className="grid size-7 place-items-center rounded-lg bg-brand text-white">
              <CalendarClock className="size-4" />
            </span>
            Slotly
          </Link>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
            <Link href="/#features" className="hover:text-brand">Features</Link>
            <Link href="/#how" className="hover:text-brand">How it works</Link>
            <Link href="/#pitch" className="hover:text-brand">Hire the builder</Link>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Slotly — a concept product.</p>
          <p>
            Designed &amp; built by{" "}
            <a
              href="mailto:balu123456sbb@gmail.com"
              className="font-medium text-ink hover:text-brand"
            >
              Rapolu Eswara Balu
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
