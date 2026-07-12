/**
 * Slot generation engine.
 *
 * Availability is stored as weekly windows in the business's LOCAL timezone
 * (dayOfWeek + minutes-from-midnight). Bookings and time-off are stored as UTC
 * ISO instants. For a requested local date we:
 *   1. expand each matching weekly window into candidate slots at `slotInterval`
 *      steps that can fit the service duration,
 *   2. drop slots in the past,
 *   3. drop slots that clash with an existing booking (padded by the service
 *      buffer) or a time-off window.
 *
 * Luxon handles the local→UTC conversion, so DST transitions are correct.
 */
import { DateTime, Interval } from "luxon";
import type { Availability, Booking, Service, TimeOff } from "@/lib/types";

export interface Slot {
  /** UTC ISO start of the appointment. */
  startISO: string;
  /** UTC ISO end of the appointment (start + duration). */
  endISO: string;
  /** Human label in the business timezone, e.g. "9:30 AM". */
  label: string;
}

export interface GenerateSlotsParams {
  /** Local date "yyyy-MM-dd" in the business timezone. */
  date: string;
  timezone: string;
  slotInterval: number;
  service: Pick<Service, "durationMin" | "bufferMin">;
  availability: Availability[];
  bookings: Pick<Booking, "startAt" | "endAt" | "status">[];
  timeoff: Pick<TimeOff, "startAt" | "endAt">[];
  /** Injectable "now" for testing. */
  now?: DateTime;
}

export function generateSlots(params: GenerateSlotsParams): Slot[] {
  const { date, timezone, slotInterval, service, availability, bookings, timeoff } = params;
  const now = params.now ?? DateTime.now();

  const dayStart = DateTime.fromISO(date, { zone: timezone }).startOf("day");
  if (!dayStart.isValid || slotInterval <= 0) return [];

  // Our schema uses 0 = Sunday … 6 = Saturday; Luxon uses 1 = Monday … 7 = Sunday.
  const dayOfWeek = dayStart.weekday % 7;
  const windows = availability.filter((a) => a.dayOfWeek === dayOfWeek);
  if (windows.length === 0) return [];

  const duration = service.durationMin;
  const buffer = service.bufferMin ?? 0;

  // Busy intervals: active bookings padded by this service's buffer, plus time-off.
  const busy: Interval[] = [
    ...bookings
      .filter((b) => b.status !== "cancelled")
      .map((b) =>
        Interval.fromDateTimes(
          DateTime.fromISO(b.startAt),
          DateTime.fromISO(b.endAt).plus({ minutes: buffer }),
        ),
      ),
    ...timeoff.map((t) =>
      Interval.fromDateTimes(DateTime.fromISO(t.startAt), DateTime.fromISO(t.endAt)),
    ),
  ].filter((iv) => iv.isValid);

  const slots: Slot[] = [];
  for (const w of windows) {
    for (let m = w.startMinutes; m + duration <= w.endMinutes; m += slotInterval) {
      const start = dayStart.plus({ minutes: m });
      const end = start.plus({ minutes: duration });
      if (start <= now) continue;

      const appointment = Interval.fromDateTimes(start, end);
      if (busy.some((b) => b.overlaps(appointment))) continue;

      slots.push({
        startISO: start.toUTC().toISO()!,
        endISO: end.toUTC().toISO()!,
        label: start.toFormat("h:mm a"),
      });
    }
  }
  return slots;
}
