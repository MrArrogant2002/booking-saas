import type { Metadata } from "next";
import Link from "next/link";
import { DateTime } from "luxon";
import { CalendarX } from "lucide-react";
import { getBooking, getBusinessById } from "@/lib/data";
import { cancelBookingAction } from "@/lib/actions/bookings";
import { formatInstant } from "@/lib/format";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your booking" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

function InvalidLink() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-canvas text-ink-soft">
        <CalendarX className="size-6" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-semibold">Link not valid</h1>
      <p className="mt-2 text-ink-soft">
        This booking link is missing or incorrect. Please use the link from your
        confirmation.
      </p>
    </div>
  );
}

export default async function BookingManagePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { token } = await searchParams;
  const booking = await getBooking(id);

  // Never reveal a booking without a matching cancel token.
  if (!booking || !booking.cancelToken || !token || booking.cancelToken !== token) {
    return <InvalidLink />;
  }

  const business = await getBusinessById(booking.businessId);
  const tz = business?.timezone ?? "UTC";
  const cancelled = booking.status === "cancelled";
  const past = DateTime.fromISO(booking.startAt).toMillis() < DateTime.now().toMillis();

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-line bg-surface p-7">
        <h1 className="font-display text-2xl font-semibold">Your booking</h1>
        {business && <p className="mt-1 text-ink-soft">{business.name}</p>}

        <dl className="mt-6 flex flex-col gap-3 text-sm">
          <Row label="Service" value={booking.serviceName} />
          <Row
            label="When"
            value={`${formatInstant(booking.startAt, tz)} – ${formatInstant(booking.endAt, tz, "h:mm a")}`}
          />
          <Row label="Name" value={booking.customerName} />
          {typeof booking.priceAtBooking === "number" && (
            <Row label="Price" value={formatPrice(booking.priceAtBooking, booking.currency)} />
          )}
          <Row label="Status" value={cancelled ? "Cancelled" : "Confirmed"} />
        </dl>

        <div className="mt-6">
          {cancelled ? (
            <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
              This booking has been cancelled.
            </p>
          ) : past ? (
            <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
              This appointment has already passed.
            </p>
          ) : (
            <form action={cancelBookingAction}>
              <input type="hidden" name="id" value={booking.$id} />
              <input type="hidden" name="token" value={booking.cancelToken} />
              <Button type="submit" variant="outline">
                Cancel booking
              </Button>
            </form>
          )}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">
        Powered by{" "}
        <Link href="/" className="font-medium text-brand hover:underline">
          Slotly
        </Link>
      </p>
    </div>
  );
}
