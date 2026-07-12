import { DateTime } from "luxon";

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function dayName(dow: number): string {
  return DAY_NAMES[dow] ?? "";
}

/** 540 → "09:00" */
export function minutesToHHMM(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "09:00" → 540 (returns null if malformed) */
export function hhmmToMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** 540 → "9:00 AM" */
export function minutesToLabel(mins: number): string {
  return DateTime.fromObject({ hour: Math.floor(mins / 60), minute: mins % 60 }).toFormat("h:mm a");
}

/** Format a UTC ISO instant in a given timezone. */
export function formatInstant(iso: string, timezone: string, fmt = "ccc d LLL, h:mm a"): string {
  const dt = DateTime.fromISO(iso, { zone: "utc" }).setZone(timezone);
  return dt.isValid ? dt.toFormat(fmt) : iso;
}

/** Today's date ("yyyy-MM-dd") in a timezone. */
export function todayInZone(timezone: string): string {
  return DateTime.now().setZone(timezone).toFormat("yyyy-MM-dd");
}

/** N upcoming local dates ("yyyy-MM-dd") starting today, in a timezone. */
export function upcomingDates(timezone: string, count: number): string[] {
  const start = DateTime.now().setZone(timezone).startOf("day");
  return Array.from({ length: count }, (_, i) => start.plus({ days: i }).toFormat("yyyy-MM-dd"));
}

/** Pretty date heading, e.g. "Thursday, 24 July". */
export function formatDateHeading(date: string, timezone: string): string {
  const dt = DateTime.fromISO(date, { zone: timezone });
  return dt.isValid ? dt.toFormat("cccc, d LLLL") : date;
}
