import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  Check,
  Clock,
  Globe,
  LayoutDashboard,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PitchBanner } from "@/components/pitch-banner";

const features = [
  {
    icon: Globe,
    title: "A public booking page",
    body: "Every business gets a shareable page where customers pick a service and an open slot — no app to download, no account required.",
  },
  {
    icon: Zap,
    title: "Real-time availability",
    body: "Slots are generated from your weekly hours minus time-off and existing bookings, so you never get double-booked.",
  },
  {
    icon: LayoutDashboard,
    title: "Owner dashboard",
    body: "Manage services, set working hours, and see every upcoming appointment from one clean, mobile-friendly dashboard.",
  },
  {
    icon: Bell,
    title: "Confirmations & cancels",
    body: "Guests get a confirmation with a secure self-service cancel link — fewer no-shows, zero phone tag.",
  },
];

const steps = [
  {
    title: "Set up your business",
    body: "Add your services with durations and prices, then draw your weekly availability.",
  },
  {
    title: "Share your link",
    body: "Send customers your Slotly page or embed it — bookings come in around the clock.",
  },
  {
    title: "Show up prepared",
    body: "Every appointment lands on your dashboard with the customer's details and notes.",
  },
];

const heroSlots = ["9:00", "9:30", "10:00", "11:30", "1:00", "2:30"];

export default function HomePage() {
  return (
    <>
      {/* ---- Hero ---- */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]" />
        <div className="relative mx-auto grid max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div>
            <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-ink-soft">
              <span className="size-1.5 rounded-full bg-accent" />
              Bookings on autopilot
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
              Let customers book you{" "}
              <span className="text-brand">while you work.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Slotly is a booking platform for service businesses. Publish your
              services and hours once — customers self-book open slots 24/7, and
              you never double-book again.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={buttonVariants({ variant: "primary", size: "lg" })}>
                Get started free
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/#how" className={buttonVariants({ variant: "outline", size: "lg" })}>
                See how it works
              </Link>
            </div>
            <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-accent" /> No card required
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-accent" /> Free to deploy
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-accent" /> Set up in minutes
              </span>
            </p>
          </div>

          {/* Faux booking widget */}
          <div className="relative">
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_24px_60px_-30px_rgba(80,60,200,0.35)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display font-semibold">Haircut &amp; beard</p>
                  <p className="text-sm text-ink-soft">45 min · $40</p>
                </div>
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                  <CalendarCheck className="size-5" />
                </span>
              </div>
              <p className="mt-6 text-sm font-medium text-ink-soft">
                Thursday, 24 July
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {heroSlots.map((slot, i) => (
                  <div
                    key={slot}
                    className={
                      i === 2
                        ? "rounded-lg border border-brand bg-brand px-2 py-2 text-center text-sm font-medium text-white"
                        : "rounded-lg border border-line px-2 py-2 text-center text-sm text-ink-soft"
                    }
                  >
                    {slot}
                  </div>
                ))}
              </div>
              <div className={buttonVariants({ variant: "primary", className: "mt-5 w-full" })}>
                Confirm booking
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm shadow-lg sm:flex">
              <span className="grid size-6 place-items-center rounded-full bg-accent-soft text-accent">
                <Check className="size-4" />
              </span>
              Booked · no double-ups
            </div>
          </div>
        </div>
      </section>

      {/* ---- Features ---- */}
      <section id="features" className="scroll-mt-16 border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="eyebrow text-brand">Everything you need</p>
            <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
              One link replaces the back-and-forth.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(80,60,200,0.4)]"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- How it works ---- */}
      <section id="how" className="scroll-mt-16 border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="eyebrow text-brand">How it works</p>
            <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
              Live in three steps.
            </h2>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="font-display text-4xl font-semibold text-brand/25">
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-6 rounded-2xl border border-line bg-canvas p-6 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-2">
              <Clock className="size-4 text-brand" /> 24/7 self-service booking
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand" /> Server-validated, no double-bookings
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe className="size-4 text-brand" /> Works on any device
            </span>
          </div>
        </div>
      </section>

      <PitchBanner />
    </>
  );
}
