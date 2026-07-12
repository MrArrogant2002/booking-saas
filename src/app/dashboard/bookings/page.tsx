import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DateTime } from "luxon";
import { Mail, Phone, StickyNote } from "lucide-react";
import { currentBusiness } from "@/lib/session";
import { listBookings } from "@/lib/data";
import { setBookingStatus } from "@/lib/actions/bookings";
import { formatInstant } from "@/lib/format";
import { formatPrice, cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Bookings" };

const STATUS_META: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-brand-soft text-brand" },
  completed: { label: "Completed", className: "bg-accent-soft text-accent" },
  cancelled: { label: "Cancelled", className: "bg-canvas text-ink-soft" },
  no_show: { label: "No-show", className: "bg-red-50 text-red-600" },
};

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: BookingStatus;
  label: string;
}) {
  return (
    <form action={setBookingStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand"
      >
        {label}
      </button>
    </form>
  );
}

function BookingCard({ booking, timezone }: { booking: Booking; timezone: string }) {
  const meta = STATUS_META[booking.status];
  const actionable = booking.status === "confirmed" || booking.status === "pending";

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{booking.customerName}</p>
          <p className="text-sm text-ink-soft">
            {booking.serviceName}
            {typeof booking.priceAtBooking === "number" &&
              ` · ${formatPrice(booking.priceAtBooking, booking.currency)}`}
          </p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", meta.className)}>
          {meta.label}
        </span>
      </div>

      <p className="mt-3 text-sm font-medium">
        {formatInstant(booking.startAt, timezone)} –{" "}
        {formatInstant(booking.endAt, timezone, "h:mm a")}
      </p>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <Mail className="size-3.5" />
          {booking.customerEmail}
        </span>
        {booking.customerPhone && (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-3.5" />
            {booking.customerPhone}
          </span>
        )}
      </div>
      {booking.notes && (
        <p className="mt-2 inline-flex items-start gap-1.5 text-sm text-ink-soft">
          <StickyNote className="mt-0.5 size-3.5 shrink-0" />
          {booking.notes}
        </p>
      )}

      {actionable && (
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusButton id={booking.$id} status="completed" label="Mark complete" />
          <StatusButton id={booking.$id} status="no_show" label="No-show" />
          <StatusButton id={booking.$id} status="cancelled" label="Cancel" />
        </div>
      )}
    </div>
  );
}

export default async function BookingsPage() {
  const { business } = await currentBusiness();
  if (!business) redirect("/dashboard/business");

  const all = await listBookings(business.$id, { limit: 200 });
  const now = DateTime.now().toMillis();
  const upcoming = all.filter(
    (b) => new Date(b.startAt).getTime() >= now && b.status !== "cancelled",
  );
  const history = all
    .filter((b) => !(new Date(b.startAt).getTime() >= now && b.status !== "cancelled"))
    .reverse();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-semibold">Bookings</h1>
        <p className="mt-1 text-ink-soft">Manage upcoming appointments and history.</p>
      </div>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold">
          Upcoming <span className="text-ink-soft">({upcoming.length})</span>
        </h2>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">
            No upcoming bookings. Share your public page to start taking them.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {upcoming.map((b) => (
              <BookingCard key={b.$id} booking={b} timezone={business.timezone} />
            ))}
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold">
            History <span className="text-ink-soft">({history.length})</span>
          </h2>
          <div className="flex flex-col gap-3">
            {history.map((b) => (
              <BookingCard key={b.$id} booking={b} timezone={business.timezone} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
