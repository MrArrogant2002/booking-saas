import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/**
 * Portfolio pitch banner. Slotly is a concept product; this converts a visiting
 * client or recruiter into a conversation.
 */
export function PitchBanner() {
  return (
    <section id="pitch" className="scroll-mt-16 bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-brand-soft">A concept by Rapolu Eswara Balu</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.1] font-semibold sm:text-5xl">
              Need a product like Slotly? I design and build the real thing.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
              Slotly is a full-stack SaaS I designed and built end-to-end —
              authentication, a typed database, a booking engine, and a secure
              server API. If you want a booking system, internal tool, or web app
              that ships and scales like this, let&apos;s talk.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <a
              href="mailto:balu123456sbb@gmail.com?subject=Web%20app%20project"
              className={buttonVariants({
                variant: "primary",
                size: "lg",
                className: "bg-white text-ink hover:bg-brand hover:text-white",
              })}
            >
              Start a project
              <ArrowUpRight className="size-4" />
            </a>
            <Link
              href="/#how"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "border-white/30 text-white hover:border-white hover:text-white",
              })}
            >
              See how it works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
