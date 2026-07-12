"use server";

import { revalidatePath } from "next/cache";
import { DateTime } from "luxon";

import { currentBusiness } from "@/lib/session";
import {
  createTimeOff,
  deleteTimeOff,
  listTimeOff,
  replaceAvailability,
  type AvailabilityWindow,
} from "@/lib/data";
import { dayName, hhmmToMinutes } from "@/lib/format";
import type { FormState } from "@/lib/actions/types";

/** Save the weekly schedule. One window per enabled day (fields enabled-N / start-N / end-N). */
export async function saveAvailability(_prev: FormState, formData: FormData): Promise<FormState> {
  const { business } = await currentBusiness();
  if (!business) return { error: "Create your business first." };

  const windows: AvailabilityWindow[] = [];
  for (let d = 0; d < 7; d++) {
    if (formData.get(`enabled-${d}`) == null) continue;
    const start = hhmmToMinutes(String(formData.get(`start-${d}`) ?? ""));
    const end = hhmmToMinutes(String(formData.get(`end-${d}`) ?? ""));
    if (start == null || end == null) return { error: `Enter valid hours for ${dayName(d)}.` };
    if (end <= start) return { error: `${dayName(d)}: closing time must be after opening.` };
    windows.push({ dayOfWeek: d, startMinutes: start, endMinutes: end });
  }

  try {
    await replaceAvailability(business.$id, windows);
  } catch {
    return { error: "Could not save your hours. Please try again." };
  }

  revalidatePath("/dashboard/availability");
  return { ok: true };
}

/** Add a one-off closed period. Inputs are datetime-local values in business time. */
export async function addTimeOff(_prev: FormState, formData: FormData): Promise<FormState> {
  const { business } = await currentBusiness();
  if (!business) return { error: "Create your business first." };

  const startLocal = String(formData.get("startAt") ?? "");
  const endLocal = String(formData.get("endAt") ?? "");
  const reason = String(formData.get("reason") ?? "").trim() || undefined;

  const start = DateTime.fromISO(startLocal, { zone: business.timezone });
  const end = DateTime.fromISO(endLocal, { zone: business.timezone });
  if (!start.isValid || !end.isValid) return { error: "Please enter valid start and end times." };
  if (end <= start) return { error: "The end must be after the start." };

  try {
    await createTimeOff(business.$id, {
      startAt: start.toUTC().toISO()!,
      endAt: end.toUTC().toISO()!,
      reason,
    });
  } catch {
    return { error: "Could not add the time off." };
  }

  revalidatePath("/dashboard/availability");
  return { ok: true };
}

export async function removeTimeOff(formData: FormData): Promise<void> {
  const { business } = await currentBusiness();
  if (!business) return;
  const id = String(formData.get("id") ?? "");
  const all = await listTimeOff(business.$id);
  if (all.some((t) => t.$id === id)) {
    await deleteTimeOff(id);
    revalidatePath("/dashboard/availability");
  }
}
