/**
 * Server-side data access for Slotly. Every function uses the admin (API-key)
 * client, so callers MUST enforce authorization first (see server actions).
 * Foreign keys are plain indexed strings; we "join" by querying explicitly.
 */
import "server-only";

import { ID, Query } from "node-appwrite";
import { createAdminClient } from "@/lib/appwrite/server";
import { DB_ID, TABLE } from "@/lib/appwrite/config";
import type {
  Availability,
  Booking,
  BookingStatus,
  Business,
  Service,
  TimeOff,
} from "@/lib/types";

const db = () => createAdminClient().tablesDB;

// Appwrite rows can have a null prototype / be class instances, which React
// refuses to pass from Server to Client Components. Copy into plain objects.
function plain<T>(row: unknown): T {
  return { ...(row as Record<string, unknown>) } as T;
}
function plainList<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
}

/* ------------------------------------------------------------------ businesses */

export async function getBusinessByOwner(ownerId: string): Promise<Business | null> {
  const res = await db().listRows({
    databaseId: DB_ID,
    tableId: TABLE.businesses,
    queries: [Query.equal("ownerId", ownerId), Query.limit(1)],
  });
  return res.rows[0] ? plain<Business>(res.rows[0]) : null;
}

export async function getBusinessById(id: string): Promise<Business | null> {
  try {
    const row = await db().getRow({ databaseId: DB_ID, tableId: TABLE.businesses, rowId: id });
    return plain<Business>(row);
  } catch {
    return null;
  }
}

export async function getBusinessBySlug(slug: string): Promise<Business | null> {
  const res = await db().listRows({
    databaseId: DB_ID,
    tableId: TABLE.businesses,
    queries: [Query.equal("slug", slug), Query.limit(1)],
  });
  return res.rows[0] ? plain<Business>(res.rows[0]) : null;
}

export type BusinessInput = {
  name: string;
  slug: string;
  timezone: string;
  currency: string;
  slotInterval: number;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  published?: boolean;
};

export async function createBusiness(
  ownerId: string,
  data: BusinessInput,
): Promise<Business> {
  const row = await db().createRow({
    databaseId: DB_ID,
    tableId: TABLE.businesses,
    rowId: ID.unique(),
    data: { ownerId, published: true, ...data },
  });
  return plain<Business>(row);
}

export async function updateBusiness(
  id: string,
  data: Partial<BusinessInput>,
): Promise<Business> {
  const row = await db().updateRow({
    databaseId: DB_ID,
    tableId: TABLE.businesses,
    rowId: id,
    data,
  });
  return plain<Business>(row);
}

/* -------------------------------------------------------------------- services */

export async function listServices(
  businessId: string,
  opts: { activeOnly?: boolean } = {},
): Promise<Service[]> {
  const queries = [
    Query.equal("businessId", businessId),
    Query.orderAsc("position"),
    Query.limit(200),
  ];
  if (opts.activeOnly) queries.push(Query.equal("active", true));
  const res = await db().listRows({ databaseId: DB_ID, tableId: TABLE.services, queries });
  return plainList<Service>(res.rows);
}

export async function getService(id: string): Promise<Service | null> {
  try {
    const row = await db().getRow({ databaseId: DB_ID, tableId: TABLE.services, rowId: id });
    return plain<Service>(row);
  } catch {
    return null;
  }
}

export type ServiceInput = {
  name: string;
  durationMin: number;
  price: number;
  description?: string;
  bufferMin?: number;
  color?: string;
  active?: boolean;
  position?: number;
  currency?: string;
};

export async function createService(businessId: string, data: ServiceInput): Promise<Service> {
  const row = await db().createRow({
    databaseId: DB_ID,
    tableId: TABLE.services,
    rowId: ID.unique(),
    data: { businessId, ...data },
  });
  return plain<Service>(row);
}

export async function updateService(id: string, data: Partial<ServiceInput>): Promise<Service> {
  const row = await db().updateRow({
    databaseId: DB_ID,
    tableId: TABLE.services,
    rowId: id,
    data,
  });
  return plain<Service>(row);
}

export async function deleteService(id: string): Promise<void> {
  await db().deleteRow({ databaseId: DB_ID, tableId: TABLE.services, rowId: id });
}

/* ---------------------------------------------------------------- availability */

