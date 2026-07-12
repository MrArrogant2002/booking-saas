/**
 * TypeScript mirror of the Appwrite schema (see `scripts/schema.mjs`).
 * Every row carries Appwrite's system fields via {@link AppwriteRow}.
 */

/** System fields present on every Appwrite row. */
export interface AppwriteRow {
  $id: string;
  $createdAt: string;
  $updatedAt: string;
  $permissions: string[];
  $databaseId: string;
  $tableId: string;
}

export interface Business extends AppwriteRow {
  ownerId: string;
  name: string;
  slug: string;
  description?: string;
  timezone: string;
  currency?: string;
  /** slot generation granularity, minutes */
  slotInterval?: number;
  published?: boolean;
  logoUrl?: string;
  coverUrl?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface Service extends AppwriteRow {
  businessId: string;
  name: string;
  description?: string;
  durationMin: number;
  price: number;
  currency?: string;
  /** padding after the appointment, minutes */
  bufferMin?: number;
  color?: string;
  active?: boolean;
  position?: number;
}

/** One recurring weekly working-hours window. Minutes are from local midnight. */
export interface Availability extends AppwriteRow {
  businessId: string;
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
}

/** A one-off blackout window (holiday, vacation) in ISO 8601. */
export interface TimeOff extends AppwriteRow {
  businessId: string;
  startAt: string;
  endAt: string;
  reason?: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "no_show";

export interface Booking extends AppwriteRow {
  businessId: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  startAt: string;
  endAt: string;
  status: BookingStatus;
  priceAtBooking?: number;
  currency?: string;
  notes?: string;
  createdByUserId?: string;
  cancelToken?: string;
}
