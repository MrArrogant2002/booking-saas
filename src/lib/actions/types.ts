/** Shared form-action result shapes (kept out of "use server" files). */
export type FormState = { error?: string; ok?: boolean };

export type BookingFormState = {
  error?: string;
  ok?: boolean;
  bookingId?: string;
  cancelToken?: string;
};
