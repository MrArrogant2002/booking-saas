"use server";

import { revalidatePath } from "next/cache";
import { DateTime } from "luxon";

import { currentBusiness } from "@/lib/session";
import {
  createBooking,
  findOverlappingBookings,
  getBooking,
  getBusinessBySlug,
  getService,
  listAvailability,
  listBookings,
  listTimeOff,
  updateBookingStatus,
} from "@/lib/data";
import { generateSlots, type Slot } from "@/lib/booking/slots";
import { validateEmail, validateName } from "@/lib/validation";
import { randomToken } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";
import type { BookingFormState } from "@/lib/actions/types";

const OWNER_STATUSES: BookingStatus[] = ["confirmed", "completed", "no_show", "cancelled"];

/** Public: compute bookable slots for a service on a local date. */
export async function getSlotsAction(
  slug: string,
  serviceId: string,
  date: string,
): Promise<Slot[]> {
  const business = await getBusinessBySlug(slug);
  if (!business || business.published === false) return [];
  const service = await getService(serviceId);
  if (!service || service.businessId !== business.$id || service.active === false) return [];

  const dayStart = DateTime.fromISO(date, { zone: business.timezone }).startOf("day");
  if (!dayStart.isValid) return [];

  const [availability, timeoff, bookings] = await Promise.all([
    listAvailability(business.$id),
    listTimeOff(business.$id),
    listBookings(business.$id, {
      from: dayStart.toUTC().toISO()!,
      to: dayStart.plus({ days: 1 }).toUTC().toISO()!,
    }),
  ]);

  return generateSlots({
    date,
    timezone: business.timezone,
    slotInterval: business.slotInterval ?? 30,
    service,
    availability,
    bookings,
    timeoff,
  });
}

/** Public: create a booking after re-validating the slot server-side. */
export async function createBookingAction(
  _prev: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const slug = String(formData.get("slug") ?? "");
  const serviceId = String(formData.get("serviceId") ?? "");
  const startAt = String(formData.get("startAt") ?? "");
  const customerName = String(formData.get("customerName") ?? "").trim();
  const customerEmail = String(formData.get("customerEmail") ?? "").trim().toLowerCase();
  const customerPhone = String(formData.get("customerPhone") ?? "").trim() || undefined;
  const notes = String(formData.get("notes") ?? "").trim() || undefined;

  const invalid = validateName(customerName) ?? validateEmail(customerEmail);
  if (invalid) return { error: invalid };

  const business = await getBusinessBySlug(slug);
  if (!business || business.published === false) {
    return { error: "This booking page is unavailable." };
  }
  const service = await getService(serviceId);
  if (!service || service.businessId !== business.$id || service.active === false) {
    return { error: "That service is no longer available." };
  }

  const start = DateTime.fromISO(startAt, { zone: "utc" });
  if (!start.isValid || start <= DateTime.utc()) {
    return { error: "That time is no longer available — please pick another." };
  }
  const end = start.plus({ minutes: service.durationMin });
  const startISO = start.toUTC().toISO()!;
  const endISO = end.toUTC().toISO()!;

  // Authoritative check: the chosen instant must be a currently-bookable slot.
  const date = start.setZone(business.timezone).toFormat("yyyy-MM-dd");
  const slots = await getSlotsAction(slug, serviceId, date);
  if (!slots.some((s) => s.startISO === startISO)) {
    return { error: "That time was just taken — please pick another slot." };
  }

  // Race guard against a concurrent booking of the same window.
  const clashes = await findOverlappingBookings(business.$id, startISO, endISO);
  if (clashes.length > 0) {
    return { error: "That time was just taken — please pick another slot." };
  }

  const cancelToken = randomToken();
  try {
    const booking = await createBooking({
      businessId: business.$id,
      serviceId,
      serviceName: service.name,
      customerName,
      customerEmail,
      customerPhone,
      startAt: startISO,
      endAt: endISO,
      status: "confirmed",
      priceAtBooking: service.price,
      currency: service.currency ?? business.currency,
      notes,
      cancelToken,
    });
    revalidatePath("/dashboard/bookings");
    return { ok: true, bookingId: booking.$id, cancelToken };
  } catch {
    return { error: "Could not complete your booking. Please try again." };
  }
}

/** Public (token-authenticated): a guest cancels their own booking. */
export async function cancelBookingAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("token") ?? "");
  const booking = await getBooking(id);
  if (
    booking &&
    booking.cancelToken &&
    booking.cancelToken === token &&
    booking.status !== "cancelled"
  ) {
    await updateBookingStatus(id, "cancelled");
    revalidatePath(`/booking/${id}`);
    revalidatePath("/dashboard/bookings");
  }
}

/** Owner: change a booking's status (authorized against the owner's business). */
export async function setBookingStatus(formData: FormData): Promise<void> {
  const { business } = await currentBusiness();
  if (!business) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as BookingStatus;
  if (!OWNER_STATUSES.includes(status)) return;

  const booking = await getBooking(id);
  if (booking && booking.businessId === business.$id) {
    await updateBookingStatus(id, status);
    revalidatePath("/dashboard/bookings");
  }
}
