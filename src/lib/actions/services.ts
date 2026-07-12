"use server";

import { revalidatePath } from "next/cache";

import { currentBusiness } from "@/lib/session";
import {
  createService,
  deleteService,
  getService,
  listServices,
  updateService,
} from "@/lib/data";
import type { FormState } from "@/lib/actions/types";

type ServiceValue = {
  name: string;
  durationMin: number;
  price: number;
  bufferMin: number;
  description?: string;
  active: boolean;
};

type ParseResult = { ok: true; value: ServiceValue } | { ok: false; error: string };

function parseServiceForm(formData: FormData): ParseResult {
  const name = String(formData.get("name") ?? "").trim();
  const durationMin = Number(formData.get("durationMin"));
  const price = Number(formData.get("price"));
  const bufferMin = Number(formData.get("bufferMin") ?? 0) || 0;
  const description = String(formData.get("description") ?? "").trim() || undefined;
  const active = formData.get("active") != null;

  if (name.length < 2) return { ok: false, error: "Please name the service." };
  if (!Number.isFinite(durationMin) || durationMin < 1 || durationMin > 1440) {
    return { ok: false, error: "Duration must be between 1 and 1440 minutes." };
  }
  if (!Number.isFinite(price) || price < 0) return { ok: false, error: "Enter a valid price." };
  if (bufferMin < 0 || bufferMin > 1440) {
    return { ok: false, error: "Buffer must be 0–1440 minutes." };
  }

  return { ok: true, value: { name, durationMin, price, bufferMin, description, active } };
}

export async function addService(_prev: FormState, formData: FormData): Promise<FormState> {
  const { business } = await currentBusiness();
  if (!business) return { error: "Create your business first." };

  const parsed = parseServiceForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    const services = await listServices(business.$id);
    await createService(business.$id, {
      ...parsed.value,
      currency: business.currency,
      position: services.length,
    });
  } catch {
    return { error: "Could not add the service." };
  }

  revalidatePath("/dashboard/services");
  return { ok: true };
}

export async function editService(_prev: FormState, formData: FormData): Promise<FormState> {
  const { business } = await currentBusiness();
  if (!business) return { error: "Create your business first." };

  const id = String(formData.get("id") ?? "");
  const service = await getService(id);
  if (!service || service.businessId !== business.$id) {
    return { error: "That service could not be found." };
  }

  const parsed = parseServiceForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    await updateService(id, parsed.value);
  } catch {
    return { error: "Could not update the service." };
  }

  revalidatePath("/dashboard/services");
  return { ok: true };
}

export async function removeService(formData: FormData): Promise<void> {
  const { business } = await currentBusiness();
  if (!business) return;
  const id = String(formData.get("id") ?? "");
  const service = await getService(id);
  if (service && service.businessId === business.$id) {
    await deleteService(id);
    revalidatePath("/dashboard/services");
  }
}
