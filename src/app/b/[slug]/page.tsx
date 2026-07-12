import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, Mail, MapPin, Phone } from "lucide-react";
import { getBusinessBySlug, listServices } from "@/lib/data";
import { BookingWidget } from "@/components/booking/booking-widget";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) return { title: "Not found" };
  return {
    title: `Book ${business.name}`,
    description: business.description ?? `Book an appointment with ${business.name}.`,
  };
}

export default async function PublicBookingPage({ params }: Params) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business || business.published === false) notFound();

  const services = await listServices(business.$id, { activeOnly: true });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">{business.name}</h1>
        {business.description && (
          <p className="mt-3 max-w-2xl text-ink-soft">{business.description}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
          {business.address && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {business.address}
            </span>
          )}
          {business.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-4" />
              {business.phone}
            </span>
          )}
          {business.email && (
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-4" />
              {business.email}
            </span>
          )}
        </div>
      </header>

      {services.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-soft">
          This business hasn&apos;t published any services yet. Please check back soon.
        </p>
      ) : (
        <BookingWidget slug={business.slug} timezone={business.timezone} services={services} />
      )}

      <p className="mt-8 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
        <CalendarClock className="size-4 text-brand" />
        Powered by{" "}
        <Link href="/" className="font-medium text-brand hover:underline">
          Slotly
        </Link>
      </p>
    </div>
  );
}
