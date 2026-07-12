"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DateTime } from "luxon";

import { getCurrentUser } from "@/lib/appwrite/server";
import {
  createBusiness,
  getBusinessByOwner,
  getBusinessBySlug,
  updateBusiness,
  type BusinessInput,
} from "@/lib/data";
import { slugify } from "@/lib/utils";
import type { FormState } from "@/lib/actions/types";

function isValidZone(tz: string): boolean {
  return !!tz && DateTime.local().setZone(tz).isValid;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function saveBusiness(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const name = str(formData, "name");
  const timezone = str(formData, "timezone");
  const currency = (str(formData, "currency") || "USD").toUpperCase().slice(0, 8);
  const slotInterval = Number(formData.get("slotInterval") ?? 30) || 30;

  const optional = {
    description: str(formData, "description") || undefined,
    phone: str(formData, "phone") || undefined,
    email: str(formData, "email") || undefined,
    address: str(formData, "address") || undefined,
  };

  if (name.length < 2) return { error: "Please enter your business name." };
  if (!isValidZone(timezone)) return { error: "Please choose a valid timezone." };
  if (slotInterval < 5 || slotInterval > 240) {
    return { error: "Slot interval must be between 5 and 240 minutes." };
  }

  const base: Omit<BusinessInput, "slug"> = { name, timezone, currency, slotInterval, ...optional };
  const existing = await getBusinessByOwner(user.$id);

  try {
    if (existing) {
      await updateBusiness(existing.$id, base);
    } else {
      let slug = slugify(name) || "business";
      if (await getBusinessBySlug(slug)) {
        slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      }
      await createBusiness(user.$id, { ...base, slug });
    }
  } catch {
    return { error: "Could not save your business. Please try again." };
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}