export async function listAvailability(businessId: string): Promise<Availability[]> {
  const res = await db().listRows({
    databaseId: DB_ID,
    tableId: TABLE.availability,
    queries: [
      Query.equal("businessId", businessId),
      Query.orderAsc("dayOfWeek"),
      Query.orderAsc("startMinutes"),
      Query.limit(200),
    ],
  });
  return plainList<Availability>(res.rows);
}

export type AvailabilityWindow = {
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
};

/** Replace the whole weekly schedule for a business (delete existing, insert new). */
export async function replaceAvailability(
  businessId: string,
  windows: AvailabilityWindow[],
): Promise<void> {
  const existing = await listAvailability(businessId);
  await Promise.all(
    existing.map((row) =>
      db().deleteRow({ databaseId: DB_ID, tableId: TABLE.availability, rowId: row.$id }),
    ),
  );
  for (const w of windows) {
    await db().createRow({
      databaseId: DB_ID,
      tableId: TABLE.availability,
      rowId: ID.unique(),
      data: { businessId, ...w },
    });
  }
}

/* -------------------------------------------------------------------- time off */

export async function listTimeOff(businessId: string): Promise<TimeOff[]> {
  const res = await db().listRows({
    databaseId: DB_ID,
    tableId: TABLE.timeoff,
    queries: [
      Query.equal("businessId", businessId),
      Query.orderAsc("startAt"),
      Query.limit(200),
    ],
  });
  return plainList<TimeOff>(res.rows);
}

export async function createTimeOff(
  businessId: string,
  data: { startAt: string; endAt: string; reason?: string },
): Promise<TimeOff> {
  const row = await db().createRow({
    databaseId: DB_ID,
    tableId: TABLE.timeoff,
    rowId: ID.unique(),
    data: { businessId, ...data },
  });
  return plain<TimeOff>(row);
}

export async function deleteTimeOff(id: string): Promise<void> {
  await db().deleteRow({ databaseId: DB_ID, tableId: TABLE.timeoff, rowId: id });
}

/* -------------------------------------------------------------------- bookings */

export async function listBookings(
  businessId: string,
  opts: { from?: string; to?: string; limit?: number } = {},
): Promise<Booking[]> {
  const queries = [Query.equal("businessId", businessId), Query.orderAsc("startAt")];
  if (opts.from) queries.push(Query.greaterThanEqual("startAt", opts.from));
  if (opts.to) queries.push(Query.lessThan("startAt", opts.to));
  queries.push(Query.limit(opts.limit ?? 200));
  const res = await db().listRows({ databaseId: DB_ID, tableId: TABLE.bookings, queries });
  return plainList<Booking>(res.rows);
}

export async function getBooking(id: string): Promise<Booking | null> {
  try {
    const row = await db().getRow({ databaseId: DB_ID, tableId: TABLE.bookings, rowId: id });
    return plain<Booking>(row);
  } catch {
    return null;
  }
}

/** Bookings that occupy any part of [startISO, endISO) and are not cancelled. */
export async function findOverlappingBookings(
  businessId: string,
  startISO: string,
  endISO: string,
): Promise<Booking[]> {
  const res = await db().listRows({
    databaseId: DB_ID,
    tableId: TABLE.bookings,
    queries: [
      Query.equal("businessId", businessId),
      Query.notEqual("status", "cancelled"),
      Query.lessThan("startAt", endISO),
      Query.greaterThan("endAt", startISO),
      Query.limit(50),
    ],
  });
  return plainList<Booking>(res.rows);
}

export type BookingInput = {
  businessId: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  startAt: string;
  endAt: string;
  status?: BookingStatus;
  priceAtBooking?: number;
  currency?: string;
  notes?: string;
  createdByUserId?: string;
  cancelToken?: string;
};

export async function createBooking(data: BookingInput): Promise<Booking> {
  const row = await db().createRow({
    databaseId: DB_ID,
    tableId: TABLE.bookings,
    rowId: ID.unique(),
    data: { status: "confirmed", ...data },
  });
  return plain<Booking>(row);
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
  const row = await db().updateRow({
    databaseId: DB_ID,
    tableId: TABLE.bookings,
    rowId: id,
    data: { status },
  });
  return plain<Booking>(row);
}
